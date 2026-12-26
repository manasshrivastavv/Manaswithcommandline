import * as T from 'three'

// Each record holds a position, surface normal, tonal detail, glint mask and seed.
export function sample(buffer){
  const data=new T.InterleavedBuffer(new Float32Array(buffer),9)
  if(data.count!==66000)throw Error('Incomplete portrait')
  const cloud=new T.BufferGeometry()
  for(const [name,size,offset] of [['position',3,0],['normal',3,3],['aShade',2,6],['aRand',1,8]]){
    cloud.setAttribute(name,new T.InterleavedBufferAttribute(data,size,offset))
  }
  return {cloud,min:-1.8,max:1.8}
}
