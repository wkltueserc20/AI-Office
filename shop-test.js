const fs=require('fs'),http=require('http'),{chromium}=require('playwright-core'),assert=require('assert')
const server=http.createServer((req,res)=>{let file=req.url.split('?')[0];if(file==='/')file='/index.html';if(!/^\/(assets\/[\w.-]+|index.html)$/.test(file)||!fs.existsSync('dist-demo'+file))return res.writeHead(404).end();res.setHeader('content-type',({'js':'application/javascript','html':'text/html','css':'text/css'})[file.split('.').pop()]||'application/octet-stream');res.end(fs.readFileSync('dist-demo'+file))})
server.listen(0,'127.0.0.1',async()=>{
let b=await chromium.launch({channel:'chrome',headless:true})
try{
let p=await b.newPage({viewport:{width:1340,height:864},colorScheme:'light'}),url='http://127.0.0.1:'+server.address().port
p.setDefaultTimeout(3800);p.on('pageerror',e=>console.error('page error',e))
const base=process.argv[2]||url
p.setDefaultTimeout(12000)
await p.goto(base)
await p.waitForSelector('.map canvas[data-sprites=animated]')
const inspect=async()=>p.evaluate(()=>{const d=document.querySelector('dialog'),s=document.querySelector('.shell'),css=getComputedStyle(d);return [s.className,getComputedStyle(s).backgroundColor,css.backgroundColor,css.color,getComputedStyle(d,'::backdrop').backgroundColor,d.clientWidth,d.clientHeight,d.scrollHeight]})
for(const width of [1340,390,320]){
 await p.setViewportSize({width,height:width===1340?864:640})
 for(const mode of ['light','dark']){
 const toggle=p.locator('header .theme')
 if(mode==='dark'&&await toggle.isVisible())await toggle.click()
 await p.locator(mode==='light'?'.wallet':'[aria-label="裝飾店"]').click()
 await p.waitForSelector('dialog[open]')
 const info=await inspect()
 console.log(width,mode,info)
 if(process.argv[3]!=='before'){
 assert(info[0].includes('dark')===(mode==='dark'))
 assert(info[2]===(mode==='dark'?'rgb(31, 31, 34)':'rgb(255, 255, 255)'))
 assert(info[4]!=='rgba(0, 0, 0, 0)')
 assert(await p.evaluate(()=>{let d=document.querySelector('dialog');return d.scrollWidth<=d.clientWidth&&document.documentElement.scrollWidth<=innerWidth&&d.getBoundingClientRect().bottom<=innerHeight}))
 assert(await p.locator('dialog .close').evaluate(el=>el===document.activeElement))
 }
 await p.screenshot({path:'shop-'+width+mode+'.png'})
  await p.locator('dialog').evaluate(d=>d.scrollTop=d.scrollHeight)
 if(mode==='light')await p.keyboard.press('Escape')
 else{
  assert(await p.locator('dialog .close').evaluate(b=>b.getBoundingClientRect().top>0))
  await p.locator('dialog .close').click()
 }
 await p.waitForSelector('dialog',{state:'hidden'})
 }
 if(await p.locator('.shell.dark').count())await p.locator('header .theme').click()
}
await p.setViewportSize({width:1340,height:840})
await p.locator('nav button').nth(6).click()
const theme=p.locator('select').filter({has:p.locator('option[value="system"]')}).first()
for(const mode of ['dark','light','system']){
 await theme.selectOption(mode)
 if(mode==='system')await p.emulateMedia({colorScheme:'dark'})
 await p.waitForSelector(mode==='light'?'.shell:not(.dark)':'.shell.dark')
}
await p.emulateMedia({colorScheme:'light'})
await p.waitForSelector('.shell:not(.dark)')
console.log('Appearance and OS preference passed')
}finally{await b.close();server.close()}
})
