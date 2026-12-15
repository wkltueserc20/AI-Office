const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn,execFile}=require('node:child_process'),crypto=require('node:crypto')
const home=os.homedir(),join=path.join,root=join(process.env.LOCALAPPDATA,'AI-Office'),ch=process.env.CODEX_HOME||join(home,'.codex'),cl=process.env.CLAUDE_CONFIG_DIR||join(home,'.claude')
const hash=x=>crypto.createHash('sha256').update(x).digest('hex').slice(0,12)
function bucket(period,left,reset){if(!Number.isFinite(left)||left<0||left>100)throw Error('format');return {period,left:Math.round(left*100)/100,reset:reset||null}}
function codex(){
return new Promise((resolve,reject)=>{
 const exe=join(process.env.APPDATA,'npm/node_modules/@openai/codex/node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe')
 const p=spawn(fs.existsSync(exe)?exe:'codex.exe',['app-server','--listen','stdio://'],{windowsHide:true,stdio:['pipe','pipe','ignore']})
 const timer=setTimeout(()=>done(Error('timeout')),18000)
 function done(e,v){clearTimeout(timer);p.stdin.end();p.kill();e?reject(e):resolve(v)}
 p.on('error',done);p.on('exit',()=>{clearTimeout(timer);reject(Error('exit'))});p.stdin.on('error',()=>{})
 const send=(id,method,params)=>p.stdin.write(JSON.stringify({id,method,params})+'\n')
 let acct
 require('node:readline').createInterface({input:p.stdout}).on('line',line=>{
 try{
 const {id,result:r,error}=JSON.parse(line);if(error)return done(Error('api'))
 if(id===1){send(undefined,'initialized',{});send(2,'account/read',{refreshToken:false})}
 if(id===2){if(!r.account)return done(Error('login'));acct=hash(r.account.email||r.account.type);send(3,'account/rateLimits/read',{})}
 if(id===3){let m=r.rateLimitsByLimitId||{};if(!m.codex)m.codex=r.rateLimits
 let groups=Object.entries(m).map(([name,g])=>({name:name==='codex'?'Codex':name,b:[g?.primary,g?.secondary].filter(Boolean).map(x=>bucket(x.windowDurationMins===300?'5h':x.windowDurationMins===10080?'weekly':(x.windowDurationMins||'?')+' min',100-x.usedPercent,x.resetsAt*1000))})).filter(x=>x.b.length)
 if(!groups.length)throw Error('missing')
 done(null,{acct,groups})}
 }catch(e){done(e)}
 })
 send(1,'initialize',{clientInfo:{name:'ai_office',version:'1.0.0'}})
})}
async function agy(){
 const {stdout}=await require('node:util').promisify(execFile)('agy.exe',['usage','--json'],{windowsHide:true,timeout:20000})
 const groups=JSON.parse(stdout).command.data.groups.map(g=>({name:g.name.replace('Gemini Models','Gemini').replace('Claude and GPT models','Claude / GPT'),b:g.buckets.map(b=>bucket(b.window,b.remaining_fraction*100,Date.parse(b.reset_time)))}))
 if(!groups[0]?.b.length)throw Error('missing')
 return {acct:'local',groups}
}
const feed=join(root,'claude.json')
function claude(){
 if(!fs.existsSync(feed))throw Error('waiting')
 const r=JSON.parse(fs.readFileSync(feed,'utf8').replace(/^\uFEFF/,'')),b=[]
 for(const [k,v] of [['five_hour','5h'],['seven_day','weekly']])if(Number.isFinite(r[k]?.used_percentage))b.push(bucket(v,100-r[k].used_percentage,r[k].resets_at*1000))
 if(!b.length)throw Error('waiting')
 return {acct:'local',source:r.source==='usage'?'/usage':'Status Line',at:fs.statSync(feed).mtimeMs,groups:[{name:'Claude Code',b}]}
}
module.exports={codex,agy,claude,root,cl,ch,hash,bucket}
if(require.main===module)codex().then(console.dir.bind(console)).catch(e=>console.error(e.message))
