const fs=require('fs'),http=require('http'),{chromium}=require('playwright-core'),assert=require('assert')
const server=http.createServer((req,res)=>{let file=req.url.split('?')[0];if(file==='/')file='/index.html';if(file==='/preview.json')return res.end(fs.readFileSync('view/preview.json'));if(!/^\/(assets\/[\w.-]+|index.html)$/.test(file)||!fs.existsSync('dist'+file))return res.writeHead(404).end();res.setHeader('content-type',({'js':'application/javascript','html':'text/html','css':'text/css'})[file.split('.').pop()]||'application/octet-stream');res.end(fs.readFileSync('dist'+file))})
server.listen(0,'127.0.0.1',async()=>{
let b=await chromium.launch({channel:'chrome',headless:true})
try{
let p=await b.newPage({viewport:{width:1340,height:864},colorScheme:'light'}),url='http://127.0.0.1:'+server.address().port
p.setDefaultTimeout(3800);p.on('pageerror',e=>console.error('page error',e))
const model=JSON.parse(fs.readFileSync('view/preview.json','utf8'))
for(const x of Object.values(model.services)){delete x.issue;x.at=Date.now();for(const g of x.groups)for(const q of g.b)q.reset=Date.now()+3600000}
model.services.codex.groups[0].b=[{period:'weekly',left:77},{period:'5h',left:54}]
let group=model.services.claude.groups[0]
await p.route('**/preview.json',r=>r.fulfill({json:model}))
for(const mana of [undefined,0,0.5,49,100]){
 group.b=[{period:'weekly',left:1}]
 if(mana!==undefined)group.b.push({period:'5h',left:mana})
 await p.goto(url)
 await p.waitForSelector('.map canvas[data-ready=true]')
 const vals=await p.locator('.gauge em').allTextContents()
 assert.deepEqual(vals.slice(0,2),['77%','54%'])
 assert.deepEqual(vals.slice(-2),['1%',mana===undefined?'100%*':mana===0.5?'<1%':mana+'%'])
 if(mana===undefined){
 await p.locator('.map').screenshot({path:'vitals.png'})
 for(let width of [320,390,720,1024,1440]){
 await p.setViewportSize({width,height:850})
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll('.gauges,.gauge')).every(x=>x.scrollWidth<=x.clientWidth+1)))
 }
 }
}
console.log('Weekly and 5h readings, missing Claude, real 0, fractional, 49, 100 passed')
}finally{await b.close();server.close()}
})
