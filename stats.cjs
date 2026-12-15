const {ch,cl,hash,root}=require('./sources.cjs'),fs=require('fs'),path=require('path'),z=require('zlib'),{parentPort}=require('worker_threads')
const cache=path.join(root,'stats.json')
let records={}
try{records=JSON.parse(fs.readFileSync(cache))}catch{}
async function scan(){
let files=[],fail=0
for(const [name,dir] of [['codex',path.join(ch,'sessions')],['claude',path.join(cl,'projects')]]){
 if(!fs.existsSync(dir))continue
 for(const f of fs.readdirSync(dir,{recursive:true}).filter(x=>/\.jsonl(\.zst)?$/.test(x))){
 const file=path.join(dir,f),key=hash(name+f.replace(/\.zst$/,'')),{size,mtimeMs}=fs.statSync(file)
 files.push({name,file,key,size,mtimeMs})
 }}
let changed=false
for(const {name,file,key,size,mtimeMs} of files.sort((a,b)=>b.mtimeMs-a.mtimeMs)){
 const old=records[key],compressed=file.endsWith('.zst')
 if(old?.size===size&&old.mtimeMs===mtimeMs)continue
 const inc=!compressed&&old&&old.size<size&&old.offset
 let r=inc?structuredClone(old):{name,key,days:{},time:0,last:0,offset:0,seen:{},state:''}
 try{
 let stream=fs.createReadStream(file,{start:r.offset,end:Math.max(0,size-1)})
 if(compressed)stream=stream.pipe(z.createZstdDecompress())
 let buf=''
 stream.setEncoding('utf8')
 for await(const chunk of stream){
 let lines=(buf+chunk).split('\n');buf=lines.pop()
 for(const line of lines){
 if(!line.includes('event_msg')&&!line.includes('"assistant"'))continue
 let e;try{e=JSON.parse(line)}catch{continue}
 const t=Date.parse(e.timestamp),p=e.payload
 if(!t)continue
 let n=0
 if(name==='codex'&&e.type==='event_msg'){
 if(['task_started','task_complete','turn_aborted','token_count'].includes(p?.type)){r.time=t;r.state=p.type}
 let sum=p?.info?.total_token_usage?.total_tokens
 if(p?.type!=='token_count'||!Number.isFinite(sum))continue
 n=Math.max(0,sum-r.last);r.last=sum
 }else if(name==='claude'&&e.type==='assistant'&&e.message?.usage){
 let u=e.message.usage,k=hash(e.message.id||line)
 n=(u.input_tokens||0)+(u.output_tokens||0)+(u.cache_read_input_tokens||0)+(u.cache_creation_input_tokens||0)
 let prev=r.seen[k]||0;r.seen[k]=Math.max(prev,n);n=Math.max(0,n-prev);r.time=t;r.state='assistant'
 }
 if(n){let d=new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});r.days[d]=(r.days[d]||0)+n}
 }}
 r.offset=size-Buffer.byteLength(buf);records[key]={...r,size,mtimeMs};changed=true
 }catch{fail++}
}
if(changed){fs.writeFileSync(cache+'.tmp',JSON.stringify(records));fs.renameSync(cache+'.tmp',cache)}
parentPort.postMessage({sessions:Object.values(records).filter(r=>r.time).map(({name,key,time,state,days})=>({name,key,time,state,days})).sort((a,b)=>b.time-a.time),fail})
}
parentPort.on('message',()=>scan().catch(()=>parentPort.postMessage({fail:1})))
