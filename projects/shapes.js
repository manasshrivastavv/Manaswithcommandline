export function shapeData(shape){
const random=Math.random, tau=Math.PI*2
const vertices=[],info=[]
function dot(x,y,z,brightness){
  vertices.push(x,y,z)
  info.push(brightness,random())
}
function polar(r,a,z,b){
  dot(r*Math.cos(a),r*Math.sin(a),z,b)
}
// Minted face, raised borders, beaded rim and fluted edge.
for(let i=0;i<66000;i++){
  const a=random()*tau
  if(shape==='shield'){
    // Sample nested outlines and a curved face behind a raised check.
    if(i<52000){
      const t=random(), side=i%2?1:-1
      const scale=i<31000?Math.sqrt(random()):i<42000?1:.89
      const x=t<.33?t/.33*.89:.89*Math.cos((t-.33)/.67*Math.PI/2)
      const y=t<.33?1.1-.31*t/.33:.79-1.9*(t-.33)/.67
      dot(side*x*scale,y*scale,.32*(1-scale*scale)+random()*.05,i<31000?.21:.65)
    }else{
      const t=random(),k=t<.35?t/.35:(t-.35)/.65
      const d=.1*(random()-.5)
      dot((t<.35?-.46+k*.32:-.14+k*.67)+d,(t<.35?.02-.32*k:-.3+.68*k)+(t<.35?d:-d),.42+random()*.04,.95)
    }
    continue
  }
  if(shape==='city'){
    if(i<12000){
      const r=i<8000?1.24:random()*1.24
      polar(r,a,0,.42)
      const k=vertices.length-3
      vertices[k+2]=vertices[k+1]
      vertices[k+1]=-.68
    }else{
      const j=i%9
      const h=[.5,.96,.7,1.3,1.76,.77,1.22,.85,.55][j]
      const x=(j-4)*.248,z=Math.sin(j*5)*.32
      const u=random()-.5,v=random(),w=random()-.5
      if(i<22500)dot(x+u*.21,h-.68,z+w*.36,.6)
      else if(i<36000)dot(x+.105,-.68+h*v,z+w*.36,.28)
      else if(i<51000)dot(x+u*.21,-.68+h*v,z+.18,.17)
      else dot(x+Math.round(u*4)*.04,-.65+Math.floor(h*v*15)*.066,z+.19,.75)
    }
    continue
  }
  if(i<23000)polar(Math.sqrt(random())*.99,a,.084,.11+random()*.16)
  else if(i<31500)polar([.8,.82,.95,.99][i%4]+random()*.009,a,.103,.62)
  else if(i<40500)polar(1+.008*Math.cos(144*a),a,random()*.19-.095,.36+.26*Math.cos(144*a))
  else if(i<45500)polar(.845+.077*random(),Math.round(a*120/tau)*tau/120+random()*.008,.106,.75)
  else if(i<63000){
    const t=random(),w=(random()-.5)*.088
    let x,y
    if(i<51800){
      x=-.38+t*.76
      y=(i%2?.52:.30)+w
      x+=.55*w
    }else if(i<57700){
      x=-.18+(.365+w)*Math.sin(t*Math.PI)
      y=.275+(.245+w)*Math.cos(t*Math.PI)
    }else{
      x=-.32+.61*t+w
      y=.03-.61*t+w*.55
    }
    if(i>=51800&&i<57700&&t>.94)x-=random()*.15
    dot(x,y,.16+random()*.016,1.04)
  }else{
    const radius=1.27+.16*(i%2)
    const y=Math.sin(a)*radius*.29
    polar(Math.hypot(Math.cos(a)*radius,y),Math.atan2(y,Math.cos(a)*radius)+.34,Math.sin(a)*radius*.89,.28)
  }
}

return {vertices:new Float32Array(vertices),info:new Float32Array(info)}
}
