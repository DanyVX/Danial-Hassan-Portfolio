import brands from './brands.json' with {type:'json'}

// A small second print run. Generate the drawing sheet at build time so its
// shapes are fetched together and only when someone opens the catalogue.
const ink='#11151e',blue='#2148ea',sky='#c9d6ff',paper='#fffef8',orange='#fb6031'
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const line=(d,color=ink,width=3,fill='none')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" fill="${c}" r="${r}"/>`
const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const turn=(a,art)=>`<g transform="rotate(${a} 60 60)">${art}</g>`
const panel=(x,y,w,h,c)=>box(x+4,y+5,w,h,ink)+box(x,y,w,h,ink)+box(x+2,y+2,w-4,h-4,c)
const grid=(n,step,x,y,c)=>box(x-step/2,y-step/2,n*step,n*step,'url(#dots'+step+c.slice(1)+')')
const screen=(step,c)=>`<pattern id="dots${step}${c.slice(1)}" patternUnits="userSpaceOnUse" width="${step}" height="${step}">${dot(step/2,step/2,.92,c)}</pattern>`
const circle=(x,y,r,c)=>dot(x,y,r+2,ink)+dot(x,y,r,c)
const sheet=(id,base,art)=>`<symbol id="${id}" viewBox="0 0 120 120">${box(0,0,120,120,base)}
  ${box(0,0,120,120,'url(#grain)')}${art}</symbol>`
const trace=(x,y,scale,color)=>`<g transform="translate(${x} ${y}) scale(${scale})">${line('M0 10l9 10L29 0',color,5)}</g>`
const portrait=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})">${dot(0,0,13,ink)}${line('M-21 37Q-21 16 0 16T21 37Z',ink,2,ink)}</g>`
const scanner=(c,w=4)=>line('M13 36V13H36M84 13H107V36M13 84V107H36M84 107H107V84',c,w)
const page=(color,accent)=>panel(25,14,69,88,color)+box(34,24,20,5,accent)+
  repeat(6,i=>box(34,42+i*8,i%3===2?30:49,2,ink))
const barcode=repeat(15,i=>box(22+5*i,57,[1,3,2,4][i%4],33,ink))
const bridge=(color)=>line('M12 59H29L50 34H74L94 59H109M29 59L50 84H74L94 59',color,2.6)
const isobox=(x,y,c)=>`<g transform="translate(${x} ${y})">${line('M0-20L22-9V16L0 27L-22 16V-9Z',ink,2,c)}
  ${line('M0 2L22-9V16L0 27Z',ink,2,blue)}${line('M0 27V2L-22-9M-12-14L10-3V8',ink,2.5)}</g>`

// The eight marks also appear on the globe. For the remaining subjects
// use the underlying operation as the inscription on a small key.
function toolKeys(){
  const operation={
    room:line('M2 5Q12 0 22 5V19Q12 24 2 19Z M2 5Q12 10 22 5M2 11Q12 16 22 11M2 15Q12 20 22 15','currentColor',1.8),
    workmanager:line('M3 6V2M3 6H8M3 6A10 10 0 1 1 2.8 17M12 5V12L17 15','currentColor',2.2),
    openclip:line('M2 3H22V19H2Z M3 16L8 10L13 15L17 11L22 16','currentColor',1.8)+dot(15,7,2,'currentColor'),
    whisper:repeat(7,i=>{const h=[5,12,18,9,22,13,4][i];return box(i*3.5+.4,12-h/2,2.2,h,'currentColor')}),
    faiss:line('M4 4L10 14L20 7M10 14L3 21M10 14L21 20','currentColor',1.5)+
      [[4,4],[10,14],[20,7],[3,21],[21,20]].map(([x,y])=>dot(x,y,2.65,'currentColor')).join(''),
    bpe:box(1,2,9,7,'currentColor')+box(14,2,9,7,'currentColor')+
      line('M5 8V13H19V8M12 13V17','currentColor',2)+box(2,16,20,7,'currentColor'),
    rope:line('M2 22V2M2 22H22M2 22L18 5M3 8Q15 9 16 22M12 6L19 4L18 11','currentColor',1.9)
  }
  const keys=Object.keys(brands).concat(Object.keys(operation))
  return keys.map((id,i)=>{
    const symbol=brands[id]?`<path d="${brands[id]}" fill="currentColor"/>`:operation[id]
    const [bg,face,glyph]=[[sky,blue,paper],[ink,paper,orange],[blue,sky,ink],[orange,ink,paper]][i%4]
    const key=line('M6 22L16 9H99L113 23V96L103 110H18L6 95Z',ink,3,ink)+
      line('M7 22L18 10H100L110 23V91L100 102H18L7 92Z',ink,2.6,paper)+
      line('M18 9H99L104 13V83L99 89H18L13 83V14Z',ink,2.6,face)+
      line('M7 92L14 82M102 84L110 91',ink,2)+
      `<g transform="translate(29 19) scale(2.5)" color="${glyph}">${symbol}</g>`
    return sheet('tool-'+id,bg,turn(i%2===0?4:-4,key))
  }).join('')
}

