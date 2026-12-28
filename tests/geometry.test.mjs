import {cadence} from '../src/cadence.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {parts,projection,switchGeometry} from '../src/key-shape.mjs'
import plates from '../src/plates.json' with {type:'json'}
import name from '../src/name.json' with {type:'json'}
import {flatten} from '../src/lettering.js'
import {terrain,project} from '../src/terrain.js'
import {placeLabels} from '../src/markers.js'
import {projects} from '../src/projects.mjs'
import {skills} from '../src/skills.mjs'
import {parts as printGroups} from '../src/print-parts.mjs'
import {editions} from '../src/editions.mjs'
import {page} from '../src/page.mjs'
import revisions from '../src/revisions.json' with {type:'json'}

test('Each moving part has a matching image plate and every triangle fits the atlas',()=>{
  assert.deepEqual(parts,['frame','coil','shell','slider','cap'])
  const models=switchGeometry()
  assert.equal(models.length,parts.length)
  assert.equal(plates.length,models.length)
  for(const [j,mesh] of models.entries()){
    const sheet=plates[j]
    assert.ok(mesh.length>0)
    assert.equal(sheet.file,'key-'+parts[j])
    const file=readFileSync('public/media/'+sheet.file+'.webp')
    assert.equal(file.subarray(8,12).toString(),'WEBP')
    for(const face of mesh)for(const v of face.slice(0,3)){
      const [x,y,z]=projection(...v)
      assert.ok(Number.isFinite(z)&&Math.abs(z)<1)
      assert.ok(x>=sheet.x-.002&&x<=sheet.x+sheet.w+.002)
      assert.ok(y>=sheet.y-.002&&y<=sheet.y+sheet.h+.002)
    }
  }
  assert.equal(statSync('src/switch.mesh').size,256*256)
  assert.equal(statSync('src/earth.mesh').size%4,0)
})

test('All name contours are closed, finite and in the two intended lines',()=>{
  assert.equal(name.glyphs.length,12)
  for(const [i,g] of name.glyphs.entries()){
    assert.equal(g.row,Math.floor(i/6))
    assert.ok(g.x>=0&&g.x<=name.width)
    assert.ok(!i||i===6||g.x>name.glyphs[i-1].x)
    const paths=flatten(g.d)
    assert.ok(paths.length)
    for(const path of paths){
      assert.deepEqual(path[0],path.at(-1))
      assert.ok(path.every(([x,y])=>Number.isFinite(x+y)))
    }
  }
})

test('Terrain meshes and label placement survive the rotation and zoom limits',()=>{
  for(const [width,height] of [[390,844],[320,568],[844,390],[1440,900]]){
    const tall=width<height
    const {anchors,cols,rows,points,altitude}=terrain(tall,65,49)
    assert.equal(points.length,cols*rows*4)
    assert.ok(points.every(Number.isFinite))
    assert.equal(anchors.length,projects.length)
    for(const [u,v,a] of anchors){
      assert.equal(a,altitude(u,v))
      assert.ok(a>.05)
    }
    for(let i=0;i<points.length;i+=4){
      assert.ok(Math.abs(altitude(points[i],points[i+1])-points[i+2])<.00001)
      assert.ok(points[i+3]>=.079 && points[i+3]<=1.25)
    }
    const dimensions=[117,150,147,132].map(w=>({w:w*(width<500?.88:1),h:height<500?30:40}))
    const limit=tall?.155:.255
    const view={width,height,top:height<500?110:width<500?150:225,gap:height<500?18:43}
    for(const yaw of [-limit,0,limit])for(const pitch of [-.46,0,.46])for(const zoom of [.85,1,tall?1.08:1.14]){
      const points=anchors.map(a=>project(...a,{tall,w:width,h:height},{yaw,pitch,zoom}))
      const boxes=placeLabels(points,dimensions,view)
      assert.equal(boxes.length,4)
      for(const [i,a] of boxes.entries()){
        assert.ok(a.cx>=a.w/2&&a.cx+a.w/2<=width)
        assert.ok(a.cy>=view.top+a.h/2&&a.cy+a.h/2<=height-50)
        for(const b of boxes.slice(i+1)){
          assert.ok(Math.abs(a.cx-b.cx)>=(a.w+b.w)/2||Math.abs(a.cy-b.cy)>=(a.h+b.h)/2,
            JSON.stringify({width,height,yaw,pitch,zoom,a,b}))
        }
      }
    }
  }
})
test('Project links, editions, case templates and skills agree',()=>{
  const html=page(),art=editions()
  assert.equal(new Set(projects.map(p=>p.id)).size,4)
  for(const project of projects){
    assert.match(revisions[project.repo],/^[0-9a-f]{40}$/)
    assert.ok(html.includes('/'+project.repo+'/blob/'+revisions[project.repo]+'/'+project.source))
    assert.ok(html.includes('id="tpl-'+project.id+'"'))
    assert.ok(art.includes('<symbol id="'+project.id+'"'))
    for(const group of ['ground',...printGroups[project.id]]){
      const id=project.id+'-'+group
      assert.ok(art.includes('<g id="'+id+'"'))
      assert.ok(html.includes('href="./media/editions.svg#'+id+'"'))
    }
    assert.ok(html.includes('href="./media/editions.svg#'+project.id+'"'))
  }
  for(const [,,link] of skills)assert.ok(link==='lab'||projects[link])
  const body=html.replace(/<template\b[^>]*>[\s\S]*?<\/template>/g,'')
  const ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length)
  for(const [,id] of body.matchAll(/\shref="#([^"]+)"/g)){
    assert.ok(ids.includes(id)||projects.some(p=>'project/'+p.id===id),id)
  }
  assert.ok(!/\b(NaN|undefined|Infinity)\b/.test(art))
})

test('Canvas adapts only to sustained pressure and recovers after stable frames',()=>{
  const sample=cadence()
  for(const ms of [16,46,55,50,610,63,90,80])assert.equal(sample(ms),false)
  assert.equal(sample(84,false),false)
  for(let n=0;n<3;n++)assert.equal(sample(50),false)
  assert.equal(sample(50),true)
  for(let n=0;n<79;n++)assert.equal(sample(16),true)
  assert.equal(sample(32),true)
  for(let n=0;n<79;n++)assert.equal(sample(16),true)
  assert.equal(sample(16),false)
})
