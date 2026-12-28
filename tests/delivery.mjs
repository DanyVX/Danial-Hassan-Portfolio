// Check the real preview, including content negotiation and byte ranges.
// Run with npm start in another terminal. This script uses the local build.
import {strict as assert} from 'node:assert'
import {readFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'
import {profile} from '../src/profile.mjs'
import {projects} from '../src/projects.mjs'
const base=new URL(process.env.TEST_URL||'http://127.0.0.1:3000/')
const types={
  '.html':'text/html','.js':'text/javascript','.css':'text/css',
  '.txt':'text/plain','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml',
  '.json':'application/json','.pdf':'application/pdf','.woff2':'font/woff2',
  '.mp4':'video/mp4','.webm':'video/webm'
}
const build=new URL('../dist/',import.meta.url)
const files=[]
function collect(dir,path=''){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const relative=path+entry.name
    assert.ok(!entry.name.startsWith('.')&&!entry.isSymbolicLink(),relative)
    if(entry.isDirectory())collect(new URL(relative+'/',build),relative+'/')
    else files.push(relative)
  }
}
collect(build)
let total=0
for(const file of files){
  const mime=types[extname(file)]
  assert.ok(mime,'Unexpected file '+file)
  const buf=readFileSync(new URL(file,build))
  assert.ok(buf.length>0)
  if(mime.startsWith('text/')||mime.includes('json')||mime.includes('svg')){
    const txt=buf.toString()
    assert.doesNotMatch(txt,/\/workspace\/|file:\/\/\/|\/Users\/|localhost:\d+|127\.0\.0\.1:\d+/)
    if(file==='index.html'||file==='style.css'){
      for(const [,target] of txt.matchAll(/(?:src=|href=|data-webm=|data-src=|url\()["']?\.\/([A-Za-z0-9_./-]+)/g))
        assert.ok(files.includes(target),file+' refers to missing '+target)
    }
  }
  const url=new URL(file,base)
  const res=await fetch(url,{headers:{'Accept-Encoding':'identity'}})
  assert.equal(res.status,200,file)
  assert.ok(res.headers.get('content-type')?.startsWith(mime),file)
  assert.ok(Buffer.from(await res.arrayBuffer()).equals(buf),file)
  total+=buf.length
  const head=await fetch(url,{method:'HEAD',headers:{'Accept-Encoding':'identity'}})
  assert.equal(Number(head.headers.get('content-length')),buf.length,file)
  assert.equal((await head.arrayBuffer()).byteLength,0)
}
console.log(files.length,'files served with matching bytes, HEAD metadata and MIME types,',total,'bytes')
const root=await fetch(base)
const page=await root.text()
assert.equal(page,readFileSync(new URL('index.html',build),'utf8'))
assert.ok(page.includes('mailto:'+profile.email))
assert.ok(page.includes('href="'+profile.linkedin+'"'))
for(const item of projects)assert.ok(page.includes('href="#project/'+item.id+'"'))
for(const format of ['br','gzip']){
  const url=new URL('site.js',base)
  const headers={'Accept-Encoding':format}
  const response=await fetch(url,{headers})
  assert.equal(response.headers.get('content-encoding'),format)
  assert.ok(Buffer.from(await response.arrayBuffer()).equals(readFileSync(new URL('site.js',build))))
  headers['If-None-Match']=response.headers.get('etag')
  assert.equal((await fetch(url,{headers})).status,304)
}
for(const media of [profile.resume,'media/liquid.webm','media/liquid.mp4']){
  const bin=readFileSync(new URL(media,build))
  for(const [range,start,end] of [['80-161',80,162],['-13',bin.length-13,bin.length]]){
    const partial=await fetch(new URL(media,base),{headers:{Range:'bytes='+range}})
    assert.equal(partial.status,206)
    assert.equal(partial.headers.get('content-range'),'bytes '+start+'-'+(end-1)+'/'+bin.length)
    assert.ok(Buffer.from(await partial.arrayBuffer()).equals(bin.subarray(start,end)))
  }
  assert.equal((await fetch(new URL(media,base),{headers:{Range:'bytes='+bin.length+'-'}})).status,416)
}
const missing=await fetch(new URL('nonexistent/route',base),{headers:{Accept:'text/html'}})
assert.equal(missing.status,404)
assert.match(await missing.text(),/Wrong turn\./)
console.log('Root, project and contact paths, compression, revalidation, video/PDF ranges and 404 passed')
