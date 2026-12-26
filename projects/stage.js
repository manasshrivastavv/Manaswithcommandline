import * as T from 'three'
import {dustVertex,dustFragment} from '../shaders.js'

import {shapeData} from './shapes.js'
import {title} from './letters.js'

export function createStage(art,reduce,label){
const random=Math.random
const renderer=new T.WebGLRenderer({alpha:true,antialias:false})
art.append(renderer.domElement)
const camera=new T.PerspectiveCamera(33,1,.1,40)
const scene=new T.Scene()
const targets=label?[title(label)]:[title(),...['cloud','shield','city'].map(shapeData)]
const geometry=new T.BufferGeometry()
const positions=targets.map(data=>new T.BufferAttribute(data.vertices,3))
const tones=targets.map(data=>new T.BufferAttribute(data.info,2))
geometry.setAttribute('position',positions[0])
geometry.setAttribute('detail',tones[0])
geometry.setAttribute('destination',positions[0])
geometry.setAttribute('endTone',tones[0])
const time={value:0},dpr={value:1}
const pointer=new T.Vector2(),light=new T.Vector2()
const common={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
const material=new T.ShaderMaterial({...common,
  uniforms:{time,dpr,light:{value:light},size:{value:1},assemble:{value:1},morph:{value:1},offset:{value:new T.Vector2()},direction:{value:1}},
  vertexShader:`
  uniform float time,dpr,size,assemble,morph,direction;
  uniform vec2 offset;
  attribute vec3 destination;
  attribute vec2 endTone;
  uniform vec2 light;
  attribute vec2 detail;
  varying vec3 ink;
  void main(){
    float seed=detail.y;
    float t=smoothstep(0.,.67,assemble-.33*seed);
    float a=seed*6.283185;
    float eased=smoothstep(0.,.77,morph-.23*seed);
    vec3 home=mix(position,destination,eased);
    float scatter=sin(eased*3.14159);
    home+=scatter*vec3(.52*cos(31.*a)-direction*.24,.6*sin(23.*a),.55+seed*.4);
    vec3 p=mix(vec3(cos(a),sin(a),0.)*.37,home,t);
    p+=sin(t*3.14159)*vec3(cos(21.*a),sin(13.*a),1.)*.42;
    vec4 v=modelViewMatrix*vec4(p,1.);
    vec2 delta=v.xy-light*1.35;
    float lit=exp(-dot(delta,delta)*2.);
    float stripe=p.x-.45*p.y+1.6-mod(time*.67,4.6);
    float shine=exp(-stripe*stripe*48.);
    float b=mix(detail.x,endTone.x,eased)*(1.-.56*scatter)*(.7+.8*seed)*(.78+lit*1.1+shine*1.32);
    ink=mix(vec3(.55,.77,.63),vec3(1.,.85,.55),smoothstep(-.8,.7,p.x+p.y))*b;
    gl_Position=projectionMatrix*v;
    gl_Position.xy+=offset*gl_Position.w;
    gl_PointSize=max(1.,size*dpr*(.62+.75*seed)/(-v.z));
  }`,
  fragmentShader:`
  varying vec3 ink;
  void main(){
    vec2 p=gl_PointCoord-.5;
    gl_FragColor=vec4(ink,exp(-16.*dot(p,p)));
  }`
})
const cloud=new T.Points(geometry,material)
scene.add(cloud)
const dust=new T.BufferGeometry()
dust.setFromPoints(Array.from({length:850},()=>new T.Vector3(random()*9-4.5,random()*12-6,random()*4-3)))
dust.setAttribute('aRand',new T.BufferAttribute(Float32Array.from({length:850},random),1))
scene.add(new T.Points(dust,new T.ShaderMaterial({...common,vertexShader:dustVertex,fragmentShader:dustFragment,
  uniforms:{uTime:time,uDpr:dpr,uOn:{value:.8},uInk:{value:new T.Vector3(.8,.9,.72)}}})))

const uniforms=material.uniforms
const narrow=matchMedia('(max-width:820px),(max-aspect-ratio:1/1)')
let w,h,from=0,to=0,start=0,elapsed=0,lastMove=-4000,visible=false
let bounds
function resize(){
  w=art.clientWidth
  h=art.clientHeight
  camera.aspect=w/h
  dpr.value=Math.min(devicePixelRatio,2)
  renderer.setPixelRatio(dpr.value)
  renderer.setSize(w,h,false)
  bounds=[layout(from),layout(to)]
  render(performance.now())
}
function layout(index){
  if(index===0)return [0,.06,Math.min(w*.26,h*.51)]
  if(!narrow.matches)return [.43,0,Math.min(w*.176,h*.36)]
  const copy=art.parentElement.querySelector('section:not([hidden])')
  const space=Math.max(220,h-(copy?.offsetHeight||0)+240)
  return [0,1-space/h,Math.min(w*.29,space*.35)]
}
function move(e){
  if(!visible)return
  const box=art.getBoundingClientRect()
  pointer.set(2*(e.clientX-box.left)/w-1-uniforms.offset.value.x,1-2*(e.clientY-box.top)/h-uniforms.offset.value.y).clampScalar(-1,1)
  lastMove=performance.now()
}
function render(now){
  const t=reduce?0:(now-start)/1000
  const m=uniforms.morph.value
  const mix=(a,b)=>a+(b-a)*m
  const [x,y,r]=bounds[0].map((v,i)=>mix(v,bounds[1][i]))
  uniforms.offset.value.set(x,y)
  camera.position.z=h/(2*r*Math.tan(Math.PI*33/360))
  camera.updateProjectionMatrix()
  uniforms.size.value=h*.024*mix(from?1:.78,to?1:.78)
  if(now-lastMove>2200)pointer.set(.62*Math.sin(t*.6),.45*Math.cos(t*.54))
  light.lerp(pointer,reduce?1:.075)
  const turn=mix(from?1:.09,to?1:.09)
  cloud.rotation.set(mix(from===3?.29:-.12,to===3?.29:-.12)*turn-light.y*.2*turn,
    (-.27+light.x*.42)*turn,mix(from===1?.08:0,to===1?.08:0))
  cloud.position.y=.023*Math.sin(t*1.3)
  uniforms.assemble.value=reduce?1:Math.min(1,t/1.9)
  time.value=t
  renderer.render(scene,camera)
}
start=performance.now()
resize()
new ResizeObserver(resize).observe(art)
if(!reduce){
  addEventListener('pointermove',move)
  addEventListener('pointerdown',move)
}
return {
  active(on){
    if(on===visible)return
    visible=on
    if(on)start=performance.now()-elapsed
    else elapsed=performance.now()-start
    if(!reduce)renderer.setAnimationLoop(on?render:null)
    else render(0)
  },
  transition(a,b){
    bounds=[bounds[1],layout(b)]
    from=a;to=b
    geometry.setAttribute('position',positions[a])
    geometry.setAttribute('detail',tones[a])
    geometry.setAttribute('destination',positions[b])
    geometry.setAttribute('endTone',tones[b])
    uniforms.direction.value=Math.sign(b-a)
    uniforms.morph.value=reduce?1:0
    if(reduce)render(0)
    return uniforms.morph
  }
}
}
