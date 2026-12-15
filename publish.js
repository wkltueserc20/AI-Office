// Only publish the portable binary. Never sweep the surrounding directory.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const dest='D:\\自已做的ai',name='AI-Office.exe',old=path.join(dest,'AI-Office-Portable-1.1.0.exe')
const source=path.join(__dirname,'finalbuild','AI-Office-Portable.exe'),out=path.join(dest,name),stage=out+'.'+process.pid+'.pending'
async function sha(file){
 const h=crypto.createHash('sha256')
 for await(const part of fs.createReadStream(file))h.update(part)
 return h.digest('hex')
}
async function publish(){
 if(!fs.existsSync('D:\\'))throw Error('D: unavailable')
 fs.mkdirSync(dest,{recursive:true})
 const hash=await sha(source)
 if(fs.existsSync(out)&&fs.lstatSync(out).isSymbolicLink())throw Error('Refusing unexpected symlink')
 fs.copyFileSync(source,stage,fs.constants.COPYFILE_EXCL)
 try{
 if(await sha(stage)!==hash)throw Error('Staging verification failed')
 fs.renameSync(stage,out)
 if(await sha(out)!==hash)throw Error('Destination verification failed')
 if(fs.existsSync(old)&&await sha(old)==='36d16f20a6068542773c528ef23a1c3448e69a41b628b3489aae62061c7658c0'&&fs.existsSync(path.join(__dirname,'release',path.basename(old)))&&await sha(path.join(__dirname,'release',path.basename(old)))===await sha(old))fs.unlinkSync(old)
 console.log('Published',out,hash)
 }finally{if(fs.existsSync(stage))fs.unlinkSync(stage)}
}
publish().catch(e=>{console.error(e.message);process.exitCode=1})
