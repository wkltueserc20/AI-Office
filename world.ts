import {frame,effects} from './poses'
import {dailyItem} from './daily-decor'
import atlas from './sprites/team.png?inline'
import leaf from './sprites/team/bulbasaur/00-idle.png?inline'
import fire from './sprites/team/charmander/00-idle.png?inline'
import water from './sprites/team/squirtle/00-idle.png?inline'
import boss from './sprites/team/pikachu/00-idle.png?inline'
// Keep decoded images across route changes, even if portable files are cleaned up.
const load=(src:string)=>{const image=new Image();image.src=src;return image}
const img=load(atlas)
const standby=[leaf,fire,water,boss].map(load)
const decoded=img.decode().then(()=>true,async()=>{
 await Promise.allSettled(standby.map(image=>image.decode()))
 return false
})
// Pixel-grid studio. Scenery is cached separately from the moving sprites.
export const desks=[86,240,394]
export const targets=[[86,164],[240,164],[394,164],[61,181],[418,181]]
export function world(canvas){
 const base=document.createElement('canvas')
 base.width=480;base.height=216
 const scale=3
 canvas.width=480*scale;canvas.height=216*scale
 let look=1
 const ready=()=>{
 canvas.dataset.ready='true'
 canvas.dataset.sprites=img.naturalWidth?'animated':'standby'
 canvas.dispatchEvent(new Event('spritesready'))
 }
 decoded.then(ready)
 canvas.oncontextrestored=ready
 let c=base.getContext('2d'),seed=421
 const ink='#38283b',wood='#9a5038',cream='#fff1c5',pine='#205749',black='#212336',gold='#ffcb56'
 function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function box(x,y,w,h,col,edge=ink){r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,col)}
 function soft(x,y,w,h,col,d=2){r(x+d,y,w-2*d,h,col);r(x,y+d,w,h-2*d,col);if(d>1)r(x+1,y+1,w-2,h-2,col)}
 function oval(x,y,w,h,col){for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/h/h));r(x-a,y+j,2*a+1,1,col)}}
 function line(x,y,u,v,col,w=1){let n=Math.max(1,Math.abs(x-u),Math.abs(y-v));for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)}
 function shine(x,y,color){r(x-2,y,5,1,color);r(x,y-2,1,5,color)}
 function heart(x,y,col='#fd6055'){for(let [i,s] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries())for(let j=0;j<7;j++)if(s[j]==='1')r(x+j-3,y+i,1,1,col)}
 function plant(x,y,k=1,hanging=false){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let i=0;i<10;i++){
 let a=rand(19)-9,b=(hanging?1:-1)*(rand(13)+5)
 line(0,-4,a,b,pine,2);oval(a,b,3,4,pine);oval(a,b-1,2,3,['#58a360','#94bd53','#42805a'][i%3]);r(a-1,b-3,2,2,'#bace63')
 }
 box(-6,-7,13,8,'#c55d40');r(-5,-6,8,5,'#f38b58');box(-7,-9,15,4,'#ffb05a');r(-4,-4,2,3,'#ffd388')
 c.restore()
 }
 function books(x,y,n){
 for(let i=0;i<n;i++){let h=rand(8)+8;box(x+i*4,y-h,5,h,['#589489','#ec714a','#ffb74f','#528092','#f1c490'][i%5]);r(x+i*4+1,y-h+3,3,1,cream)}
 }
 function shelf(x,y,w){box(x,y,w,5,wood);r(x+1,y+1,w-2,1,'#f3af66');for(let u of [x+3,x+w-7])box(u,y+4,4,5,wood)}
 function sky(x,skyMode,rain){
 c.save();c.translate(x,0)
 box(-6,4,132,80,wood);box(-4,6,128,75,'#ffce87')
 const night=skyMode==='night',dusk=skyMode==='dusk'
 const p=night
  ?(rain?['#212645','#323b66','#4b557e','#6e7594']:['#292957','#42458b','#7868a3','#b2869d'])
  :dusk?['#563f73','#9d5776','#e28466','#ffce85']
  :rain?['#5b7c92','#7b9aad','#9fb8c4','#c9d8dc']
  :['#68c3d6','#89dce1','#bdebdc','#ffe9b4']
 for(let i=0;i<4;i++)r(0,8+i*17,120,17,p[i])
 if(night){
  if(!rain){for(let i=0;i<30;i++)r(rand(120),9+rand(40),1,1,cream);oval(91,23,9,9,'#fff6ad');oval(94,21,7,7,p[0])}
  else{oval(91,23,8,8,'#e8e6c888');oval(94,21,6,6,p[0])}
 }else if(dusk){
  oval(88,43,11,11,'#fff2a8');oval(88,43,15,15,'#ffbe6e44')
  for(let j=0;j<3;j++){let a=rand(76),b=15+rand(20);soft(a,b,32,4,'#ffd8a8aa');soft(a+6,b-3,16,5,'#ffe6bfbb')}
 }else{
  for(let j=0;j<4;j++){let a=rand(81),b=17+rand(25);soft(a,b,34,4,rain?'#d3dfe6':'#fffae2');soft(a+5,b-4,18,7,rain?'#dce6ec':'#fffce8');soft(a+10,b-7,10,4,rain?'#e5edf2':'#fffce8')}
 }
 for(let j=0;j<120;j++){
 let y=Math.round(45+7*Math.sin((j+x)*.08)+3*Math.sin(.23*j))
 r(j,y,1,75-y,night?'#494976':dusk?'#7d5370':rain?'#64808e':'#72a9a0')
 }
 for(let i=0;i<12;i++){
 let h=rand(19)+10;r(i*10,72-h,10,h,night?'#34395f':dusk?'#5a3c58':rain?'#486470':'#498784')
 for(let u=0;u<2;u++)for(let j=0;j<h-6;j+=5)r(i*10+2+u*4,75-h+j,2,2,(night||dusk)&&rand(3)?gold:rain?'#9fb8c2':'#93bbb0')
 }
 for(let i=0;i<28;i++){let a=rand(114)+3,b=63+rand(10);oval(a,b,5,5,night?'#1e4555':dusk?'#3e4652':rain?'#2f625c':'#368567');oval(a-1,b-2,4,3,night?'#275361':dusk?'#695b59':rain?'#5a8a78':'#7db55b')}
 for(let a of [0,39,78,117]){r(a,8,3,70,wood);r(a,9,1,67,'#ffcf87')}
 r(0,31,120,3,wood);r(0,31,120,1,'#ffd289')
 shelf(-8,76,136)
 c.restore()
 }
 function desk(x,i,live=false,hasCoffee=false,hasGold=false,f=0){
 c.save();c.translate(x,0)
 oval(0,136,55,7,'#5c2d2e77')
 for(let u of [-45,27]){
 box(u,114,19,23,'#774033');box(u+2,116,15,17,'#ba6740')
 for(let y of [117,125]){box(u+2,y,15,8,'#d07b47','#763f34');r(u+7,y+2,5,1,'#ffca71')}
 }
 box(-50,109,100,16,'#9d5139');box(-51,104,102,15,'#e79651')
 r(-49,106,98,2,'#ffcb73');r(-49,116,98,2,'#ffbc65');r(-49,120,98,1,'#d48249')
 for(let u=-48;u<48;u+=12)r(u,112+Math.abs(u%5),5,1,'#c97949')
 if(i===2)c.scale(-1,1)
 c.save();c.translate(14,0)
 box(-23,110,46,7,['#356c65','#445578','#6a4160'][i])
 box(-18,94,36,20,'#405267');r(-16,96,32,2,'#728994');r(-16,111,32,2,'#293549')
 box(-20,113,40,3,'#97b6b0')
 const badgeCol=['#9cf5ce','#ffcb9a','#9fd6ff'][i]
 const coreCol=['#3ca882','#d87442','#4d8be0'][i]
 r(-3,102,6,5,badgeCol);r(-2,101,4,7,badgeCol);r(-1,103,2,2,coreCol)
 if(live&&f){
  const pulse=.32+.22*Math.sin(f*.45+i)
  c.fillStyle=['rgba(116,245,198,','rgba(255,190,130,','rgba(118,196,255,'][i]+pulse.toFixed(2)+')'
  c.fillRect(-15,97,30,13)
 }
 c.restore()
 for(let j=0;j<3;j++){let a=-27+j%2*2,b=111-j*4;box(a,b,15,5,['#5687a3','#b55542','#368372'][j]);r(a+1,b+1,12,2,cream)}
 const mugCol=hasGold?gold:cream
 box(-42,104,5,6,mugCol);box(-39,102,10,10,mugCol);r(-38,103,8,2,'#6e3328');r(-37,106,2,4,hasGold?'#fff7bd':'white')
 if(hasGold){
  r(-36,107,3,3,'#fff7a8')
  if(f&&Math.sin(f*.4+i)>.2)shine(-35,96,'#ffe978')
 }else if(hasCoffee){
  r(-37,107,3,3,'#f26d63');r(-36,108,1,1,'#ffd7d2')
 }
 c.restore()
 }
 function machine(x,isCoffee){
 c.save();c.translate(x,172);oval(0,1,22,5,'#58263765')
 if(isCoffee){
 box(-18,-31,36,32,'#79434a');box(-16,-25,32,23,'#ca774d')
 for(let j=0;j<2;j++){box(-15+j*15,-24,15,21,'#ae583b');r(-10+j*15,-20,5,2,gold)}
 box(-21,-33,42,7,'#f1a65c');r(-19,-32,38,2,'#ffce7d')
 box(-16,-59,32,27,'#448887');box(-17,-60,34,9,'#82b9a8');box(-12,-50,24,15,'#263344')
 r(-8,-57,4,3,'#ff7763');r(0,-57,8,3,'#ffe589');r(-2,-50,4,4,'#adb8a1')
 box(-5,-42,11,7,cream);r(5,-41,2,4,cream)
 for(let j=0;j<3;j++)box(-14+j*10,-66,8,7,cream)
 }else{
 box(-17,-59,34,59,'#93404e');box(-15,-47,30,28,'#443454');box(-18,-61,36,13,'#fe8351')
 box(-15,-59,30,9,'#523050');for(let j=0;j<3;j++)shine(j*8-8,-55,gold)
 box(-12,-45,24,19,'#252942');box(-19,-24,38,8,'#ed724a')
 r(-11,-29,2,8,black);oval(-10,-29,3,3,'#ff5950');r(4,-22,4,3,gold);r(11,-22,4,3,'#67e7bf')
 box(-14,-15,28,13,'#b84b47');box(-6,-12,12,8,ink);r(-3,-10,6,2,gold)
 }c.restore()
 }
 let theme=''
 function decoration(id,cx=240){
 const it=dailyItem(id)
 if(!it)return
 const {color:a,light:b,kind}=it
 c.save();c.translate(cx,77)
 r(-12,0,25,2,'#5c3637')
 switch(kind){
 case 0:
  if(c.createRadialGradient){const glow=c.createRadialGradient(0,-15,1,0,-15,19);glow.addColorStop(0,b+'88');glow.addColorStop(1,b+'00');r(-19,-34,38,38,glow)}
  box(-6,-3,13,4,a);r(-1,-14,3,11,ink);soft(-9,-22,19,11,ink);soft(-7,-21,15,8,a);r(-6,-14,13,2,b);r(-4,-19,2,4,b);break
 case 1:
  box(-7,-8,15,9,a);r(-6,-7,13,2,b);r(-1,-19,2,11,pine);oval(-5,-16,4,3,pine);oval(4,-20,4,3,'#76a662');oval(-1,-23,3,3,'#bed675');break
 case 2:
  box(-11,-19,23,20,a);box(-9,-17,19,16,'#596c8d');oval(5,-13,2,2,b)
  for(let k=0;k<10;k++){r(-5-k*.65,-12+k,2+k*1.4,1,k<4?'#fff1dc':'#92aab5')}
  r(-8,-3,17,2,'#e4e7e1');break
 case 3:
  box(-3,-21,7,6,a);soft(-6,-16,13,17,ink);soft(-5,-15,11,14,a);r(-4,-12,2,9,b);box(-4,-9,9,6,cream);r(-1,-8,3,3,gold);break
 case 4:
  box(-11,-11,23,10,a);box(-8,-18,10,8,a);box(-6,-16,6,5,b);box(6,-15,4,6,a);oval(-6,-2,3,3,black);oval(7,-2,3,3,black);r(-7,-2,2,1,b);r(6,-2,2,1,b);break
 case 5:
  oval(8,-9,5,4,ink);oval(8,-9,3,2,b);soft(-11,-14,20,14,ink);soft(-10,-13,18,12,a);line(-9,-7,-14,-12,a,3);box(-6,-17,11,4,b);r(-3,-19,5,2,a);break
 case 6:
  line(0,-10,-7,0,ink,2);line(0,-10,6,0,ink,2);line(0,-10,1,0,a,2);line(-8,-11,9,-22,ink,6);line(-8,-10,8,-21,a,4);line(7,-22,10,-17,b,2);break
 case 7:
  box(-11,-6,23,7,a);r(-9,-4,18,2,b);oval(-1,-8,9,3,black);oval(-1,-8,3,2,a);line(8,-7,8,-13,ink,2);line(8,-13,1,-10,cream);break
 }
 c.restore()
 }
 function scene(skyMode,rain,rug,decor,slots,poster){
 const night=skyMode==='night',dusk=skyMode==='dusk'
 c=base.getContext('2d');seed=421
 r(0,0,480,216,night?'#986254':dusk?'#d68f68':rain?'#c99c72':'#e5a96e')
 for(let i=0;i<480;i+=9){r(i,0,1,98,'#61313b33');r(i+1,0,1,98,'#ffe29440')}
 r(0,86,480,17,wood);r(0,88,480,3,'#723a33');r(0,93,480,2,'#e5964c')
 for(let y=98;y<216;y+=9){
 r(0,y,480,9,'#8c4e3f')
 for(let x=-rand(60);x<480;x+=60){
 r(x,y+1,59,8,['#d98956','#e39960','#d98c51','#d38455','#ea9f63'][rand(5)])
 r(x,y+1,59,1,'#ffc47b99')
 for(let j=0;j<4;j++)r(x+rand(45),y+2+rand(6),rand(11)+3,1,'#9a523933')
 r(x+2,y+4,1,1,wood)
 }}
 r(0,103,480,3,'#4a232b42');r(0,106,480,2,'#4a232b1c')
 for(let x of [26,180,334])sky(x,skyMode,rain)
 for(let x of [163,317]){
 for(let y of [28,57]){shelf(x-15,y,30);books(x-12,y,6)}
 if(poster){
  box(x-11,64,22,19,'#232946')
  r(x-9,66,18,15,x===163?'#2a5a68':'#5c3556')
  r(x-6,69,12,2,x===163?'#7ff2c2':'#ffcf66')
  r(x-7,73,14,2,'#fff3d2')
  r(x-4,77,8,2,x===163?'#58b9ff':'#ff8575')
 }
 plant(x,105,1.2)
 }
 for(let x of [5,475]){box(x-5,0,10,103,wood);r(x-3,0,2,99,'#f9af62')}
 for(let x of [40,139,341,440]){line(x,0,x-6,24,wood);line(x,0,x+6,24,wood);plant(x,28,1,true)}
 for(let x of [80,240,400]){r(x,0,2,13,ink);soft(x-6,11,14,6,ink);box(x-10,15,22,5,'#359084');r(x-8,19,18,2,'#ffe186');soft(x-3,20,8,4,'#fff5b0')}
 r(0,0,480,5,'#693337');r(0,4,480,2,'#ae613b')
 for(let x=0;x<480;x++){
 let y=6+Math.round(Math.abs(Math.sin(x*Math.PI/80))*7)
 r(x,y,1,1,'#633833')
 if(x%13===5){r(x,y+1,1,2,ink);soft(x-1,y+2,3,4,x%2?'#fff8a1':'#ffca63',1)}
 }
 if(!night&&!rain){
  const beamCol=dusk?'#ffb36b28':'#fff4b422',beam2=dusk?'#ff9e5e1f':'#fff4b419'
  for(let x of [52,204,360])for(let j=0;j<110;j++){
   r(x-j*.45,77+j,59,1,beamCol);r(x+65-j*.45,77+j,9,1,beam2)
  }
 }
 const [a,b,d]=[['#2b5962','#438b81','#f4cb7a'],['#8d3d49','#c75748','#ffe78f'],['#39467b','#6573a3','#ffd38e']][rug]
 soft(101,152,279,50,'#46202c38')
 for(let x of [98,379])for(let y=153;y<197;y+=3)r(x,y,5,1,'#ffe1a1')
 soft(102,150,277,50,a);soft(104,152,273,46,d);soft(105,153,271,44,b);soft(110,156,261,38,a)
 for(let i=0;i<24;i++){let x=114+i*11;for(let y of [159,191])r(x,y,5,1,b)}
 for(let x of [124,356,240]){for(let j=-10;j<=10;j++){let w=(10-Math.abs(j))*1.5;r(x-w,175+j,Math.round(2*w)+1,1,b)}shine(x,175,d)}
 for(let x of desks){soft(x-25,85,50,29,ink,4);soft(x-23,86,46,20,'#75403b',4)}
 for(let x of [14,465])plant(x,114,1.4)
 machine(25,false);machine(455,true)
 for(let x of [12,469,54,431])plant(x,215,x===12||x===469?2:1.2)
 for(let x of [86,394]){shelf(x-23,212,46);books(x-17,212,5);plant(x+12,212,.8)}
 if(decor){for(let x of [60,205,365]){box(x-7,64,14,12,wood);oval(x,62,5,6,gold);r(x-1,66,3,5,gold);shine(x,61,cream)}}
 const slotXs=[86,240,394]
 slots.forEach((id,idx)=>{if(Number.isSafeInteger(id))decoration(id,slotXs[idx])})
 if(night){r(0,0,480,216,'#25204550');for(let x of desks){let g=c.createRadialGradient(x,72,10,x,72,89);g.addColorStop(0,'#ffbe624a');g.addColorStop(1,'#ffbf6000');r(x-90,0,180,174,g)}}
 else if(dusk){r(0,0,480,216,'#61253a1f')}
 else if(rain){r(0,0,480,216,'#22354a24')}
 }

 function sprite(i,k,x,size){
 if(!img.naturalWidth){
 const idle=standby[i]
 if(idle.naturalWidth){
 c.save();c.translate(x,0);if(i!==2)c.scale(-1,1)
 c.imageSmoothingEnabled=true
 c.drawImage(idle,-size/2,-size*.92,size,size);c.restore()
 }
 return
 }
 const right=i===0?(k===4||k===5||k>=16&&k<28):i===2&&(k<2||k===4||k===5||k===8||k>=16&&k<32)
 const lift=k>=28&&k<=33?[0,3,8,10,4,0][k-28]:0
 c.save();c.translate(x,-lift)
 if(!right)c.scale(-1,1)
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(img,k%10*192,(4*i+Math.floor(k/10))*192,192,192,-size/2,-size*182/192,size,size)
 c.restore()
 }
 function buddyAccessory(i,k,acc){
  if(!acc)return
  const lift=k>=28&&k<=33?[0,3,8,10,4,0][k-28]:0
  const nap=k===14||k>=34
  if(nap)return
  c.save();c.translate(-14,-lift)
  if(i===0&&acc.bulbaHat){
   // Straw hat with emerald band on Bulbasaur
   r(-11,-39,22,2,ink);r(-10,-38,20,2,'#f0c46c')
   box(-7,-44,14,6,'#f6d481');r(-6,-40,12,2,'#268768')
  }else if(i===1&&acc.charGoggles){
   // Aviator goggles on Charmander's forehead
   r(-9,-42,18,3,ink);box(-7,-44,6,5,'#ffb84d');box(1,-44,6,5,'#ffb84d')
   r(-6,-43,2,2,'#fff8d6');r(2,-43,2,2,'#fff8d6')
  }else if(i===2&&acc.squirtShades){
   // Iconic triangular Squirtle Squad sunglasses
   r(-11,-43,22,2,ink)
   r(-10,-43,8,4,'#181b26');r(-8,-42,5,3,'#252a3d');r(-9,-42,2,1,'#a8e2ff')
   r(2,-43,8,4,'#181b26');r(3,-42,5,3,'#252a3d');r(4,-42,2,1,'#a8e2ff')
  }
  c.restore()
 }
 function buddy(x,i,f,live,h,acc){
 const k=frame(h,i,f,live)
 c.save();c.translate(x,106);if(i===2)c.scale(-1,1)
 sprite(i,k,-14,i===0?62:58)
 buddyAccessory(i,k,acc)
 c.restore()
 }
 function player(h,f,drink,goldDrink,hat){
 if(h.dir===1||h.dir===-1)look=h.dir
 c.save();c.translate(Math.round(h.x),Math.round(h.y))
 oval(0,0,15,3,'#56303970')
 if(f&&h.walk){
  for(let j=0;j<2;j++){
   const phase=((h.stride||0)*.22+j*.5)%1
   const px=-look*(5+phase*11),py=-1-phase*4
   c.globalAlpha=.55*(1-phase)
   r(px,py,phase<.5?3:2,phase<.5?2:1,'#ffe8b8')
  }
  c.globalAlpha=1
 }
 c.scale(look,1)
 const k=frame(h,3,f,false,drink)
 sprite(3,k,0,54)
 if(hat){
 const nap=k===14||k>=34
 const y=nap?-20:k>=28&&k<=33?[-32,-38,-44,-45,-36,-35][k-28]:k===13||k===15?-31:-36,x=nap?9:6
 r(x-6,y-5,13,6,ink);r(x-5,y-4,11,4,gold)
 for(let j=-5;j<=5;j+=5)r(x+j-1,y-7,3,4,gold)
 r(x-1,y-3,3,2,'#ef4949')
 }
 if(drink&&k!==7){
  const col=goldDrink?gold:cream
  box(12,-20,9,9,col);r(13,-19,7,2,wood);box(20,-18,4,5,col)
  if(f){
   const sy=(Math.floor(f/3)%7)
   r(15+Math.sin(f*.3)*1.2,-23-sy,2,1,goldDrink?'#fff299cc':'#fff7d8aa')
   if(goldDrink&&Math.sin(f*.5)>0)shine(16,-24,'#fff4a6')
  }
 }
 c.restore()
 effects(c,h.x,h.y,3,h,f,look<0)
 }
 function drawGift(pos,f){
  if(!pos)return
  const [gx,gy]=pos
  const bob=f?Math.round(Math.sin(f*.32)*1.5):0
  c.save();c.translate(Math.round(gx),Math.round(gy))
  oval(0,2,9,3,'#56303966')
  c.translate(0,bob)
  box(-7,-11,14,12,'#e04a4a')
  r(-1,-10,2,10,gold);r(-6,-6,12,2,gold)
  box(-8,-13,16,4,'#f06458');r(-1,-12,2,3,gold)
  r(-4,-15,3,2,gold);r(1,-15,3,2,gold)
  if(f&&Math.sin(f*.4)>.15){shine(-9,-12,'#fff5a8');shine(9,-8,'#ffd366')}
  c.restore()
 }
 function drawBubble(x,y,text){
  c.save()
  c.font='bold 7px "Noto Sans TC Variable","Microsoft JhengHei",sans-serif'
  const w=Math.max(24,Math.ceil(c.measureText(text).width)+8)
  const bx=Math.max(8,Math.min(472-w,Math.round(x-w/2))),by=Math.round(y)
  r(bx+1,by,w-2,13,ink);r(bx,by+1,w,11,ink)
  r(bx+1,by+1,w-2,11,'#fffbf0')
  r(Math.round(x)-1,by+12,3,2,ink);r(Math.round(x),by+12,1,1,'#fffbf0')
  c.fillStyle='#2a1e2e';c.textBaseline='middle';c.textAlign='center'
  c.fillText(text,bx+w/2,by+6.8)
  c.restore()
 }
 function ambient(state){
  const {f,skyMode,rain,decor,slots,hero,focusActive}=state
  if(!f)return
  const night=skyMode==='night',dusk=skyMode==='dusk'
  // Animated sky life clipped cleanly to window panes
  for(const wx of [26,180,334]){
   c.save()
   c.beginPath();c.rect(wx,8,120,66);c.clip()
   if(rain){
    for(let j=0;j<18;j++){
     const rx=wx+((j*17+Math.floor(f*1.4))%128)-4
     const ry=8+((j*23+Math.floor(f*4.6))%68)
     line(rx,ry,rx-2,ry+5,night?'#9fc7e866':'#eef8ff88',1)
    }
    if(Math.floor(f)%2===0){
     const sx=wx+10+((Math.floor(f*7)+wx)%100)
     r(sx,72,2,1,'#e8f6ffaa')
    }
   }else if(night){
    for(let j=0;j<6;j++){
     const tw=Math.sin(f*.35+wx+j*1.9)
     if(tw>.35){
      const sx=wx+((j*23+wx)%110)+5,sy=11+((j*13)%24)
      r(sx,sy,1,1,tw>.75?'#fffbe0':'#ffd98b')
      if(tw>.82)shine(sx,sy,'#fff4b866')
     }
    }
   }else{
    const cx=((f*.32+wx*1.3)%156)-32
    soft(wx+cx,15+(wx%3)*4,26,3,dusk?'#ffd9b855':'#ffffff55',1)
    soft(wx+cx+5,12+(wx%3)*4,14,4,dusk?'#ffe4c466':'#ffffff66',1)
   }
   c.restore()
  }
  // Twinkling fairy light garland & warm lamp cones
  for(let x=5;x<480;x+=13){
   const y=6+Math.round(Math.abs(Math.sin(x*Math.PI/80))*7)
   const glow=.5+.5*Math.sin(f*.3+x*.22)
   if(glow>.65){
    c.fillStyle=night||dusk?'rgba(255,222,126,.34)':'rgba(255,244,185,.24)'
    c.fillRect(x-3,y,7,7)
    r(x,y+3,1,2,'#fffef0')
   }
  }
  if(night||dusk||focusActive){
   for(const lx of [80,240,400]){
    const pulse=(focusActive?.18:.14)+.04*Math.sin(f*.18+lx)
    const g=c.createRadialGradient(lx,22,2,lx,38,44)
    g.addColorStop(0,`rgba(255,232,148,${pulse.toFixed(2)})`)
    g.addColorStop(1,'rgba(255,220,120,0)')
    c.fillStyle=g;c.fillRect(lx-44,18,88,68)
   }
  }
  // Animated windowsill items across all 3 slots
  const slotXs=[86,240,394]
  slots.forEach((id,idx)=>{
   const item=dailyItem(id)
   if(!item)return
   c.save();c.translate(slotXs[idx],77)
   if(item.kind===0){
    const pulse=.22+.12*Math.sin(f*.25+idx)
    const g=c.createRadialGradient(0,-15,2,0,-15,24)
    g.addColorStop(0,`rgba(255,242,175,${pulse.toFixed(2)})`)
    g.addColorStop(1,'rgba(255,242,175,0)')
    c.fillStyle=g;c.fillRect(-24,-39,48,48)
   }else if(item.kind===1&&Math.sin(f*.3+idx)>.5){
    shine(-1,-27,item.light)
   }else if(item.kind===2&&Math.sin(f*.25+idx)>.6){
    shine(5,-13,'#fffbe0')
   }else if(item.kind===3){
    const by=-16-(Math.floor(f/3+idx*2)%8)
    r(0,by,1,1,item.light);r(-2,by+3,1,1,'#fff9d6')
   }else if(item.kind===4){
    const sy=(Math.floor(f/2.5+idx*3)%10)
    r(8+Math.sin(f*.3)*1.5,-18-sy,2,2,'#fff8e6aa')
   }else if(item.kind===5){
    const sy=(Math.floor(f/3+idx*2)%9)
    r(-11+Math.sin(f*.35)*1.5,-15-sy,2,1,'#fff7dc99')
   }else if(item.kind===6&&Math.sin(f*.28+idx)>.4){
    shine(11,-24,'#fff4b8')
   }else if(item.kind===7){
    const ny=-16-(Math.floor(f/3+idx*2)%9),nx=4+Math.round(Math.sin(f*.25)*2)
    r(nx,ny,2,2,item.light);r(nx+1,ny-3,1,3,item.light);r(nx+2,ny-3,2,1,item.light)
   }
   c.restore()
  })
  // Trophy subtle glint
  if(decor){
   const ti=Math.floor(f/14)%3
   const tx=[60,205,365][ti]
   if(Math.sin(f*.45)>.45)shine(tx,60,'#fffbe2')
  }
  // Arcade marquee & CRT animated life
  const marq=Math.floor(f/4)%3
  shine(25+marq*8-8,117,'#fff9c8')
  const bx=16+Math.round(9*(.5+.5*Math.sin(f*.26)))
  const by=131+Math.round(7*(.5+.5*Math.cos(f*.38)))
  r(bx,by,2,2,'#9df7ff')
  // Coffee machine steam & status LED
  const cLed=Math.floor(f/12)%2===0
  r(447,115,4,3,cLed?'#7bf0b2':'#ff8770')
  for(let j=0;j<2;j++){
   const cy=(Math.floor(f/2.5)+j*5)%11
   r(455+Math.sin(f*.25+j)*1.5,127-cy,2,1,'#fff7dd99')
  }
  // Nearby interaction floor ring
  if(hero.near>=0&&hero.near<targets.length){
   const [tx,ty]=targets[hero.near]
   const pulse=Math.round(Math.sin(f*.4)*1.5)
   oval(tx,ty+1,11+pulse,4,'#ffe79544')
   oval(tx,ty+1,8+pulse,2,'#fff3bd88')
  }
 }
 return function draw(state){
 let {f,night,skyMode,rain=false,rug,decor,dailyDisplay,dailySlots,poster=false,acc,live,happy,petBurst,hero,visits,coffee=[],goldCoffee=[],drink,goldDrink=false,hat,low,giftPos,bubbles=[],focusActive=false,celebrateUntil=0}=state
 const mode=skyMode||(night?'night':'day')
 const slots=Array.isArray(dailySlots)&&dailySlots.length===3?dailySlots:[null,dailyDisplay??null,null]
 let id=[mode,rain,rug,decor,poster,...slots].join()
 if(id!==theme){theme=id;scene(mode,rain,rug,decor,slots,poster)}
 c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.imageSmoothingEnabled=false;c.drawImage(base,0,0)
 ambient({f,skyMode:mode,rain,decor,slots,hero,focusActive})
 for(let i=0;i<3;i++){
 let x=desks[i];const activeLive=live[i]||focusActive
 buddy(x,i,f,activeLive,hero,acc);desk(x,i,activeLive,coffee.includes(i),goldCoffee.includes(i),f);effects(c,x+(i===2?12:-12),106,i,hero,f,i===2)
 for(let j=0;j<3;j++){let y=(Math.floor(f/2)+j*4)%13;r(x+(i===2?36:-36)+Math.sin(y+j)*2,100-y,2,2,'#fff8d7a0')}
 if(activeLive&&f){
  for(let j=0;j<2;j++){
   const ly=(Math.floor(f/2.4)+j*6)%14
   const lx=x+(i===2?-14:14)+Math.sin(f*.25+j*2+i)*6
   r(lx,92-ly,2,1,['#7ff2c2','#ffbe85','#80caff'][i])
  }
 }
 let y=47+Math.round(Math.sin(f/6+i)*1.5)
 if(happy===i)heart(x,y-2)
 else if(low[i]){
  if(f&&Math.sin(f*.45)>0)soft(x-6,y-8,13,16,'#ff5a4d55')
  soft(x-4,y-6,9,12,ink);r(x-3,y-5,7,10,'#d44239');r(x-1,y-4,2,5,cream);r(x-1,y+2,2,2,cream)
 }
 else if(visits.includes(i)){line(x-4,y,x-1,y+3,cream,2);line(x-1,y+3,x+4,y-3,cream,2)}
 else {for(let j=0;j<4;j++)r(x-4+j,y+j,9-j*2,1,'#ffdf62')}
 if(f&&petBurst&&petBurst.i===i&&f-petBurst.start<26){
  const u=(f-petBurst.start)/26
  for(let j=-1;j<=1;j++)heart(x+(i===2?10:-10)+j*10,72-Math.round(u*20)-Math.abs(j)*3,j===0?'#ff5c77':'#ff99a8')
 }
 if(f&&bubbles[i])drawBubble(x+(i===2?-18:18),53,bubbles[i])
 }
 for(let i=0;i<3;i++)r(17+i*6,138+Math.sin(f*.3+i)*2,4,4,['#ff7664',gold,'#71efab'][i])
 for(let j=0;j<15;j++){let x=(j*113+Math.floor(f*.3))%480,y=20+(j*57+Math.floor(f*.3))%110;if((j+Math.floor(f/4))%13===0)shine(x,y,'#fff2a4');else r(x,y,1,1,'#fff9bf99')}
 drawGift(giftPos,f)
 if(hero.to){
  let [x,y]=hero.to
  if(f){const rp=Math.round((f*.4)%4);oval(x,y,7+rp,3,'#fff4c266')}
  oval(x,y,6,2,'#fff0b4');oval(x,y,4,1,'#ca8144')
 }
 player(hero,f,drink,goldDrink,hat)
 if(focusActive){
  const vig=c.createRadialGradient(240,112,95,240,112,265)
  vig.addColorStop(0,'rgba(0,0,0,0)')
  vig.addColorStop(1,'rgba(12,18,28,0.28)')
  c.fillStyle=vig;c.fillRect(0,0,480,216)
 }
 if(f&&celebrateUntil&&f<celebrateUntil){
  const colors=['#ffcf54','#ff6b6b','#66e3b4','#69b8ff','#d99bff','#fff7cc']
  const left=celebrateUntil-f
  c.globalAlpha=Math.min(1,left/14)
  for(let j=0;j<28;j++){
   const cx=(j*37+Math.round(Math.sin(f*.25+j)*14))%480
   const cy=((j*19+Math.floor(f*2.2))%216)
   r(cx,cy,j%2?3:2,2,colors[j%colors.length])
  }
  c.globalAlpha=1
 }
 }
}
