const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('office',{run:(a,b)=>ipcRenderer.invoke('office',a,b),listen:f=>ipcRenderer.on('change',(_,v)=>f(v))})
