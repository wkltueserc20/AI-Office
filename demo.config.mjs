import sharp from 'sharp'
export default {
 publicDir:false,
 plugins:[{
  name:'demo-sprite-compression',enforce:'pre',
  transformIndexHtml:{
   order:'pre',
   handler(html){return html.replace('</head>','<link rel="stylesheet" href="./demo.css"></head>')}
  },
  async load(id){
   if(!/\/sprites\/(team\.png|team\/\w+\/00-idle\.png)\?inline$/.test(id))return
   const file=id.split('?')[0]
   const buf=await sharp(file).webp({quality:89,alphaQuality:100}).toBuffer()
   if(file.endsWith('/team.png')){
    const ref=this.emitFile({type:'asset',name:'team.webp',source:buf})
    return 'export default import.meta.ROLLUP_FILE_URL_'+ref
   }
   return 'export default "data:image/webp;base64,'+buf.toString('base64')+'"'
  }
 }]
}
