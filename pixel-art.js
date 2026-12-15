// Indexed, hand-plotted 96 px tiles. Rebuild without a graphics runtime.
const fs=require('fs'),zlib=require('zlib')
const N=96
function png(file,w,h,data){
 const U=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
 function chunk(k,v){let a=Buffer.concat([Buffer.from(k),v]);return Buffer.concat([U(v.length),a,U(zlib.crc32(a))])}
 let scan=Buffer.alloc((w*4+1)*h)
 for(let y=0;y<h;y++)data.copy(scan,(w*4+1)*y+1,y*w*4,(y+1)*w*4)
 fs.writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([U(w),U(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',zlib.deflateSync(scan)),chunk('IEND',Buffer.alloc(0))]))
}
const ink='241e31',white='fff9ed',red='e44345',pink='ff8491',tea='9c4836',cream='ffe5a1',brown='7f3a2a'
const hues=[['7dd4a0','439473','24654e','b1efad'],['ff922a','db5e23','a63e21','ffc253'],['78ceff','3f8cd4','32548a','b1eeff'],['ffda19','efa619','b76624','fff374']]
let pixels,edge
function dot(x,y,c){
 x=Math.round(x);y=Math.round(y)
 if(x<0||x>=N||y<0||y>=N){edge++;return}
 pixels.writeUInt32BE((parseInt(c,16)*256+255)>>>0,4*(x+y*N))
}
function rect(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)dot(x+i,y+j,c)}
function oval(x,y,a,b,c){
 for(let j=-b;j<=b;j++){let r=Math.round(Math.sqrt(1-(j/(b+.28))**2)*a);rect(x-r,y+j,r*2+1,1,c)}
}
function path(c,w,...p){
 for(let i=0;i<p.length-2;i+=2){let [x,y,u,v]=p.slice(i,i+4),n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
 for(let j=0;j<=n;j++){let a=x+(u-x)*j/n,b=y+(v-y)*j/n;w?oval(a,b,w,w,c):dot(a,b,c)}}
}
function poly(c,...a){
 let ys=a.filter((_,j)=>j%2);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
 let xs=[];for(let j=0;j<a.length;j+=2){let [x1,y1]=a.slice(j,j+2),k=(j+2)%a.length,x2=a[k],y2=a[k+1]
 if(y>=Math.min(y1,y2)&&y<Math.max(y1,y2))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))}
 xs.sort((x,y)=>x-y);for(let j=0;j<xs.length-1;j+=2)rect(xs[j],y,xs[j+1]-xs[j]+1,1,c)}
 path(c,0,...a,a[0],a[1])
}
function star(x,y,c='ffbd28'){rect(x-3,y,7,1,c);rect(x,y-4,1,9,c);rect(x-1,y-1,3,3,cream);dot(x,y,white)}
function tile(i,k){
 pixels=Buffer.alloc(4*N*N);edge=0
 const [fur,sh,deep,light]=hues[i],leaf=i===0,fire=i===1,water=i===2,pika=i===3
 const wave=k===1||k===2,sip=k===3||k===4,jump=k===5,sleep=k===6,work=k===7||k===8,yawn=k===9,shock=k===10,magic=k===11,laugh=k===12,step=k===13||k===14,crouch=k===15
 const happy=jump||laugh||k===2||k===4,headDown=sleep||yawn||crouch||work
 const X=sleep?60:leaf?60:work?55:step?54:50
 const Y=sleep?67:yawn?(leaf?59:42):jump?(pika?40:34):crouch?58:leaf?53:work?51:shock?40:45
 const bodyY=sleep?70:jump?57:crouch?68:leaf?65:67
 const base=jump?75:87
 function shade(x,y,a,b,col=fur,dark=sh){
 oval(x,y,a+2,b+2,ink);oval(x,y,a,b,dark);oval(x+1,y-2,a-1,b-2,col)
 }
 function limb(x,y,u,v,w=5,col=fur){
 path(ink,w+2,x,y,u,v);path(sh,w,x,y,u,v);path(col,w-1,x,y-1,u,v-1)
 }
 function foot(x,y,d=1){
 shade(x,y,leaf?7:6,leaf?5:4)
 if(!pika)for(let j=0;j<3;j++)rect(x+(j*4-4)*d,y+1,2,3,cream)
 }
 if(pika){
 let t=sleep?19:jump?0:k===14?12:4
 poly(ink,35,68,19,55+t/2,23,47+t,6,42+t,3,18+t,30,31+t,24,40+t,35,47+t,28,54+t/2,39,60)
 poly(sh,35,66,21,55+t/2,26,46+t,8,40+t,5,21+t,27,32+t,21,41+t,32,48+t,25,55+t/2,38,62)
 poly(fur,7,23+t,26,32+t,19,41+t,29,48+t,25,52+t,28,48+t,13,40+t,8,38+t)
 poly(brown,28,60,32,59,39,65,35,69)
 }else if(fire){
 let fx=sleep?13:15,fy=sleep?53:k===14?42:35
 path(ink,7,43,bodyY+4,27,bodyY+5,17,bodyY-4,fx,fy+5)
 path(sh,5,43,bodyY+4,27,bodyY+5,17,bodyY-4,fx,fy+5)
 path(fur,3,40,bodyY,27,bodyY+2,18,bodyY-4,fx,fy+4)
 cfire(fx,fy,k%2)
 }else if(water){
 let ty=sleep?65:bodyY-6
 path(ink,6,41,bodyY+5,19,ty+7,13,ty-2);path(sh,4,40,bodyY+5,19,ty+7,13,ty-2)
 shade(14,ty,9,10);path(deep,1,8,ty,12,ty-4,18,ty-3,19,ty+3,14,ty+4,13,ty+1)
 shade(35,bodyY-3,16,18,'c67632',brown)
 path(brown,1,24,bodyY-13,29,bodyY-3,23,bodyY+4)
 path(ink,4,41,bodyY-20,33,bodyY-8,33,bodyY+6,40,bodyY+14)
 path(white,2,41,bodyY-20,33,bodyY-8,33,bodyY+6,40,bodyY+14)
 }
 if(!sleep&&!yawn){
 if(leaf){foot(35,base-5);foot(70,base-5)}
 else{foot(k===13?45:64,base-5-(k===14?6:0))}
 }
 if(wave||shock||jump||magic||laugh){
 const ex=jump?79:wave?81:76,ey=jump?33:k===2?32:magic?55:k===1?44:49
 limb(58,bodyY-3,ex,ey,5)
 if(wave||jump)for(let j=-1;j<=1;j++)path(fur,1,ex+j*3,ey-2,ex+j*4,ey-6)
 }
 if(leaf){
 shade(37,bodyY-1,26,sleep?13:16)
 oval(29,bodyY-4,5,4,deep)
 }else{
 shade(sleep?41:48,bodyY,sleep?24:16,sleep?12:17)
 if(!pika){
 oval(54,bodyY+1,10,sleep?7:13,'edb856');oval(55,bodyY-1,10,sleep?6:11,cream)
 if(water){path('c18b46',0,47,bodyY+3,55,bodyY+4,63,bodyY+2);path('c18b46',0,54,bodyY-7,55,bodyY+3,53,bodyY+11)}
 }else for(let j=0;j<2;j++)path(brown,1,33,bodyY-3+j*6,39,bodyY+j*6)
 }
 if(leaf){
 const by=sleep?50:bodyY-30
 shade(28,by+5,20,17,'459043','246044')
 poly(ink,9,by+5,16,by-9,12,by-15,23,by-13,28,by-21,34,by-14,42,by-16,40,by-8,49,by+4,39,by+19,20,by+18)
 poly('367b40',11,by+5,19,by-8,16,by-12,24,by-10,28,by-18,33,by-11,39,by-14,37,by-7,47,by+4,38,by+17,21,by+16)
 poly('75b55b',13,by+2,21,by-7,19,by-11,28,by-5,27,by-15,37,by-5,39,by+5,31,by+13,21,by+14,14,by+10)
 path('b7e889',1,18,by+1,24,by-4,22,by-7)
 path('38753f',1,27,by-8,32,by+1,31,by+7,26,by+13)
 }
 if(sleep||yawn&&leaf){foot(31,81);foot(72,82)}
 else if(leaf){foot(k===13?18:24,base-5-(k===14?4:0));if(!wave&&!magic)foot(50,base-5-(k===13?6:0))}
 else{foot(jump?30:k===14?49:36,base-5-(k===13?6:0))}
 // Distinct ear positions for listening, resting and springing.
 if(pika){
 for(let d of [-1,1]){
 let sx=X+d*11,sy=Y-12,dx=sleep?(d<0?-26:18):shock?d*4:jump?d*23:k===2?d*16:d*12
 let dy=sleep?-7:jump?-16:shock?-24:crouch?-10:d<0?-17:-20
 let x=sx+dx,y=sy+dy
 poly(ink,sx-6,sy,sx+dx*.49-5,sy+dy*.5,x-2,y-2,x+3,y-2,sx+dx*.63+5,sy+dy*.58,sx+6,sy+3)
 poly(fur,sx-4,sy,sx+dx*.49-3,sy+dy*.5,sx+dx*.72,sy+dy*.75,sx+dx*.65+3,sy+dy*.59,sx+4,sy+2)
 }
 }
 if(leaf){
 for(let d of [-1,1]){
 let x=X+15*d,y=Y-9
 poly(ink,x-7,y,x+6*d,y-15,x+7*d,y+4)
 poly(fur,x-3,y,x+4*d,y-10,x+5*d,y+2)
 }}
 const rx=leaf?24:pika?21:21,ry=sleep?16:leaf?18:20
 shade(X,Y,rx,ry)
 if(!pika&&!leaf){
 oval(X+11,Y+6,12,8,ink);oval(X+10,Y+5,12,8,fur)
 rect(X+11,Y+3,12,4,fur)
 }
 if(leaf){
 poly(deep,X-13,Y-14,X-6,Y-15,X-3,Y-10,X-10,Y-8)
 rect(X-18,Y-6,5,4,deep);rect(X+2,Y-15,4,3,deep)
 }else path(light,1,X-13,Y-11,X-9,Y-14,X-4,Y-15)
 function eye(x,y,far){
 let a=pika?3:far?3:5,b=pika?4:6
 if(happy||sleep||yawn){
 let u=sleep||yawn?2:-3
 path(ink,1,x-a,y,x-1,y+u,x+1,y+u,x+a,y);return}
 if(shock){oval(x,y,a+2,b+2,ink);oval(x,y,a+1,b+1,white);oval(x+1,y,2,3,ink);return}
 if(work||magic)path(ink,1,x-a,y-b-2,x+a,y-b+1)
 oval(x,y,a,b,ink)
 if(!pika){
 let col=fire?'14597e':water?'98254c':'b0374d'
 oval(x,y+1,a-1,b-2,col);rect(x,y+3,a-1,2,fire?'80e3fc':'ff8692')
 oval(x+1,y-1,Math.max(a-2,1),3,ink)}
 rect(x-1,y-b+1,far?2:3,far?2:3,white);dot(x+1,y+2,white)
 }
 const ex=X-(leaf?5:6),ey=Y-(leaf?0:2)
 eye(ex,ey,false);eye(X+13,ey,true)
 if(pika){oval(X-14,Y+5,4,4,'f03632');oval(X+18,Y+5,3,4,red);rect(X+4,Y+2,3,2,ink)}
 else {rect(X-16,Y+6,5,2,'f39787');if(!leaf)dot(X+20,Y+4,ink)}
 let mx=X+6,my=Y+7
 if(shock||jump||yawn||magic||laugh||k===2){
 let a=shock?3:yawn?5:7,b=shock?4:5
 oval(mx,my+1,a,b,ink);oval(mx,my+2,a-1,b-2,'8f3143');oval(mx,my+3,a-2,2,pink)
 if(!pika&&!water)rect(mx-a+2,my-2,2,2,white)
 }else if(pika)path(ink,0,mx-5,my-1,mx-3,my,mx,my-2,mx+3,my,mx+5,my-1)
 else path(ink,0,mx-8,my-2,mx-4,my+1,mx+5,my+1,mx+9,my-1)
 if(work){
 path(ink,2,X-20,Y,X-23,Y-11,X-16,Y-20,X-4,Y-24,X+6,Y-24,X+17,Y-18,X+21,Y-9)
 path('577391',1,X-22,Y-11,X-15,Y-20,X-4,Y-23,X+6,Y-23,X+16,Y-18)
 shade(X-19,Y+1,6,9,'45516d','313249');rect(X-21,Y-3,3,8,'65e2d5')
 rect(40,77,45,10,ink);rect(42,79,41,6,'a1b7b8')
 for(let j=0;j<8;j++)rect(43+j*5,80,4,3,'344465')
 limb(68,68,74,k===7?73:65,4);limb(39,68,51,k===7?65:73,5)
 }else if(sip){
 let x=X+5,y=k===3?67:57
 oval(x+10,y+7,6,6,ink);oval(x+10,y+7,4,4,white);oval(x+10,y+7,2,2,tea)
 rect(x-10,y,21,17,ink);rect(x-8,y,17,15,'e9ae65');rect(x-8,y,14,13,white)
 oval(x,y,10,3,ink);oval(x,y,8,2,tea);rect(x-3,y+5,6,5,red)
 limb(37,bodyY,x-10,y+8,4);shade(x+11,y+8,4,4)
 for(let j=-1;j<2;j+=2)path('fff5d7',1,x+j*4,y-6,x+j*4+2,y-10,x+j*4,y-14)
 }else if(sleep){shade(48,82,9,4);shade(71,82,8,4)}
 else if(jump||laugh||wave||shock||magic){limb(38,bodyY-3,wave?28:jump?24:34,jump?35:wave?60:54,5)}
 else if(yawn){if(leaf){limb(44,72,63,82);limb(69,73,83,80)}else limb(36,62,50,55)}
 else if(!leaf){limb(38,bodyY-5,k===13?53:34,bodyY+5,4)}
 if(shock){rect(79,19,4,11,red);rect(79,33,4,4,red)}
 if(happy||jump){star(10,11);star(84,16)}
 if(sleep){for(let j=0;j<2;j++){let x=63+j*10,y=32-j*12;path('51779c',1,x,y,x+7,y,x,y+7,x+7,y+7)}}
 if(magic){
 if(leaf)for(let a of [5,73]){poly('1f6641',a,22,a+15,10,a+11,22,a+2,26);path('9fdc54',1,a+3,22,a+11,15)}
 if(fire)cfire(81,45,1)
 if(water)for(let [x,y,r] of [[82,30,6],[73,16,4],[82,47,4]]){oval(x,y,r+1,r+1,'337cad');oval(x,y,r,r,'86e7ff');rect(x-2,y-2,3,2,white)}
 if(pika)for(let x of [7,77]){poly('e6751b',x,53,x+10,40,x+8,51,x+14,51,x,71,x+5,55);path('ffed55',1,x+7,46,x+3,53,x+10,53,x+4,62)}
 }
 if(edge)console.log('check edges',i,k,edge)
 return pixels
}
function cfire(x,y,k){
 poly('dc371b',x-3,y+7,x-9,y+1,x-6,y-11,x-3,y-8,x+1,y-19+k*3,x+7,y-6,x+9,y,x+4,y+6)
 poly('ff7c15',x-5,y+3,x-5,y-6,x-2,y-2,x+2,y-13,x+6,y,x+2,y+5)
 poly('ffeb44',x-4,y+2,x+2,y-6,x+4,y+2,x+1,y+5)
}
const names=['bulbasaur','charmander','squirtle','pikachu'],keys=['ready','wave','hello','coffee','sip','jump','nap','typing-a','typing-b','yawn','surprise','special','laugh','step-a','step-b','crouch']
const all=Buffer.alloc(4*N*N*16*4)
for(let i=0;i<4;i++){
 let folder='sprites/frames/'+names[i];fs.mkdirSync(folder,{recursive:true})
 for(let k=0;k<16;k++){
 let p=tile(i,k)
 png(folder+'/'+keys[k]+'.png',N,N,p)
 for(let y=0;y<N;y++)p.copy(all,4*((i*N+y)*N*16+k*N),y*N*4,(y+1)*N*4)
 }}
png('sprites/actions.png',N*16,N*4,all)
const poster=Buffer.alloc(N*N*64*4)
for(let i=0;i<4;i++)for(let k=0;k<16;k++){
 for(let y=0;y<N;y++){let a=4*((i*N+y)*N*16+k*N);all.copy(poster,4*(((i*2+Math.floor(k/8))*N+y)*N*8+(k%8)*N),a,a+N*4)}
}
png('sprites/collection.png',8*N,8*N,poster)

