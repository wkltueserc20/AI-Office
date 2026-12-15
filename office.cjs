const fs=require('fs'),path=require('path'),{DatabaseSync}=require('node:sqlite'),src=require('./sources.cjs'),{root,cl}=src
fs.mkdirSync(root,{recursive:true})
const db=new DatabaseSync(path.join(root,'office.db'))
db.exec('CREATE TABLE IF NOT EXISTS readings(id INTEGER PRIMARY KEY,t INTEGER,k TEXT,a TEXT,data TEXT);CREATE TABLE IF NOT EXISTS events(t INTEGER,k TEXT,msg TEXT);CREATE TABLE IF NOT EXISTS prefs(k PRIMARY KEY,v TEXT)')
let settings=JSON.parse(db.prepare('select v from prefs where k=1').get()?.v||'{}')
let state={settings,services:{},busy:false,sessions:[],fail:0,scanning:true}
const config=path.join(cl,'settings.json'),prior=path.join(root,'prior.json'),script=path.join(root,'bridge.ps1')
const cmd='powershell.exe -NoProfile -File "' +script.replaceAll('\\','/')+'"'
const read=()=>JSON.parse(fs.readFileSync(config,'utf8').replace(/^\uFEFF/,''))
function linked(){try{return read().statusLine?.command===cmd}catch{return false}}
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
 return {...state,linked:linked(),history,events:db.prepare('select * from events order by rowid desc limit 150').all()}
}
async function collect(k,notify,patrolling=false){
 let prev=state.services[k]
 try{
 let probeFailed=false
 if(k==='claude'&&patrolling&&settings.autoClaude!==false&&fs.existsSync(path.join(root,'usage-folder.txt'))){
 try{await require('./usage.cjs').update()}catch{probeFailed=true}
 }
 let r={at:Date.now(),...await src[k]()}
 if(probeFailed&&prev.at===r.at){log(k,'Claude 背景查詢未成功，保留上次讀數');state.services[k]={...prev,issue:'cached'};return}
 if(k==='claude'&&prev.at===r.at){delete prev.issue;return}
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
 for(const msg of messages){log(k,msg);notify(msg)}
 }catch(e){
 let issue=e.message==='waiting'?'waiting':e.message==='login'?'login':'error'
 let fails=(prev.fails||0)+1;state.services[k]={...prev,issue,fails}
 if(issue!=='waiting'&&(fails===1||fails===3)){let msg=k+(issue==='login'?' 需要登入':' 讀取失敗')+' × '+fails;log(k,msg);if(fails===3||issue==='login')notify(msg)}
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
module.exports={state,snapshot,save,patrol,bridge,collect,log}
