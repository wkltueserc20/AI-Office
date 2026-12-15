const fs=require('fs'),path=require('path'),assert=require('assert'),{_electron}=require('playwright-core')
const tmp=fs.mkdtempSync(path.resolve('qa-game-'))
process.env.LOCALAPPDATA=tmp
const office=require('./office.cjs')
office.save({pause:true,notify:false})
const db=new(require('node:sqlite').DatabaseSync)(path.join(tmp,'AI-Office','office.db'))
for(let [k,v] of Object.entries(JSON.parse(fs.readFileSync('view/preview.json')).services))db.prepare('insert into readings(t,k,a,data) values(?,?,?,?)').run(v.at||Date.now(),k,'local',JSON.stringify(v))
db.close()
;(async()=>{
const app=await _electron.launch({args:['--user-data-dir='+path.join(tmp,'profile'),'.'],executablePath:process.argv[2]||require('electron'),env:{...process.env,ELECTRON_RUN_AS_NODE:undefined},timeout:15000})
try{
const w=await app.firstWindow();w.setDefaultTimeout(4500)
w.on('pageerror',e=>console.error(e.message))
const ready=()=>w.waitForSelector('.map canvas[data-sprites="animated"]')
await ready()
for(let width of [1440,1024,820,768,390,320]){
 await w.setViewportSize({width,height:900})
 await w.locator('.level').focus();await w.keyboard.press('Tab')
 assert(await w.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle!=='none'))
 for(let i=0;i<7;i++){
 if(width<=1060)await w.locator('.hamb').click()
 await w.locator('nav button').nth(i).click()
 assert(await w.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+i)
 }
 if(width<=1060)await w.locator('.hamb').click()
 await w.locator('nav button').first().click()
 await ready()
}
await w.setViewportSize({width:1340,height:840})
await w.locator('.hot').nth(1).focus()
await w.keyboard.down('w');await w.waitForTimeout(600);await w.keyboard.up('w')
await w.keyboard.press('e');await w.waitForSelector('.friend')
await w.waitForFunction(async()=> (await window.office.run('read')).settings.game.visits.length===1)
await w.reload();await w.waitForSelector('.quest')
assert((await w.locator('.quest').innerText()).includes('1/3'))
await w.locator('.freeze').click();await w.waitForSelector('.game.paused')
await w.reload();await ready();await w.waitForSelector('.game.paused')
await w.locator('.freeze').click();await w.waitForSelector('.game:not(.paused)')
for(let i=0;i<3;i++){await w.locator('.more').nth(i).click();await w.locator('.close').click()}
await w.getByLabel('Antigravity 模型群組').selectOption('1');await w.getByLabel('Antigravity 模型群組').selectOption('0')
console.log('Electron: 42 pages, focus, hotkeys, SQLite, reload, pause, details, groups passed')
}finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
