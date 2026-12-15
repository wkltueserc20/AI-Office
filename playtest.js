const fs=require('fs'),http=require('http'),{chromium}=require('playwright-core'),assert=require('assert')
const server=http.createServer((req,res)=>{let file=req.url.split('?')[0];if(file==='/')file='/index.html';if(file==='/preview.json')return res.end(fs.readFileSync('view/preview.json'));if(!/^\/(assets\/[\w.-]+|index.html)$/.test(file)||!fs.existsSync('dist'+file))return res.writeHead(404).end();res.setHeader('content-type',({'js':'application/javascript','html':'text/html','css':'text/css'})[file.split('.').pop()]||'application/octet-stream');res.end(fs.readFileSync('dist'+file))})
server.listen(0,'127.0.0.1',async()=>{
let b=await chromium.launch({channel:'chrome',headless:true})
try{
let p=await b.newPage({viewport:{width:1340,height:864},colorScheme:'light'}),url='http://127.0.0.1:'+server.address().port
p.setDefaultTimeout(3800);p.on('pageerror',e=>console.error('page error',e))
await p.goto(url);await p.waitForSelector('.map canvas[data-ready="true"]');await p.waitForTimeout(120);await p.evaluate(()=>document.fonts.ready)
const click=s=>p.locator(s).click(),shot=path=>p.screenshot({path:path+'.png'})
await shot('new');await p.locator('.map').screenshot({path:'characters.png'})
for(let width of [1440,1024,820,768,390,320]){
 await p.setViewportSize({width,height:844})
 if(width===390||width===320)await shot('new'+width)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
await p.setViewportSize({width:1300,height:900})
await p.locator('.hot').first().focus();await p.keyboard.press('Enter')
await p.waitForSelector('.friend');await click('.gamebar button:has-text("看額度")');await p.waitForSelector('dialog');await click('.close')
await click('.gamebar .action');await click('.gamebar button:last-child')
await p.waitForFunction(()=>document.querySelector('.gamebar').innerText.includes('拿到熱咖啡'));await p.waitForTimeout(240);await p.locator('.map').screenshot({path:'coffee.png'})
await p.locator('.hot').nth(1).click();await p.waitForSelector('.friend')
await p.locator('.hot').nth(2).click();await p.waitForSelector('.friend')
await p.waitForFunction(()=>document.querySelector('.quest').textContent.includes('3/3'))
await click('.wallet');await click('.game dialog .setting:nth-of-type(4) button');await click('.close');await p.waitForTimeout(230);await p.locator('.map').screenshot({path:'crown.png'})
await click('[aria-label="玩街機"]');await p.waitForSelector('.arcade');await click('.arcade .primary')
for(let i=0;i<5;i++){await p.waitForTimeout(220);await p.keyboard.press('Space')}
assert((await p.locator('.arcade').innerText()).includes('完成'))
await click('.close');await click('[aria-label="放大辦公室"]');await p.keyboard.press('Escape');await p.waitForSelector('.bigroom',{state:'hidden'})
await click('.freeze');await p.locator('.hot').first().click();await p.waitForSelector('.friend')
await p.reload();await p.waitForSelector('.quest');assert((await p.locator('.quest').textContent()).includes('3/3'))
console.log('play test passed')
}finally{await b.close();server.close()}
})
