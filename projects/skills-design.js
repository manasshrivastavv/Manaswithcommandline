export async function decorateSkills(section) {
  const heading=section.querySelector('#skills-heading')
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  canvas.className='skills-lettering'
  heading.after(canvas)
  await document.fonts.load('440 220px Geist')
  const source=document.createElement('canvas')
  source.width=1200
  source.height=280
  const ink=source.getContext('2d')
  ink.textAlign='center'
  ink.font='440 220px Geist'
  ink.fillText('SKILLS',600,225)
  const pixels=ink.getImageData(0,0,1200,280).data
  const dots=[]
  for(let y=0;y<280;y+=3)for(let x=0;x<1200;x+=3){
   if(pixels[(y*1200+x)*4+3]>120)dots.push({x,y,dx:(Math.random()-.5)*450,dy:(Math.random()-.5)*250,phase:Math.random()*6})
  }
  canvas.width=1200
  canvas.height=280
  const ctx=canvas.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let active=false,frame,start=0
  function draw(now){
   if(!active)return
   const t=reduced.matches?1:Math.min(1,(now-start)/1400)
   ctx.clearRect(0,0,1200,280)
   ctx.fillStyle='#cfdbb5'
   for(const dot of dots){
    ctx.globalAlpha=reduced.matches?1:.7+.3*Math.sin(now/1100+dot.phase)
    ctx.fillRect(dot.x+dot.dx*(1-t)**3,dot.y+dot.dy*(1-t)**3,1.8,1.8)
   }
   if(!reduced.matches)frame=requestAnimationFrame(draw)
  }
  new IntersectionObserver(([entry])=>{
   active=entry.isIntersecting
   cancelAnimationFrame(frame)
   if(active){start=performance.now();draw(start)}
  }).observe(canvas)
}
