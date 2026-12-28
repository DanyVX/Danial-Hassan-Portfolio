import {mark} from './icons.mjs'
import {projects} from './projects.mjs'

// A table in the same coordinate space as its objects. Each printed surface
// has an origin and two 3D basis vectors. Projecting those three values per
// face keeps text, keys and diagrams attached to the drawing during rotation.
const ink='#15171d',blue='#1f43e3',paper='#fffefa',chalk='#eff0ed'
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,color=paper,r=0,border='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${border}"/>`
const text=(x,y,label,size=12,color=ink,weight=550)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" letter-spacing="-.035em">${label}</text>`
const logo=(x,y,width,color=ink)=>`<g transform="translate(${x} ${y}) scale(${width/77})" color="${color}">${mark.replace(/^<svg[^>]*>/,'<g fill="currentColor">').replace('</svg>','</g>')} </g>`

function laptop(){
  const keyboard=times(5,j=>times(14,i=>{
    if(j===4&&i>3&&i<10)return ''
    return rect(15+i*22,13+j*21,j===4&&i===3?152:19,18,i===0&&!j?blue:ink,3)+
      rect(19+i*22,17+j*21,4,2.5,paper,1)
  }))
  return rect(9,8,318,111,'#b0b4b8',6)+keyboard+rect(110,126,116,56,'#e8e8e5',6,'#6c7177')
}
function screen(){
  const editions=projects.map((p,i)=>`<g transform="translate(${23+74*i} 84)">
     <use href="./media/editions.svg#${p.id}" width="66" height="66"/>
     ${text(0,164-84,p.name,9,ink)}
    </g>`).join('')
  return rect(0,0,336,211,ink,10)+rect(9,9,318,190,paper,4)+
    logo(22,20,32)+text(22,70,'Selected work.',27,ink,650)+
    rect(267,22,41,11,blue,2)+editions+rect(23,183,285,1,ink)
}
function notes(){
  const binding=times(11,i=>`<g transform="translate(-7 ${12+15*i})"><path d="M17 0C-2 -8 -3 4 6 6" stroke="${ink}" stroke-width="4" fill="none"/><circle cx="17" r="3.8" fill="${ink}"/></g>`)
  return rect(0,0,137,182,blue,3,ink)+rect(14,0,1.5,182,'#80a4fd')+
    text(24,39,'Project',26,paper,620)+text(24,64,'notes.',26,paper,620)+
    times(4,i=>rect(24,99+i*12,90,.8,'#bdceff'))+text(24,167,'2026',14,paper)+binding
}
function documentSheet(){
  return rect(0,0,139,190,paper,1,ink)+text(11,24,'Danial Hassan',16,ink,690)+text(12,36,'Software & AI Engineer',8)+
    rect(12,43,116,2,blue)+[0,1,2].map(i=>rect(12,56+i*35,32+i*8,5,ink)+
    times(3,j=>rect(12,66+i*35+j*5,j===2?79:111,2,'#54565e'))).join('')+logo(11,164,24)+
    '<path d="M119 -3v23a5 5 0 1 0 10 0V4a3 3 0 0 0-6 0v13" fill="none" stroke="'+blue+'" stroke-width="2.2"/>'
}
function layer(i){
  return rect(0,0,154,118,i===1?blue:paper,5,ink)+times(5,j=>times(5,k=>{
    const color=i===1?paper:blue
    const visible=i===0||j>=k
    return `<circle cx="${22+27.5*k}" cy="${16+21*j}" r="${i===2?3+6/(Math.abs(k-j)+1):6.9}" fill="${visible?color:'none'}" stroke="${color}"/>`
  }))
}

