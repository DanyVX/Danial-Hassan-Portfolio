import {build} from 'esbuild'
import {cp,writeFile,mkdir,access} from 'node:fs/promises'
import {findPrints} from './src/find-prints.mjs'
import {page} from './src/page.mjs'
import {editions} from './src/editions.mjs'
import {mark} from './src/icons.mjs'

// Fail before emitting HTML if a required offline asset is missing.
for(const key of ['fonts/geist.woff2','fonts/plex.woff2','fonts/barlow-condensed.woff2','media/switch.webp','media/switch-small.webp','media/danial.webp',
  ...['frame','coil','shell','slider','cap'].map(part=>'media/key-'+part+'.webp'),
  'media/portfolio.jpg','media/liquid.webm','media/liquid.mp4','Danial-Hassan-CV.pdf','evidence/compatible.json','evidence/incompatible.json']){
  await access('public/'+key)
}
await mkdir('dist',{recursive:true})
await cp('public','dist',{recursive:true})
const options = {bundle:true, minify:!process.env.DEV, target:'es2020', legalComments:'none', charset:'utf8'}
await Promise.all([
  build({...options,entryPoints:['src/print-run.js'],outfile:'dist/print-run.js',format:'esm'}),
  build({...options,entryPoints:['src/main.js'],external:['./print-run.js'],outfile:'dist/site.js', loader:{'.mesh':'binary','.glsl':'text'}}),
  build({...options,entryPoints:['src/site.css'],outfile:'dist/style.css', external:['./fonts/*','./media/*']}),
])
await writeFile('dist/media/find-prints.svg',findPrints())
await writeFile('dist/media/editions.svg',editions())
const html = page(process.env.SITE_URL)
await writeFile('dist/index.html',html)
await writeFile('dist/dh.svg',mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#183ae6'))
console.info('Built Danial Hassan → dist')
