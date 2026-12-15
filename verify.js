const path=require('path'),fs=require('fs'),assert=require('assert'),{execFileSync}=require('child_process')
const tmp=fs.mkdtempSync(path.resolve('qa-'));process.env.LOCALAPPDATA=tmp;process.env.CLAUDE_CONFIG_DIR=tmp
const {bridge,save,snapshot}=require('./office.cjs'),{claude,root,bucket}=require('./sources.cjs')
const config=path.join(tmp,'settings.json'),file=path.join(tmp,'old.ps1')
fs.writeFileSync(file,"$raw=[Console]::In.ReadToEnd(); if(($raw|ConvertFrom-Json).test -eq 7){'prior-ok'}")
let before={statusLine:{type:'command',command:'powershell -ExecutionPolicy Bypass -File "'+file+'"'},theme:'test'}
fs.writeFileSync(config,JSON.stringify(before))
assert(bridge());assert(snapshot().linked)
const input=JSON.stringify({test:7,rate_limits:{five_hour:{used_percentage:32,resets_at:1900000000},seven_day:{used_percentage:0,resets_at:1999999999}}})
let out=execFileSync('powershell.exe',['-NoProfile','-File',path.join(root,'bridge.ps1')],{input,encoding:'utf8',windowsHide:true})
assert.equal(out.trim(),'Claude | 5h [######----] 68% | 7d [##########] 100% left');assert(!out.includes('prior-ok'));console.log(out.trim());assert.equal(claude().groups[0].b[0].left,68);assert.equal(claude().groups[0].b[1].left,100)
assert(bridge());assert.deepStrictEqual(JSON.parse(fs.readFileSync(config)),before)
assert.throws(()=>bucket('5h',-3));assert.throws(()=>bucket('5h',NaN));assert.equal(bucket('5h',0).left,0)
console.log('standalone status, quota, restore, bounds passed')
