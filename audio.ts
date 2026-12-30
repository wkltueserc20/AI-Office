// Lightweight 8-bit Web Audio synthesizer + procedural rain ambience (offline, zero assets).
export type SfxKind='step'|'tap'|'coffee'|'gold'|'star'|'pet'|'buy'|'arcadeHit'|'arcadeMiss'|'levelup'|'gift'|'focusDone'

export class SoundEngine{
 private ctx:AudioContext|null=null
 private rainNode:{src:AudioBufferSourceNode,gain:GainNode}|null=null
 private lastStep=0

 private ensure():AudioContext|null{
  try{
   const c=this.ctx||=new AudioContext()
   if(c.state==='suspended')c.resume().catch(()=>{})
   return c
  }catch{return null}
 }

 private tone(c:AudioContext,freq:number,start:number,dur:number,type:OscillatorType='triangle',vol=.045,endFreq?:number){
  const o=c.createOscillator(),g=c.createGain()
  o.type=type
  o.frequency.setValueAtTime(freq,start)
  if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,start+dur)
  g.gain.setValueAtTime(0.0001,start)
  g.gain.linearRampToValueAtTime(vol,start+0.012)
  g.gain.exponentialRampToValueAtTime(0.0001,start+dur)
  o.connect(g);g.connect(c.destination)
  o.start(start);o.stop(start+dur+0.02)
 }

 play(kind:SfxKind,enabled:boolean,streak=0){
  if(!enabled)return
  const c=this.ensure();if(!c)return
  const t=c.currentTime
  switch(kind){
   case 'step':{
    if(performance.now()-this.lastStep<210)return
    this.lastStep=performance.now()
    this.tone(c,180+Math.random()*45,t,0.045,'triangle',0.018,120)
    break
   }
   case 'tap':
    this.tone(c,392,t,0.11,'triangle',0.036,440)
    break
   case 'coffee':
    [330,392,494,587].forEach((f,i)=>this.tone(c,f,t+i*.055,0.13,'sine',0.035))
    break
   case 'gold':
    [523,659,784,1046,1318].forEach((f,i)=>this.tone(c,f,t+i*.06,0.18,'triangle',0.048))
    break
   case 'star':
    [523,659,784].forEach((f,i)=>this.tone(c,f,t+i*.07,0.16,'triangle',0.045))
    break
   case 'pet':
    this.tone(c,587,t,0.09,'sine',0.042,740)
    this.tone(c,740,t+0.09,0.13,'sine',0.045,880)
    break
   case 'buy':
    this.tone(c,659,t,0.08,'square',0.024)
    this.tone(c,988,t+0.075,0.17,'triangle',0.046)
    break
   case 'arcadeHit':{
    const base=440*Math.pow(1.12,Math.min(6,streak))
    this.tone(c,base,t,0.08,'square',0.025)
    this.tone(c,base*1.5,t+0.06,0.14,'triangle',0.045)
    break
   }
   case 'arcadeMiss':
    this.tone(c,210,t,0.16,'sawtooth',0.025,130)
    break
   case 'gift':
    [587,740,880,1175].forEach((f,i)=>this.tone(c,f,t+i*.065,0.18,'triangle',0.046))
    break
   case 'levelup':
   case 'focusDone':
    [523,659,784,1047,784,1047].forEach((f,i)=>this.tone(c,f,t+i*.085,i===5?0.34:0.15,'triangle',0.05))
    break
  }
 }

 setRain(active:boolean){
  if(!active){
   if(this.rainNode&&this.ctx){
    const {src,gain}=this.rainNode
    this.rainNode=null
    try{
     gain.gain.setTargetAtTime(0.0001,this.ctx.currentTime,0.18)
     setTimeout(()=>{try{src.stop();src.disconnect()}catch{}},500)
    }catch{}
   }
   return
  }
  if(this.rainNode)return
  const c=this.ensure();if(!c)return
  try{
   const len=c.sampleRate*3
   const buf=c.createBuffer(1,len,c.sampleRate)
   const ch=buf.getChannelData(0)
   // Soft pink-ish noise for gentle cozy rain
   let b0=0,b1=0,b2=0
   for(let i=0;i<len;i++){
    const w=Math.random()*2-1
    b0=0.997*b0+w*0.029
    b1=0.985*b1+w*0.032
    b2=0.950*b2+w*0.048
    ch[i]=(b0+b1+b2+w*0.02)*0.45
   }
   const src=c.createBufferSource()
   src.buffer=buf;src.loop=true
   const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=380
   const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2100
   const gain=c.createGain()
   gain.gain.setValueAtTime(0.0001,c.currentTime)
   gain.gain.linearRampToValueAtTime(0.055,c.currentTime+0.7)
   src.connect(hp);hp.connect(lp);lp.connect(gain);gain.connect(c.destination)
   src.start()
   this.rainNode={src,gain}
  }catch{}
 }

 dispose(){
  this.setRain(false)
  try{this.ctx?.close()}catch{}
  this.ctx=null
 }
}
