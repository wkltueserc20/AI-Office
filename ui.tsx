import React,{useState as use,useEffect,useRef,useId} from 'react'
import {createRoot} from 'react-dom/client'
import {House,ChartNoAxesCombined,Settings2,History,Users,Bell,PanelsTopLeft,RefreshCw,PictureInPicture2,ChevronRight,X,ArrowDownToLine,Clock3,Database,CircleHelp,Sun,Moon,Menu,Sparkles,AlertTriangle,CheckCircle2,SlidersHorizontal,Link2,ShieldCheck,Keyboard,Flame,Layers,FolderOpen,Terminal} from 'lucide-react'
import Playroom from './Playroom'
import {CountFlow,PctFlow,NumberFlowGroup} from './num'
import icon from './icon.png'
import leaf from './sprites/team/bulbasaur/00-idle.png?inline'
import fire from './sprites/team/charmander/00-idle.png?inline'
import water from './sprites/team/squirtle/00-idle.png?inline'
import '@astryxdesign/core/astryx.css'
import '@fontsource-variable/noto-sans-tc'
import './style.css'
import {makeDemo} from './demo'

const demo=import.meta.env.MODE==='demo'
const api=demo?makeDemo():window.office,run=api?.run,mini=!demo&&location.hash==='#mini'
if(demo)document.title='AI Office · 互動展示'
const avatars=[leaf,fire,water]
const pages=['辦公室','監控總覽','用量分析','工作階段','帳號管理','通知中心','系統設定'],icons=[House,PanelsTopLeft,ChartNoAxesCombined,History,Users,Bell,Settings2]
const keys=['codex','agy','claude'],names=['Codex','Antigravity','Claude Code'],who=k=>names[keys.indexOf(k)]||'巡邏'
const num=n=>n.toLocaleString('en-US'),date=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),time=t=>t?new Date(t).toLocaleString('sv-SE',{timeZone:'Asia/Taipei'}).slice(5,16):'—',period=p=>p==='weekly'?'每週':p==='5h'?'5 小時':p
const pct=b=>b?(b.left>0&&b.left<1?'<1':Math.floor(b.left))+'%':'—'
const sum=a=>a.reduce((n,x)=>n+x,0),ago=(t,now)=>!t?'從未取得':now-t<60000?'剛剛':now-t<3600000?Math.floor((now-t)/60000)+' 分鐘前':time(t)
function remain(t,now){let m=Math.ceil((t-now)/60000);return !t?'未提供重置時間':m<=0?'待重新確認':(m>=1440?Math.floor(m/1440)+' 天 ':'')+(m>=60?Math.floor(m%1440/60)+' 小時 ':'')+(m%60)+' 分後重置'}

function pacing(b,now){
 const dur=b.period==='5h'?5*3600000:b.period==='weekly'?7*86400000:0
 if(!dur||!b.reset||b.reset<=now)return null
 const timeLeftPct=Math.max(0,Math.min(100,(b.reset-now)/dur*100))
 const expiring=b.period==='5h'&&(b.reset-now)<=3600000&&b.left>=15
 const diff=b.left-timeLeftPct
 const tag=expiring?'即將重置':diff<-16?'消耗偏快':diff>16?'額度充裕':'節奏平衡'
 const cls=expiring?'exp':diff<-16?'fast':diff>16?'safe':'even'
 return {timeLeftPct,tag,cls,expiring}
}

function AvatarMark({i,sm=false}){
 const idx=i>=0&&i<3?i:0
 return <span className={'avatarMark m'+idx+(sm?' sm':'')}><img src={avatars[idx]} alt=""/></span>
}

