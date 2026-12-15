const fs=require('fs'),http=require('http'),{chromium}=require('playwright-core'),assert=require('assert')
const server=http.createServer((req,res)=>{let file=req.url.split('?')[0];if(file==='/')file='/index.html';if(file==='/preview.json')return res.end(fs.readFileSync('view/preview.json'));if(!/^\/(assets\/[\w.-]+|index.html)$/.test(file)||!fs.existsSync('dist'+file))return res.writeHead(404).end();res.setHeader('content-type',({'js':'application/javascript','html':'text/html','css':'text/css'})[file.split('.').pop()]||'application/octet-stream');res.end(fs.readFileSync('dist'+file))})
server.listen(0,'127.0.0.1',async()=>{
let b=await chromium.launch({channel:'chrome',headless:true})
try{
let p=await b.newPage({viewport:{width:1340,height:864},colorScheme:'light'}),url='http://127.0.0.1:'+server.address().port
p.setDefaultTimeout(3800);p.on('pageerror',e=>console.error('page error',e))
const model=require('./office.cjs').snapshot()
await p.route('**/preview.json',r=>r.fulfill({json:model}))
await p.goto(url+'/?2')
await p.waitForSelector('.chart')
await p.evaluate(()=>document.fonts.ready)
for(const width of [1920,390,320]){
 await p.setViewportSize({width,height:920})
 const chart=p.locator('.chart').first()
 const result=await chart.evaluate(c=>({points:c.querySelectorAll('circle').length,d:Math.max(...Array.from(c.querySelectorAll('circle'),a=>a.getBoundingClientRect().width)),height:c.clientHeight,overflow:document.documentElement.scrollWidth>innerWidth}))
 console.log(width,result)
 await chart.locator('../..').screenshot({path:'trend-'+width+'.png'})
 if(process.argv[2])assert(result.d<=4.1&&!result.overflow&&result.height>=120)
}
}finally{await b.close();server.close()}
})

