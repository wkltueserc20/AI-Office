import {cue,acts,special} from './poses'
import React,{useEffect,useRef,useState} from 'react'
import {Sparkles,Coffee,Gamepad2,Pause,Play,Palette,Maximize2,Minimize2,Sun,Moon,Sunset,CloudRain,Star,Footprints,Heart,Volume2,VolumeX,X,ChevronRight,Crown,Trophy,Check,Lamp,Sprout,Mountain,GlassWater,TrainFront,CupSoda,Telescope,Disc3,Timer,Flame,Gift,Glasses,Frame} from 'lucide-react'
import {world,targets} from './world'
import {dailyItem,shopDay,taipeiDay} from './daily-decor'
import {SoundEngine} from './audio'
import {CountFlow,ClockFlow} from './num'
import './playroom.css'

const friends=['妙蛙種子','小火龍','傑尼龜'],jobs=['Codex','Antigravity','Claude Code']
const buddyColors=['#199879','#d6673d','#4a78d6']
const dailyIcons=[Lamp,Sprout,Mountain,GlassWater,TrainFront,CupSoda,Telescope,Disc3]
const rugPalettes=[['#2b5962','#438b81','#f4cb7a'],['#8d3d49','#c75748','#ffe78f'],['#39467b','#6573a3','#ffd38e']]
const petLines=['謝謝鼓勵！','充滿幹勁！','一起加油！']
const slotLabels=['左窗','中窗','右窗']
const accCatalog=[
 {key:'bulbaHat',name:'妙蛙種子・田園草帽',cost:5,color:'#f0c46c',Icon:Sprout},
 {key:'charGoggles',name:'小火龍・飛行護目鏡',cost:5,color:'#ff9d47',Icon:Glasses},
 {key:'squirtShades',name:'傑尼龜・傑尼龜隊墨鏡',cost:5,color:'#63b8ff',Icon:Glasses},
 {key:'poster',name:'辦公室霓虹海報',cost:7,color:'#9c7df2',Icon:Frame}
]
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
const goldGifts=['哇是黃金特調！靈感瞬間爆棚！','這杯香氣太頂級了，謝謝老闆！','閃閃發亮的泡泡特調！動力滿滿！']
const empty={coins:0,visits:[],coffee:[],goldCoffee:[],pets:[],drink:false,goldDrink:false,owned:[0],rug:0,hat:false,decor:false,score:0,xp:0,streak:0,lastStreakDay:'',giftDay:'',dailySlots:[null,null,null],accOwned:[],acc:{}}
const today=taipeiDay
function yesterday(dayStr){
 const ms=Date.parse(dayStr+'T00:00:00Z')-86400000
 return new Date(ms).toISOString().slice(0,10)
}
function giftSpot(dayStr){
 let h=0;for(let i=0;i<dayStr.length;i++)h=(h*31+dayStr.charCodeAt(i))%1000
 return [132+(h%216),177+((h>>3)%21)]
}
function initial(progress){
 let data
 try{data=import.meta.env.MODE==='demo'?{}:JSON.parse(localStorage.getItem('cat-office-v1')||'{}')}catch{data={}}
 if(progress)data=progress
 const slots=Array.isArray(data.dailySlots)&&data.dailySlots.length===3?data.dailySlots:[null,data.dailyDisplay??null,null]
 return {...empty,...data,dailySlots:slots,...(data.day!==today()?{day:today(),visits:[],coffee:[],goldCoffee:[],pets:[]}:{}),drink:!!data.drink,goldDrink:!!data.goldDrink}
}
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a))
const level=x=>1+Math.floor(x/10)
const goodies=[['海松綠地毯',0],['莓果紅地毯',3],['星空藍地毯',4],['主管小皇冠',6],['窗邊獎盃',8]]
const moods=['跟隨時段','晴天午後','夕陽黃昏','微雨午後','星空夜班','微雨夜班']
const fmtClock=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')

