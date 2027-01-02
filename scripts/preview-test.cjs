const {spawn,spawnSync}=require('node:child_process')
const path=require('node:path')
const address='127.0.0.1:18879'
const server=spawn(path.resolve('.tools/learn.exe'),[],{
 cwd:'.tools',windowsHide:true,env:{...process.env,MUGI_ADDR:address}
})
server.stderr.once('data',data=>{
 try{
  if(!String(data).includes(address))throw Error(String(data))
  for(const script of process.argv.slice(2)){
   const result=spawnSync(process.execPath,[script],{
    windowsHide:true,stdio:'inherit',env:{...process.env,MUGI_URL:'http://'+address}
   })
   if(result.status!==0){process.exitCode=1;break}
  }
 }finally{server.kill()}
})
