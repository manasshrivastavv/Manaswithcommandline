import * as T from 'three'

// Coordinates fit the supplied 1279 × 1600 thinking-pose photograph.
const outline = new Path2D('M40 1600 L63 1400 Q73 1266 121 1244 L347 1150 L382 1091 L367 1046 Q310 998 307 939 L292 916 L277 864 Q255 825 265 771 Q235 718 278 664 Q291 621 351 611 Q381 578 432 582 Q469 549 514 558 Q544 540 577 564 Q631 551 670 594 Q712 619 710 654 L687 701 L699 779 Q711 829 723 886 L729 945 Q728 996 700 1027 L698 1062 L734 1137 L1060 1200 Q1164 1216 1182 1320 L1225 1600 Z')

export async function createThinkingPortrait(section) {
  const image = new Image()
  image.src = '/skills-thinking.jpeg'
  await image.decode()
  const sample = document.createElement('canvas')
  sample.width = 1279
  sample.height = 1600
  const ctx = sample.getContext('2d', {willReadFrequently: true})
  ctx.clip(outline)
  ctx.drawImage(image, 0, 0, 1279, 1600)
  const pixels = ctx.getImageData(0, 0, 1279, 1600).data
  const positions = [], colors = [], eyeData = [], seeds = []
  const smooth = (a,b,x) => { const t = T.MathUtils.clamp((x-a)/(b-a),0,1); return t*t*(3-2*t) }
  for (let y = 548; y < 1600; y += 3.3) {
    for (let x = 40 + (Math.round(y / 3.3) % 2) * 1.65; x < 1230; x += 3.3) {
      const jitterX=x+(Math.random()-.5)*2.2, jitterY=y+(Math.random()-.5)*2.2
      const px = Math.floor(jitterX), py = Math.floor(jitterY), i = (py * 1279 + px) * 4
      if (pixels[i + 3] < 128) continue
      const tone = (pixels[i]*.2126 + pixels[i+1]*.7152 + pixels[i+2]*.0722)/255
      // Rounded cranium, nose projection, forward hand and a shallower torso.
      const head = Math.exp(-(((x-510)/220)**2+((y-846)/300)**2))
      const nose = Math.exp(-(((x-564)/52)**2+((y-927)/90)**2))
      const hand = Math.exp(-(((x-540)/135)**2+((y-1190)/220)**2))
      const torso = Math.exp(-(((x-635)/520)**2+((y-1360)/400)**2))
      const z = head*.59 + nose*.26 + hand*.41 + torso*.12
      positions.push((jitterX-639.5)/320, (1080-jitterY)/320, z)
      const fade = 1-smooth(1400,1590,y)
      const ink = Math.pow(tone,.78)*.84+.04
      colors.push(ink*.79*fade,ink*.83*fade,ink*.72*fade)
      // Eyes follow the photo's upward gaze, including the tilted eyelid line.
      const left = x < 548
      const cx = left ? 465 : 632, cy = left ? 855 : 815
      const dx = x-cx, dy = y-cy + dx*.30
      eyeData.push(dx/(left?39:32),dy/(left?17:15),fade)
      seeds.push(Math.random())
    }
  }
  const canvas = section.querySelector('.thinking-canvas canvas')
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:false, preserveDrawingBuffer:true})
  renderer.setClearColor(0x10130f,0)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-2,2,2,-2,.1,20)
  camera.position.z = 6
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('aColor',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('aEye',new T.Float32BufferAttribute(eyeData,3))
  geometry.setAttribute('aSeed',new T.Float32BufferAttribute(seeds,1))
  const uniforms = {
    uTime:{value:0}, uAssemble:{value:0}, uBlink:{value:0}, uSize:{value:2},
    uPointer:{value:new T.Vector2()}, uMotion:{value:1},
  }
  const material = new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader: `
      attribute vec3 aColor;
      attribute vec3 aEye;
      attribute float aSeed;
      uniform float uTime, uAssemble, uBlink, uSize, uMotion;
      uniform vec2 uPointer;
      varying vec3 vColor;
      void main(){
        vec3 p = position;
        float eyeRegion = (1.-smoothstep(.8,1.2,abs(aEye.x)))*(1.-smoothstep(.7,1.15,abs(aEye.y)));
        float shut = smoothstep(0.,1.,uBlink);
        // Closing upper lid covers the eye surface and settles into a narrow crease.
        float edge = mix(-1.,.52,shut)*sqrt(max(0.,1.-aEye.x*aEye.x));
        float lid = eyeRegion*shut*(1.-smoothstep(edge-.12,edge+.12,aEye.y));
        vec3 skin = vec3(.49,.53,.42)*aEye.z;
        vColor = mix(aColor,skin,lid);
        float crease = exp(-pow(abs(aEye.y-edge)/.15,2.))*eyeRegion;
        vColor *= 1.-crease*shut*.80;
        p.y -= lid*.024;
        float spread = pow(1.-uAssemble,3.);
        p.x += sin(aSeed*94.)*spread*3.;
        p.y += cos(aSeed*67.)*spread*2.;
        p.z += spread*aSeed*2.;
        // Chest expansion and shoulder lift share a slow breathing cycle.
        // Rotate the depth-shaped point cloud about the torso, keeping the
        // thinking hand and face together.
        float breath = sin(uTime*1.35)*uMotion;
        float chest = 1.-smoothstep(-.45,.38,position.y);
        p.x *= 1.+chest*breath*.009;
        p.z += chest*breath*.024;
        p.y += breath*(.012+chest*.016)*smoothstep(-1.65,-.6,position.y);
        float yaw = (sin(uTime*.43)*.009 + uPointer.x*mix(.082,.035,chest))*uMotion;
        float roll = sin(uTime*.57)*.008*uMotion;
        p.xz = mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
        vec2 pivot = vec2(0.,-1.35);
        p.xy = mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*(p.xy-pivot)+pivot;
        p.y += uPointer.y*p.z*.025*uMotion;
        float glow = 1.10 + .18*exp(-length(p.xy-uPointer*1.7));
        vColor *= glow;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize = uSize*(.78+aSeed*.38);
      }`,
    fragmentShader: `
      varying vec3 vColor;
      void main(){
        float d=length(gl_PointCoord-.5);
        if(d>.5)discard;
        gl_FragColor=vec4(vColor,(1.-smoothstep(.27,.5,d))*.90);
      }`,
  })
  scene.add(new T.Points(geometry,material))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible=false, paused=false, frame=0, last=0, time=0, nextBlink=2.7, blinkStart=-10
  const target = new T.Vector2()
  section.addEventListener('pointermove',event=>{
    const rect=canvas.getBoundingClientRect()
    target.set(T.MathUtils.clamp((event.clientX-rect.left)/rect.width*2-1,-1,1),T.MathUtils.clamp(1-(event.clientY-rect.top)/rect.height*2,-1,1))
  })
  section.addEventListener('pointerleave',()=>target.set(0,0))
  function draw(now){
    frame=0
    if(!visible||document.hidden)return
    const moving=!paused&&!reduced.matches
    if(moving)time+=last?Math.min(.05,(now-last)/1000):0
    last=now
    if(time>nextBlink){blinkStart=time;nextBlink=time+3.1+Math.random()*2.6}
    const elapsed=time-blinkStart
    const blink=moving?Math.max(0,Math.min(1,elapsed/.075,(.32-elapsed)/.19)):0
    uniforms.uBlink.value=blink
    uniforms.uTime.value=time
    uniforms.uMotion.value=+moving
    uniforms.uAssemble.value=moving?Math.min(1,time/1.6):1
    uniforms.uPointer.value.lerp(moving?target:new T.Vector2(),.07)
    renderer.render(scene,camera)
    canvas.dataset.ready='true'
    if(moving)frame=requestAnimationFrame(draw)
  }
  function refresh(){
    cancelAnimationFrame(frame)
    last=0
    frame=requestAnimationFrame(draw)
  }
  new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio,2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
    const halfWidth=Math.max(1.90,1.76*w/h)
    camera.left=-halfWidth;camera.right=halfWidth
    const halfHeight=halfWidth*h/w
    camera.top=halfHeight+.08;camera.bottom=-halfHeight+.08
    camera.updateProjectionMatrix()
    uniforms.uSize.value=Math.max(.9,w/390)*dpr
    refresh()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
  document.addEventListener('visibilitychange',refresh)
  reduced.addEventListener('change',refresh)
  return {pause(value){paused=value;refresh()}}
}
