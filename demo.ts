// Public Pages build. Only synthetic values, no desktop bridge or local files.
export function makeDemo(){
 const hour=3600000,day=24*hour,keys=['codex','agy','claude']
 const start=Date.now()
 let turn=0,listener=()=>{}
 const format=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'})
 function readings(at,step){
  return keys.map((k,i)=>{
   const group=(name,j=0)=>{
    const series=(period,length,initial,phase)=>{
     const elapsed=(at-start)/length+phase
     const cycle=Math.floor(elapsed)
     const left=Math.max(0,100-Math.floor((elapsed-cycle)*(100-initial)/phase))
     return {period,left:step?Math.max(0,left-turn*(i+1)):left,reset:start+Math.round((cycle+1-phase)*length)}
    }
    const b=[series('weekly',7*day,[78,53,29][i]+j*11,[.32,.6,.79][i])]
    if(i!==2)b.unshift(series('5h',5*hour,[64,89][i]-j*15,[.55,.24][i]))
    return {name,b}
   }
   return {at,k,acct:'demo-'+k,source:'模擬資料',groups:i===1?[group('Gemini'),group('Claude',1)]:[group(i?'Claude Code':'Codex')]}
  })
 }
 const history=Array.from({length:721},(_,j)=>readings(start-j*hour,false)).flat()
 const sessions=Array.from({length:10},(_,i)=>({
  key:'DEMO'+String(i+1).padStart(2,'0'),name:i%2?'claude':'codex',time:start-i*hour,state:i?'task_complete':'token_count',
  days:Object.fromEntries(Array.from({length:30},(_,j)=>[format.format(start-j*day),Math.round(15000*(1+Math.cos(i*1.4+j*.92))+4000*(j%4))]))
 }))
 let s={settings:{notify:false},sessions,history,events:[{k:'all',t:start,msg:'示範巡邏完成 · 三站已更新'}],busy:false,scanning:false,services:Object.fromEntries(history.slice(0,3).map(r=>[r.k,r]))}
 function update(v){s={...s,...v};listener(s)}
 function patrol(){
  if(s.busy)return
  update({busy:true})
  setTimeout(()=>{
   const t=Date.now()
   turn=(turn+1)%9
   const next=readings(t,true)
   update({busy:false,services:Object.fromEntries(next.map(r=>[r.k,r])),history:[...next,...s.history].slice(0,3000),
    sessions:s.sessions.map((a,i)=>i?a:{...a,time:t}),events:[{k:'all',t,msg:'示範巡邏完成 · 三站已更新'},...s.events].slice(0,30)})
  },1800)
 }
 return {listen(fn){listener=fn},async run(action,value){
  if(action==='read')return s
  if(action==='save')update({settings:{...s.settings,...value}})
  if(action==='refresh')patrol()
  if(action==='export'){
   const lines=['time,service,group,period,remaining_percent']
   for(const row of s.history)for(const g of row.groups)for(const b of g.b)lines.push([new Date(row.at).toISOString(),row.k,g.name,b.period,b.left].join(','))
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}))
   a.download='AI-Office-demo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
   return true
  }
 }}
}
