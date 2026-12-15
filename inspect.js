const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(let width of [1440,390,320]){
 const p=await b.newPage({colorScheme:'dark',viewport:{width,height:900}})
 for(let i=0;i<7;i++){
 await p.goto('http://127.0.0.1:5173/?'+i)
 await p.waitForSelector('header')
 const info=await p.evaluate(()=>[document.querySelector('h1').textContent,document.documentElement.scrollWidth>innerWidth,getComputedStyle(document.querySelector('section')).backgroundColor])
 console.log(width,...info)
 if(i===0&&width===390)await p.screenshot({path:'dark.png'})
 }
 await p.close()
 }
 }finally{await b.close()}
})()
