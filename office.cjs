const fs=require('fs'),path=require('path'),{DatabaseSync}=require('node:sqlite'),src=require('./sources.cjs'),{root,cl}=src
fs.mkdirSync(root,{recursive:true})
const db=new DatabaseSync(path.join(root,'office.db'))
db.exec('CREATE TABLE IF NOT EXISTS readings(id INTEGER PRIMARY KEY,t INTEGER,k TEXT,a TEXT,data TEXT);CREATE TABLE IF NOT EXISTS events(t INTEGER,k TEXT,msg TEXT);CREATE TABLE IF NOT EXISTS prefs(k PRIMARY KEY,v TEXT)')
let settings=JSON.parse(db.prepare('select v from prefs where k=1').get()?.v||'{}')
let state={settings,services:{},busy:false,sessions:[],fail:0,scanning:true,claudeProbeError:''}
const config=path.join(cl,'settings.json'),prior=path.join(root,'prior.json'),script=path.join(root,'bridge.ps1'),folderFile=path.join(root,'usage-folder.txt')
const cmd='powershell.exe -NoProfile -File "' +script.replaceAll('\\','/')+'"'
const read=()=>JSON.parse(fs.readFileSync(config,'utf8').replace(/^\uFEFF/,''))
function linked(){try{return read().statusLine?.command===cmd}catch{return false}}
function usageFolder(){try{return fs.readFileSync(folderFile,'utf8').replace(/^\uFEFF/,'').trim()}catch{return ''}}
function setUsageFolder(dir){
 const clean=String(dir||'').trim()
 if(!clean||!path.isAbsolute(clean)||!fs.existsSync(clean)||!fs.statSync(clean).isDirectory())return ''
 fs.writeFileSync(folderFile,clean,'utf8')
 state.claudeProbeError=''
 log('claude','已更新 Claude 查詢目錄：'+clean)
 return clean
}
function bridge(){
 const s=read()
 if(linked()){
 const old=JSON.parse(fs.readFileSync(prior,'utf8'));if(old)s.statusLine=old;else delete s.statusLine
 }else{
 if(s.statusLine&&!/^powershell(?:\.exe)? -ExecutionPolicy Bypass -File "[^"]+\.ps1"$/i.test(s.statusLine.command))return false
 fs.copyFileSync(path.join(__dirname,'bridge.ps1'),script)
 fs.writeFileSync(prior,JSON.stringify(s.statusLine||null))
 s.statusLine={...s.statusLine,type:'command',command:cmd}
 }
 fs.writeFileSync(config+'.office.tmp',JSON.stringify(s,null,2));fs.renameSync(config+'.office.tmp',config);return true
}
function save(v){Object.assign(settings,v);db.prepare('insert or replace into prefs values(1,?)').run(JSON.stringify(settings))}
function log(k,msg){db.prepare('insert into events values(?,?,?)').run(Date.now(),k,msg)}
for(const k of ['codex','agy','claude']){
 let r=db.prepare('select data from readings where k=? order by id desc limit 1').get(k)
 state.services[k]={...(r?JSON.parse(r.data):{}),issue:'pending'}
}
function snapshot(){
 const history=db.prepare('select k,a,t,data from readings where t>? order by id desc limit 30000').all(Date.now()-31*864e5).map(r=>({k:r.k,...JSON.parse(r.data)}))
 return {...state,linked:linked(),usageFolder:usageFolder(),history,events:db.prepare('select * from events order by rowid desc limit 150').all()}
}
const probeMessages={
 trust:'Claude 查詢目錄需重新確認信任（請在該目錄手動執行一次 claude 確認）',
 login:'Claude CLI 需要重新登入（請執行 claude 完成登入）',
 folder:'Claude 查詢目錄不存在，請到系統設定重新選擇資料夾',
 no_folder:'尚未設定 Claude 查詢目錄，請到系統設定選擇資料夾',
 missing_cli:'找不到 claude.exe，請確認已安裝 Claude Code CLI',
 timeout:'Claude /usage 背景查詢逾時，保留上次讀數'
}
async function collect(k,notify,patrolling=false){
 let prev=state.services[k]
 let probeErr=''
 try{
 if(k==='claude'&&patrolling&&settings.autoClaude!==false){
  if(fs.existsSync(folderFile)){
   try{await require('./usage.cjs').update();state.claudeProbeError=''}
   catch(err){probeErr=err?.message||'unavailable';state.claudeProbeError=probeErr}
  }else{
   probeErr='no_folder';state.claudeProbeError='no_folder'
  }
 }
 let r={at:Date.now(),...await src[k]()}
 if(probeErr&&prev.at===r.at){
  const msg=probeMessages[probeErr]||'Claude 背景查詢未成功，保留上次讀數'
  log(k,msg)
  const issue=probeErr==='trust'?'trust':probeErr==='login'?'login':'cached'
  state.services[k]={...prev,issue,probeErr}
  if((probeErr==='trust'||probeErr==='login')&&prev.probeErr!==probeErr)notify(msg)
  return
 }
 if(k==='claude'&&prev.at===r.at){delete prev.issue;delete prev.probeErr;state.claudeProbeError='';return}
 const messages=[]
 for(const g of r.groups)for(const b of g.b){
 let old=prev.acct===r.acct&&prev.groups?.find(x=>x.name===g.name)?.b.find(x=>x.period===b.period)
 let label=g.name+' '+(b.period==='weekly'?'每週':b.period)
 let level=x=>(settings.limits||[5,15,30]).find(v=>x<=v)??101
 if(level(b.left)<level(old?.left??101))messages.push(label+' 剩 '+b.left+'%')
 else if(old?.reset&&old.reset<=r.at&&b.left>old.left)messages.push(label+' 已回補至 '+b.left+'%')
 }
 db.prepare('insert into readings(t,k,a,data) values(?,?,?,?)').run(r.at,k,r.acct,JSON.stringify(r))
 state.services[k]=r
 if(k==='claude')state.claudeProbeError=''
 for(const msg of messages){log(k,msg);notify(msg)}
 }catch(e){
 let issue=probeErr==='trust'?'trust':probeErr==='login'?'login':e.message==='waiting'?'waiting':e.message==='login'?'login':'error'
 let fails=(prev.fails||0)+1;state.services[k]={...prev,issue,fails,probeErr}
 if(probeErr&&probeMessages[probeErr]){
  if(prev.probeErr!==probeErr||fails===1){log(k,probeMessages[probeErr]);if(probeErr==='trust'||probeErr==='login')notify(probeMessages[probeErr])}
 }else if(issue!=='waiting'&&(fails===1||fails===3)){let msg=k+(issue==='login'?' 需要登入':' 讀取失敗')+' × '+fails;log(k,msg);if(fails===3||issue==='login')notify(msg)}
 }}
async function patrol(push,notify){
 if(state.busy)return
 state.busy=true;push()
 try{await Promise.all(Object.keys(state.services).map(k=>collect(k,notify,true).then(push)))
 let n=Object.values(state.services).filter(x=>!x.issue&&Date.now()-x.at<Math.max(900000,(settings.interval||5)*120000)).length
 log('all','巡邏完成 · '+n+' / 3 站有近期讀數')
 db.prepare('delete from readings where t<?').run(Date.now()-95*864e5);db.prepare('delete from events where t<?').run(Date.now()-95*864e5)
 }finally{state.busy=false;push()}
}
module.exports={state,snapshot,save,patrol,bridge,collect,log,usageFolder,setUsageFolder}
