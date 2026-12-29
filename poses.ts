const tau=Math.PI*2
export const acts=['招牌絕活','打招呼','打哈欠','歡呼','打瞌睡','喝咖啡','打字','嚇一跳','踏步','思考']
export const special=['飛葉旋舞','火花吐息','泡泡派對','電光閃閃']
export function cue(h,target,kind){
 h.pose={target,kind,start:h.clock||0}
}
// Per character: 16 expressions then four six-frame sequences.
const repeat=(base,count)=>Array.from({length:count},(_,j)=>base+j%6)
const clips=[
 [3,11,11,2,2,8,8,8,12,9,0],
 [0,3,2,2,9,2,2,9,0],
 [0,1,13,13,13,15,12,12,0],
 [0,...repeat(28,12),9,9,0],
 [13,13,14,...repeat(34,6),15,15,1],
 [3,7,7,7,7,7,7,9,0],
 [4,...repeat(22,18),5,4],
 [3,10,10,10,11,11,3,9,0],
 repeat(16,18),
 [0,3,6,6,6,6,6,3,0]
]
function motion(h,i,f){
 const t=f/16,act=h.pose,age=t-(act?.start||0)
 const manual=act&&(act.target===i||act.target===4||(i===3&&act.pair))&&age>=0&&age<2.65
 const cycle=(t+[1,9,15,5][i])%45
 const kind=manual?(act.pair&&i===3?1:act.kind):[0,1,2,5,3,4,9,8,7][Math.floor(cycle/5)]
 const u=(manual?age:cycle%5)/2.65
 const v=!f||u>=1||(h.walk&&i===3)?0:Math.min(1,Math.sin(Math.PI*u)*3)
 return {kind,u,v,manual,wave:kind===1?v:0,show:kind===0?v:0,
 cheer:kind===3?v:0,sleep:kind===4?v:0,t}
}
export function frame(h,i,f,live,drink=false){
 if(!f)return drink?7:0
 const {kind,u,v,manual}=motion(h,i,f)
 if(i===3&&h.walk)return 16+Math.floor((h.stride||0)/12)%6
 if(live&&!manual&&(!v||![0,1,3,5].includes(kind)))return 22+Math.floor(f/2.6)%6
 if(drink&&!manual)return 7
 if(!v)return (f+i*19)%53<2?1:0
 const clip=clips[kind]
 return clip[Math.floor(u*clip.length)]
}
export function effects(c,x,y,i,h,f,flip){
 const {t,u,kind,v,show,cheer,sleep,wave}=motion(h,i,f)
 if(!f)return
 c.save();c.translate(x,y);c.scale(flip?-1:1,1)
 function dot(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function glint(x,y,color){dot(x-2,y,5,1,color);dot(x,y-2,1,5,color);dot(x,y,1,1,'#fffed9')}
 if(show){
 c.globalAlpha=show
 for(let j=0;j<6;j++){
 const s=(u*2+j/6)%1
 if(i===0){
 let a=s*tau,b=Math.cos(a)*32,d=Math.sin(a)*11-28-11*s
 c.save();c.translate(b,d);c.rotate(a*2);dot(-4,-1,8,3,'#245c42');dot(-2,-2,6,3,'#6ac446');dot(-1,-1,5,1,'#ecff89');c.restore()
 if(j%2===0)glint(b*.7,d-3,'#b8ff8a')
 }else if(i===1){
 let a=19+s*28,b=-33-12*s+Math.sin(s*9+t*5)*1.8
 let w=Math.round(2.7*Math.sin(s*Math.PI)+1)
 dot(a-w,b-w+1,w*2+1,w*2-1,'#dc3522');dot(a-w+1,b-w,w*2-1,w*2,'#fb531e')
 dot(a-w+1,b-w+1,w*2-1,w*2-2,'#ffae22');dot(a-w+1,b-1,w,2,'#fff49b');dot(a+2,b-w-2,1,2,'#ffac22')
 if(j%2)dot(a,b-w-4,2,1,'#ffed6b')
 if(j%2===0)glint(-23+Math.sin(t*5+j)*5,-44-9*s,'#ffbe32')
 }else if(i===2){
 let a=21+20*s+Math.sin(11*s)*3,d=-31-15*s,w=Math.round(2+s*2)
 c.beginPath();c.arc(a,d,w,0,tau);c.fillStyle='#67daf6aa';c.fill();c.strokeStyle='#ecffff';c.lineWidth=.85;c.stroke();dot(a-1,d-w+1,2,1,'white')
 if(j%3===0)dot(a+1,d+w-2,1,1,'#d4f8ff')
 }else{
 const a=j*tau/6+t*.4,k=21+Math.sin(j+t*9)*2
 c.save();c.translate(k*Math.cos(a),-21+k*Math.sin(a));c.rotate(a)
 for(const w of [2.7,1]){c.beginPath();c.moveTo(-2,0);c.lineTo(4,2);c.lineTo(3,-2);c.lineTo(10,0);c.strokeStyle=w===1?'#fffccb':'#ffb725';c.lineWidth=w;c.stroke()}c.restore()
 if(j%2===0)glint((k+4)*Math.cos(a+.3),-21+(k+4)*Math.sin(a+.3),'#fff4a6')
 }
 }}
 if(cheer||wave){
 c.globalAlpha=Math.max(cheer,wave)
 for(let j=0;j<(cheer?6:2);j++){
 let d=(u*1.7+j*.36)%1
 glint((i===3?16:24)*(j%2?-1:1)+Math.sin(t*5+j)*4,-18-25*d,'#ffd03c')
 }}
 if(sleep){
 c.globalAlpha=sleep
 for(let j=0;j<2;j++){let a=i===3?16:24,b=-39-((t*7+j*7)%14);dot(a,b,5,1,'#273451');dot(a,b+4,5,1,'#273451')
 for(let k=1;k<4;k++)dot(a+4-k,b+k,1,1,'#273451')}
 }
 if(v&&kind===7){
 c.globalAlpha=v
 const a=i===3?14:22
 dot(a,-46,3,7,'#e84845');dot(a+1,-45,1,4,'#fff4d8');dot(a,-37,3,3,'#e84845')
 }
 if(v&&kind===9){
 c.globalAlpha=v*.92
 const bx=i===3?15:23,by=-46+Math.sin(t*5)*1.5
 dot(bx-5,by-3,13,7,'#38283b');dot(bx-4,by-2,11,5,'#fff9e6')
 for(let j=0;j<3;j++)dot(bx-2+j*3,by,2,2,Math.floor(t*4)%3===j?'#199879':'#9ea8b2')
 }
 c.restore()
}
