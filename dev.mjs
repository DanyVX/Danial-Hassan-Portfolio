// Small local development loop for the same static output as npm run build.
// Each build runs in a new module context so templates and JSON are reloaded.
import {watch} from 'node:fs'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('.',import.meta.url))
let timer,busy=false,queued=false,started=false
function compile(){
  if(busy){queued=true;return}
  busy=true
  const job=spawn(process.execPath,['build.mjs'],{
    cwd:root,stdio:'inherit',env:{...process.env,DEV:'1'}
  })
  job.once('exit',async code=>{
    busy=false
    if(code===0&&!started){
      started=true
      await import('./serve.mjs')
    }else if(code===0)console.log('Updated dist. Refresh your browser.')
    else console.error('Build failed. Edit and save a source file to retry.')
    if(queued){queued=false;compile()}
  })
}
function schedule(){
  clearTimeout(timer)
  timer=setTimeout(compile,100)
}
for(const dir of ['src','public'])watch(new URL(dir+'/',import.meta.url),{recursive:true},schedule)
watch(new URL('build.mjs',import.meta.url),schedule)
compile()