export function findPrints(){
  const pages=[
    sheet('attention',ink,turn(-5,repeat(6,j=>repeat(6,i=>{
      const x=15+i*15,y=14+j*15
      const tile=i>j?'#252c3e':i===j?paper:blue
      return box(x,y,13,13,tile)+(i>j?'':dot(x+6.5,y+6.5,1.5+((i*7+3*j)%4),i===j?blue:paper))
    })))),
    sheet('retrieval',orange,turn(-9,panel(11,16,95,79,ink)+
      repeat(3,i=>box(17+i*30,24,25,26,i===1?blue:paper)+line(`M${19+i*30} 46l10-15 11 15Z`,ink,1,ink))+
      repeat(21,i=>{const h=5+Math.abs(Math.round(24*Math.sin(i*7.05)));return box(18+4*i,70-h/2,2.5,h,sky)})+
      line('M58 13V102',paper,2)+dot(58,16,4,paper))),
    sheet('map',sky,turn(-12,repeat(20,i=>line(`M-20 ${16+i*5}C22 ${8+i*5} 39 ${94+i*3} 67 ${29+i*4}S98 ${70+i*3} 145 ${39+i*3}`,ink,1.3)))+
      line('M27 84L46 43L78 75L102 27',blue,3)+[[27,84],[46,43],[78,75],[102,27]].map(([x,y])=>circle(x,y,5,paper)+dot(x,y,2.7,blue)).join('')),
    sheet('lab',ink,repeat(9,i=>`<g transform="translate(0 ${(i-4)*2})">${bridge(i===4?paper:blue)}</g>`)+
      [[15,59],[51,34],[51,84],[75,34],[75,84],[105,59]].map(([x,y],i)=>circle(x,y,8,i===4?orange:paper)+dot(x,y,4,ink)).join('')),
    sheet('cv',blue,turn(-10,panel(22,10,73,94,paper)+box(30,18,27,29,sky)+portrait(43,27,.52)+
      box(62,23,22,5,ink)+box(62,33,16,3,blue)+repeat(5,i=>box(30,56+i*7,i===4?31:53,2,ink))+
      line('M59 93q12-17 6-1q13-12 8-2l10-4',blue,1.7))),
    sheet('contact',orange,turn(-11,panel(12,31,92,59,paper)+line('M14 88L58 47L102 88',ink,2,sky)+
      line('M14 33L58 68L102 33Z',ink,2.3,paper)+circle(58,67,10,blue)+trace(52,62,.44,paper))),
    sheet('desk',sky,turn(-6,panel(17,16,78,57,ink)+box(22,21,68,46,blue)+
      [[27,28,24],[36,35,38],[36,42,29],[43,49,41],[27,56,25]].map(([x,y,w])=>box(x,y,w,3,paper)).join('')+
      line('M17 72H95L109 99H5Z',ink,3,paper)+repeat(3,j=>repeat(10,i=>box(19+7.2*i-j*2+i*.4*j,76+j*5,5,3.4,ink)))+box(45,92,22,5,sky))),
    sheet('skills',ink,turn(18,grid(14,8,8,8,blue)+circle(60,60,43,blue)+
      [12,28,43].map(r=>`<ellipse cx="60" cy="60" rx="${r}" ry="43" stroke="${paper}" fill="none" stroke-width="1.3"/>
        <ellipse cx="60" cy="60" rx="43" ry="${r}" stroke="${paper}" fill="none" stroke-width="1.3"/>`).join(''))+
      line('M13 53C-13 91 34 95 84 65S107 30 96 30',orange,3)+dot(24,82,5,paper)),
    sheet('history',blue,turn(27,line('M47-10V130M47 12Q47 22 63 29T79 51V61Q79 75 64 82T47 101',paper,4)+
      [[47,13],[79,43],[47,59],[79,68],[47,100]].map(([x,y],i)=>circle(x,y,9,i===3?orange:paper)+dot(x,y,3,blue)).join(''))),
    sheet('work',sky,repeat(4,i=>turn(-18+i*10,
      panel(24+i*5,12+3*i,62,82,[ink,paper,orange,blue][i])+box(47,30,36,5,paper)+
      box(47,40,21,2,paper)+grid(6,6,49,57,paper)))),
    sheet('archive',orange,turn(6,line('M10 30H29L35 18H72L80 29H108V89H10Z',ink,3,blue)+
      repeat(3,i=>turn(4*i-6,panel(22,30+i*7,76,40,paper)))+
      line('M8 53H112L99 96H18Z',ink,3,ink)+box(39,65,43,13,paper)+box(46,70,28,3,ink)))
  ]
  const archive=[
    sheet('face',blue,scanner(paper)+circle(60,60,33,paper)+portrait(60,46,1.1)+line('M3 55H117',orange,3)),
    sheet('rag',sky,turn(8,page(paper,blue))+line('M74 72L105 104',ink,10)+
      circle(60,56,25,blue)+repeat(3,i=>box(44,47+i*7,i===2?17:32,3,paper))),
    sheet('reprice',orange,turn(-12,panel(13,25,90,73,paper)+barcode+line('M21 33L43 46L62 32L93 48M94 34V49H79',blue,4))),
    sheet('cart',sky,grid(12,9,10,11,paper)+isobox(69,42,paper)+line('M6 26H21L35 81H94M28 50H103L97 71H34Z',ink,4)+
      [44,84].map(x=>circle(x,92,7,blue)).join('')),
    sheet('mlops',ink,grid(12,9,10,11,blue)+line('M3 36H117',orange,2)+
      line('M3 73H22L35 55L48 80L68 53H79L91 22L111 16',paper,4)+circle(91,22,7,orange)),
    sheet('inventory',orange,isobox(37,69,paper)+isobox(82,69,sky)+isobox(60,33,paper)),
    sheet('serving',blue,turn(-9,repeat(3,i=>panel(19,16+i*30,79,23,paper)+dot(31,28+i*30,4,i===2?orange:blue)+
      repeat(7,j=>box(55+j*5,23+30*i,2,10,ink))))),
    sheet('listing',sky,turn(7,page(paper,blue))+circle(80,76,22,blue)+trace(65,66,1,paper)),
    sheet('liveness',ink,scanner(blue)+line('M13 60Q60 1 107 60Q60 119 13 60Z',paper,2,paper)+circle(60,60,20,blue)+dot(60,60,11,ink)+dot(66,53,5,paper)),
    sheet('kyc',blue,turn(-12,panel(10,27,92,60,paper)+box(19,36,32,40,sky)+portrait(35,48,.74)+
      repeat(4,i=>box(58,38+i*8,i===3?17:36,3,ink)))+circle(88,84,16,orange)+trace(78,77,.7,ink)),
    sheet('portal',ink,turn(-7,panel(12,20,92,73,paper)+box(14,22,88,15,sky)+
      [0,1,2].map(i=>dot(21+i*9,29,2.8,ink)).join('')+line('M23 55L58 42L93 55L58 69Z',ink,2,blue)+
      line('M36 61V74Q58 87 80 74V61M91 56V75',ink,2.7)))
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg"><defs>
    <pattern id="grain" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(19)">${dot(1,1,.57,'#10142068')}</pattern>
    ${screen(8,blue)}${screen(6,paper)}${screen(9,blue)}${screen(9,paper)}
    ${pages.join('')}${archive.join('')}${toolKeys()}</defs></svg>`
}
