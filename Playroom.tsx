import {cue,acts,special} from './poses'
import React,{useEffect,useRef,useState} from 'react'
import {Sparkles,Coffee,Gamepad2,Pause,Play,Palette,Maximize2,Minimize2,Sun,Moon,Star,Footprints,Volume2,VolumeX,X,ChevronRight,Crown,Trophy,Check,Lamp,Sprout,Mountain,GlassWater,TrainFront,CupSoda,Telescope,Disc3} from 'lucide-react'
import {world,targets} from './world'
import {dailyItem,shopDay,taipeiDay} from './daily-decor'
import './playroom.css'

const friends=['妙蛙種子','小火龍','傑尼龜'],jobs=['Codex','Antigravity','Claude Code']
const buddyColors=['#199879','#4a78d6','#d6673d']
const dailyIcons=[Lamp,Sprout,Mountain,GlassWater,TrainFront,CupSoda,Telescope,Disc3]
const rugPalettes=[['#2b5962','#438b81','#f4cb7a'],['#8d3d49','#c75748','#ffe78f'],['#39467b','#6573a3','#ffd38e']]
// The full-mana fallback is a game convention only. Never write it to quota data.
function vitals(row){
 return ['weekly','5h'].map((period,index)=>{
 const source=row.g?.b.find(b=>b.period===period)
 const fallback=row.k==='claude'&&index===1&&!Number.isFinite(source?.left)
 const value=fallback?100:Number.isFinite(source?.left)?Math.min(100,Math.max(0,source.left)):null
 const label=index?'法力':'體力',duration=index?'五小時':'本週'
 const text=value===null?'—':(value>0&&value<1?'<1':Math.floor(value))+'%'
 return {label,duration,text,value,fallback}
 })
}
function statsText(row){
 return vitals(row).map(v=>v.label+'（'+v.duration+'）'+v.text+(v.fallback?'（未提供，預設滿值）':'')).join('，')+(row.issue?' · '+row.issue:'')
}
function Gauges({row,near=false}){
 const v=vitals(row)
 const danger=v.some(x=>x.value!==null&&x.value<=15)
 return <span className={'gauges'+(danger?' hasDanger':'')+(near?' isNear':'')} title={statsText(row)}>
 <b><i className={'dot d'+row.i}/>{jobs[row.i]}{row.issue&&<small>{row.lo?'舊':'待'}</small>}</b>
 {v.map(({label,value,text,fallback},n)=><span key={label} className={'gauge '+(n?'mana':'health')+(value===null?' empty':value<=15?' danger':'')}>
 <strong>{label}</strong><i><i className={value>0?'filled':''} style={{width:(value??0)+'%'}}/></i><em>{text}{fallback?'*':''}</em>
 </span>)}
 </span>
}
const gifts=['把咖啡放在鍵盤旁邊就好！','剛好想喝一杯，謝謝你。','杯子我來洗，泡泡也交給我！']
const empty={coins:0,visits:[],coffee:[],drink:false,owned:[0],rug:0,hat:false,decor:false,score:0,xp:0}
const today=taipeiDay
function initial(progress){
 let data
 try{data=import.meta.env.MODE==='demo'?{}:JSON.parse(localStorage.getItem('cat-office-v1')||'{}')}catch{data={}}
 if(progress)data=progress
 return {...empty,...data,...(data.day!==today()?{day:today(),visits:[],coffee:[]}:{}),drink:!!data.drink}
}
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a))
const level=x=>1+Math.floor(x/10)
const goodies=[['海松綠地毯',0],['莓果紅地毯',3],['星空藍地毯',4],['主管小皇冠',6],['窗邊獎盃',8]]
const moods=['跟隨時段','午後','夜班']
function Arcade({win,stop,record}){
 const [score,set]=useState(0),[attempt,round]=useState(0),[text,say]=useState(''),[start,begin]=useState(false),[results,setResults]=useState<string[]>([]),[flash,setFlash]=useState('')
 const cursor=useRef(null),pos=useRef(0),lock=useRef(0)
 const center=[50,72,27,60,40][attempt%5]
 useEffect(()=>{
 if(!start||attempt===5)return
 let raf,base=performance.now()
 function frame(t){pos.current=50-47*Math.cos((t-base)*(.0025+attempt*.00035));if(cursor.current)cursor.current.style.left=pos.current+'%';raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)
 return()=>cancelAnimationFrame(raf)
 },[attempt,start])
 useEffect(()=>{if(!flash)return;let id=setTimeout(()=>setFlash(''),320);return()=>clearTimeout(id)},[flash])
 function press(){
 if(!start||attempt===5){begin(true);round(0);set(0);say('');setResults([]);setFlash('');return}
 if(performance.now()-lock.current<170)return
 lock.current=performance.now()
 let ok=Math.abs(pos.current-center)<=11,n=score+(ok?1:0)
 set(n);say(ok?'完美命中！':'差一點點，再抓準時機');setFlash(ok?'hit':'miss')
 setResults(r=>[...r,ok?'hit':'miss'])
 round(attempt+1)
 if(attempt===4)win(n)
 }
 useEffect(()=>{
  const onKey=e=>{
   if(e.code==='Space'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'){
    e.preventDefault();press()
   }
  }
  window.addEventListener('keydown',onKey)
  return()=>window.removeEventListener('keydown',onKey)
 })
 return <div className={'arcade '+flash}>
 <h2><Gamepad2/>節奏充電站</h2>
 <p>游標進入金色區域時按下按鈕或空白鍵。五次機會，每中一次獲得一顆星。</p>
 <div className="pips" aria-hidden="true">{[0,1,2,3,4].map(i=><span key={i} className={'pip '+(results[i]||(start&&attempt===i?'active':''))}>{results[i]==='hit'?'★':results[i]==='miss'?'×':i+1}</span>)}</div>
 <div className="track"><span style={{left:(center-11)+'%'}}/><i ref={cursor}/></div>
 <div className="arcadeStatus" aria-live="polite">{attempt===5?'完成！獲得 '+score+' 顆星':(text||'準備就緒')+' · '+score+' 分（'+attempt+'/5）'}　<span className="record">最高 {record} 分</span></div>
 <button className="primary" autoFocus onClick={press}>{!start?'開始遊戲':attempt===5?'再玩一次':'充電！'}</button>
 <button onClick={stop}>回辦公室</button>
 </div>
}
export default function Playroom({rows,select,paused,freeze,busy,now,progress,storeGame}){
 const canvas=useRef(null),hero=useRef({x:240,y:196,dir:0,walk:false}),inputs=useRef(new Set<string>()),dlg=useRef(null),audio=useRef(null)
 const [showActs,show]=useState(false),[target,aim]=useState(4)
 const [g,set]=useState(()=>initial(progress)),[talk,say]=useState(null),[modal,pop]=useState(''),[wide,zoom]=useState(false),[near,nearest]=useState(-1),[hint,setHint]=useState(''),[reduce,reduced]=useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
 const state=useRef(null),wasBusy=useRef(false)
 const [shopDate,setShopDate]=useState(()=>shopDay(Date.now())), [shopPage,setShopPage]=useState(0)
 useEffect(()=>{
  const sync=()=>setShopDate(shopDay(Date.now()))
  const timer=setInterval(sync,1000)
  document.addEventListener('visibilitychange',sync)
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',sync)}
 },[])
 const pageSize=6,maxShopPage=Math.max(0,Math.floor(shopDate/pageSize))
 const page=Math.min(shopPage,maxShopPage),first=shopDate-page*pageSize
 const daily=Array.from({length:Math.max(0,Math.min(pageSize,first+1))},(_,i)=>dailyItem(first-i))
 const hasNewDaily=shopDate>=0&&!(g.dailyOwned||[]).includes(shopDate)
 const openShop=()=>{setShopPage(0);pop('shop')}
 function buyDaily(item){
  if(item.id>shopDate)return
  const owned=g.dailyOwned||[],has=owned.includes(item.id)
  if(!has&&g.coins<item.cost)return
  patch({coins:g.coins-(has?0:item.cost),dailyOwned:has?owned:[...owned,item.id],dailyDisplay:g.dailyDisplay===item.id?null:item.id})
  beep(true)
 }
 const night=g.mode?g.mode===2:new Date(now).getHours()>=18||new Date(now).getHours()<6
 const quiet=paused||reduce
 const patch=(v)=>set(prev=>({...prev,...v}))
 const beep=(high=false)=>{
 if(!g.sound)return
 try{let ctx=audio.current||=new AudioContext();ctx.resume()
 ;(high?[523,659,784]:[392]).forEach((freq,i)=>{let o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+i*.08;o.frequency.value=freq;o.type='triangle';o.connect(a);a.connect(ctx.destination);a.gain.setValueAtTime(.045,t);a.gain.exponentialRampToValueAtTime(.0001,t+.17);o.start(t);o.stop(t+.18)})}catch{}
 }
 useEffect(()=>{if(JSON.stringify(progress)!==JSON.stringify(g))storeGame(g);if(import.meta.env.MODE!=='demo')try{localStorage.setItem('cat-office-v1',JSON.stringify(g))}catch{}},[g])
 useEffect(()=>{if(g.day!==today())patch({day:today(),visits:[],coffee:[]})},[now])
 useEffect(()=>{if(hint){let id=setTimeout(()=>setHint(''),4000);return()=>clearTimeout(id)}},[hint])
 useEffect(()=>{if(modal){inputs.current.clear();dlg.current?.showModal()}},[modal])
 function perform(k,who=target){
 if(quiet)return
 cue(hero.current,who,k);beep(k===0)
 }
 function arrive(i){
 if(i===3){pop('arcade');beep();return}
 if(i===4){
 if(!quiet)cue(hero.current,3,1);if(!g.drink){patch({drink:true});beep(true)}
 setHint(g.drink?'手上已經有一杯了，去找夥伴吧！':'拿到熱咖啡！點選一位夥伴送出。');return
 }
 const first=!g.visits.includes(i),gift=g.drink&&!g.coffee.includes(i),money=(first?1:0)+(gift?2:0)+(first&&g.visits.length===2?3:0)
 patch({coins:g.coins+money,xp:g.xp+money,visits:first?[...g.visits,i]:g.visits,drink:g.drink&&!gift,coffee:gift?[...g.coffee,i]:g.coffee})
 if(!quiet){cue(hero.current,i,gift?5:first?1:0);hero.current.pose.pair=true}
 say({i,gift,money,repeat:g.drink&&!gift});beep(money>0)
 }
 function walk(x,y,i=-1){
 say(null);setHint('');inputs.current.clear()
 let h=hero.current;h.auto=null;h.to=[clamp(60,x,420),clamp(162,y,205),i]
 if(quiet){h.x=h.to[0];h.y=h.to[1];h.to=null;h.walk=false;if(i>=0)arrive(i)}
 }
 function visit(i){walk(targets[i][0],targets[i][1],i)}
 function auto(){
 if(quiet)return
 say(null);setHint('巡邏中，正在更新三站額度…');let h=hero.current
 h.auto=[[240,164,-1],[394,164,-1],[240,196,-1]];h.to=[86,164,-1]
 }
 useEffect(()=>{if(busy&&!wasBusy.current&&!modal)auto();wasBusy.current=busy},[busy])
 state.current={g,rows,talk,night,quiet,modal,arrive,visit,wide,perform}
 useEffect(()=>{
 const surface=canvas.current;let draw=world(surface),f=0,timer=0,last=performance.now(),alive=true,prev
 let keys=inputs.current,h=hero.current
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>reduced(motion.matches)
 motion.addEventListener('change',change)
 function loop(){
 if(!alive)return
 let t=performance.now(),dt=Math.min(.08,(t-last)/1000);last=t
 const s=state.current
 if(document.hidden){keys.clear();timer=window.setTimeout(loop,400);return}
 if(document.querySelector('dialog[open]')||document.querySelector('main[inert]'))keys.clear()
 let held=(k,l)=>Number(keys.has(k)||keys.has(l))
 let dx=held('arrowright','d')-held('arrowleft','a'),dy=held('arrowdown','s')-held('arrowup','w')
 if(dx||dy){h.auto=null;h.to=null}
 else if(h.to){dx=h.to[0]-h.x;dy=h.to[1]-h.y}
 let dist=Math.hypot(dx,dy),speed=(h.auto?158:124)*dt
 h.walk=!!dist
 if(h.to&&(dist<=speed||s.quiet)){
 const [x,y,i]=h.to;h.x=x;h.y=y;h.to=h.auto?.shift()||null;h.walk=false;h.dir=0
 if(!h.to)h.auto=null
 if(i>=0)s.arrive(i)
 }else if(h.walk){
 h.dir=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):dy<0?2:0
 h.x=clamp(60,h.x+speed*dx/dist,420);h.y=clamp(162,h.y+speed*dy/dist,205)
 }
 let close=-1,best=34
 targets.forEach(([x,y],i)=>{let d=Math.hypot(h.x-x,h.y-y);if(d<best){close=i;best=d}})
 h.near=close;nearest(close)
 if(!s.quiet||prev!==s||h.walk||h.to){
 if(!s.quiet){f+=dt*16;h.clock=f/16;if(h.walk)h.stride=(h.stride||0)+Math.min(speed,dist||speed)}else h.pose=null
 draw({f:s.quiet?0:f,night:s.night,rug:s.g.rug,decor:s.g.decor,dailyDisplay:s.g.dailyDisplay,hat:s.g.hat,visits:s.g.visits,coffee:s.g.coffee,drink:s.g.drink,hero:h,live:s.rows.map(x=>x.live),low:s.rows.map(x=>!x.issue&&x.lo?.left<=15),happy:s.talk?.i})
 prev=s
 }
 timer=window.setTimeout(loop,h.walk||h.to||keys.size?32:s.quiet?85:h.pose&&h.clock-h.pose.start<2.65?40:60)
 }
 const refreshSprites=()=>{prev=null};surface.addEventListener("spritesready",refreshSprites)
 loop()
 function key(e){
 if(e.key==='Escape'){if(!document.querySelector('dialog[open]')){say(null);zoom(false)}return}
 if(document.querySelector('dialog[open],main[inert]')||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('select,input,textarea,[contenteditable]'))return
 let k=e.key.toLowerCase()
 if(/^[0-9]$/.test(k)&&!e.repeat){state.current.perform((+k+9)%10);return}
 if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
 e.preventDefault();keys.add(k);say(null);setHint('')
 }else if(k==='e'&&h.near>=0&&!e.repeat){e.preventDefault();state.current.visit(h.near)}
 }
 const up=e=>{keys.delete(e.key.toLowerCase());if(!keys.size&&!h.to)h.dir=0},blur=()=>keys.clear()
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
 return()=>{alive=false;surface.removeEventListener("spritesready",refreshSprites);clearTimeout(timer);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);motion.removeEventListener('change',change);audio.current?.close()}
 },[])
 const buddy=talk&&rows[talk.i]
 const amount=x=>statsText(x)
 function buy(i,cost){
 let owned=g.owned.includes(i)
 if(!owned&&g.coins<cost)return
 patch({coins:g.coins-(owned?0:cost),owned:owned?g.owned:[...g.owned,i],...(i<3?{rug:i}:i===3?{hat:!g.hat}:{decor:!g.decor})});beep(true)
 }
 const action=(label,Icon,fn,active=false,extra='')=><button type="button" className={'action '+extra+(active?' chosen':'')} title={label} aria-label={label} onClick={fn}><Icon/></button>
 return <div className={'game '+(paused?'paused ':'')+(wide?'bigroom':'')}>
 <div className="gamehud">
 <button className="level" onClick={()=>pop('quest')} title="查看每日任務"><span>Lv. {level(g.xp)}</span><span>皮卡丘老闆</span><b><i style={{width:g.xp%10*10+'%'}}/></b></button>
 <button className={'quest'+(g.visits.length===3?' done':'')} onClick={()=>pop('quest')}><Footprints/>今日巡桌 {g.visits.length}/3</button>
 {g.drink&&<span className="holding" title="已拿咖啡，點選夥伴送出"><Coffee/>持杯中</span>}
 <button className="wallet" title="開啟裝飾店" onClick={openShop}><Star fill="#ffc342"/>{g.coins}</button>
 {action('裝飾店',Palette,openShop,false,hasNewDaily?'hasNew':'')}
 {action(moods[g.mode||0]+'，切換光線',night?Moon:Sun,()=>{let mode=((g.mode||0)+1)%3;patch({mode});setHint(moods[mode])})}
 {action(g.sound?'關閉音效':'開啟音效',g.sound?Volume2:VolumeX,()=>patch({sound:!g.sound}),g.sound)}
 {action(paused?'播放動畫':'暫停動畫',paused?Play:Pause,freeze,paused,'freeze')}
 {action(wide?'縮小辦公室':'放大辦公室',wide?Minimize2:Maximize2,()=>zoom(!wide))}
 </div>
 <div className="map">
 {talk?.money>0&&!quiet&&<div key={g.xp} className="starsEarned" style={{left:targets[talk.i][0]/4.8+'%'}}>★ +{talk.money}</div>}
 <canvas ref={canvas} aria-label="皮卡丘的辦公室，點地板走動，點妙蛙種子、小火龍或傑尼龜互動" onClick={e=>{let b=e.currentTarget.getBoundingClientRect();let x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*216/b.height,h=hero.current;if(!quiet&&Math.abs(x-h.x)<17&&y<h.y+2&&y>h.y-42){perform(0,3);return}walk(x,y)}}/>
 {targets.map(([x],i)=><button key={i} className={'hot '+(i>2?'object':'')+(near===i?' nearTarget':'')} style={{left:(i===3?25:i===4?455:x)/4.8+'%'}} aria-label={i<3?'拜訪'+friends[i]+' '+rows[i].title+' '+statsText(rows[i]):i===3?'玩街機':'取咖啡'} title={i===3?'節奏充電站（點此或按 E）':i===4?'拿一杯熱咖啡（點此或按 E）':undefined} onClick={()=>visit(i)}>
 {i<3?<Gauges row={rows[i]} near={near===i}/>:i===3?<Gamepad2/>:<Coffee/>}</button>)}
 </div>
 <div className="gaugeKey">體力為本週剩餘額度 · 法力為五小時剩餘額度{rows.some(r=>vitals(r)[1].fallback)&&<span>* Claude 未提供五小時額度，法力預設為滿值</span>}</div>
 <div className="gamebar" aria-live="polite">
 <button className="posesToggle" aria-expanded={showActs} onClick={()=>show(!showActs)}><Sparkles/>動作</button>
 {talk?<><span className="friend"><i className="buddyDot" style={{background:buddyColors[talk.i]}}/>{friends[talk.i]} · {jobs[talk.i]}</span><span>{talk.gift?gifts[talk.i]:talk.repeat?'我喝過了，送給其他夥伴吧！':amount(buddy)} {talk.money>0&&<b>★ +{talk.money}</b>}</span><button onClick={()=>select(talk.i)}>看額度<ChevronRight/></button>{action('結束對話',X,()=>say(null))}</>:<>
 <span className="tips">{hint||(g.drink?'拿著咖啡，找還沒喝過的夥伴。':g.visits.length===3?'三站都巡完了！去街機挑戰最高分吧。':'點夥伴巡桌，或用 WASD 移動皮卡丘、E 互動。')}</span>
 {near>=0&&<button className="near" onClick={()=>visit(near)}>互動 E</button>}
 <button onClick={()=>visit(3)}><Gamepad2/>街機</button><button onClick={()=>visit(4)}><Coffee/>{g.drink?'已取杯':'取咖啡'}</button>
 </>}
 </div>
 {showActs&&<div className="poseBar" role="group" aria-label="角色動作">
 <label>表演者<select value={target} onChange={e=>aim(+e.target.value)}>{[...friends,'皮卡丘','全員'].map((a,i)=><option key={i} value={i}>{a}</option>)}</select></label>
 {quiet?<span>{reduce?'系統已啟用減少動態效果':'請先恢復播放動畫'}</span>:acts.map((label,k)=><button key={k} onClick={()=>perform(k)}><kbd>{(k+1)%10}</kbd>{k===0&&target!==4?special[target]:label}</button>)}
 </div>}
 {wide&&<div className="widequota">{rows.map(x=><button key={x.i} onClick={()=>select(x.i)}>{x.title}　{statsText(x)}</button>)}</div>}
 {modal&&<dialog aria-label="辦公室互動" ref={dlg} onCancel={()=>pop('')} onClick={e=>{if(e.target===dlg.current)pop('')}}><button className="close" aria-label="關閉遊戲面板" onClick={()=>pop('')}><X/></button>
 {modal==='arcade'?<Arcade record={g.score} stop={()=>pop('')} win={score=>{if(!quiet)cue(hero.current,3,3);patch({xp:g.xp+score,coins:g.coins+score,score:Math.max(score,g.score)});beep(true)}}/>:modal==='quest'?<>
 <h2>每日任務</h2>
 <div className="questProgress">
  <div className="line"><strong>Lv. {level(g.xp)} 皮卡丘老闆</strong><small>累積 {g.xp} 星 · 再 {10-g.xp%10} 星升級</small></div>
  <div className="xpTrack"><i style={{width:g.xp%10*10+'%'}}/></div>
 </div>
 <p>每次初訪得 1 星，三站都到再得 3 星。每天每位夥伴首次收到咖啡再得 2 星。</p>
 {friends.map((n,i)=><div className="setting" key={i}>
  <span className="questBuddy"><i className="buddyDot" style={{background:buddyColors[i]}}/><strong>{n}</strong><small>{jobs[i]}</small></span>
  <span className="questTags">
   <span className={'qtag'+(g.visits.includes(i)?' ok':'')}>{g.visits.includes(i)&&<Check/>}{g.visits.includes(i)?'已拜訪':'未拜訪'}</span>
   <span className={'qtag'+(g.coffee.includes(i)?' ok':'')}>{g.coffee.includes(i)&&<Check/>}{g.coffee.includes(i)?'已送達':'待送咖啡'}</span>
  </span>
 </div>)}
 <p>台北時間午夜更新。遊戲獎勵不影響服務額度。</p>
 <button className="primary" onClick={openShop}><Palette/>逛裝飾店</button></>:<>
 <h2>裝飾店 · ★ {g.coins}</h2><p>巡桌、送咖啡或玩街機賺星星。購買後可隨時更換。</p>
 <section className="daily-decor" aria-label="每日新品">
  <h3>每日新品</h3>
  <p>台灣時間每天午夜上架一件，錯過也能補買。新品擺在中間窗台，一次展示一件。</p>
  {daily.map(item=>{
   const owned=(g.dailyOwned||[]).includes(item.id),active=g.dailyDisplay===item.id,Icon=dailyIcons[item.kind]||Sparkles
   return <div className="daily-row" data-daily-id={item.id} key={item.id}>
    <span className="shopItem">
     <i className="swatch" style={{background:`linear-gradient(135deg,${item.color},${item.light})`}}><Icon/></i>
     <span><strong>{item.name}</strong><small>{item.id===shopDate?'今日上架 · ':''}{item.date}</small></span>
    </span>
    <button className={active?'activeBtn':''} disabled={!owned&&g.coins<item.cost} onClick={()=>buyDaily(item)}>{owned?active?'收起':'擺上':'解鎖 ★ '+item.cost}</button>
   </div>
  })}
  {maxShopPage>0&&<div className="daily-pagination"><button disabled={page===0} onClick={()=>setShopPage(page-1)}>較新</button><small>{page+1} / {maxShopPage+1}</small><button disabled={page>=maxShopPage} onClick={()=>setShopPage(page+1)}>較早</button></div>}
 </section>
 <h3>常設商品</h3>
 {goodies.map(([label,cost],i)=>{
  let owned=g.owned.includes(i),wear=i<3?g.rug===i:i===3?g.hat:g.decor
  return <div key={i} className="setting">
   <span className="shopItem">
    {i<3?<i className="swatch rugSwatch" style={{background:`linear-gradient(135deg,${rugPalettes[i][0]} 0 42%,${rugPalettes[i][1]} 42% 78%,${rugPalettes[i][2]} 78%)`}}/>:<i className="swatch goldSwatch">{i===3?<Crown/>:<Trophy/>}</i>}
    <span>{label}</span>
   </span>
   <button className={wear?'activeBtn':''} disabled={(!owned&&g.coins<cost)||(i<3&&wear)} onClick={()=>buy(i,cost)}>{owned?wear?i<3?'使用中':'收起':'使用':'解鎖 ★ '+cost}</button>
  </div>
 })}</>}
 </dialog>}
 </div>
}
