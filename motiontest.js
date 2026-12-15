const fs=require('fs'),http=require('http'),{chromium}=require('playwright-core'),assert=require('assert')
const server=http.createServer((req,res)=>{let file=req.url.split('?')[0];if(file==='/')file='/index.html';if(file==='/preview.json')return res.end(fs.readFileSync('view/preview.json'));if(!/^\/(assets\/[\w.-]+|index.html)$/.test(file)||!fs.existsSync('dist'+file))return res.writeHead(404).end();res.setHeader('content-type',({'js':'application/javascript','html':'text/html','css':'text/css'})[file.split('.').pop()]||'application/octet-stream');res.end(fs.readFileSync('dist'+file))})
server.listen(0,'127.0.0.1',async()=>{
let b=await chromium.launch({channel:'chrome',headless:true})
try{
let p=await b.newPage({viewport:{width:1340,height:864},colorScheme:'light'}),url='http://127.0.0.1:'+server.address().port
p.setDefaultTimeout(3800);p.on('pageerror',e=>console.error('page error',e))
await p.goto(url);await p.waitForSelector('.map canvas[data-ready="true"]');await p.waitForTimeout(120);await p.evaluate(()=>document.fonts.ready)
const click=s=>p.locator(s).click(),shot=path=>p.screenshot({path:path+'.png'})

await click('.posesToggle')
await p.waitForSelector('.poseBar')
for(let width of [1440,1024,820,768,390,320]){
 await p.setViewportSize({width,height:900})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(width===390)await shot('motion390')
}
await p.setViewportSize({width:1340,height:910})
for(let k=0;k<10;k++){
 await p.locator('.poseBar button').nth(k).click()
 await p.waitForTimeout(900)
 await p.locator('.map').screenshot({path:'pose'+k+'.png'})
}
for(let i=0;i<4;i++){
 await p.locator('.poseBar select').selectOption(String(i))
 await p.keyboard.press('1')
 await p.waitForTimeout(300)
}
await click('.freeze');await p.waitForSelector('.game.paused')
await p.waitForTimeout(200);let first=await p.locator('canvas').evaluate(c=>c.toDataURL());await p.waitForTimeout(220)
assert(await p.locator('canvas').evaluate(c=>c.toDataURL())===first)
await click('.freeze')
await p.emulateMedia({reducedMotion:'reduce'})
await p.waitForSelector('.poseBar span')
console.log('Motion OK')
}finally{await b.close();server.close()}
})