function Arcade({win,stop,record,sfx,animated=true}){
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
 sfx(ok?'arcadeHit':'arcadeMiss',n)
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
 <div className="arcadeStatus" aria-live="polite">{attempt===5?<>完成！獲得 <CountFlow value={score} animated={animated}/> 顆星</>:<>{text||'準備就緒'} · <CountFlow value={score} animated={animated}/> 分（{attempt}/5）</>}　<span className="record">最高 <CountFlow value={record} animated={animated}/> 分</span></div>
 <button className="primary" autoFocus onClick={press}>{!start?'開始遊戲':attempt===5?'再玩一次':'充電！'}</button>
 <button onClick={stop}>回辦公室</button>
 </div>
}

function PourOver({onGold,stop,animated=true}){
 const [playing,setPlaying]=useState(false),[done,setDone]=useState<'win'|'fail'|''>(''),[progress,setProgress]=useState(0),[holding,setHolding]=useState(false)
 const needle=useRef(null),temp=useRef(18),holdRef=useRef(false),progRef=useRef(0)
 holdRef.current=holding
 useEffect(()=>{
  if(!playing||done)return
  let raf,last=performance.now()
  function step(t){
   const dt=Math.min(.06,(t-last)/1000);last=t
   const delta=holdRef.current?52:-44
   temp.current=clamp(0,temp.current+delta*dt,100)
   if(needle.current)needle.current.style.left=temp.current+'%'
   const inZone=temp.current>=42&&temp.current<=72
   progRef.current=clamp(0,progRef.current+(inZone?dt*52:-dt*14),100)
   setProgress(Math.round(progRef.current))
   if(progRef.current>=100){setDone('win');onGold();return}
   raf=requestAnimationFrame(step)
  }
  raf=requestAnimationFrame(step)
  return()=>cancelAnimationFrame(raf)
 },[playing,done])
 function restart(){temp.current=22;progRef.current=0;setProgress(0);setDone('');setPlaying(true)}
 return <div className="arcade brew">
  <h2><Coffee/>手沖黃金特調</h2>
  <p>按住「注水升溫」讓水溫維持在金色甜區（42°–72°），集滿進度即可將咖啡升級為雙倍獎勵的「黃金特調」！</p>
  <div className="track brewTrack"><span style={{left:'42%',width:'30%'}}/><i ref={needle} style={{left:'22%'}}/></div>
  <div className="xpTrack"><i style={{width:progress+'%'}}/></div>
  <div className="arcadeStatus" aria-live="polite">{done==='win'?'萃取成功！已升級為黃金特調 ★×2':playing?<>萃取進度 <CountFlow value={progress} suffix="%" animated={animated}/> · 按住按鈕維持水溫</>:'點擊下方按鈕開始手沖'}</div>
  {!playing||done?<button className="primary" autoFocus onClick={done==='win'?stop:restart}>{done==='win'?'帶著黃金特調回辦公室':'開始手沖'}</button>
  :<button className="primary" autoFocus onPointerDown={()=>setHolding(true)} onPointerUp={()=>setHolding(false)} onPointerLeave={()=>setHolding(false)} onKeyDown={e=>{if(e.code==='Space'||e.code==='Enter')setHolding(true)}} onKeyUp={()=>setHolding(false)}>按住注水升溫</button>}
  <button onClick={stop}>返回辦公室</button>
 </div>
}

