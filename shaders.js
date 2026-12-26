export const bustVertex=`
uniform float uTime,uAssemble,uSize,uGlint,uShine,uRingRadius;
uniform vec2 uHead;
uniform vec2 uExpression;
uniform vec3 uSpeech;
uniform float uBlink;
uniform vec3 uLight,uRingCenter;
attribute float aRand;
attribute vec2 aShade;
varying vec4 vData;
varying float vAccent;
void main(){
  float head=smoothstep(-1.55,-.95,position.y);
  vec2 angle=uHead*vec2(.25+.75*head,head);
  vec2 c=cos(angle),s=sin(angle);
  mat3 rot=mat3(c.x,0.,-s.x,0.,1.,0.,s.x,0.,c.x)*
           mat3(1.,0.,0.,0.,c.y,s.y,0.,-s.y,c.y);
  vec3 pivot=vec3(0.,-.85,-.15);
  vec3 n=normalize(rot*normal);
  vec3 posed=position;
  float tone=aShade.x;
  float enamel=0.;
  if(uSpeech.z>0.||uBlink>0.){
    // Invert the perspective compensation used in portrait.py, in photo pixels.
    vec2 uv=(position.xy+vec2(0.,.15))/(.00605*(1.-position.z/8.77));
    uv=vec2(415.+uv.x,411.-uv.y);
    // Cover the iris from above, leaving a dark, curved lash line.
    vec2 eye=uv-(uv.x<415.?vec2(341.,346.):vec2(492.,336.));
    float side=eye.x/36.;
    float lid=eye.y+eye.x*.065;
    float arch=sqrt(max(0.,1.-side*side));
    float crease=mix(-15.,12.,uBlink)*arch;
    float mask=(1.-smoothstep(.85,1.07,abs(side)))*uBlink;
    float skin=smoothstep(-24.,-12.,lid)*(1.-smoothstep(crease-2.,crease+3.,lid));
    tone=mix(tone,.6+.12*aRand,skin*mask);
    tone*=1.-mask*.94*(1.-smoothstep(1.,4.,abs(lid-crease)));
    posed.z+=skin*mask*.025;
    posed.y-=mask*.025*exp(-lid*lid/310.);
    float x=uv.x-421.;
    float y=uv.y-(500.-.058*x-.0016*x*x);
    float lip=exp(-x*x/2030.-y*y/530.);
    float lower=smoothstep(-2.,2.,y);
    float jaw=exp(-x*x/6300.-(y-42.)*(y-42.)/2500.)*lower;
    float open=uSpeech.x;
    float width=1.-smoothstep(27.,61.,abs(x));
    float gap=width*open;
    posed.y+=open*(lip*(.022-.088*lower)-.042*jaw);
    // Reuse a thin strip along the seam for the exposed upper teeth.
    float reveal=smoothstep(.14,.6,gap)*(1.-.6*uSpeech.y);
    if(abs(y)<4.8&&reveal>0.){
      float seam=abs(fract(x/16.+.5)-.5);
      enamel=reveal*(1.-.52*smoothstep(.40,.5,seam));
      posed.y=mix(posed.y,position.y+.012*gap-.008,reveal);
      posed.z-=.022*reveal;
      tone=mix(tone,1.,enamel);
    }
    posed.x-=uSpeech.y*lip*x*.0017;
    posed.z+=lip*uSpeech.y*.055;
    // Soft smile at the mouth corners and cheeks; lift brows on emphasis.
    float corners=exp(-pow((abs(x)-43.)/19.,2.)-y*y/260.);
    float cheeks=exp(-pow((abs(x)-68.)/33.,2.)-pow((y+38.)/38.,2.));
    float eyebrows=exp(-eye.x*eye.x/1250.-pow((eye.y+30.)/15.,2.));
    posed.y+=uExpression.x*(corners*.035+cheeks*.015);
    posed.x+=sign(x)*corners*uExpression.x*.012;
    posed.y+=eyebrows*uExpression.y*.035;
  }
  vec3 home=rot*(posed-pivot)+pivot+n*sin(uTime*1.4+aRand*60.)*.006;
  float r2=fract(sin(aRand*91.7)*43758.5453);
  float t=clamp((uAssemble-aRand*.45)/.55,0.,1.);
  float e=t<.5?4.*t*t*t:1.-pow(2.-2.*t,3.)*.5;
  float a=aRand*6.283185307;
  vec3 start=uRingCenter+vec3(sin(a),cos(a),0.)*uRingRadius*(1.+(r2-.5)*.06);
  vec3 p=mix(start,home,e)+vec3(sin(aRand*40.+uTime*.3),cos(aRand*31.),.9+r2*1.4)*sin(e*3.14159265)*.45;
  vec3 delta=uLight-p;
  float lit=max(dot(n,normalize(delta)),0.)/(1.+dot(delta,delta)*.32);
  float key=max(dot(n,normalize(vec3(-.5,.6,.7))),0.);
  float facing=(normalMatrix*n).z;
  float rim=pow(max(0.,1.-abs(facing)),3.);
  float b=(.065+tone*.95)*(.64+.34*key+.86*lit+.22*rim);
  b*=.91+r2*.17;
  b+=enamel*.65;
  float warmth=uSpeech.z*exp(-pow(abs(home.y-.38*home.x-uSpeech.y),2.)*3.);
  b+=warmth*.14*tone;
  float glint=aShade.y*(1.-smoothstep(0.,.12,abs(home.x-uGlint)));
  float band=home.y-home.x*.5-uShine;
  float shine=exp(-band*band*4.);
  b+=glint*.85+shine*(.15+.88*tone);
  vData=vec4(b,mix(.75,1.,e),shine+warmth*.45,glint);
  vAccent=aShade.y;
  vec4 view=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=uSize*(.87+r2*r2*.47)*(1.+shine*.6)/(-view.z);
}`
export const bustFragment=`
uniform vec3 uInk,uCream,uBlue;
varying vec4 vData;
varying float vAccent;
void main(){
  vec2 p=gl_PointCoord-.5;
  float r=dot(p,p);
  if(r>.25)discard;
  vec3 ink=mix(uInk,uCream,vData.z*.6);
  ink=mix(ink,uBlue,vAccent*.6);
  ink=mix(ink,uBlue,vData.w*.7);
  gl_FragColor=vec4(ink*vData.x,exp(-16.*r)*vData.y);
}`
export const lightVertex=`
uniform vec3 uLight;
uniform float uOn,uDpr;
void main(){
  vec4 view=modelViewMatrix*vec4(uLight,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=240.*uDpr*uOn/(-view.z);
}`
export const lightFragment=`
void main(){
  float r=length(gl_PointCoord-.5)*2.;
  if(r>1.)discard;
  float brightness=1.-smoothstep(.08,.14,r)+exp(-4.*r)*.45+exp(-12.*r)*.7;
  gl_FragColor=vec4(vec3(brightness),1.);
}`
export const dustVertex=`
attribute float aRand;
uniform float uOn,uTime,uDpr;
varying float vBrightness;
void main(){
  vec3 p=position;
  p.y=mod(p.y+6.+uTime*(.03+aRand*.05),12.)-6.;
  p.x+=sin(uTime*.2+aRand*40.)*.15;
  vec4 view=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=22.*uDpr*(.5+aRand)/(-view.z);
  vBrightness=(.1+aRand*.18)*uOn;
}`
export const dustFragment=`
uniform vec3 uInk;
varying float vBrightness;
void main(){
  vec2 p=gl_PointCoord-.5;
  float r=dot(p,p);
  if(r>.25)discard;
  gl_FragColor=vec4(uInk*vBrightness,exp(-16.*r));
}`
