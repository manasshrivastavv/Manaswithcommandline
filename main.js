import {voice} from './greeting.js'
import * as T from 'three'
import {sample} from './cloud.js'
import * as shader from './shaders.js'

const $=s=>document.querySelector(s)
const page=$('#home'),loader=$('.loader'),ring=$('svg')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const circles=Array.from({length:96},(_,i)=>{
  const dot=document.createElementNS(ring.namespaceURI,'circle')
  const a=i*Math.PI/48-Math.PI/2
  dot.setAttribute('cx',(92*Math.cos(a)).toFixed(2))
  dot.setAttribute('cy',(92*Math.sin(a)).toFixed(2))
  dot.setAttribute('r',1.6)
  ring.append(dot)
  return dot
})
function progress(f){
  const percent=Math.round(100*f)
  $('.counter').textContent=String(percent).padStart(3,'0')
  loader.setAttribute('aria-valuenow',percent)
  circles.forEach((dot,i)=>dot.toggleAttribute('data-on',i/96<f))
}
async function load(){
  const res=await fetch('/manas.bin')
  if(!res.ok)throw Error('Model unavailable')
  const total=Number(res.headers.get('Content-Length'))
  const reader=res.body.getReader(),chunks=[]
  let bytes=0
  while(true){
    const {done,value}=await reader.read()
    if(done)break
    chunks.push(value)
    bytes+=value.length
    progress(total?Math.min(.994,bytes/total):Math.min(.95,bytes/1500000))
  }
  const buffer=await new Blob(chunks).arrayBuffer()
  return sample(buffer)
}

async function start({cloud,min,max}){
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
  renderer.setClearColor(0x0f110d)
  $('.stage').append(renderer.domElement)
  const camera=new T.PerspectiveCamera(30,1,.1,100),scene=new T.Scene()
  const val=value=>({value})
  const rgb=hex=>val(new T.Color(hex).convertLinearToSRGB())
  const u={
    uBlink:val(0),uSpeech:val(new T.Vector3()),uExpression:val(new T.Vector2()),uTime:val(0),uAssemble:val(+reduced),uSize:val(26),uShine:val(99),uGlint:val(-9),
    uHead:val(new T.Vector2()),uLight:val(new T.Vector3(-1.4,1.2,1.6)),
    uRingCenter:val(new T.Vector3(0,-.15,0)),uRingRadius:val(0),
    uInk:rgb(0xc9d4b8),uCream:rgb(0xf0e5c8),uBlue:rgb(0x7fa8a3)
  }
  const uDpr=val(1),light=val(+reduced),dust=val(+reduced)
  function points(geometry,uniforms,vertexShader,fragmentShader){
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    const object=new T.Points(geometry,material)
    object.frustumCulled=false
    scene.add(object)
  }
  points(cloud,u,shader.bustVertex,shader.bustFragment)
  points(new T.BufferGeometry().setFromPoints([new T.Vector3()]),
    {uDpr,uOn:light,uLight:u.uLight},shader.lightVertex,shader.lightFragment)
  const particles=new T.BufferGeometry().setFromPoints(Array.from({length:900},
    ()=>new T.Vector3(Math.random()*18-9,Math.random()*12-6,Math.random()*8-6)))
  particles.setAttribute('aRand',new T.BufferAttribute(Float32Array.from({length:900},Math.random),1))
  points(particles,{uDpr,uOn:dust,uTime:u.uTime,uInk:u.uInk},shader.dustVertex,shader.dustFragment)

  function resize(){
    const tan=Math.tan(Math.PI/12),aspect=innerWidth/innerHeight
    const distance=Math.max(2.35/tan,1.7/(tan*aspect))
    camera.aspect=aspect
    camera.position.set(0,-.15,distance)
    camera.lookAt(0,-.15,0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    uDpr.value=Math.min(devicePixelRatio,2)
    renderer.setPixelRatio(uDpr.value)
    renderer.setSize(innerWidth,innerHeight,false)
    u.uSize.value=26*uDpr.value
    u.uRingRadius.value=92*2*distance*tan/innerHeight
  }
  resize()
  addEventListener('resize',resize)
  const pointer=new T.Vector2(),head=new T.Vector2(),target=new T.Vector3()
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),-2.6)
  let active=false,timeout
  function move(e){
    pointer.set(2*e.clientX/innerWidth-1,1-2*(e.clientY+scrollY)/innerHeight)
    active=true
    clearTimeout(timeout)
    if(e.pointerType==='touch')timeout=setTimeout(()=>active=false,1500)
  }
  addEventListener('pointermove',move)
  addEventListener('pointerdown',move)
  addEventListener('blur',()=>active=false)
  document.documentElement.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='touch')active=false
  })
  progress(1)
  if(!reduced)await new Promise(resolve=>setTimeout(resolve,380))
  let last,t=0,visible=true
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(page)
  function frame(now){
    if(!visible){last=now;requestAnimationFrame(frame);return}
    const dt=Math.min(.05,(now-(last??now))/1000)
    last=now
    if(!reduced)t+=dt
    const ease=rate=>1-Math.exp(-dt*rate)
    const assemble=reduced?1:Math.min(1,t/2.6)
    u.uTime.value=t
    u.uAssemble.value=assemble
    if(assemble>.55&&page.dataset.phase!=='ready'){
      page.dataset.phase='ready'
      loader.setAttribute('aria-hidden','true')
    }
    light.value+=(Math.min(1,1.6*assemble)-light.value)*ease(4)
    dust.value+=(1-dust.value)*ease(.8)
    const s=(t-2.34)/2.2,g=(t-4.6)%4.2
    u.uShine.value=s>=0&&s<=1?2.8-(1-(1-s)**2)*7.4:99
    u.uGlint.value=t>=4.6&&g<.9?T.MathUtils.lerp(min-.15,max+.15,g/.9):-9
    // Short closing stroke, slower opening and an occasional double blink.
    const phase=t%13.7
    const blink=at=>Math.max(0,Math.min(1,(phase-at)/.095,(at+.285-phase)/.145))
    u.uBlink.value=reduced||assemble<1?0:Math.max(blink(3.55),blink(7.7),blink(8.12),blink(12.5))
    const speaking=voice.update(u.uSpeech.value,u.uExpression.value)
    if(speaking&&!reduced){
      target.set(-.65,.85,2.35)
      head.set(.035*Math.sin(speaking*1.5),-.02+.038*Math.sin(speaking*3.2))
    }else if(active){
      ray.setFromCamera(pointer,camera)
      ray.ray.intersectPlane(plane,target)
      head.set(.22*pointer.x,-.115*pointer.y)
    }else{
      target.set(1.9*Math.sin(.45*t),.5+.8*Math.cos(.33*t),2.6)
      head.set(.095*Math.sin(.45*t),-.045*Math.cos(.33*t))
    }
    u.uLight.value.lerp(target,reduced?1:ease(5))
    if(!reduced)u.uHead.value.lerp(head,ease(active?3:1.5))
    renderer.render(scene,camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
load().then(start).catch(error=>{
  loader.classList.add('error')
  $('.counter').textContent='Could not load'
  $('.label').textContent='Refresh to try again'
  loader.setAttribute('aria-valuetext','Could not load. Refresh to try again.')
  console.warn(error)
})
