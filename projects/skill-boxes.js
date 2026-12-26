import './skill-boxes.css'
import * as T from 'three'
import {decorateSkills} from './skills-design.js'
const section=document.querySelector('#skills')
const certificatesLink=document.createElement('a')
certificatesLink.href='#certificates'
certificatesLink.textContent='Certificates ↓'
section.querySelector('header').append(certificatesLink)
section.innerHTML='<header><a href="#console-projects">↑ Console Projects</a><a href="#home">Home ↑</a></header><h2 id="skills-heading">Skills</h2><div class="box-scene"><canvas aria-hidden="true"></canvas></div><div class="box-tabs"><button aria-pressed="true">Skills</button><button aria-pressed="false">Working On</button></div><div class="box-result"></div><div class="box-controls"><button aria-label="Previous item">←</button><button>Pause</button><button aria-label="Next item">→</button></div><div class="box-items"></div>'
const groups=[
 [['Python','Py'],['C','C'],['C++','C++'],['HTML','</>'],['CSS','#'],['Java','Java'],['JavaScript','JS'],['AI Pretinator','AI'],['LeetCode','LC']],
 [['Learning DSA','DSA'],['Improving Java programming','Java'],['Developing real-world projects','Build'],['Learning how real-world projects work','Learn'],['Learning Machine Learning','ML']]
]
decorateSkills(section)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const result=section.querySelector('.box-result'),items=section.querySelector('.box-items')
const tabs=[...section.querySelectorAll('.box-tabs button')]
const [previous,play,next]=section.querySelectorAll('.box-controls button')
let group=0,index=0,timer,visible=false,playing=!reduced.matches
function schedule(){
 clearTimeout(timer)
 if(visible&&playing&&!document.hidden)timer=setTimeout(()=>show((index+1)%groups[group].length),2400)
}
function show(value){
 index=value
 const [name,glyph]=groups[group][index]
 const icon=document.createElement('b'),label=document.createElement('span')
 icon.textContent=glyph
 const logos={Python:'python',C:'c','C++':'cplusplus',HTML:'html5',CSS:'css3',Java:'java',JavaScript:'javascript'}
 const logoName=logos[name] || (name==='Improving Java programming'?'java':null)
 if(logoName){
  const image=document.createElement('img')
  image.alt=''
  image.src='https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/'+logoName+'/'+logoName+'-original.svg'
  image.onerror=()=>{icon.textContent=glyph}
  icon.replaceChildren(image)
 }
 icon.setAttribute('aria-hidden','true')
 label.textContent=name
 result.replaceChildren(icon,label)
 if(!reduced.matches)result.animate([{opacity:0,transform:'translateY(-45px) scale(.7)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'})
 for(const [i,button] of [...items.children].entries())button.setAttribute('aria-pressed',String(i===index))
 play.textContent=playing?'Pause':'Play'
 schedule()
}
function choose(value){
 group=value
 tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(value===i)))
 items.replaceChildren()
 groups[value].forEach(([name],i)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.onclick=()=>{playing=false;show(i)}
  items.append(button)
 })
 show(0)
}
tabs.forEach((button,i)=>button.onclick=()=>choose(i))
previous.onclick=()=>{playing=false;show((index+groups[group].length-1)%groups[group].length)}
next.onclick=()=>{playing=false;show((index+1)%groups[group].length)}
play.onclick=()=>{playing=!playing;show(index)}
choose(0)
const stage=section.querySelector('.box-scene')
let renderer,scene,camera,boxes=[],frame=0,last=0,time=0,initialized=false
function initialize(){
 renderer=new T.WebGLRenderer({canvas:stage.querySelector('canvas'),alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 scene=new T.Scene()
 camera=new T.PerspectiveCamera(35,1,.1,30)
 camera.position.set(0,3.2,8)
 camera.lookAt(0,.4,0)
 scene.add(new T.HemisphereLight(0xe6edd3,0x192719,2))
 const light=new T.DirectionalLight(0xffeac4,4)
 light.position.set(-3,6,4)
 scene.add(light)
 boxes=[0,1].map(i=>{
  const object=new T.Group()
  object.position.x=i?1.3:-1.3
  const material=new T.MeshStandardMaterial({color:i?0x749d98:0xbcc58d,roughness:.5,metalness:.18})
  function panel(w,h,d,x,y,z,parent=object){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material)
   mesh.position.set(x,y,z)
   parent.add(mesh)
  }
  panel(1.6,.1,1.4,0,.05,0)
  panel(1.6,1,.09,0,.5,.655)
  panel(1.6,1,.09,0,.5,-.655)
  panel(.09,1,1.4,-.755,.5,0)
  panel(.09,1,1.4,.755,.5,0)
  const hinge=new T.Group()
  hinge.position.set(0,1,-.7)
  object.add(hinge)
  panel(1.67,.12,1.47,0,.06,.7,hinge)
  const trimMaterial=new T.MeshStandardMaterial({color:0xe0dab4,metalness:.8,roughness:.25})
  for(const x of [-.69,.69]){
   const strip=new T.Mesh(new T.BoxGeometry(.045,.94,.02),trimMaterial)
   strip.position.set(x,.5,.71)
   object.add(strip)
  }
  const badge=document.createElement('canvas')
  badge.width=512
  badge.height=256
  const ink=badge.getContext('2d')
  ink.fillStyle='#18251e'
  ink.fillRect(0,0,512,256)
  ink.strokeStyle='#d4d7aa'
  ink.lineWidth=4
  ink.strokeRect(10,10,492,236)
  ink.textAlign='center'
  ink.fillStyle='#e6e7c7'
  ink.font='bold 72px monospace'
  ink.fillText(i?'↗':'</>',256,115)
  ink.font='bold 36px sans-serif'
  ink.fillText(i?'WORKING ON':'SKILLS',256,194)
  const badgeTexture=new T.CanvasTexture(badge)
  badgeTexture.colorSpace=T.SRGBColorSpace
  const plaque=new T.Mesh(new T.PlaneGeometry(1.05,.525),new T.MeshStandardMaterial({map:badgeTexture,roughness:.65}))
  plaque.position.set(0,.53,.706)
  object.add(plaque)
  const clasp=new T.Mesh(new T.BoxGeometry(.15,.18,.06),trimMaterial)
  clasp.position.set(0,.98,.73)
  object.add(clasp)
  scene.add(object)
  return {object,hinge}
 })
 const ray=new T.Raycaster()
 stage.querySelector('canvas').onclick=event=>{
  const bounds=event.target.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((event.clientX-bounds.left)/bounds.width*2-1,1-(event.clientY-bounds.top)/bounds.height*2),camera)
  const hits=ray.intersectObjects(boxes.map(box=>box.object),true)
  if(!hits.length)return
  let object=hits[0].object
  while(object.parent!==scene)object=object.parent
  choose(boxes.findIndex(box=>box.object===object))
 }
 new ResizeObserver(()=>{
  renderer.setSize(stage.clientWidth,stage.clientHeight,false)
  camera.aspect=stage.clientWidth/stage.clientHeight
  camera.position.z=camera.aspect<1.5?11:8
  camera.updateProjectionMatrix()
 }).observe(stage)
}
function draw(now){
 frame=0
 if(!visible||document.hidden||!renderer)return
 const dt=last?Math.min(.05,(now-last)/1000):.016
 last=now
 time+=dt
 boxes.forEach(({object,hinge},i)=>{
  const target=i===group?-1.8:0
  hinge.rotation.x=reduced.matches?target:T.MathUtils.lerp(hinge.rotation.x,target,1-Math.exp(-dt*5))
  object.rotation.y=reduced.matches?0:Math.sin(time*.55+i)*.05
  object.position.y=reduced.matches?0:-((1-Math.min(1,time/1.2))**3)
 })
 renderer.render(scene,camera)
 frame=requestAnimationFrame(draw)
}
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 section.classList.toggle('boxes-visible',visible)
 if(visible&&!initialized){
  initialized=true
  try{initialize()}catch{stage.hidden=true}
 }
 cancelAnimationFrame(frame)
 last=0
 if(visible){draw(performance.now());schedule()}else clearTimeout(timer)
},{threshold:.15}).observe(section)
document.addEventListener('visibilitychange',()=>{
 cancelAnimationFrame(frame)
 clearTimeout(timer)
 last=0
 if(!document.hidden&&visible){draw(performance.now());schedule()}
})
