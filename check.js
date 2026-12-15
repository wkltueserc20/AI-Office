const {_electron}=require('playwright-core'),fs=require('fs')
;(async()=>{
const app=await _electron.launch({args:['.'],executablePath:process.argv[2]||require('electron'),env:{...process.env,ELECTRON_RUN_AS_NODE:undefined}})
try{
app.process().stderr.on('data',s=>console.log('app',s.toString().slice(0,200)))
const w=await app.firstWindow()
w.on('pageerror',e=>console.log('ERROR',e.message));w.setDefaultTimeout(35000)
await w.waitForSelector('.floor')
await w.keyboard.press('Tab');console.log("focus",await w.evaluate(()=>getComputedStyle(document.activeElement).outline))
console.log(await w.evaluate(()=>getComputedStyle(document.querySelector('section')).backgroundColor))
await w.waitForFunction(()=>!document.querySelector('header .primary').disabled)
const s=await w.evaluate(()=>window.office.run('read'))
console.log(s.sessions.length,s.fail,Object.values(s.services).map(x=>[x.issue,x.groups?.length]))
for(let h of s.history)h.acct='local'
for(let x of Object.values(s.services))x.acct='local'
fs.mkdirSync('view',{recursive:true});fs.cpSync('dist','view',{recursive:true});fs.writeFileSync('view/preview.json',JSON.stringify(s))
for(let width of [1440,1024,820,768,390,320]){
 await w.setViewportSize({width,height:900})
 await w.locator('header .primary').focus();await w.keyboard.press('Shift+Tab')
 if(width===1440||width===390)console.log(width,await w.evaluate(()=>getComputedStyle(document.activeElement).outline))
 await w.locator('h1').click()
 if(width===1440||width===390)await w.screenshot({path:'screen'+width+'.png'})
 for(let i=0;i<7;i++){
 if(width<=1060)await w.locator('.hamb').click()
 await w.locator('nav button').nth(i).click()
 if(await w.evaluate(()=>document.documentElement.scrollWidth>innerWidth))console.log('overflow',width,i)
 }
 if(width<=1060)await w.locator('.hamb').click()
 await w.locator('nav button').first().click()
}
for(let j=0;j<3;j++){await w.locator('.more').nth(j).click();await w.locator('.close').click()}
await w.locator('.freeze').click();await w.waitForSelector('.game.paused');await w.locator('.freeze').click();await w.waitForSelector('.game:not(.paused)')
await w.getByLabel('Antigravity 模型群組').selectOption('1');await w.getByLabel('Antigravity 模型群組').selectOption('0')
await w.evaluate(()=>window.office.run('mini'));let m=app.windows().find(v=>v!==w);if(m)await m.waitForSelector('.mini')
console.log('passed')
}finally{await app.close()}})().catch(e=>{console.error(e);process.exit(1)})