function QuotaTrend({pts,label,accent}){
 const ref=useRef<SVGSVGElement>(null)
 const gradId=useId()
 const [width,resize]=use(0)
 const [hover,setHover]=use<number|null>(null)
 useEffect(()=>{
  const observer=new ResizeObserver(([e])=>resize(e.contentRect.width))
  observer.observe(ref.current)
  return ()=>observer.disconnect()
 },[])
 const start=pts[0].t,span=Math.max(1,pts.at(-1).t-start)
 const x=p=>(p.t-start)/span
 const yNum=p=>100-Math.max(0,Math.min(100,p.b.left))
 const y=p=>yNum(p)+'%'
 const joins=pts.map((p,i)=>{
  if(!i)return false
  const prev=pts[i-1]
  return prev.b.reset===p.b.reset||((!prev.b.reset||p.t<prev.b.reset)&&p.b.left<=prev.b.left)
 })
 const segments:number[][]=[]
 for(let i=0;i<pts.length;i++){
  if(!joins[i])segments.push([i])
  else segments[segments.length-1].push(i)
 }
 const active=hover!==null?pts[hover]:null
 return <div className="trendWrap">
  {active&&<div className="trendReadout" aria-hidden="true">{time(active.t)} · 剩餘 <b>{active.b.left}%</b></div>}
  <div className="trendPlot" style={accent?{'--chart-accent':accent} as React.CSSProperties:undefined}>
   {[100,75,50,25,0].map(n=><small key={n} style={{top:(100-n)+'%'}}>{n}%</small>)}
   <svg ref={ref} className="chart" role="img" aria-label={label+' 剩餘額度趨勢，最新 '+pct(pts.at(-1).b)} onMouseLeave={()=>setHover(null)}>
    <defs>
     <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="currentColor" stopOpacity=".24"/>
      <stop offset="100%" stopColor="currentColor" stopOpacity=".01"/>
     </linearGradient>
    </defs>
    {[0,25,50,75,100].map(n=><line key={n} x1="0" x2="100%" y1={n+'%'} y2={n+'%'} stroke="currentColor" opacity={n===100?'.22':'.12'} strokeDasharray={n===0||n===100?undefined:'3 4'}/>)}
    <line x1="0" x2="100%" y1="85%" y2="85%" stroke="#d65a27" opacity=".32" strokeDasharray="4 4"/>
    {width>0&&segments.map((seg,si)=>{
     if(seg.length<2)return null
     const h=ref.current?.clientHeight||140
     const coords=seg.map(idx=>`${(x(pts[idx])*width).toFixed(1)},${(yNum(pts[idx])/100*h).toFixed(1)}`).join(' ')
     const x0=(x(pts[seg[0]])*width).toFixed(1),x1=(x(pts[seg.at(-1)])*width).toFixed(1)
     return <polygon key={si} points={`${x0},${h} ${coords} ${x1},${h}`} fill={`url(#${gradId})`}/>
    })}
    {pts.map((p,i)=>joins[i]&&<line key={i} x1={x(pts[i-1])*100+'%'} x2={x(p)*100+'%'} y1={y(pts[i-1])} y2={y(p)} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"/>)}
    {active&&width>0&&<line x1={x(active)*width} x2={x(active)*width} y1="0" y2="100%" stroke="currentColor" opacity=".35" strokeDasharray="2 3"/>}
    {pts.map((p,i)=>{
     const gap=j=>pts[j]?Math.abs(x(p)-x(pts[j]))*width:Infinity
     const isolated=!joins[i]&&!joins[i+1]
     const radius=hover===i?2:i===pts.length-1?2:isolated||Math.min(gap(i-1),gap(i+1))>=12?1.5:0
     return <g key={i} className="reading" transform={'translate('+x(p)*width+' 0)'} onMouseEnter={()=>setHover(i)}>
      <title>{time(p.t)} · 剩餘 {p.b.left}%</title>
      <rect x="-5" width="10" height="100%" fill="transparent"/>
      <circle cy={y(p)} r={radius} fill="currentColor"/>
     </g>
    })}
   </svg>
  </div>
 </div>
}

function TokenUsage({n,sourceSessions,demoMode,animated}){
 const [hoverIdx,setHoverIdx]=use<number|null>(null)
 const now=Date.now()
 const daily=Array.from({length:n},(_,i)=>{
  let d=date(now-(n-i-1)*864e5)
  let codex=sum(sourceSessions.filter(a=>a.name==='codex').map(a=>a.days[d]||0))
  let claude=sum(sourceSessions.filter(a=>a.name==='claude').map(a=>a.days[d]||0))
  return {d,codex,claude,v:codex+claude}
 })
 const total=sum(daily.map(x=>x.v))
 const max=Math.max(1,...daily.map(x=>x.v))
 const avg=Math.round(total/Math.max(1,n))
 const peak=daily.reduce((a,b)=>b.v>a.v?b:a,daily[0])
 const active=hoverIdx!==null?daily[hoverIdx]:null
 const hasBoth=daily.some(x=>x.codex>0)&&daily.some(x=>x.claude>0)
 return <section className="usageCard">
  <div className="line">
   <h2>{demoMode?'模擬':'本機'} Token 用量</h2>
   <span className="pillMeta">{active?`${active.d.slice(5)} · ${num(active.v)}${hasBoth?`（Codex ${num(active.codex)} / Claude ${num(active.claude)}）`:''}`:`近 ${n} 天`}</span>
  </div>
  <NumberFlowGroup>
  <div className="usageHead">
   <div className="big"><CountFlow value={total} animated={animated}/></div>
   <div className="usageStats">
    <span><small>日均</small><b><CountFlow value={avg} animated={animated}/></b></span>
    <span><small>單日最高</small><b><CountFlow value={peak.v} animated={animated}/></b></span>
   </div>
  </div>
  </NumberFlowGroup>
  <div className="bars" onMouseLeave={()=>setHoverIdx(null)}>
   {daily.map((x,i)=>{
    const hPct=x.v>0?Math.max(4,x.v/max*100):0
    const clPct=x.v>0?(x.claude/x.v*100):0
    return <div key={x.d} className={hoverIdx===i?'hovered':''} title={`${x.d} · 合計 ${num(x.v)}（Codex ${num(x.codex)} / Claude ${num(x.claude)}）`} onMouseEnter={()=>setHoverIdx(i)}>
     <div className="barStack" style={{height:hPct+'%'}}>
      {x.claude>0&&<span className="segClaude" style={{height:clPct+'%'}}/>}
      {x.codex>0&&<span className="segCodex" style={{height:(100-clPct)+'%'}}/>}
     </div>
    </div>
   })}
  </div>
  <div className="line"><small>{daily[0].d.slice(5)}</small>{n>1&&<small>{daily[Math.floor(n/2)].d.slice(5)}</small>}<small>今天</small></div>
  <div className="line usageFootRow">
   <small className="usageFoot">{demoMode?'以模擬的 Codex 和 Claude Code 工作紀錄加總。':'依本機工作紀錄加總，含快取。未含 Antigravity。'}</small>
   <span className="legend"><i className="legDot codex"/>Codex<i className="legDot claude"/>Claude Code</span>
  </div>
 </section>
}

function WeeklyRecap({sessions,now,animated}){
 const recent=sessions.filter(a=>now-a.time<=7*864e5)
 const codexTok=sum(recent.filter(a=>a.name==='codex').map(a=>sum(Object.values(a.days))))
 const claudeTok=sum(recent.filter(a=>a.name==='claude').map(a=>sum(Object.values(a.days))))
 const totalTok=Math.max(1,codexTok+claudeTok)
 const codexShare=Math.round(codexTok/totalTok*100)
 const hours=Array(24).fill(0)
 for(const a of sessions){
  const hr=Number(new Date(a.time).toLocaleString('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',hour12:false}))
  if(Number.isInteger(hr)&&hr>=0&&hr<24)hours[hr]++
 }
 const maxH=Math.max(1,...hours)
 const peakHr=hours.indexOf(Math.max(...hours))
 return <section className="recapCard">
  <div className="line"><h2><Flame/>近 7 天活躍回顧</h2><small><CountFlow value={recent.length} animated={animated}/> 個活躍階段 · 尖峰時段 {String(peakHr).padStart(2,'0')}:00</small></div>
  <div className="splitBar" aria-label={`Codex 佔 ${codexShare}%，Claude Code 佔 ${100-codexShare}%`}>
   <i className="segCodex" style={{width:codexShare+'%'}}/>
   <i className="segClaude" style={{width:(100-codexShare)+'%'}}/>
  </div>
  <NumberFlowGroup>
  <div className="line">
   <small>Codex <CountFlow value={codexShare} suffix="%" animated={animated}/>（<CountFlow value={codexTok} animated={animated}/>）</small>
   <small>Claude Code <CountFlow value={100-codexShare} suffix="%" animated={animated}/>（<CountFlow value={claudeTok} animated={animated}/>）</small>
  </div>
  </NumberFlowGroup>
  <div className="heatLabel"><small>24 小時活躍熱力分佈（台北時間）</small></div>
  <div className="heatmap" role="img" aria-label="24 小時活躍時段熱力圖">
   {hours.map((c,h)=>{
    const lv=c===0?0:c/maxH>.7?3:c/maxH>.35?2:1
    return <span key={h} className={'hcell lv'+lv} title={`${String(h).padStart(2,'0')}:00 – ${String(h).padStart(2,'0')}:59 · ${c} 個階段`}>
     {h%6===0&&<small>{String(h).padStart(2,'0')}</small>}
    </span>
   })}
  </div>
 </section>
}

function Pop({close,children}){
 const el=useRef(null);useEffect(()=>{el.current.showModal()},[])
 return <dialog ref={el} onCancel={close} onClick={e=>{if(e.target===el.current)close()}} aria-label="服務資訊"><button className="close" aria-label="關閉" onClick={close}><X/></button>{children}</dialog>
}

function App(){
 const [s,set]=use(null),[page,go]=use(api&&!demo?0:/^[?][0-6]$/.test(location.search)?Number(location.search.slice(1)):0),[detail,open]=use(-1),[now,tick]=use(Date.now()),[filter,filterBy]=use('all'),[days,range]=use(7),[msg,note]=use(''),[count,more]=use(15),[mobile,expand]=use(false),[eventFilter,setEventFilter]=use('all'),[showKeys,setShowKeys]=use(false),[miniDual,setMiniDual]=use(false)
 useEffect(()=>{if(demo||api){api.listen(v=>{set(v);if(typeof v?.openDetail==='number'&&v.openDetail>=0){go(0);open(v.openDetail)}});run('read').then(set)}else fetch('./preview.json').then(x=>x.json()).then(set)
 const media=matchMedia('(prefers-color-scheme: dark)'),refresh=()=>tick(Date.now())
 media.addEventListener('change',refresh)
 let i=setInterval(refresh,10000);return()=>{clearInterval(i);media.removeEventListener('change',refresh)}},[])
 useEffect(()=>{
  let onKey=e=>{
   if(e.key==='Escape'){expand(false);setShowKeys(false);return}
   if(e.target?.closest?.('select,input,textarea,[contenteditable]'))return
   if(e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!document.querySelector('dialog[open]')){e.preventDefault();setShowKeys(v=>!v);return}
   if(e.altKey&&/^[1-7]$/.test(e.key)){e.preventDefault();go(Number(e.key)-1);expand(false);open(-1);window.scrollTo(0,0)}
  }
  let onResize=()=>{if(window.innerWidth>1060)expand(false)}
  window.addEventListener('keydown',onKey);window.addEventListener('resize',onResize)
  return()=>{window.removeEventListener('keydown',onKey);window.removeEventListener('resize',onResize)}
 },[])
 useEffect(()=>{if(!msg)return;let id=setTimeout(()=>note(''),4500);return()=>clearTimeout(id)},[msg])
 if(!s)return <main className="loading">正在載入辦公室…</main>
 const {settings:p,sessions,history,services,events}=s,save=v=>api?run('save',v):set({...s,settings:{...p,...v}}),close=()=>open(-1),nav=n=>{go(n);expand(false);close();window.scrollTo(0,0)}
 const night=p.theme==='dark'||((!p.theme||p.theme==='system')&&matchMedia('(prefers-color-scheme: dark)').matches)
 const pal='pal-'+(p.palette||'pine')
 const rows=keys.map((k,i)=>{
 let r=services[k],groups=r.groups||[],g=groups[p[k+'group']||0]||groups[0],a=sessions.find(x=>x.name===k)
 let stale=now-r.at>Math.max(15,(p.interval||5)*2)*60000,issue=r.issue==='trust'?'需確認信任':r.issue==='cached'?'上次讀數':r.issue==='waiting'?'等待回報':r.issue==='login'?'需登入':r.issue==='error'?'讀取失敗':r.issue?'待更新':stale?'讀數過期':!g?'未取得':g.b.some(b=>b.reset&&b.reset<=now)?'待複查':''
 let live=!s.scanning&&!s.fail&&a&&now-a.time<90000&&!['task_complete','turn_aborted'].includes(a.state)&&!p.pause
 return {k,i,r,g,groups,a,issue,live,title:p[k+'alias']||names[i],lo:g?.b.reduce((a,b)=>!a||a.left>b.left?b:a,null)}
 })
 let valid=rows.filter(x=>!x.issue),recent=events.find(x=>x.k==='all')
 const expiringPick=valid.find(x=>x.g?.b.some(b=>b.period==='5h'&&b.reset&&b.reset>now&&b.reset-now<=3600000&&b.left>=15))
 const best=expiringPick||valid.slice().sort((a,b)=>b.lo.left-a.lo.left)[0]
 const hasWarn=rows.some(x=>x.issue||x.lo?.left<=15)
 const text=(x)=>x.issue||(x.lo?.left===0?'額度用盡':x.lo?.left<=15?'額度偏低':x.live?'近期活動':'已取得')
 const badge=x=><span className={'badge '+(x.issue||x.lo?.left<=15?'warn':x.live?'live':'')}><i/>{text(x)}</span>
 const title=x=><div className="title"><AvatarMark i={x.i}/>{page===1?<h2 style={{margin:0,fontSize:'inherit'}}>{x.title}</h2>:<strong>{x.title}</strong>}{badge(x)}</div>
 const group=x=>x.groups.length>1?<label className="group">模型<select aria-label={x.title+' 模型群組'} value={x.groups.indexOf(x.g)} onChange={e=>save({[x.k+'group']:+e.target.value})}>{x.groups.map((g,j)=><option key={j} value={j}>{g.name}</option>)}</select></label>:<small className="sourceTag">{['App Server','agy usage',x.r.source||'Claude Code'][x.i]}</small>
 const meters=(x,g=x.g)=>!g?<div className="empty"><CircleHelp/> 尚無額度讀數<button onClick={()=>nav(6)}>{s.linked?'查看串接設定':x.i===2?'設定 Claude 串接':'檢查更新設定'}<ChevronRight/></button></div>:<div className={x.issue?'muted':''}>{x.i===2&&!g.b.some(b=>b.period==='5h')&&<div className="line meter"><b>5 小時</b><small>未提供讀數</small><strong>—</strong></div>}{g.b.slice().sort((a,b)=>a.period.localeCompare(b.period)).map(b=>{
  const pc=!x.issue?pacing(b,now):null
  return <div className="meter" key={b.period}>
   <div className="line">
    <span className="meterLabel"><b>{period(b.period)}</b>{pc&&<em className={'paceTag '+pc.cls}>{pc.tag}</em>}</span>
    <small title={time(b.reset)}>{remain(b.reset,now)}</small>
    <strong className={!x.issue&&b.left<=15?'lowText':''}><PctFlow b={b} animated={!p.freeze}/></strong>
   </div>
   <div className="meterTrack">
    <meter aria-label={g.name+period(b.period)+'剩餘'} className={x.issue?'old':b.left<=15?'low':b.period==='weekly'?'blue':''} min="0" max="100" value={b.left}/>
    {pc&&<i className="pacePin" style={{left:pc.timeLeftPct+'%'}} title={`週期時間剩餘 ${Math.round(pc.timeLeftPct)}%`}/>}
   </div>
  </div>
 })}</div>
 const toggle=(label,key,def=false)=><label className="setting"><span>{label}</span><input type="checkbox" className="switch" checked={p[key]??def} onChange={e=>save({[key]:e.target.checked})}/></label>
 const exportFile=async k=>{try{if(await run(k))note('檔案已儲存')}catch{note('儲存失敗，請檢查目的地')}}
 const eventKind=e=>/失敗|登入|剩 \d/.test(e.msg)?'warn':/回補|巡邏完成/.test(e.msg)?'ok':'info'
 const eventList=(list,withFilter=false)=>{
  const shown=withFilter&&eventFilter!=='all'?list.filter(e=>eventFilter==='alert'?eventKind(e)==='warn':e.k==='all'):list
  return <section>
   <div className="line">
    <h2>巡邏與通知</h2>
    {withFilter&&<div className="segmented" role="group" aria-label="篩選通知">
     {[['all','全部'],['alert','額度與異常'],['patrol','巡邏紀錄']].map(([v,l])=><button key={v} className={eventFilter===v?'on':''} onClick={()=>setEventFilter(v)}>{l}</button>)}
    </div>}
   </div>
   {shown.length?shown.map((e,i)=>{
    const k=eventKind(e)
    return <div className={'event ev-'+k} key={i}>
     {k==='warn'?<AlertTriangle/>:k==='ok'?<CheckCircle2/>:<Clock3/>}
     <span>{e.msg}</span>
     <small>{time(e.t)}</small>
    </div>
   }):<p className="emptyNote">尚無符合條件的紀錄</p>}
  </section>
 }
 const filtered=sessions.filter(a=>filter==='all'||a.name===filter)
 const maxSessionTokens=Math.max(1,...filtered.slice(0,count).map(a=>sum(Object.values(a.days))))
 const sourceSegment=<div className="segmented" role="group" aria-label="篩選本機紀錄">
  {[['all',demo?'全部示範':'全部'],['codex','Codex'],['claude','Claude Code']].map(([v,l])=><button key={v} className={filter===v?'on':''} onClick={()=>filterBy(v)}>{l}</button>)}
 </div>
 const chartAccents=['#15997a','#4674d6','#d4683f']
 function trend(x){
 if(!x.g)return <section key={x.k}>{title(x)}<p>尚無可分析的額度快照。</p></section>
 let data=history.filter(h=>h.k===x.k&&h.acct===x.r.acct&&h.at>now-days*864e5).reverse()
 return <section key={x.k}><div className="line"><h2><span className="headMark"><AvatarMark i={x.i}/>{x.title}</span></h2>{group(x)}</div>
 {x.g.b.map(b=>{
 let pts=data.map(h=>({t:h.at,b:h.groups.find(g=>g.name===x.g.name)?.b.find(v=>v.period===b.period)})).filter(z=>z.b)
 let seq=pts.filter(z=>z.b.reset===b.reset&&z.t>now-3600000),a=seq[0],z=seq.at(-1)
 let forecast=!x.issue&&seq.length>=4&&z.t-a.t>=900000&&a.b.left>b.left&&b.left>0?z.t+(z.t-a.t)*b.left/(a.b.left-b.left):0
 return <div className="trendBlock" key={b.period}>
  <div className="line"><h3>{period(b.period)} · <span><PctFlow b={b} animated={!p.freeze}/></span> {x.issue&&<small>（舊讀數）</small>}</h3><small>{remain(b.reset,now)}</small></div>
  {pts.length>1?<><QuotaTrend pts={pts} label={x.title+" "+period(b.period)} accent={chartAccents[x.i]}/><div className="line"><small>{time(pts[0].t)}</small><small>{time(pts.at(-1).t)}</small></div></>:<p>等待第二筆讀數</p>}
  <p className={forecast>now&&forecast<b.reset?'forecastWarn':'forecastNote'}>{forecast>now&&forecast<b.reset?'依近一小時變化估計，可能在 '+time(forecast)+' 耗盡。':'尚無足夠證據預測重置前會耗盡。'}</p>
 </div>})}</section>
 }
 if(mini)return <div className={'mini '+(night?'dark ':'')+pal}>
  <div className="line miniHead">
   <span className="miniBrand"><img src={icon} alt=""/><b>AI Office</b></span>
   <button className="miniIcon" title={miniDual?'切換為精簡顯示':'切換為雙進度條'} aria-label="切換顯示模式" onClick={()=>setMiniDual(v=>!v)}><Layers/></button>
   <button className="miniIcon" aria-label="立即巡邏" disabled={s.busy} onClick={()=>run('refresh')}><RefreshCw className={s.busy?'spin':''}/></button>
   <button onClick={()=>run('main')}>展開</button>
   <button className="miniIcon" aria-label="關閉迷你視窗" onClick={()=>run('mini')}><X/></button>
  </div>
  <div className="miniList">
   {rows.map(x=>{
    const val=x.lo?.left??0
    const b5=x.g?.b.find(b=>b.period==='5h'),bw=x.g?.b.find(b=>b.period==='weekly')
    return <button type="button" className="miniRow" key={x.i} onClick={()=>run('main',x.i)}>
     <div className="line">
      <span className="miniName"><AvatarMark i={x.i} sm/>{x.title}</span>
      <b className={x.issue?'miniMuted':val<=15?'lowText':''}>{x.issue||(miniDual?<>5h <PctFlow b={b5} animated={!p.freeze}/> · 週 <PctFlow b={bw} animated={!p.freeze}/></>:<>{period(x.lo.period)} · <PctFlow b={x.lo} animated={!p.freeze}/></>)}</b>
     </div>
     {miniDual&&!x.issue?<div className="miniDual">
      <div className="miniTrack"><i className={(b5?.left??100)<=15?'low':'ok'} style={{width:(b5?.left??0)+'%'}}/></div>
      <div className="miniTrack"><i className={(bw?.left??100)<=15?'low':'blue'} style={{width:(bw?.left??0)+'%'}}/></div>
     </div>:<div className="miniTrack"><i className={x.issue?'old':val<=15?'low':'ok'} style={{width:Math.max(0,Math.min(100,val))+'%'}}/></div>}
    </button>
   })}
  </div>
 </div>
 let x=rows[detail]
 const stateMap={task_complete:['已完成','done'],turn_aborted:['已中止','abort'],task_started:['開始','run'],token_count:['用量更新','run'],assistant:['模型回覆','run']}
 return <div className={'shell '+(night?'dark ':'')+pal}>
 <aside className={mobile?'show':''}>
  <div className="brand"><img src={icon} alt=""/><span>AI Office<small>Quota Monitor</small></span><button aria-label="關閉導覽" onClick={()=>expand(false)}><X/></button></div>
  <nav aria-label="主要分頁">{pages.map((label,i)=>{
   let Icon=icons[i]
   return <button key={i} aria-current={i===page?'page':undefined} onClick={()=>nav(i)}>
    <Icon/><span>{label}</span>
    {i===1&&hasWarn&&<i className="navDot warn" aria-hidden="true"/>}
    {i===5&&events.length>0&&<em className="navCount">{events.length>99?'99+':events.length}</em>}
   </button>
  })}</nav>
  <footer>
   <button onClick={()=>setShowKeys(true)}><Keyboard/>快捷鍵 <kbd className="navKbd">?</kbd></button>
   {demo?<small>互動展示 · 模擬資料</small>:<><small><Database/> 本機儲存</small><button onClick={()=>run('mini')}><PictureInPicture2/>迷你視窗</button></>}
  </footer>
 </aside>
 <main inert={mobile||undefined}>
  <header>
   <button className="hamb" aria-label="開啟導覽" onClick={()=>expand(true)}><Menu/></button>
   <div className="headTitle">
    <h1>{pages[page]}</h1>
    <small><i className={'statusDot '+(s.busy?'busy':p.pause||hasWarn?'warn':'ok')}/>{demo?'展示版 · 模擬資料':p.pause?'已暫停自動監控':s.busy?'正在巡邏…':'上次巡邏 '+ago(recent?.t,now)}{!demo&&<> · {valid.length}/3 站有近期讀數</>}</small>
   </div>
   <button className="theme" aria-label="切換明暗" title={night?'切換至淺色':'切換至深色'} aria-pressed={night} onClick={()=>save({theme:night?'light':'dark'})}>{night?<Sun/>:<Moon/>}</button>
   <button className="primary" disabled={s.busy} onClick={()=>run('refresh')}><RefreshCw className={s.busy?'spin':''}/>{s.busy?'巡邏中':'立即巡邏'}</button>
  </header>
  {s.scanning||s.fail?<p className="statusBanner" role="status">{s.scanning?'正在統計本機工作階段…':'部分工作紀錄無法解析，統計可能不完整。'}</p>:null}
  <div className="pageBody" key={page}>
  {page===0&&<>
   <section className="floor">
    {!p.plain&&<Playroom progress={p.game} storeGame={game=>save({game})} rows={rows} now={now} select={open} paused={p.freeze} busy={s.busy} freeze={()=>save({freeze:!p.freeze})}/>}
    <div className="stations">{rows.map(x=><article className={'st'+x.i} key={x.k}>{title(x)}<div className="line sub">{group(x)}<small>{ago(x.r.at,now)}</small></div>{meters(x)}<button className="more" onClick={()=>open(x.i)}>查看明細<ChevronRight/></button></article>)}</div>
   </section>
   <div className="pair"><TokenUsage n={7} sourceSessions={sessions} demoMode={demo} animated={!p.freeze}/>{eventList(events.slice(0,4))}</div>
  </>}
  {page===1&&best&&<section className="recommend">
   <div className="line"><h2><Sparkles/>{expiringPick?'即將重置 · 優先消耗建議':'額度建議'}</h2><span className="recPill">{best.title} · <PctFlow b={best.lo} animated={!p.freeze}/></span></div>
   <p>{expiringPick?<><strong>{best.title}（{best.g.name}）</strong>的 5 小時額度即將在一小時內重置且尚有剩餘，建議優先利用以免浪費！</> : <>目前選取的群組中，<strong>{best.title}（{best.g.name}）</strong>最低的剩餘額度為 <strong><PctFlow b={best.lo} animated={!p.freeze}/></strong>。{best.lo.left>0?'若工作需求相符，可優先考慮。':'請等候回補。'}</>}不同服務的額度單位不同，百分比僅供參考。</p>
  </section>}
  {page===1&&rows.map(x=><section className={'overviewCard st'+x.i} key={x.k}>{title(x)}<p className="subMeta">最後取得 {time(x.r.at)} · {x.live?'90 秒內有活動':x.a?'最近事件 '+time(x.a.time):'無可用活動訊號'}</p><div className="pair">{x.groups.length?x.groups.map(g=><div className="groupBox" key={g.name}><h3>{g.name}</h3>{meters(x,g)}</div>):meters(x)}</div></section>)}
  {page===2&&<>
   <div className="tools">
    {sourceSegment}
    <div className="segmented" role="group" aria-label="分析天數">
     {[1,7,30].map(n=><button key={n} className={days===n?'on':''} onClick={()=>range(n)}>近 {n} 天</button>)}
    </div>
    <button className="exportBtn" onClick={()=>exportFile('export')}><ArrowDownToLine/>匯出額度 CSV</button>
   </div>
   <div className="pair"><TokenUsage n={days} sourceSessions={filtered} demoMode={demo} animated={!p.freeze}/><WeeklyRecap sessions={filtered} now={now} animated={!p.freeze}/></div>
   {rows.map(trend)}
  </>}
  {page===3&&<section>
   <div className="line">
    <div><h2><CountFlow value={filtered.length} animated={!p.freeze}/> 個工作階段</h2><small>累計 <CountFlow value={sum(filtered.map(a=>sum(Object.values(a.days))))} animated={!p.freeze}/> Tokens</small></div>
    {sourceSegment}
   </div>
   <p>僅顯示活動時間、匿名編號及本機 Token 統計。無法據此確認任務是否仍在執行。</p>
   {filtered.slice(0,count).map(a=>{
    const tok=sum(Object.values(a.days)),[stLabel,stCls]=stateMap[a.state]||[a.state||'紀錄','done'],svcIdx=keys.indexOf(a.name)
    return <div className="event sessionRow" key={a.key}>
     <AvatarMark i={svcIdx>=0?svcIdx:0} sm/>
     <span className="sessionInfo">
      <span className="sessionTop"><strong>{who(a.name)}</strong><code className="sessionId">{a.key.slice(0,6)}</code><em className={'chip '+stCls}>{stLabel}</em></span>
      <small>{time(a.time)}</small>
     </span>
     <span className="sessionTokens">
      <b>{num(tok)}</b>
      <i className="tokBar"><i style={{width:Math.max(4,tok/maxSessionTokens*100)+'%'}}/></i>
     </span>
    </div>
   })}
   {count<filtered.length&&<button className="loadMore" onClick={()=>more(count+25)}>載入更多（剩餘 {filtered.length-count} 筆）</button>}
  </section>}
  {page===4&&rows.map(x=><section key={x.k}>
   <div className="title"><AvatarMark i={x.i}/><h2>{names[x.i]}</h2></div>
   <p>{x.i===0?'目前或上次讀取的帳號雜湊 · '+(x.r.acct||'未知'):'依本機來源彙整，無法辨別帳號切換。'}</p>
   <label className="setting"><span>顯示別名</span><input maxLength={16} placeholder={names[x.i]} value={p[x.k+'alias']||''} onChange={e=>save({[x.k+'alias']:e.target.value})}/></label>
   {x.i===0&&<div className="acctChips">{[...new Set(history.filter(h=>h.k===x.k).map(h=>h.acct))].map(id=><span className="acctChip" key={id}><code>{id}</code><small>{history.filter(h=>h.acct===id).length} 筆快照</small></span>)}</div>}
  </section>)}
  {page===5&&<>
   {!demo&&<section>
    <h2 className="secTitle"><Bell/>通知偏好</h2>
    {toggle('Windows 桌面通知','notify',true)}
    <label className="setting"><span>剩餘額度提醒</span><select value={(p.limits||[5,15,30]).join(',')} onChange={e=>save({limits:e.target.value.split(',').map(Number)})}>{['5,15,30','5,10,20','5,10','5'].map(v=><option key={v} value={v}>{v.split(',').reverse().join('%、')}%</option>)}</select></label>
    <p>跨越門檻、確認回補、需要登入或連續三次失敗時提醒。</p>
   </section>}
   {eventList(events,true)}
  </>}
  {page===6&&<>
   <section>
    <h2 className="secTitle"><SlidersHorizontal/>巡邏與桌面</h2>
    <label className="setting"><span>外觀</span><select value={p.theme||"system"} onChange={e=>save({theme:e.target.value})}><option value="system">跟隨系統</option><option value="light">淺色</option><option value="dark">深色</option></select></label>
    <label className="setting"><span>風格色盤</span><div className="segmented" role="group" aria-label="風格色盤">{[['pine','海松綠'],['amber','暖木咖啡'],['nebula','午夜星雲']].map(([v,l])=><button key={v} type="button" className={(p.palette||'pine')===v?'on':''} onClick={()=>save({palette:v})}>{l}</button>)}</div></label>
    {demo?<>
     {toggle('只顯示資料','plain')}{toggle('暫停角色動畫','freeze')}
     <p>這是模擬資料，遊戲與設定只在本次瀏覽期間保留。</p>
     <button onClick={()=>location.reload()}>重新開始展示</button>
    </>:<>
     <label className="setting"><span>自動巡邏</span><select value={p.interval||5} onChange={e=>save({interval:+e.target.value})}>{[3,5,10,15,30].map(n=><option key={n} value={n}>每 {n} 分鐘</option>)}</select></label>
     {toggle('暫停自動監控','pause')}{toggle('登入 Windows 時啟動','startup')}{toggle('全域快捷鍵 Ctrl+Shift+O 切換迷你視窗','hotkey',true)}{toggle('只顯示資料','plain')}{toggle('暫停角色動畫','freeze')}
     <label className="setting"><span>迷你視窗不透明度</span><span className="rangeWrap"><input type="range" min=".55" max="1" step=".05" value={p.opacity||1} onChange={e=>save({opacity:+e.target.value})}/><b><CountFlow value={Math.round((p.opacity||1)*100)} suffix="%" animated={!p.freeze}/></b></span></label>
     <button onClick={()=>run('mini')}><PictureInPicture2/>切換迷你視窗</button>
    </>}
   </section>
   {!demo&&<>
    <section>
     <h2 className="secTitle"><Link2/>Claude Code 額度串接</h2>
     {toggle('巡邏時自動查詢 Claude /usage','autoClaude',true)}
     <div className="setting">
      <span>背景查詢目錄<small className="folderPath">{s.usageFolder||'尚未設定（建議使用乾淨空資料夾）'}</small></span>
      <button onClick={async()=>{const dir=await run('pick-folder');if(dir)note('已更新查詢目錄：'+dir)}}><FolderOpen/>選擇資料夾</button>
     </div>
     {s.claudeProbeError&&<div className="diagBanner" role="status"><AlertTriangle/><span>{({trust:'目前查詢目錄需要手動信任。請點下方「開啟終端機確認信任」，在視窗中選擇「Yes, I trust this folder」後再按立即巡邏。',login:'Claude CLI 尚未登入或登入已過期，請開啟終端機執行 claude 重新登入。',folder:'找不到查詢目錄，請重新選擇有效的資料夾。',no_folder:'尚未設定查詢目錄，請先選擇一個已信任的空資料夾。',missing_cli:'找不到 claude.exe，請確認已安裝 Claude Code CLI。',timeout:'背景查詢逾時（超過 18 秒），可能正在更新或網路較慢。'})[s.claudeProbeError]||'Claude 背景查詢未成功，已保留上次讀數。'}</span></div>}
     <p>建議指定一個不含專案設定檔的乾淨空資料夾並信任一次，可避免因專案設定變動而被安全檢查攔截。</p>
     <p>{s.linked?'已接上狀態列。使用 Claude Code 時也會接收額度回報。':'選用。AI Office 會備份並接管 Claude 狀態列，只儲存額度與重置時間。可在此還原。'}</p>
     <div className="tools">
      <button disabled={!s.usageFolder} onClick={async()=>{const ok=await run('trust-claude');note(ok?'已開啟終端機，請確認信任資料夾後再按「立即巡邏」':'請先選擇有效的查詢目錄')}}><Terminal/>開啟終端機確認信任</button>
      <button onClick={()=>open(3)}>{s.linked?'還原狀態列':'設定串接'}</button>
     </div>
    </section>
    <section>
     <h2 className="secTitle"><ShieldCheck/>本機資料</h2>
     <p>資料庫位於 %LOCALAPPDATA%\AI-Office。額度與通知保留 95 天，畫面及 CSV 提供最近 31 天，最多三萬筆。工作統計另存於本機快取。</p>
     <div className="tools"><button onClick={()=>exportFile('backup')}>備份資料庫</button><button className="dangerBtn" onClick={()=>run('quit')}>結束 AI Office</button></div>
    </section>
   </>}
  </>}
  </div>
  {detail===3&&<Pop close={close}><h2>{s.linked?'還原原有指令？':'啟用本機狀態列串接？'}</h2><p>將修改 Claude 的 settings.json 中的 statusLine。請先關閉正在修改設定的編輯器，操作後重啟 Claude Code。移除 AI Office 前請先還原。</p><button className="primary" onClick={async()=>{let ok=await run('bridge');close();note(ok?'已更新，請重新啟動 Claude Code':'無法安全變更，請檢查狀態列設定')}}>確認變更</button></Pop>}
  {x&&<Pop close={close}>{title(x)}<p>{['Codex App Server','agy usage',x.r.source||'Claude Code'][x.i]} · {time(x.r.at)}</p>{x.i===2&&s.claudeProbeError&&!demo&&<div className="diagBanner"><AlertTriangle/><span>{({trust:'查詢目錄需重新信任：請到系統設定開啟終端機確認信任一次。',login:'Claude CLI 需要重新登入。',folder:'查詢目錄不存在，請到系統設定重新選擇。',no_folder:'尚未設定查詢目錄，請到系統設定選擇資料夾。',missing_cli:'找不到 claude.exe。',timeout:'背景查詢逾時，暫時顯示上次讀數。'})[s.claudeProbeError]||'背景查詢未成功，暫時顯示上次讀數。'}</span><button onClick={()=>nav(6)}>前往設定</button></div>}{group(x)}{meters(x)}<div className="detailMeta">{x.g?.b.map(b=><div className="detailRow" key={b.period}><span>{period(b.period)}</span><b>剩餘 {b.left}%</b><small>重置 {time(b.reset)}</small></div>)}</div><p>{x.a?'本機最近活動 '+time(x.a.time):'尚無本機活動資料'}</p><button className="primary" onClick={()=>nav(2)}>檢視用量分析<ChevronRight/></button></Pop>}
  {showKeys&&<Pop close={()=>setShowKeys(false)}>
   <h2 className="secTitle"><Keyboard/>鍵盤快捷鍵</h2>
   <div className="keyList">
    {[['W A S D / 方向鍵','在辦公室移動皮卡丘'],['E','與附近的夥伴、街機或咖啡機互動'],['F','摸頭鼓勵附近的夥伴（每日首次 +1 ★）'],['1 – 0','施展 10 種角色招牌動作'],['Alt + 1 ~ 7','快速切換左側 7 個分頁'],['Ctrl + Shift + O','桌面版全域喚出／隱藏迷你視窗'],['Esc','關閉對話框或退出放大辦公室'],['?','開啟／關閉快捷鍵一覽']].map(([k,desc])=><div className="setting" key={k}><kbd className="keyCap">{k}</kbd><span>{desc}</span></div>)}
   </div>
  </Pop>}
  {msg&&<button role="status" className="toast" onClick={()=>note('')}>{msg}<X/></button>}
 </main></div>
}
createRoot(document.getElementById('root')).render(<App/>)