export default function Playroom({rows,select,paused,freeze,busy,now,progress,storeGame}){
 const canvas=useRef(null),hero=useRef({x:240,y:196,dir:0,walk:false}),inputs=useRef(new Set<string>()),dlg=useRef(null)
 const soundRef=useRef<SoundEngine|null>(null)
 const frameRef=useRef(0),celebrateRef=useRef(0),petBurstRef=useRef<{i:number,start:number}|null>(null),customBubbleRef=useRef<{i:number,text:string,until:number}|null>(null)
 const [showActs,show]=useState(false),[target,aim]=useState(4)
 const [g,set]=useState(()=>initial(progress)),[talk,say]=useState(null),[modal,pop]=useState(''),[wide,zoom]=useState(false),[near,nearest]=useState(-1),[hint,setHint]=useState(''),[reduce,reduced]=useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [activeSlot,setActiveSlot]=useState(1)
 // Pomodoro Focus timer state
 const [focusMins,setFocusMins]=useState(25),[focusLeft,setFocusLeft]=useState(0),[focusRun,setFocusRun]=useState(false)
 const state=useRef(null),wasBusy=useRef(false)
 const [shopDate,setShopDate]=useState(()=>shopDay(Date.now())), [shopPage,setShopPage]=useState(0)
 useEffect(()=>{
  soundRef.current=new SoundEngine()
  return()=>{soundRef.current?.dispose()}
 },[])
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
 const sfx=(kind,streak=0)=>soundRef.current?.play(kind,!!g.sound,streak)
 const triggerCelebrate=()=>{if(!quiet)celebrateRef.current=frameRef.current+54}
 const modeIdx=g.mode||0
 const hour=new Date(now).getHours()
 const autoSky=hour>=19||hour<6?'night':hour>=17?'dusk':'day'
 const skyMode=modeIdx===0?autoSky:modeIdx===1||modeIdx===3?'day':modeIdx===2?'dusk':'night'
 const rain=modeIdx===3||modeIdx===5
 const night=skyMode==='night'
 const quiet=paused||reduce

 useEffect(()=>{
  soundRef.current?.setRain(!!(g.rainAudio&&!quiet))
 },[g.rainAudio,quiet])

 const patch=(v)=>set(prev=>{
  const next={...prev,...v}
  if(level(next.xp)>level(prev.xp)){
   soundRef.current?.play('levelup',!!next.sound)
   celebrateRef.current=frameRef.current+62
  }
  return next
 })
 function buyDaily(item){
  if(item.id>shopDate)return
  const owned=g.dailyOwned||[],has=owned.includes(item.id)
  if(!has&&g.coins<item.cost)return
  const slots=[...(g.dailySlots||[null,g.dailyDisplay??null,null])]
  const existingIdx=slots.indexOf(item.id)
  if(existingIdx===activeSlot)slots[activeSlot]=null
  else{
   if(existingIdx>=0)slots[existingIdx]=null
   slots[activeSlot]=item.id
  }
  patch({coins:g.coins-(has?0:item.cost),dailyOwned:has?owned:[...owned,item.id],dailySlots:slots,dailyDisplay:slots[1]})
  sfx('buy')
 }
 function buyAcc(item){
  const owned=g.accOwned||[],has=owned.includes(item.key)
  if(!has&&g.coins<item.cost)return
  const acc={...(g.acc||{})}
  acc[item.key]=!acc[item.key]
  patch({coins:g.coins-(has?0:item.cost),accOwned:has?owned:[...owned,item.key],acc})
  sfx('buy')
 }

 // Pomodoro timer loop
 useEffect(()=>{
  if(!focusRun||focusLeft<=0)return
  const id=setInterval(()=>{
   setFocusLeft(sec=>{
    if(sec<=1){
     setFocusRun(false)
     const reward=focusMins>=50?10:focusMins>=25?5:3
     patch({coins:g.coins+reward,xp:g.xp+reward})
     sfx('focusDone')
     triggerCelebrate()
     if(!quiet)cue(hero.current,4,3)
     setHint(`專注完成！全員歡呼並獲得 ★ +${reward}`)
     return 0
    }
    return sec-1
   })
  },1000)
  return()=>clearInterval(id)
 },[focusRun,focusLeft,focusMins,g.coins,g.xp,quiet])

 useEffect(()=>{if(JSON.stringify(progress)!==JSON.stringify(g))storeGame(g);if(import.meta.env.MODE!=='demo')try{localStorage.setItem('cat-office-v1',JSON.stringify(g))}catch{}},[g])
 useEffect(()=>{if(g.day!==today())patch({day:today(),visits:[],coffee:[],goldCoffee:[],pets:[]})},[now])
 useEffect(()=>{if(hint){let id=setTimeout(()=>setHint(''),4500);return()=>clearTimeout(id)}},[hint])
 useEffect(()=>{if(modal){inputs.current.clear();dlg.current?.showModal()}},[modal])

 function perform(k,who=target){
 if(quiet)return
 cue(hero.current,who,k);sfx(k===0?'star':'tap')
 }
 function petBuddy(i){
  const pets=g.pets||[],first=!pets.includes(i),money=first?1:0
  if(first)patch({coins:g.coins+money,xp:g.xp+money,pets:[...pets,i]})
  petBurstRef.current={i,start:frameRef.current}
  customBubbleRef.current={i,text:petLines[i],until:frameRef.current+42}
  if(!quiet){cue(hero.current,i,3);hero.current.pose.pair=true}
  sfx('pet')
  setHint(first?`摸摸${friends[i]}的頭，獲得 ★ +1！`:`${friends[i]}開心地蹭了蹭你！`)
 }
 function collectGift(){
  if(g.giftDay===today())return
  patch({giftDay:today(),coins:g.coins+2,xp:g.xp+2})
  sfx('gift');triggerCelebrate()
  if(!quiet)cue(hero.current,3,3)
  setHint('打開每日驚喜禮盒！獲得 ★ +2')
 }
 function arrive(i){
 if(i===3){pop('arcade');sfx('tap');return}
 if(i===4){
 if(!quiet)cue(hero.current,3,1);if(!g.drink){patch({drink:true,goldDrink:false});sfx('coffee')}
 setHint(g.drink?(g.goldDrink?'手上已經有黃金特調了，快送給夥伴！':'拿到熱咖啡！可直接送出，或點「手沖特調」升級雙倍獎勵。'):'拿到熱咖啡！點選一位夥伴送出。');return
 }
 const first=!g.visits.includes(i),gift=g.drink&&!g.coffee.includes(i),isGold=gift&&g.goldDrink
 const completeAll=first&&g.visits.length===2
 const money=(first?1:0)+(gift?(isGold?4:2):0)+(completeAll?3:0)
 let nextStreak=g.streak||0,lastDay=g.lastStreakDay||''
 if(completeAll){
  nextStreak=lastDay===yesterday(today())?nextStreak+1:lastDay===today()?nextStreak:1
  lastDay=today()
  triggerCelebrate()
 }
 patch({
  coins:g.coins+money,xp:g.xp+money,
  visits:first?[...g.visits,i]:g.visits,
  drink:g.drink&&!gift,goldDrink:g.goldDrink&&!gift,
  coffee:gift?[...g.coffee,i]:g.coffee,
  goldCoffee:isGold?[...(g.goldCoffee||[]),i]:(g.goldCoffee||[]),
  streak:nextStreak,lastStreakDay:lastDay
 })
 if(!quiet){cue(hero.current,i,gift?5:first?1:0);hero.current.pose.pair=true}
 if(isGold)triggerCelebrate()
 say({i,gift,isGold,money,repeat:g.drink&&!gift});sfx(isGold?'gold':money>0?'star':'tap')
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
 const giftPos=g.giftDay!==today()?giftSpot(today()):null
 state.current={g,rows,talk,night,skyMode,rain,quiet,modal,arrive,visit,wide,perform,petBuddy,collectGift,giftPos,focusRun}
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
 if(!s.quiet)soundRef.current?.play('step',!!s.g.sound)
 }
 if(s.giftPos&&Math.hypot(h.x-s.giftPos[0],h.y-s.giftPos[1])<20)s.collectGift()
 let close=-1,best=34
 targets.forEach(([x,y],i)=>{let d=Math.hypot(h.x-x,h.y-y);if(d<best){close=i;best=d}})
 h.near=close;nearest(close)
 if(!s.quiet||prev!==s||h.walk||h.to){
 if(!s.quiet){f+=dt*16;frameRef.current=f;h.clock=f/16;if(h.walk)h.stride=(h.stride||0)+Math.min(speed,dist||speed)}else h.pose=null
 // Compute subtle contextual status bubbles (at most 1 ambient bubble at a time to stay clean)
 const bubbles:[string|null,string|null,string|null]=[null,null,null]
 if(!s.quiet){
  const cb=customBubbleRef.current
  if(cb&&f<cb.until)bubbles[cb.i]=cb.text
  else if(s.focusRun&&Math.floor(f/90)%2===0){
   const bi=Math.floor(f/180)%3
   bubbles[bi]=['專心中…','程式碼跑起來！','保持節奏！'][bi]
  }else if(Math.floor(f/75)%3===0){
   const bi=Math.floor(f/225)%3
   const row=s.rows[bi]
   if(!row.issue&&row.lo?.left<=15)bubbles[bi]='快沒電了！'
   else if(row.live)bubbles[bi]=['編譯中…','思考架構…','除錯中！'][bi]
   else if(!row.issue&&row.lo?.left>=85)bubbles[bi]='電力滿滿！'
  }
 }
 draw({
  f:s.quiet?0:f,night:s.night,skyMode:s.skyMode,rain:s.rain,
  rug:s.g.rug,decor:s.g.decor,dailyDisplay:s.g.dailyDisplay,dailySlots:s.g.dailySlots,
  poster:!!s.g.acc?.poster,acc:s.g.acc,
  hat:s.g.hat,visits:s.g.visits,coffee:s.g.coffee,goldCoffee:s.g.goldCoffee||[],
  drink:s.g.drink,goldDrink:s.g.goldDrink,hero:h,
  live:s.rows.map(x=>x.live),low:s.rows.map(x=>!x.issue&&x.lo?.left<=15),
  happy:s.talk?.i,petBurst:petBurstRef.current,giftPos:s.giftPos,
  bubbles,focusActive:s.focusRun,celebrateUntil:celebrateRef.current
 })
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
 else if(k==='f'&&h.near>=0&&h.near<3&&!e.repeat){e.preventDefault();state.current.petBuddy(h.near)}
 }
 const up=e=>{keys.delete(e.key.toLowerCase());if(!keys.size&&!h.to)h.dir=0},blur=()=>keys.clear()
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
 return()=>{alive=false;surface.removeEventListener("spritesready",refreshSprites);clearTimeout(timer);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);motion.removeEventListener('change',change)}
 },[])
 const buddy=talk&&rows[talk.i]
 const amount=x=>statsText(x)
 function buy(i,cost){
 let owned=g.owned.includes(i)
 if(!owned&&g.coins<cost)return
 patch({coins:g.coins-(owned?0:cost),owned:owned?g.owned:[...g.owned,i],...(i<3?{rug:i}:i===3?{hat:!g.hat}:{decor:!g.decor})});sfx('buy')
 }
 const MoodIcon=rain?CloudRain:skyMode==='dusk'?Sunset:night?Moon:Sun
 const action=(label,Icon,fn,active=false,extra='')=><button type="button" className={'action '+extra+(active?' chosen':'')} title={label} aria-label={label} onClick={fn}><Icon/></button>
 return <div className={'game '+(paused?'paused ':'')+(wide?'bigroom':'')}>
 <div className="gamehud">
 <button className="level" onClick={()=>pop('quest')} title="查看每日任務"><span>Lv. <CountFlow value={level(g.xp)} animated={!quiet}/></span><span>皮卡丘老闆</span><b><i style={{width:g.xp%10*10+'%'}}/></b></button>
 <button className={'quest'+(g.visits.length===3?' done':'')} onClick={()=>pop('quest')}><Footprints/>今日巡桌 {g.visits.length}/3</button>
 {(g.streak||0)>0&&<span className="streakPill hide-sm" title="連續完成巡桌天數"><Flame/><CountFlow value={g.streak} animated={!quiet}/></span>}
 {g.drink&&<span className={'holding'+(g.goldDrink?' gold':'')} title={g.goldDrink?'黃金特調：送出雙倍獎勵！':'已拿咖啡，點選夥伴送出'}><Coffee/>{g.goldDrink?'黃金特調':'持杯中'}</span>}
 {focusLeft>0&&<button className={'focusChip'+(focusRun?' active':'')} onClick={()=>pop('focus')} title="查看番茄鐘專注"><Timer/><ClockFlow sec={focusLeft} animated={!quiet}/></button>}
 <button className="wallet" title="開啟裝飾店" onClick={openShop}><Star fill="#ffc342"/><CountFlow value={g.coins} animated={!quiet}/></button>
 {action('番茄鐘專注模式',Timer,()=>pop('focus'),focusRun,'hide-xs')}
 {action('裝飾店',Palette,openShop,false,hasNewDaily?'hasNew':'')}
 {action(moods[modeIdx]+'，切換天氣與光線',MoodIcon,()=>{let mode=(modeIdx+1)%moods.length;patch({mode});setHint(moods[mode])})}
 {action(g.rainAudio?'關閉雨聲白噪音':'開啟雨聲白噪音',CloudRain,()=>patch({rainAudio:!g.rainAudio}),!!g.rainAudio,'hide-sm')}
 {action(g.sound?'關閉音效':'開啟音效',g.sound?Volume2:VolumeX,()=>patch({sound:!g.sound}),g.sound,'hide-sm')}
 {action(paused?'播放動畫':'暫停動畫',paused?Play:Pause,freeze,paused,'freeze')}
 {action(wide?'縮小辦公室':'放大辦公室',wide?Minimize2:Maximize2,()=>zoom(!wide))}
 </div>
 <div className="map">
 {talk?.money>0&&!quiet&&<div key={g.xp} className="starsEarned" style={{left:targets[talk.i][0]/4.8+'%'}}>★ +{talk.money}</div>}
 <canvas ref={canvas} aria-label="皮卡丘的辦公室，點地板走動，點妙蛙種子、小火龍或傑尼龜互動" onClick={e=>{let b=e.currentTarget.getBoundingClientRect();let x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*216/b.height,h=hero.current;if(giftPos&&Math.hypot(x-giftPos[0],y-giftPos[1])<18){walk(giftPos[0],giftPos[1]);return}if(!quiet&&Math.abs(x-h.x)<17&&y<h.y+2&&y>h.y-42){perform(0,3);return}walk(x,y)}}/>
 {targets.map(([x],i)=><button key={i} className={'hot '+(i>2?'object':'')+(near===i?' nearTarget':'')} style={{left:(i===3?25:i===4?455:x)/4.8+'%'}} aria-label={i<3?'拜訪'+friends[i]+' '+rows[i].title+' '+statsText(rows[i]):i===3?'玩街機':'取咖啡'} title={i===3?'節奏充電站（點此或按 E）':i===4?'拿一杯熱咖啡（點此或按 E）':undefined} onClick={()=>visit(i)}>
 {i<3?<Gauges row={rows[i]} near={near===i}/>:i===3?<Gamepad2/>:<Coffee/>}</button>)}
 </div>
 <div className="gaugeKey">體力為本週剩餘額度 · 法力為五小時剩餘額度{rows.some(r=>vitals(r)[1].fallback)&&<span>* Claude 未提供五小時額度，法力預設為滿值</span>}</div>
 <div className="gamebar" aria-live="polite">
 <button className="posesToggle" aria-expanded={showActs} onClick={()=>show(!showActs)}><Sparkles/>動作</button>
 {talk?<><span className="friend"><i className="buddyDot" style={{background:buddyColors[talk.i]}}/>{friends[talk.i]} · {jobs[talk.i]}</span><span>{talk.gift?(talk.isGold?goldGifts[talk.i]:gifts[talk.i]):talk.repeat?'我喝過了，送給其他夥伴吧！':amount(buddy)} {talk.money>0&&<b>★ +{talk.money}</b>}</span><button onClick={()=>petBuddy(talk.i)} title="摸頭鼓勵（快捷鍵 F）"><Heart/>摸頭</button><button onClick={()=>select(talk.i)}>看額度<ChevronRight/></button>{action('結束對話',X,()=>say(null))}</>:<>
 <span className="tips">{hint||(g.drink?(g.goldDrink?'拿著黃金特調，送給夥伴可獲得雙倍星星！':'拿著咖啡，可送給夥伴或點「手沖特調」升級。'):giftPos?'地板上出現每日驚喜禮盒！走過去打開吧。':g.visits.length===3?'三站都巡完了！試試街機或番茄鐘專注模式。':'點夥伴巡桌，或用 WASD 移動、E 互動、F 摸頭。')}</span>
 {near>=0&&<button className="near" onClick={()=>visit(near)}>互動 E</button>}
 {g.drink&&!g.goldDrink&&<button className="brewBtn" onClick={()=>pop('brew')}><Sparkles/>手沖特調</button>}
 <button onClick={()=>visit(3)}><Gamepad2/>街機</button><button onClick={()=>visit(4)}><Coffee/>{g.drink?'已取杯':'取咖啡'}</button>
 </>}
 </div>
 {showActs&&<div className="poseBar" role="group" aria-label="角色動作">
 <label>表演者<select value={target} onChange={e=>aim(+e.target.value)}>{[...friends,'皮卡丘','全員'].map((a,i)=><option key={i} value={i}>{a}</option>)}</select></label>
 {quiet?<span>{reduce?'系統已啟用減少動態效果':'請先恢復播放動畫'}</span>:acts.map((label,k)=><button key={k} onClick={()=>perform(k)}><kbd>{(k+1)%10}</kbd>{k===0&&target!==4?special[target]:label}</button>)}
 </div>}
 {wide&&<div className="widequota">{rows.map(x=><button key={x.i} onClick={()=>select(x.i)}>{x.title}　{statsText(x)}</button>)}</div>}
 {modal&&<dialog aria-label="辦公室互動" ref={dlg} onCancel={()=>pop('')} onClick={e=>{if(e.target===dlg.current)pop('')}}><button className="close" aria-label="關閉遊戲面板" onClick={()=>pop('')}><X/></button>
 {modal==='arcade'?<Arcade record={g.score} sfx={sfx} animated={!quiet} stop={()=>pop('')} win={score=>{if(!quiet)cue(hero.current,3,3);patch({xp:g.xp+score,coins:g.coins+score,score:Math.max(score,g.score)});sfx('star')}}/>
 :modal==='brew'?<PourOver animated={!quiet} stop={()=>pop('')} onGold={()=>{patch({goldDrink:true});sfx('gold');triggerCelebrate()}}/>
 :modal==='focus'?<div className="focusModal">
  <h2><Timer/>番茄鐘專注模式</h2>
  <p>開啟後全員進入專注寫程式狀態，結束時放煙火並獲得星星獎勵。</p>
  <div className="focusClock"><ClockFlow sec={focusLeft||focusMins*60} animated={!quiet}/></div>
  <div className="segmented focusPresets" role="group" aria-label="專注時長">
   {[[15,'15 分 · ★+3'],[25,'25 分 · ★+5'],[50,'50 分 · ★+10']].map(([m,l])=><button key={m as number} disabled={focusRun} className={focusMins===m?'on':''} onClick={()=>{setFocusMins(m as number);setFocusLeft(0)}}>{l}</button>)}
  </div>
  <div className="tools focusActions">
   {!focusRun?<button className="primary" onClick={()=>{if(!focusLeft)setFocusLeft(focusMins*60);setFocusRun(true);sfx('tap');pop('')}}>{focusLeft>0?'繼續專注':'開始專注'}</button>
   :<button onClick={()=>setFocusRun(false)}>暫停計時</button>}
   {focusLeft>0&&<button onClick={()=>{setFocusRun(false);setFocusLeft(0)}}>重設</button>}
  </div>
 </div>
 :modal==='quest'?<>
 <h2>每日任務</h2>
 <div className="questProgress">
  <div className="line"><strong>Lv. <CountFlow value={level(g.xp)} animated={!quiet}/> 皮卡丘老闆</strong><small>累積 <CountFlow value={g.xp} animated={!quiet}/> 星 · 再 <CountFlow value={10-g.xp%10} animated={!quiet}/> 星升級{(g.streak||0)>0?<> · 🔥 <CountFlow value={g.streak} animated={!quiet}/> 天連勝</>:''}</small></div>
  <div className="xpTrack"><i style={{width:g.xp%10*10+'%'}}/></div>
 </div>
 <p>初訪 1 星（三站全到 +3 星）、送咖啡 2 星（黃金特調 4 星）、每日首次摸頭 1 星、地板驚喜禮盒 2 星。</p>
 {friends.map((n,i)=><div className="setting" key={i}>
  <span className="questBuddy"><i className="buddyDot" style={{background:buddyColors[i]}}/><strong>{n}</strong><small>{jobs[i]}</small></span>
  <span className="questTags">
   <span className={'qtag'+(g.visits.includes(i)?' ok':'')}>{g.visits.includes(i)&&<Check/>}{g.visits.includes(i)?'已拜訪':'未拜訪'}</span>
   <span className={'qtag'+(g.coffee.includes(i)?' ok':'')}>{g.coffee.includes(i)&&<Check/>}{g.coffee.includes(i)?((g.goldCoffee||[]).includes(i)?'黃金特調':'已送達'):'待送咖啡'}</span>
   <span className={'qtag'+((g.pets||[]).includes(i)?' ok':'')}>{(g.pets||[]).includes(i)&&<Check/>}{(g.pets||[]).includes(i)?'已鼓勵':'摸頭'}</span>
  </span>
 </div>)}
 <div className="setting"><span className="questBuddy"><Gift/><strong>每日地板禮盒</strong></span><span className={'qtag'+(g.giftDay===today()?' ok':'')}>{g.giftDay===today()?'已領取':'待尋找'}</span></div>
 <p>台北時間午夜更新。遊戲獎勵不影響服務額度。</p>
 <button className="primary" onClick={openShop}><Palette/>逛裝飾店</button></>:<>
 <h2>裝飾店 · ★ <CountFlow value={g.coins} animated={!quiet}/></h2><p>巡桌、送咖啡、摸頭、開禮盒、街機或番茄鐘都能賺星星。</p>
 <section className="daily-decor" aria-label="每日新品">
  <div className="line"><h3>每日新品</h3><div className="segmented slotPicker" role="group" aria-label="擺放窗台位置">{slotLabels.map((lbl,idx)=><button key={lbl} className={activeSlot===idx?'on':''} onClick={()=>setActiveSlot(idx)}>{lbl}</button>)}</div></div>
  <p>台灣時間每天午夜上架一件，可自由擺放在左／中／右三個窗台。</p>
  {daily.map(item=>{
   const owned=(g.dailyOwned||[]).includes(item.id),slots=g.dailySlots||[null,g.dailyDisplay??null,null],placedIdx=slots.indexOf(item.id),Icon=dailyIcons[item.kind]||Sparkles
   return <div className="daily-row" data-daily-id={item.id} key={item.id}>
    <span className="shopItem">
     <i className="swatch" style={{background:`linear-gradient(135deg,${item.color},${item.light})`}}><Icon/></i>
     <span><strong>{item.name}</strong><small>{item.id===shopDate?'今日上架 · ':''}{item.date}{placedIdx>=0?' · 已擺'+slotLabels[placedIdx]:''}</small></span>
    </span>
    <button className={placedIdx===activeSlot?'activeBtn':''} disabled={!owned&&g.coins<item.cost} onClick={()=>buyDaily(item)}>{owned?(placedIdx===activeSlot?'收起':'擺'+slotLabels[activeSlot]):'解鎖 ★ '+item.cost}</button>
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
 })}
 <section className="acc-shop" aria-label="夥伴配件與牆飾">
  <h3>夥伴配件與牆飾</h3>
  {accCatalog.map(item=>{
   const owned=(g.accOwned||[]).includes(item.key),wear=!!g.acc?.[item.key],Icon=item.Icon
   return <div className="acc-row" key={item.key}>
    <span className="shopItem">
     <i className="swatch" style={{background:item.color}}><Icon/></i>
     <span><strong>{item.name}</strong></span>
    </span>
    <button className={wear?'activeBtn':''} disabled={!owned&&g.coins<item.cost} onClick={()=>buyAcc(item)}>{owned?(wear?'卸下':'配戴'):'解鎖 ★ '+item.cost}</button>
   </div>
  })}
 </section>
 </>}
 </dialog>}
 </div>
}
