import * as T from 'three'
import {bustVertex, bustFragment} from '../shaders.js'

// Outline of the person and both boxes, in pixels of the original photograph.
const silhouette = new Path2D('M379 115 Q365 47 462 48 Q548 41 552 125 L540 185 Q554 203 532 230 L521 266 L553 286 L659 315 Q687 327 696 483 L812 483 L820 687 L752 696 Q732 742 691 739 L705 845 L675 859 L657 1110 L608 1468 Q625 1493 648 1534 Q660 1572 618 1565 L566 1549 L553 1508 L522 1094 L508 925 L451 1171 L404 1475 L399 1531 Q387 1577 336 1562 Q313 1550 330 1518 L347 1477 L308 995 L306 865 L286 857 L294 736 Q250 764 226 732 L196 700 L174 691 L166 491 L272 491 L282 351 Q286 322 323 310 L409 275 L420 257 L397 223 Q376 221 380 190 L388 181 Z')

export async function showPortrait(section, image, canvas, reduced) {
  await image.decode()
  const sample = document.createElement('canvas')
  sample.width = 988
  sample.height = 1592
  const brush = sample.getContext('2d')
  brush.clip(silhouette)
  brush.drawImage(image, 0, 0, sample.width, sample.height)
  const pixels = brush.getImageData(0, 0, sample.width, sample.height).data
  const position = [], normals = [], shade = [], random = []
  for (let row = 1; row < sample.height - 2; row += 2) {
    for (let col = 1; col < sample.width - 2; col += 2) {
      const x = col + Math.random()*.5, y = row + Math.random()*.5
      const i = (Math.floor(y)*sample.width + Math.floor(x))*4
      if (pixels[i+3] < 128) continue
      const tone = (.21*pixels[i] + .72*pixels[i+1] + .07*pixels[i+2])/255
      const z = .23*tone + .1*Math.sin(Math.PI*x/988)
      const scale = (1-z/8)*4/1592
      position.push((x-494)*scale,(796-y)*scale,z)
      normals.push((x-494)/650,(796-y)/2200,1)
      shade.push(tone, Math.max(0,(tone-.45)*.7))
      random.push(Math.random())
    }
  }
  const renderer = new T.WebGLRenderer({canvas,antialias:false})
  renderer.setClearColor(0x10130f)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(2*Math.atan(.25)*180/Math.PI,988/1592,.1,20)
  camera.position.z = 8
  const geometry = new T.BufferGeometry()
  for (const [key,values,size] of [['position',position,3],['normal',normals,3],['aShade',shade,2],['aRand',random,1]]) {
    geometry.setAttribute(key,new T.Float32BufferAttribute(values,size))
  }
  const uniforms = {}
  for (const [key,value] of Object.entries({
    uTime:0,uAssemble:0,uSize:20,uGlint:-9,uShine:99,uRingRadius:.43,
    uHead:new T.Vector2(),uSpeech:new T.Vector3(),uBlink:0,
    uLight:new T.Vector3(),uRingCenter:new T.Vector3(),
    uInk:new T.Vector3(.79,.83,.72),uCream:new T.Vector3(.94,.90,.78),uBlue:new T.Vector3(.50,.66,.64)
  })) uniforms[key]={value}
  // Map the shader back to this photograph before posing the eyelids.
  uniforms.uGesture = {value:new T.Vector3()}
  const portraitVertex = 'uniform vec3 uGesture;\n' + bustVertex.replace('float tone=aShade.x;', `
    float tone=aShade.x;
    vec2 photo=vec2(494.+position.x/(1.-position.z/8.)*398.,
                    796.-position.y/(1.-position.z/8.)*398.);
    vec2 eye=photo-vec2(photo.x<474.?438.:506.,photo.x<474.?172.:169.);
    float eyeWidth=photo.x<474.?15.:14.;
    float eyelid=exp(-pow(eye.x/eyeWidth,4.)-pow(eye.y/6.,4.));
    float blink=clamp(sin(uTime*0.),0.,1.);
    float phase=mod(uTime,5.3);
    blink=max(0.,min((phase-3.7)/.10,(4.0-phase)/.20));
    tone=mix(tone,.54,eyelid*blink);
    float seam=exp(-pow(eye.x/eyeWidth,4.)-pow((eye.y-1.)/1.2,2.));
    tone=mix(tone,.10,seam*blink);
    float leftArm=(1.-smoothstep(453.,477.,photo.x))*smoothstep(320.,490.,photo.y)*(1.-smoothstep(736.,780.,photo.y));
    float rightArm=smoothstep(520.,546.,photo.x)*smoothstep(310.,480.,photo.y)*(1.-smoothstep(736.,780.,photo.y));
    posed.y+=leftArm*uGesture.x*.13+rightArm*uGesture.y*.13;
    posed.z+=(leftArm*uGesture.x+rightArm*uGesture.y)*.018;
    vec2 mouth=photo-vec2(472.,235.);
    float lips=exp(-pow(mouth.x/23.,4.)-pow(mouth.y/5.,2.));
    tone=mix(tone,.06,lips*uGesture.z);
    posed.y-=lips*uGesture.z*.009;
  `)
  const portraitFragment = bustFragment.replace('exp(-16.*r)', 'exp(-10.*r)')
  const material = new T.ShaderMaterial({uniforms,vertexShader:portraitVertex,fragmentShader:portraitFragment,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  scene.add(new T.Points(geometry,material))
  let frame=0, last=0, time=0, visible=false, tracking=false
  const pointer=new T.Vector2()
  section.addEventListener('pointermove',event=>{
    const bounds=canvas.getBoundingClientRect()
    pointer.set(T.MathUtils.clamp((event.clientX-bounds.left)/bounds.width*2-1,-1,1),
      T.MathUtils.clamp(1-(event.clientY-bounds.top)/bounds.height*2,-1,1))
    tracking=true
  })
  section.addEventListener('pointerleave',()=>{tracking=false})
  function draw(now){
    frame=0
    if (!visible || document.hidden) return
    time+=last ? Math.min(.05,(now-last)/1000) : 0
    last=now
    const t=reduced.matches ? 0 : time
    const x=tracking ? pointer.x : Math.sin(t*.6)*.65
    const y=tracking ? pointer.y : Math.cos(t*.4)*.5
    uniforms.uTime.value=t
    const speech = section.skillsSpeech
    if (speech && !reduced.matches) {
      const elapsed = (performance.now()-speech.started)/1000
      const lift = at => Math.max(0,Math.sin(Math.PI*T.MathUtils.clamp((elapsed-at)/.9,0,1)))
      uniforms.uGesture.value.set(lift(.05),lift(.95),speech.active ? .5+.5*Math.sin(elapsed*24) : 0)
    } else uniforms.uGesture.value.set(0,0,0)
    uniforms.uAssemble.value=reduced.matches ? 1 : Math.min(1,t/2.6)
    uniforms.uHead.value.lerp(new T.Vector2(x*.10,y*.045),.09)
    uniforms.uLight.value.set(x*1.8,y*2,1.2)
    uniforms.uShine.value=99
    renderer.render(scene,camera)
    canvas.style.opacity='1'
    if (!reduced.matches) frame=requestAnimationFrame(draw)
  }
  function refresh(){
    cancelAnimationFrame(frame)
    last=0
    frame=requestAnimationFrame(draw)
  }
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2)
    renderer.setPixelRatio(ratio)
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    uniforms.uSize.value=Math.max(8,canvas.clientHeight*.016)*ratio
    refresh()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
  reduced.addEventListener('change',refresh)
  document.addEventListener('visibilitychange',refresh)
}
