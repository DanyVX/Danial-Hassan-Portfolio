import {build} from 'esbuild'
import {cp,writeFile,mkdir,access,readFile,rm} from 'node:fs/promises'
import {findPrints} from './src/find-prints.mjs'
import {page} from './src/page.mjs'
import {editions} from './src/editions.mjs'
import {mark} from './src/icons.mjs'

// Keep the public project site separate from the portable, unindexed preview.
const pages=process.argv.includes('--pages')
const site=pages?'https://danyvx.github.io/Danial-Hassan-Portfolio/':process.env.SITE_URL
const out=pages?'.pages/Danial-Hassan-Portfolio':'dist'

// Fail before emitting HTML if a required offline asset is missing.
for(const key of ['fonts/geist.woff2','fonts/plex.woff2','fonts/barlow-condensed.woff2','media/switch.webp','media/switch-small.webp','media/danial.webp',
  ...['frame','coil','shell','slider','cap'].map(part=>'media/key-'+part+'.webp'),
  'media/portfolio.jpg','media/liquid.webm','media/liquid.mp4','Danial-Hassan-CV.pdf','evidence/compatible.json','evidence/incompatible.json']){
  await access('public/'+key)
}
if(pages)await rm(out,{recursive:true,force:true})
await mkdir(out,{recursive:true})
await cp('public',out,{recursive:true})
const options = {bundle:true, minify:!process.env.DEV, target:'es2020', legalComments:'none', charset:'utf8'}
await Promise.all([
  build({...options,entryPoints:['src/print-run.js'],outfile:out+'/print-run.js',format:'esm'}),
  build({...options,entryPoints:['src/main.js'],external:['./print-run.js'],outfile:out+'/site.js', loader:{'.mesh':'binary','.glsl':'text'}}),
  build({...options,entryPoints:['src/site.css'],outfile:out+'/style.css', external:['./fonts/*','./media/*']}),
])
await writeFile(out+'/media/find-prints.svg',findPrints())
await writeFile(out+'/media/editions.svg',editions())
await writeFile(out+'/index.html',page(site,{indexable:pages}))
await writeFile(out+'/dh.svg',mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#183ae6'))
if(pages){
  const prefix=new URL(site).pathname
  const missing=await readFile('public/404.html','utf8')
  await writeFile(out+'/404.html',missing.replace("url('/fonts/",`url('${prefix}fonts/`).replace('href="/"',`href="${prefix}"`))
  await writeFile(out+'/.nojekyll','')
}
console.info('Built Danial Hassan → '+out)
