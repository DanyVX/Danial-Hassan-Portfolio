// Tiny preview server. Serves only the built portfolio, with byte ranges for
// Safari video playback and PDF viewers. A static host can serve dist directly.
import {createServer} from 'node:http'
import {createReadStream,readFileSync} from 'node:fs'
import {stat,readFile} from 'node:fs/promises'
import {brotliCompress,gzip,constants} from 'node:zlib'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {extname,resolve} from 'node:path'
const root=fileURLToPath(new URL('./dist/',import.meta.url))
const mime={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2',
 '.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.pdf':'application/pdf',
 '.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8',
}
// Keep the source and the production ZIP portable. Negotiate compression
// for normal requests, and retain raw byte offsets for range requests.
const brotli=promisify(brotliCompress),deflateGzip=promisify(gzip)
const cache=new Map()
async function encoded(path,tag,fmt){
  const key=path+'|'+fmt
  if(cache.get(key)?.tag===tag)return cache.get(key).body
  const body=readFile(path).then(buffer=>fmt==='br'
    ?brotli(buffer,{params:{[constants.BROTLI_PARAM_QUALITY]:5}})
    :deflateGzip(buffer,{level:6}))
  cache.set(key,{tag,body})
  return body
}
function encoding(header=''){
  const weights=Object.fromEntries(header.toLowerCase().split(',').map(value=>{
    const [k,quality]=value.trim().split(/\s*;\s*q=/)
    return [k,quality===undefined?1:Number(quality)]
  }))
  return ['br','gzip'].filter(k=>weights[k]>0).sort((a,b)=>weights[b]-weights[a])[0]
}
const args=process.argv.slice(2)
function option(name){
  const key='--'+name
  const i=args.indexOf(key)
  if(i!==-1&&args[i+1]&&!args[i+1].startsWith('-'))return args[i+1]
  return args.find(s=>s.startsWith(key+'='))?.slice(key.length+1)
}
const port=Number(option('port')||(/^\d+$/.test(args[0])&&args[0])||process.env.PORT||3000)
const host=option('host')||process.env.HOST||'0.0.0.0'
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Specify a port between 1 and 65535')
const missingPage=readFileSync(resolve(root,'404.html'))
const server=createServer(async (req,res)=>{
  const end=n=>{
    if(n===404 && (req.headers.accept||'').includes('text/html')){
      res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':missingPage.length})
      res.end(req.method==='HEAD'?undefined:missingPage)
    }else{res.writeHead(n);res.end()}
  }
  try{
    if(req.method!=='GET'&&req.method!=='HEAD')return end(405)
    const raw=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const path=resolve(root,'.'+(raw==='/'?'/index.html':raw))
    const type=mime[extname(path)]
    if(!path.startsWith(root)||!type||path.includes('\0'))return end(404)
    const f=await stat(path)
    if(!f.isFile())return end(404)
    const text=/^(text|application\/(json|javascript)|image\/svg\+xml)/.test(type)
    const fmt=text&&f.size>=800&&!req.headers.range?encoding(req.headers['accept-encoding']):null
    if(text)res.setHeader('Vary','Accept-Encoding')
    const etag='"'+f.size+'-'+Math.floor(f.mtimeMs)+'-'+(fmt||'raw')+'"'
    res.setHeader('ETag',etag)
    res.setHeader('Cache-Control','private, no-cache')
    res.setHeader('Accept-Ranges','bytes')
    res.setHeader('Content-Type',type)
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    if(req.headers['if-none-match']===etag)return end(304)
    if(fmt){
      const body=await encoded(path,etag,fmt)
      res.setHeader('Content-Encoding',fmt)
      res.setHeader('Content-Length',body.length)
      res.writeHead(200)
      res.end(req.method==='HEAD'?undefined:body)
      return
    }
    let start=0,stop=f.size-1
    const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
    if(match){
      if(match[1]==='')start=Math.max(0,f.size-Number(match[2]))
      else{
        start=Number(match[1])
        if(match[2]!=='')stop=Math.min(stop,Number(match[2]))
      }
      if(stop<start||start>=f.size){
        res.setHeader('Content-Range','bytes */'+f.size)
        return end(416)
      }
      res.setHeader('Content-Range',`bytes ${start}-${stop}/${f.size}`)
    }
    res.setHeader('Content-Length',stop-start+1)
    res.writeHead(match?206:200)
    if(req.method==='HEAD'){res.end();return}
    const stream=createReadStream(path,{start,end:stop})
    stream.on('error',()=>res.destroy())
    res.on('close',()=>stream.destroy())
    stream.pipe(res)
  }catch{
    if(res.headersSent)res.destroy()
    else end(404)
  }
})
server.listen(port,host,()=>console.log(`Portfolio running at http://${host==='0.0.0.0'?'localhost':host}:${port}/`))
