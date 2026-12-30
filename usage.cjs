const path=require('node:path'),fs=require('node:fs'),{execFile}=require('node:child_process'),{root}=require('./sources.cjs')
const feed=path.join(root,'claude.json')
function reset(line,now=Date.now()){
 const m=line.match(/Resets\s+(?:([A-Za-z]{3})\s+(\d+),?\s+)?(\d+)(?::(\d\d))?\s*(am|pm)\s*\(Asia\/Taipei\)/i)
 if(!m)return null
 let d=new Date(now+28800000),mon=m[1]?'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[1].toLowerCase())/3:d.getUTCMonth()
 if(mon<0||!Number.isInteger(mon))return null
 let stamp=Date.UTC(d.getUTCFullYear(),mon,Number(m[2]||d.getUTCDate()),Number(m[3])%12+(m[5].toLowerCase()==='pm'?12:0)-8,Number(m[4]||0))
 if(stamp<now&&m[1]&&mon===0&&d.getUTCMonth()===11)stamp=Date.UTC(d.getUTCFullYear()+1,mon,+m[2],+m[3]%12+(m[5].toLowerCase()==='pm'?12:0)-8,Number(m[4]||0))
 if(!m[1]&&stamp<now)stamp+=86400000
 return stamp>now&&stamp-now<(m[1]?8*86400000:6*3600000)?stamp/1000:null
}
function parse(lines){
 let out={}
 lines=lines.map(s=>s.trim()).filter(Boolean)
 for(let i=0;i<lines.length;i++){
 let k=/^Current session(?:\s*\(5.hours?\))?(?:\s*[·•-].*)?$/i.test(lines[i])?'five_hour':/^Current week\s*\(all models\)(?:\s*[·•-].*)?$/i.test(lines[i])?'seven_day':null
 if(!k)continue
 let p=lines[i+1]?.match(/(?:^|\s|[█▉▊▋▌▍▎▏┃│])(\d{1,3}(?:\.\d+)?)%\s*used\b/i)
 if(p&&Number(p[1])<=100)out[k]={used_percentage:+p[1],resets_at:reset(lines[i+2]||'')}
 }
 return out
}
function failOut(reason){
 process.stdout.write(JSON.stringify({error:reason}))
 process.exit(2)
}
function probe(){
 const folderFile=path.join(root,'usage-folder.txt')
 if(!fs.existsSync(folderFile))return failOut('no_folder')
 const cwd=fs.readFileSync(folderFile,'utf8').replace(/^\uFEFF/,'').trim()
 if(!path.isAbsolute(cwd)||!fs.existsSync(cwd)||!fs.statSync(cwd).isDirectory())return failOut('folder')
 const exe=path.join(process.env.USERPROFILE,'.local','bin','claude.exe')
 if(!fs.existsSync(exe))return failOut('missing_cli')
 const term=new (require('@xterm/headless').Terminal)({cols:112,rows:42,allowProposedApi:true,scrollback:0})
 const p=require('node-pty').spawn(exe,['--safe-mode','--tools',''],{cols:112,rows:42,cwd,env:{...process.env,DISABLE_AUTOUPDATER:'1',ELECTRON_RUN_AS_NODE:'1'}})
 let step=0,last='',until=0,done=false
 p.onData(d=>term.write(d))
 function finish(code,data){
 if(done)return
 done=true
 if(data)process.stdout.write(JSON.stringify(data))
 p.write('\x1b');setTimeout(()=>p.write('\x03\x03'),240)
 setTimeout(()=>process.exit(code),950)
 }
 p.onExit(()=>process.exit(done?process.exitCode||0:2))
 setTimeout(()=>finish(2,{error:'timeout'}),18000)
 setInterval(()=>{
 if(done)return
 let lines=Array.from({length:42},(_,i)=>term.buffer.active.getLine(i+term.buffer.active.baseY)?.translateToString(true)||'')
 let screen=lines.join('\n')
 if(/sign in to continue|login required|not logged in/i.test(screen))return finish(2,{error:'login'})
 if(/trust this folder|Permission Required: Accessing workspace|Quick safety check/i.test(screen))return finish(2,{error:'trust'})
 if(step===0&&/Safe mode:/i.test(screen)&&/Claude Code v/i.test(screen)){
 step=1;setTimeout(()=>{if(!done)p.write('/usage')},550)
 }else if(step===1&&/\/usage\s+Show session cost/i.test(screen)){step=2;p.write('\r')}
 else if(step===2){
 let v=parse(lines),s=JSON.stringify(v)
 if(!Object.keys(v).length||/Refreshing…|Loading usage data/.test(screen))return
 if(last!==s){last=s;until=Date.now()+600}
 else if(Date.now()>until)finish(0,v)
 }
 },160)
}
function update(){
 const t=Date.now()
 return new Promise((resolve,reject)=>{
 execFile(process.execPath,[__filename,'--probe'],{windowsHide:true,timeout:22000,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}},(err,stdout)=>{
 let d=null
 try{if(stdout)d=JSON.parse(stdout)}catch{}
 if(d?.error)return reject(Error(d.error))
 if(err||!d||!Object.keys(d).length)return reject(Error('unavailable'))
 try{
  if((fs.statSync(feed,{throwIfNoEntry:false})?.mtimeMs||0)<t){
   let tmp=feed+'.'+process.pid+'.tmp'
   fs.writeFileSync(tmp,JSON.stringify({...d,source:'usage'}));fs.renameSync(tmp,feed)
  }
  resolve(d)
 }catch{reject(Error('unavailable'))}
 })
 })
}
if(require.main===module){
 if(process.argv.includes('--probe'))probe()
 else update().then(console.log).catch(e=>{console.error(e.message);process.exitCode=1})
}
module.exports={update,parse}
