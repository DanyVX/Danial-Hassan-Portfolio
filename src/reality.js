// The inspection layer is generated from the same artwork as the project deck.
// Only four small samples are rasterised, once, on the first inspection request.
import {projects} from './projects.mjs'
export async function prepareInspection(){
  try{
    const response=await fetch('./media/editions.svg')
    if(!response.ok)return
    const original=await response.text()
    const parser=new DOMParser()
    for(const [i,project] of projects.entries()){
      const svg=parser.parseFromString(original,'image/svg+xml').documentElement
      svg.setAttribute('viewBox','0 0 800 800');svg.setAttribute('width','112');svg.setAttribute('height','112')
      const use=document.createElementNS('http://www.w3.org/2000/svg','use')
      use.setAttribute('href','#'+project.id);svg.append(use)
      const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'})
      const url=URL.createObjectURL(blob),image=new Image()
      try{
        image.src=url;await image.decode()
        const sample=document.createElement('canvas');sample.width=sample.height=56
        const sc=sample.getContext('2d',{willReadFrequently:true});sc.drawImage(image,0,0,56,56)
        const data=sc.getImageData(0,0,56,56).data
        const plate=document.createElement('canvas');plate.width=plate.height=672
        plate.className='ascii-plate';plate.setAttribute('aria-hidden','true')
        const ctx=plate.getContext('2d');ctx.font='600 10px monospace';ctx.textBaseline='middle'
        const glyphs=' .:+*0DH#'
        for(let y=0;y<56;y++)for(let x=0;x<56;x++){
          const k=(y*56+x)*4
          const light=(data[k]*.2126+data[k+1]*.7152+data[k+2]*.0722)/255
          const glyph=glyphs[Math.min(glyphs.length-1,Math.floor(light*glyphs.length))]
          ctx.fillStyle=`rgba(225,234,255,${(.12+.78*light).toFixed(2)})`
          ctx.fillText(glyph,x*12+1,y*12+6)
        }
        document.querySelector(`.cover[data-cover="${i}"]`)?.append(plate)
      }finally{URL.revokeObjectURL(url)}
    }
  }catch(error){console.warn('Inspection artwork unavailable:',error.message)}
}
