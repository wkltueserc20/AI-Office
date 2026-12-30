const {app,BrowserWindow,Tray,Menu,ipcMain,Notification,dialog,powerMonitor,globalShortcut}=require('electron'),path=require('path'),fs=require('fs'),os=require('os'),{spawn}=require('child_process'),{Worker}=require('worker_threads')
if(!app.requestSingleInstanceLock())app.quit()
else{
const {root}=require('./sources.cjs'),{state,snapshot,save,patrol,bridge,collect,log,usageFolder,setUsageFolder}=require('./office.cjs')
let main,mini,tray,worker,timer,closing=false,last=0,scanning=false
const testing=process.argv.includes('--office-selftest')
const icon=path.join(__dirname,'icon.png')
app.setAppUserModelId('local.office.ai')
const windows=()=>[main,mini].filter(w=>w&&!w.isDestroyed())
function traySummary(){
 if(!tray)return
 const labels=[['codex','Codex'],['agy','AGY'],['claude','Claude']]
 const parts=labels.map(([k,n])=>{
  const r=state.services[k],g=r?.groups?.[state.settings[k+'group']||0]||r?.groups?.[0]
  const lo=g?.b?.reduce((a,b)=>!a||a.left>b.left?b:a,null)
  return `${n} ${lo&&!r.issue?Math.floor(lo.left)+'%':'—'}`
 })
 tray.setToolTip('AI Office · '+parts.join(' | '))
}
function push(extra){
 traySummary()
 let ws=windows().filter(w=>w.isVisible())
 if(ws.length){let s=extra?{...snapshot(),...extra}:snapshot();for(let w of ws)w.webContents.send('change',s)}
}
function notify(body){if(state.settings.notify!==false&&Notification.isSupported())new Notification({title:'AI Office',body,icon}).show()}
function refresh(){if(!state.busy){last=Date.now();patrol(push,notify).catch(()=>log('all','巡邏失敗'))}}
function show(detailIdx){
 if(!main)return
 if(main.isMinimized())main.restore()
 main.show();main.focus()
 push(typeof detailIdx==='number'?{openDetail:detailIdx}:undefined)
}
function open(small=false){
 const bg=state.settings.theme==='dark'?'#111112':'#f1f4f7'
 const win=new BrowserWindow({title:'AI Office',icon,show:false,autoHideMenuBar:true,width:small?336:1340,height:small?286:910,minWidth:320,minHeight:small?220:480,alwaysOnTop:small,frame:!small,backgroundColor:bg,webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault())
 win.loadFile(path.join(__dirname,'dist/index.html'),{hash:small?'mini':''})
 win.once('ready-to-show',()=>{win.show();push()})
 win.on('close',e=>{if(!closing){e.preventDefault();win.hide()}})
 return win
}
function toggle(){if(!mini)mini=open(true);else if(mini.isVisible())mini.hide();else{mini.show();push()}mini.setOpacity(state.settings.opacity||1)}
function syncShortcut(){
 try{
  globalShortcut.unregister('CommandOrControl+Shift+O')
  if(state.settings.hotkey!==false)globalShortcut.register('CommandOrControl+Shift+O',toggle)
 }catch{}
}
function menu(){
 tray.setContextMenu(Menu.buildFromTemplate([{label:'開啟辦公室',click:()=>show()},{label:'迷你視窗 (Ctrl+Shift+O)',click:toggle},{label:'立即巡邏',click:refresh},{label:state.settings.pause?'恢復監控':'暫停監控',click:()=>prefs({pause:!state.settings.pause})},{type:'separator'},{label:'結束 AI Office',click:()=>app.quit()}]))
}
function prefs(p){
 if('startup' in p)app.setLoginItemSettings({openAtLogin:p.startup,path:process.env.PORTABLE_EXECUTABLE_FILE||process.execPath})
 save(p);menu();syncShortcut();if(mini)mini.setOpacity(state.settings.opacity||1);push();if(p.pause===false)refresh()
}
function scan(){if(!scanning&&!state.settings.pause){scanning=true;worker.postMessage(1)}}
app.on('second-instance',()=>show())
app.on('before-quit',()=>{closing=true;clearInterval(timer);worker?.terminate()})
app.on('will-quit',()=>{try{globalShortcut.unregisterAll()}catch{}})
app.whenReady().then(()=>{
 ipcMain.handle('office',async(e,action,v)=>{
 if(!windows().some(w=>w.webContents===e.sender))return
 switch(action){
 case 'read':return snapshot()
 case 'refresh':refresh();scan();break
 case 'main':show(typeof v==='number'?v:undefined);break
 case 'mini':toggle();break
 case 'quit':app.quit();break
 case 'save':prefs(v);break
 case 'bridge':try{let ok=bridge();push();return ok}catch{return false}
 case 'pick-folder':{
  const cur=usageFolder()
  const {canceled,filePaths}=await dialog.showOpenDialog(main,{title:'選擇 Claude /usage 背景查詢目錄',defaultPath:cur&&fs.existsSync(cur)?cur:os.homedir(),properties:['openDirectory','createDirectory']})
  if(canceled||!filePaths?.[0])return ''
  const saved=setUsageFolder(filePaths[0]);push();return saved
 }
 case 'trust-claude':{
  const dir=usageFolder()
  if(!dir||!fs.existsSync(dir))return false
  try{
   const p=spawn('cmd.exe',['/c','start','Claude Code Trust Check','powershell.exe','-NoExit','-Command','claude'],{cwd:dir,detached:true,stdio:'ignore',windowsHide:false})
   p.unref();return true
  }catch{return false}
 }
 case 'export':case 'backup':{
 const csv=action==='export'
 let {filePath}=await dialog.showSaveDialog(main,{defaultPath:csv?'AI-Office.csv':'AI-Office.db'})
 if(!filePath)return
 if(csv){
 const rows=['time,service,profile,group,period,remaining_percent,reset']
 for(let r of snapshot().history)for(let g of r.groups)for(let b of g.b)rows.push([new Date(r.at).toISOString(),r.k,r.acct,g.name,b.period,b.left,b.reset?new Date(b.reset).toISOString():''].map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(','))
 fs.writeFileSync(filePath,'\uFEFF'+rows.join('\r\n'))
 }else if(path.resolve(filePath)!==path.join(root,'office.db'))fs.copyFileSync(path.join(root,'office.db'),filePath)
 return true}
 }
 })
 main=open();if(testing){
 let times=0,check=setInterval(async()=>{
 if((state.busy||state.scanning)&&++times<45)return
 clearInterval(check)
 let result={sessions:state.sessions.length,fail:state.fail,groups:Object.values(state.services).map(v=>v.groups?.length||0),view:await main.webContents.executeJavaScript("document.querySelectorAll('article').length")}
 fs.writeFileSync(path.join(root,'selftest.json'),JSON.stringify(result))
 app.quit()
 },1000)
 }
 tray=new Tray(require('electron').nativeImage.createFromPath(icon).resize({width:20,height:20}));traySummary();tray.on('click',()=>show());menu();syncShortcut()
 worker=new Worker(path.join(__dirname,'stats.cjs'))
 worker.on('message',m=>{scanning=false;let update=state.scanning||m.fail!==state.fail||m.sessions?.[0]?.time!==state.sessions[0]?.time;Object.assign(state,m,{scanning:false});if(update)push()});worker.on('error',()=>{state.fail=1;state.scanning=false;push()})
 scan();if(!state.settings.pause)refresh()
 let stamp=0
 timer=setInterval(()=>{
 if(state.settings.pause)return
 scan()
 if(Date.now()-last>=(state.settings.interval||5)*60000)refresh()
 let t=fs.statSync(path.join(root,'claude.json'),{throwIfNoEntry:false})?.mtimeMs
 if(t&&t!==stamp&&!state.busy){stamp=t;collect('claude',notify).then(push)}
 },15000)
 powerMonitor.on('resume',()=>{if(!state.settings.pause)refresh()})
})
}
