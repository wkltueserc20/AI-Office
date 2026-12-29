import React,{useState as use,useEffect,useRef,useId} from 'react'
import {createRoot} from 'react-dom/client'
import {House,ChartNoAxesCombined,Settings2,History,Users,Bell,PanelsTopLeft,RefreshCw,PictureInPicture2,ChevronRight,X,ArrowDownToLine,Clock3,Database,Activity,CircleHelp,Sun,Moon,Menu,Sparkles,AlertTriangle,CheckCircle2,SlidersHorizontal,Link2,ShieldCheck} from 'lucide-react'
import Playroom from './Playroom'
import icon from './icon.png'
import '@astryxdesign/core/astryx.css'
import '@fontsource-variable/noto-sans-tc'
import './style.css'
import {makeDemo} from './demo'

const demo=import.meta.env.MODE==='demo'
const api=demo?makeDemo():window.office,run=api?.run,mini=!demo&&location.hash==='#mini'
if(demo)document.title='AI Office · 互動展示'
const pages=['辦公室','監控總覽','用量分析','工作階段','帳號管理','通知中心','系統設定'],icons=[House,PanelsTopLeft,ChartNoAxesCombined,History,Users,Bell,Settings2]
const keys=['codex','agy','claude'],names=['Codex','Antigravity','Claude Code'],who=k=>names[keys.indexOf(k)]||'巡邏'
const num=n=>n.toLocaleString('en-US'),date=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}),time=t=>t?new Date(t).toLocaleString('sv-SE',{timeZone:'Asia/Taipei'}).slice(5,16):'—',period=p=>p==='weekly'?'每週':p==='5h'?'5 小時':p
const pct=b=>b?(b.left>0&&b.left<1?'<1':Math.floor(b.left))+'%':'—'
const sum=a=>a.reduce((n,x)=>n+x,0),ago=(t,now)=>!t?'從未取得':now-t<60000?'剛剛':now-t<3600000?Math.floor((now-t)/60000)+' 分鐘前':time(t)
function remain(t,now){let m=Math.ceil((t-now)/60000);return !t?'未提供重置時間':m<=0?'待重新確認':(m>=1440?Math.floor(m/1440)+' 天 ':'')+(m>=60?Math.floor(m%1440/60)+' 小時 ':'')+(m%60)+' 分後重置'}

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
 // A rolling reset timestamp can move with each poll. Break at a real
 // cycle boundary or replenishment, not every timestamp adjustment.
 const joins=pts.map((p,i)=>{
  if(!i)return false
  const prev=pts[i-1]
  return prev.b.reset===p.b.reset||((!prev.b.reset||p.t<prev.b.reset)&&p.b.left<=prev.b.left)
 })
 // Build continuous segments for soft area fills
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

function TokenUsage({n,sourceSessions,demoMode}){
 const [hoverIdx,setHoverIdx]=use<number|null>(null)
 const now=Date.now()
 const daily=Array.from({length:n},(_,i)=>{let d=date(now-(n-i-1)*864e5);return {d,v:sum(sourceSessions.map(a=>a.days[d]||0))}})
 const total=sum(daily.map(x=>x.v))
 const max=Math.max(1,...daily.map(x=>x.v))
 const avg=Math.round(total/Math.max(1,n))
 const peak=daily.reduce((a,b)=>b.v>a.v?b:a,daily[0])
 const active=hoverIdx!==null?daily[hoverIdx]:null
 return <section className="usageCard">
  <div className="line">
   <h2>{demoMode?'模擬':'本機'} Token 用量</h2>
   <span className="pillMeta">{active?`${active.d.slice(5)} · ${num(active.v)}`:`近 ${n} 天`}</span>
  </div>
  <div className="usageHead">
   <div className="big">{num(total)}</div>
   <div className="usageStats">
    <span><small>日均</small><b>{num(avg)}</b></span>
    <span><small>單日最高</small><b>{num(peak.v)}</b></span>
   </div>
  </div>
  <div className="bars" onMouseLeave={()=>setHoverIdx(null)}>
   {daily.map((x,i)=><div key={x.d} className={hoverIdx===i?'hovered':''} title={x.d+' · '+num(x.v)} onMouseEnter={()=>setHoverIdx(i)}>
    <div style={{height:Math.max(x.v>0?4:0,x.v/max*100)+'%'}}/>
   </div>)}
  </div>
  <div className="line"><small>{daily[0].d.slice(5)}</small>{n>1&&<small>{daily[Math.floor(n/2)].d.slice(5)}</small>}<small>今天</small></div>
  <small className="usageFoot">{demoMode?'以模擬的 Codex 和 Claude Code 工作紀錄加總。':'依本機工作紀錄加總，含快取。未含 Antigravity。'}</small>
 </section>
}

