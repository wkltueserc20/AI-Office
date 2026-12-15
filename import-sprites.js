// Build the game atlas from the eight supplied sheets, keeping the source grids intact.
const fs=require('fs'),sharp=require('sharp'),path=require('path')
const names=['bulbasaur','charmander','squirtle','pikachu']
const labels='idle blink wave curious work focus think coffee happy laugh shock angry stretch yawn sleep wake'.split(' ')
for(const name of ['walk','type','jump','rest'])for(let n=1;n<=6;n++)labels.push(name+'-'+n)
function isolate(data,w,i,k){
 const size=w*w,mask=new Uint8Array(size),queue=new Int32Array(size)
 for(let j=0;j<size;j++){
  const a=j*4,r=data[a],g=data[a+1],b=data[a+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b)
  const board=i===0&&k>=22&&k<=27&&j%w>148&&j%w<398&&j/w>307&&b>r&&hi<139
  mask[j]=+(board||(i===1&&k===39&&j>=w*(w-38)?false:hi<99||hi-lo>49||g-r>29||b-r>30||g-b>41||r-g>43))
 }
 // Keep enclosed highlights, keyboard keys and mug interiors.
 function region(start,v,to){
  let n=1;queue[0]=start;mask[start]=to
  for(let t=0;t<n;t++){
   const j=queue[t]
   for(const p of [j-1,j+1,j-w,j+w])if(mask[p]===v){mask[p]=to;queue[n++]=p}
  }
  return n
 }
 let main=[]
 for(let j=0;j<size;j++)if(mask[j]===1){
  let n=region(j,1,2)
  if(n>main.length)main=queue.slice(0,n)
 }
 if(main.length<18000)throw Error('Missing character '+[i,k])
 mask.fill(0)
 let x0=w,y0=w,x1=0,y1=0
 for(const j of main){
  const x=j%w,y=Math.floor(j/w)
  x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  mask[j]=1
 }
 if(Math.min(x0,y0,w-1-x1,w-1-y1)<3)console.warn('edge',i,k,x0,x1,y0,y1)
 region(0,0,3)
 for(let j=0;j<size;j++)if(mask[j]===0){
  let n=region(j,0,2),grey=0
  for(let t=0;t<n;t++){
   let a=queue[t]*4,r=data[a],g=data[a+1],b=data[a+2]
   if(r>110&&r<208&&Math.abs(r-g)<22&&Math.abs(g-b)<29)grey++
  }
  const typing=k===4||k===5||k>=22&&k<=27
  if(n>75&&grey>n*.78&&!(typing&&(i===3||i===0)&&queue[0]/w>w*.73))
   for(let t=0;t<n;t++)mask[queue[t]]=3
 }
 // Same keyboard across all six frames. Protect its pale lower bevel.
 if(i===0&&k>=22&&k<=27)for(let x=162;x<=385;x++){
  let top=x<220?348+(x-162)*.38:370-(x-220)*.226
  let bottom=x<220?365+(x-162)*.40:388-(x-220)*.228
  for(let y=Math.floor(top)-5;y<=Math.floor(bottom);y++)mask[y*w+x]=1
 }
 for(let j=0;j<size;j++)if(mask[j]===3)data.fill(0,j*4,j*4+4)
 return {data,x0,x1,y0,y1}
}
async function build(){
 const layers=[],dir='sprites/team'
 for(let i=0;i<4;i++){
 const folder=dir+'/'+names[i];fs.mkdirSync(folder,{recursive:true})
 for(let part=0;part<2;part++){
 const id=[4,0,2,6][i]+part
 const src=path.join(process.argv[2]||'sprites/source','Gemini_Generated_Image_hgq8jehgq8jehgq8'+(id?' ('+id+')':'')+'.png')
 const {data,info}=await sharp(src).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const w=info.height/4,cols=part?6:4
 if(info.width!==w*cols)throw Error(src)
 for(let n=0;n<4*cols;n++){
 const k=n+16*part,cell=Buffer.alloc(w*w*4)
 for(let y=0;y<w;y++){
 let start=4*((Math.floor(n/cols)*w+y)*info.width+n%cols*w)
 data.copy(cell,y*w*4,start,start+w*4)
 }
 const {x0,x1,y0,y1}=isolate(cell,w,i,k)
 const raw={width:w,height:w,channels:4}
 await sharp(cell,{raw}).png().toFile(folder+'/'+String(k).padStart(2,'0')+'-'+labels[k]+'.png')
 const width=x1-x0+1,height=y1-y0+1
 const scale=Math.min(184/width,178/height,[.434,.402,.395,.387][i]*512/w)
 const W=Math.round(width*scale),H=Math.round(height*scale)
 let input=await sharp(cell,{raw}).extract({left:x0,top:y0,width,height}).resize(W,H,{fit:'fill'}).png().toBuffer()
 layers.push({input,left:k%10*192+Math.round((192-W)/2),top:(i*4+Math.floor(k/10))*192+182-H})
 }}
 }
 const sheet=await sharp({create:{width:1920,height:3072,channels:4,background:'#0000'}}).composite(layers).png().toBuffer()
 fs.writeFileSync('sprites/team.png',sheet)
 await sharp(sheet).resize(900).flatten({background:'#344659'}).png().toFile('team-check.png')
}
build().catch(e=>{console.error(e);process.exitCode=1})