export function buildDesk(svg,dots){
  let markup=`<defs>
    <pattern id="desk-hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="${ink}" stroke-width="1" opacity=".36"/></pattern>
    <pattern id="desk-stock" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".96" fill="#a5a8b4"/></pattern>
  </defs>`
  const planes=[]
  let item=-1
  const projection=(origin,hor,vert,content,side=0,offset=0)=>{
    const id=planes.length
    planes.push({origin,hor,vert,side,item,offset})
    markup+=`<g data-plane="${id}">${content}</g>`
  }
  const flat=(x,y,z,content,spin=0,spacing=0)=>{
    const cos=Math.cos(spin),sin=Math.sin(spin)
    projection([x,y,z],[cos,sin,0],[-sin,cos,0],content,0,spacing)
  }
  const front=(x,y,z,content)=>projection([x,y,z],[1,0,0],[0,0,-1],content)
  function box(x,y,z,w,d,h,top,edge,detail='',frontArt='',spacing=0){
    for(const i of [-1,1])projection([x+(i===1?w:0),y,z+h],[0,1,0],[0,0,-1],
      rect(0,0,d,h,edge,0,ink)+rect(0,0,d,h,'url(#desk-hatch)'),i,spacing)
    projection([x,y+d,z+h],[1,0,0],[0,0,-1],rect(0,0,w,h,edge,0,ink)+frontArt,0,spacing)
    flat(x,y,z+h,rect(0,0,w,d,top,0,ink)+detail,0,spacing)
  }
  function shadow(x,y,w,h,r=3){
    flat(x+9,y+13,0,rect(0,0,w,h,'#131d462e',r)+rect(0,0,w,h,'url(#desk-hatch)',r))
  }
  const object=(index,draw)=>{
    item=index
    markup+=`<g data-thing="${index}">`
    draw()
    markup+='</g>'
    item=-1
  }

  // Worktop, trim and the printed shadows under the loose objects.
  flat(-450,-222,-35,rect(0,0,922,477,'#d3d4d0',5))
  box(-463,-241,-17,926,482,17,'#e7e8e4','#cccfce',
    rect(0,0,926,482,'url(#desk-stock)')+rect(14,13,898,456,'none',0,'#c0c2c0')+
    rect(464,15,1,451,'#d2d4d3')+rect(14,225,898,1,'#d2d4d3'),
    times(96,i=>rect(17+9.34*i,1,1,i%10===0?11:4,ink))+rect(483,0,33,17,blue))
  shadow(-411,-197,141,186)
  shadow(-191,-140,338,191)
  shadow(227,-170,160,124)
  shadow(-372,17,152,196)
  shadow(-92,101,151,94)
  shadow(225,85,128,102,14)

  object(1,()=>{
    box(-411,-197,0,137,182,13,paper,chalk,'',rect(0,4,137,1,'#888a92')+rect(0,8,137,1,'#888a92'))
    flat(-411,-197,13,notes())
    // Pen alongside the binding.
    box(-253,-177,0,9,124,7,ink,'#555a65',rect(0,18,9,7,blue)+rect(4,26,1,87,paper))
    flat(-253,-53,4,'<path d="M0 0H9L4.5 20Z" fill="'+paper+'" stroke="'+ink+'"/>')
  })
  object(3,()=>{
    box(224,-170,0,160,123,10,ink,ink)
    for(let i=0;i<3;i++)box(227,-167,13+51*i,154,118,6,paper,'#99b3fc',layer(i),'',i*14)
  })
  object(0,()=>{
    box(-191,-140,0,336,190,12,'#f4f4f2','#bbbfc0',laptop(),rect(125,1,93,5,ink,1))
    projection([-191,-185,214],[1,0,0],[0,45/211,-202/211],screen())
    front(-191,-140,13,rect(0,0,336,3,ink))
  })
  object(2,()=>{
    flat(-373,21,1,rect(0,0,139,190,paper,1,ink),-.075)
    flat(-366,14,3,documentSheet(),.056)
  })
  object(4,()=>{
    box(-92,101,0,151,92,69,blue,'#1733b0',rect(10,51,130,14,ink,4)+rect(12,17,11,11,paper,5),
      logo(11,13,72,paper)+times(7,i=>rect(98+i*6,30,2,25,'#92aaff')))
    // A strip of paper feeds up from the printer slot.
    projection([-71,139,166],[1,0,0],[0,17/100,-97/100],
      rect(0,0,108,100,paper,1,ink)+text(8,21,'ListJet',17,ink,700)+
      times(3,i=>rect(9,31+i*7,90,2,'#6a707c'))+text(7,72,'$35.44',24,ink,710)+
      times(24,i=>rect(9+i*3.7,79,1+(i%3)*.5,12,ink)))
  })
  object(5,()=>{
    box(235,96,0,100,74,51,blue,blue,'',logo(30,21,34,paper))
    for(const x of [218,324])box(x,124,0,29,60,19,paper,'#acaeb4')
    box(223,88,48,124,84,76,paper,'#caced1',rect(54,32,15,15,ink,4),
      rect(8,8,108,58,ink,10)+rect(35,25,9,22,'#adc5ff',5)+rect(80,25,9,22,'#adc5ff',5))
    front(282,128,162,rect(0,0,5,39,ink)+`<circle cx="2" r="10" fill="${blue}" stroke="${ink}"/>`)
  })
  svg.innerHTML=markup
  const nodes=[...svg.querySelectorAll('[data-plane]')]
  const tags=[[115,-180,211],[-406,-102,19],[-232,100,8],[378,-135,130],[58,145,133],[347,121,120]]
  const centres=[[-23,-83,101],[-342,-104,14],[-300,106,4],[304,-107,68],[-16,141,75],[281,120,70]]
  return (yaw,pitch,lifts)=>{
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
    const project=([x,y,z])=>[x*c-y*s,(x*s+y*c)*b-z*a]
    const point=(v,i,extra=0)=>{
      const [x,y]=project(v)
      return [540+x,367+y-(i<0?0:lifts[i]*(17+extra)*a)]
    }
    for(const [i,{origin,hor,vert,side,item,offset}] of planes.entries()){
      const g=nodes[i]
      if(side){
        g.style.display=side*s<=0?'none':''
        if(side*s<=0)continue
      }
      g.setAttribute('transform','matrix('+[...project(hor),...project(vert),...point(origin,item,offset)].join(' ')+')')
    }
    dots.forEach((btn,i)=>{
      const [x,y]=point(tags[i],i,i===3?28:0)
      btn.style.left=x/10.8+'%'
      btn.style.top=y/6.9+'%'
    })
    return centres.map((p,i)=>point(p,i))
  }
}
