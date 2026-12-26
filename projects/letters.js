// Sample the loaded typefaces locally so lettering and particle outlines agree.
function pixels(canvas){
  const {width,height}=canvas
  const rgba=canvas.getContext('2d').getImageData(0,0,width,height).data
  const dots=[]
  for(let i=0;i<width*height;i++)if(rgba[i*4+3]>105)dots.push(i)
  return dots
}
export function title(label){
  const canvas=document.createElement('canvas')
  canvas.width=1600
  canvas.height=760
  const ctx=canvas.getContext('2d')
  ctx.textAlign='center'
  if(label){
  ctx.font='440 190px Geist'
  ctx.fillText(label,800,430,1510)
  }else{
  ctx.font='440 410px Geist'
  ctx.fillText('UI',800,330)
  ctx.font='420 298px Geist'
  ctx.fillText('PROJECTS',800,627,1510)
  }
  const pool=pixels(canvas),vertices=new Float32Array(66000*3),info=new Float32Array(66000*2)
  for(let i=0;i<66000;i++){
    const id=pool[Math.floor(Math.random()*pool.length)]
    vertices[i*3]=(id%1600-800)/520
    vertices[i*3+1]=(330-Math.floor(id/1600))/520
    vertices[i*3+2]=(Math.random()-.5)*.055
    info[i*2]=.105+Math.random()*.30
    info[i*2+1]=Math.random()
  }
  return {vertices,info}
}
export function revealName(){
  const name=document.querySelector('#home h1')
  const canvas=document.createElement('canvas')
  const width=canvas.width=Math.ceil(name.offsetWidth*1.7)
  const height=canvas.height=Math.ceil(name.offsetHeight*1.7)
  const ctx=canvas.getContext('2d')
  const lines=[...name.querySelectorAll('span')]
  for(const line of lines){
    const css=getComputedStyle(line)
    ctx.font=css.fontStyle+' '+css.fontSize+' "Instrument Serif"'
    ctx.letterSpacing=css.letterSpacing
    const bounds=ctx.measureText(line.textContent)
    ctx.fillText(line.textContent,width*.35/1.7,line.offsetTop+height*.35/1.7+
      (line.offsetHeight+bounds.fontBoundingBoxAscent-bounds.fontBoundingBoxDescent)/2)
    line.style.opacity=0
  }
  const dots=pixels(canvas).filter(()=>Math.random()<.48).map(i=>[i%width,Math.floor(i/width),Math.random(),Math.random()-.5])
  name.append(canvas)
  canvas.setAttribute('aria-hidden','true')
  const start=performance.now()
  ctx.fillStyle='#f0e5c8'
  function draw(now){
    const t=(now-start)/1400
    ctx.clearRect(0,0,width,height)
    ctx.globalAlpha=Math.min(1,Math.max(0,(1-t)*4))
    for(const [x,y,r,a] of dots){
      const drift=Math.max(0,1-t*1.5+r*.23)**3
      ctx.fillRect(x+width*a*.6*drift,y+height*(r-.5)*.58*drift,1,1)
    }
    lines.forEach(line=>line.style.opacity=Math.max(0,(t-.5)*2))
    if(t<1)requestAnimationFrame(draw)
    else{canvas.remove();lines.forEach(line=>line.style.removeProperty('opacity'))}
  }
  requestAnimationFrame(draw)
}