function Pop({close,children}){
 const el=useRef(null);useEffect(()=>{el.current.showModal()},[])
 return <dialog ref={el} onCancel={close} onClick={e=>{if(e.target===el.current)close()}} aria-label="服務資訊"><button className="close" aria-label="關閉" onClick={close}><X/></button>{children}</dialog>
}

function App(){
 const [s,set]=use(null),[page,go]=use(api&&!demo?0:/^[?][0-6]$/.test(location.search)?Number(location.search.slice(1)):0),[detail,open]=use(-1),[now,tick]=use(Date.now()),[filter,filterBy]=use('all'),[days,range]=use(7),[msg,note]=use(''),[count,more]=use(15),[mobile,expand]=use(false),[eventFilter,setEventFilter]=use('all')
 useEffect(()=>{if(demo||api){api.listen(set);run('read').then(set)}else fetch('./preview.json').then(x=>x.json()).then(set)
 const media=matchMedia('(prefers-color-scheme: dark)'),refresh=()=>tick(Date.now())
 media.addEventListener('change',refresh)
 let i=setInterval(refresh,10000);return()=>{clearInterval(i);media.removeEventListener('change',refresh)}},[])
 useEffect(()=>{let close=e=>{if(e.key==="Escape"||window.innerWidth>1060)expand(false)};window.addEventListener("keydown",close);window.addEventListener("resize",close);return()=>{window.removeEventListener("keydown",close);window.removeEventListener("resize",close)}},[])
 useEffect(()=>{if(!msg)return;let id=setTimeout(()=>note(''),4500);return()=>clearTimeout(id)},[msg])
 if(!s)return <main className="loading">正在載入辦公室…</main>
 const {settings:p,sessions,history,services,events}=s,save=v=>api?run('save',v):set({...s,settings:{...p,...v}}),close=()=>open(-1),nav=n=>{go(n);expand(false);close();window.scrollTo(0,0)}
 const night=p.theme==='dark'||((!p.theme||p.theme==='system')&&matchMedia('(prefers-color-scheme: dark)').matches)
 const rows=keys.map((k,i)=>{
 let r=services[k],groups=r.groups||[],g=groups[p[k+'group']||0]||groups[0],a=sessions.find(x=>x.name===k)
 let stale=now-r.at>Math.max(15,(p.interval||5)*2)*60000,issue=r.issue==='cached'?'上次讀數':r.issue==='waiting'?'等待回報':r.issue==='login'?'需登入':r.issue==='error'?'讀取失敗':r.issue?'待更新':stale?'讀數過期':!g?'未取得':g.b.some(b=>b.reset&&b.reset<=now)?'待複查':''
 let live=!s.scanning&&!s.fail&&a&&now-a.time<90000&&!['task_complete','turn_aborted'].includes(a.state)&&!p.pause
 return {k,i,r,g,groups,a,issue,live,title:p[k+'alias']||names[i],lo:g?.b.reduce((a,b)=>!a||a.left>b.left?b:a,null)}
 })
 let valid=rows.filter(x=>!x.issue),recent=events.find(x=>x.k==='all')
 const best=valid.slice().sort((a,b)=>b.lo.left-a.lo.left)[0]
 const hasWarn=rows.some(x=>x.issue||x.lo?.left<=15)
 const text=(x)=>x.issue||(x.lo?.left===0?'額度用盡':x.lo?.left<=15?'額度偏低':x.live?'近期活動':'已取得')
 const badge=x=><span className={'badge '+(x.issue||x.lo?.left<=15?'warn':x.live?'live':'')}><i/>{text(x)}</span>
 const title=x=><div className="title"><b className={'mark m'+x.i}>{['C','A','C'][x.i]}</b>{page===1?<h2 style={{margin:0,fontSize:'inherit'}}>{x.title}</h2>:<strong>{x.title}</strong>}{badge(x)}</div>
 const group=x=>x.groups.length>1?<label className="group">模型<select aria-label={x.title+' 模型群組'} value={x.groups.indexOf(x.g)} onChange={e=>save({[x.k+'group']:+e.target.value})}>{x.groups.map((g,j)=><option key={j} value={j}>{g.name}</option>)}</select></label>:<small className="sourceTag">{['App Server','agy usage',x.r.source||'Claude Code'][x.i]}</small>
 const meters=(x,g=x.g)=>!g?<div className="empty"><CircleHelp/> 尚無額度讀數<button onClick={()=>nav(6)}>{s.linked?'查看串接設定':x.i===2?'設定 Claude 串接':'檢查更新設定'}<ChevronRight/></button></div>:<div className={x.issue?'muted':''}>{x.i===2&&!g.b.some(b=>b.period==='5h')&&<div className="line meter"><b>5 小時</b><small>未提供讀數</small><strong>—</strong></div>}{g.b.slice().sort((a,b)=>a.period.localeCompare(b.period)).map(b=><div className="meter" key={b.period}>
 <div className="line"><b>{period(b.period)}</b><small title={time(b.reset)}>{remain(b.reset,now)}</small><strong className={!x.issue&&b.left<=15?'lowText':''}>{pct(b)}</strong></div>
 <meter aria-label={g.name+period(b.period)+'剩餘'} className={x.issue?'old':b.left<=15?'low':b.period==='weekly'?'blue':''} min="0" max="100" value={b.left}/>
 </div>)}</div>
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
 return <section key={x.k}><div className="line"><h2><span className="headMark"><b className={'mark m'+x.i}>{['C','A','C'][x.i]}</b>{x.title}</span></h2>{group(x)}</div>
 {x.g.b.map(b=>{
 let pts=data.map(h=>({t:h.at,b:h.groups.find(g=>g.name===x.g.name)?.b.find(v=>v.period===b.period)})).filter(z=>z.b)
 let seq=pts.filter(z=>z.b.reset===b.reset&&z.t>now-3600000),a=seq[0],z=seq.at(-1)
 let forecast=!x.issue&&seq.length>=4&&z.t-a.t>=900000&&a.b.left>b.left&&b.left>0?z.t+(z.t-a.t)*b.left/(a.b.left-b.left):0
 return <div className="trendBlock" key={b.period}>
  <div className="line"><h3>{period(b.period)} · <span>{pct(b)}</span> {x.issue&&<small>（舊讀數）</small>}</h3><small>{remain(b.reset,now)}</small></div>
  {pts.length>1?<><QuotaTrend pts={pts} label={x.title+" "+period(b.period)} accent={chartAccents[x.i]}/><div className="line"><small>{time(pts[0].t)}</small><small>{time(pts.at(-1).t)}</small></div></>:<p>等待第二筆讀數</p>}
  <p className={forecast>now&&forecast<b.reset?'forecastWarn':'forecastNote'}>{forecast>now&&forecast<b.reset?'依近一小時變化估計，可能在 '+time(forecast)+' 耗盡。':'尚無足夠證據預測重置前會耗盡。'}</p>
 </div>})}</section>
 }
 if(mini)return <div className={'mini '+(night?'dark':'')}>
  <div className="line miniHead">
   <span className="miniBrand"><img src={icon} alt=""/><b>AI Office</b></span>
   <button className="miniIcon" aria-label="立即巡邏" disabled={s.busy} onClick={()=>run('refresh')}><RefreshCw className={s.busy?'spin':''}/></button>
   <button onClick={()=>run('main')}>展開</button>
   <button className="miniIcon" aria-label="關閉迷你視窗" onClick={()=>run('mini')}><X/></button>
  </div>
  <div className="miniList">
   {rows.map(x=>{
    const val=x.lo?.left??0
    return <div className="miniRow" key={x.i}>
     <div className="line">
      <span className="miniName"><b className={'mark m'+x.i}>{['C','A','C'][x.i]}</b>{x.title}</span>
      <b className={x.issue?'miniMuted':val<=15?'lowText':''}>{x.issue||period(x.lo.period)+' · '+pct(x.lo)}</b>
     </div>
     <div className="miniTrack"><i className={x.issue?'old':val<=15?'low':'ok'} style={{width:Math.max(0,Math.min(100,val))+'%'}}/></div>
    </div>
   })}
  </div>
 </div>
 let x=rows[detail]
 const stateMap={task_complete:['已完成','done'],turn_aborted:['已中止','abort'],task_started:['開始','run'],token_count:['用量更新','run'],assistant:['模型回覆','run']}
 return <div className={'shell '+(night?'dark':'')}>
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
  {demo?<footer><small>互動展示 · 模擬資料</small></footer>:<footer><small><Database/> 本機儲存</small><button onClick={()=>run('mini')}><PictureInPicture2/>迷你視窗</button></footer>}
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
  {page===0&&<>
   <section className="floor">
    {!p.plain&&<Playroom progress={p.game} storeGame={game=>save({game})} rows={rows} now={now} select={open} paused={p.freeze} busy={s.busy} freeze={()=>save({freeze:!p.freeze})}/>}
    <div className="stations">{rows.map(x=><article className={'st'+x.i} key={x.k}>{title(x)}<div className="line sub">{group(x)}<small>{ago(x.r.at,now)}</small></div>{meters(x)}<button className="more" onClick={()=>open(x.i)}>查看明細<ChevronRight/></button></article>)}</div>
   </section>
   <div className="pair"><TokenUsage n={7} sourceSessions={sessions} demoMode={demo}/>{eventList(events.slice(0,4))}</div>
  </>}
  {page===1&&best&&<section className="recommend">
   <div className="line"><h2><Sparkles/>額度建議</h2><span className="recPill">{best.title} · {pct(best.lo)}</span></div>
   <p>目前選取的群組中，<strong>{best.title}（{best.g.name}）</strong>最低的剩餘額度為 <strong>{pct(best.lo)}</strong>。{best.lo.left>0?'若工作需求相符，可優先考慮。':'請等候回補。'}不同服務的額度單位不同，百分比僅供參考。</p>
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
   <TokenUsage n={days} sourceSessions={filtered} demoMode={demo}/>
   {rows.map(trend)}
  </>}
  {page===3&&<section>
   <div className="line">
    <div><h2>{filtered.length} 個工作階段</h2><small>累計 {num(sum(filtered.map(a=>sum(Object.values(a.days)))))} Tokens</small></div>
    {sourceSegment}
   </div>
   <p>僅顯示活動時間、匿名編號及本機 Token 統計。無法據此確認任務是否仍在執行。</p>
   {filtered.slice(0,count).map(a=>{
    const tok=sum(Object.values(a.days)),[stLabel,stCls]=stateMap[a.state]||[a.state||'紀錄','done'],svcIdx=keys.indexOf(a.name)
    return <div className="event sessionRow" key={a.key}>
     <b className={'mark sm m'+(svcIdx>=0?svcIdx:0)}>{a.name==='claude'?'C':'C'}</b>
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
   <div className="title"><b className={'mark m'+x.i}>{['C','A','C'][x.i]}</b><h2>{names[x.i]}</h2></div>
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
    {demo?<>
     {toggle('只顯示資料','plain')}{toggle('暫停角色動畫','freeze')}
     <p>這是模擬資料，遊戲與設定只在本次瀏覽期間保留。</p>
     <button onClick={()=>location.reload()}>重新開始展示</button>
    </>:<>
     <label className="setting"><span>自動巡邏</span><select value={p.interval||5} onChange={e=>save({interval:+e.target.value})}>{[3,5,10,15,30].map(n=><option key={n} value={n}>每 {n} 分鐘</option>)}</select></label>
     {toggle('暫停自動監控','pause')}{toggle('登入 Windows 時啟動','startup')}{toggle('只顯示資料','plain')}{toggle('暫停角色動畫','freeze')}
     <label className="setting"><span>迷你視窗不透明度</span><span className="rangeWrap"><input type="range" min=".55" max="1" step=".05" value={p.opacity||1} onChange={e=>save({opacity:+e.target.value})}/><b>{Math.round((p.opacity||1)*100)}%</b></span></label>
     <button onClick={()=>run('mini')}><PictureInPicture2/>切換迷你視窗</button>
    </>}
   </section>
   {!demo&&<>
    <section>
     <h2 className="secTitle"><Link2/>Claude Code 額度串接</h2>
     {toggle('巡邏時自動查詢 Claude /usage','autoClaude',true)}
     <p>已設定查詢目錄時，會短暫啟動背景 CLI 讀取額度。未列出的週期沒有讀數。</p>
     <p>{s.linked?'已接上狀態列。使用 Claude Code 時也會接收額度回報。':'選用。AI Office 會備份並接管 Claude 狀態列，只儲存額度與重置時間。可在此還原。'}</p>
     <button onClick={()=>open(3)}>{s.linked?'還原狀態列':'設定串接'}</button>
    </section>
    <section>
     <h2 className="secTitle"><ShieldCheck/>本機資料</h2>
     <p>資料庫位於 %LOCALAPPDATA%\AI-Office。額度與通知保留 95 天，畫面及 CSV 提供最近 31 天，最多三萬筆。工作統計另存於本機快取。</p>
     <div className="tools"><button onClick={()=>exportFile('backup')}>備份資料庫</button><button className="dangerBtn" onClick={()=>run('quit')}>結束 AI Office</button></div>
    </section>
   </>}
  </>}
  {detail===3&&<Pop close={close}><h2>{s.linked?'還原原有指令？':'啟用本機狀態列串接？'}</h2><p>將修改 Claude 的 settings.json 中的 statusLine。請先關閉正在修改設定的編輯器，操作後重啟 Claude Code。移除 AI Office 前請先還原。</p><button className="primary" onClick={async()=>{let ok=await run('bridge');close();note(ok?'已更新，請重新啟動 Claude Code':'無法安全變更，請檢查狀態列設定')}}>確認變更</button></Pop>}
  {x&&<Pop close={close}>{title(x)}<p>{['Codex App Server','agy usage',x.r.source||'Claude Code'][x.i]} · {time(x.r.at)}</p>{group(x)}{meters(x)}<div className="detailMeta">{x.g?.b.map(b=><div className="detailRow" key={b.period}><span>{period(b.period)}</span><b>剩餘 {b.left}%</b><small>重置 {time(b.reset)}</small></div>)}</div><p>{x.a?'本機最近活動 '+time(x.a.time):'尚無本機活動資料'}</p><button className="primary" onClick={()=>nav(2)}>檢視用量分析<ChevronRight/></button></Pop>}
  {msg&&<button role="status" className="toast" onClick={()=>note('')}>{msg}<X/></button>}
 </main></div>
}
createRoot(document.getElementById('root')).render(<App/>)
