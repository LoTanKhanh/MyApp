let ready
async function launch(binary){
 let s=atob(binary),bytes=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
 s=null
 if(typeof DecompressionStream==='undefined')throw Error('Cần trình duyệt mới có DecompressionStream. Hãy cập nhật Safari hoặc Chrome.')
 let raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const go=new Go(),wasm=await WebAssembly.instantiate(raw,go.importObject)
 go.run(wasm.instance)
}
self.onmessage=async ev=>{
 let {id,binary,jobs,trials,full}=ev.data
 try{
 if(!ready)ready=launch(binary)
 await ready
 for(let i=0;i<jobs.length;i++){
 let result=run(jobs[i],trials,full)
 self.postMessage({id,result,index:i})
 await new Promise(r=>setTimeout(r,0))
 }
 }catch(err){self.postMessage({id,err:String(err.message||err).split('\n')[0].slice(0,270)})}
}
