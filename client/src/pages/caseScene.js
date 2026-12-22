import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function createCase(host){
 const render=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,50)
 const model=new T.Group()
 scene.add(model,new T.HemisphereLight(0xfffaff,0xffac80,1.6))
 for(const [x,y,z,i] of [[-4,6,4,3],[3,3,-3,4],[4,0,2,1]]){
  const l=new T.DirectionalLight(0xffffff,i)
  l.position.set(x,y,z);scene.add(l)
 }
 const orange=0xff5705,black=0x1b1b1b,white=0xfff4d9
 function block(x,y,z,w,h,d,c=orange,r=.06){
  const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),new T.MeshStandardMaterial({color:c,roughness:.43}))
  m.position.set(x,y,z);model.add(m);return m
 }
 block(0,-.23,-.28,4,2.57,.93,orange,.18)
 block(0,-.23,.17,3.97,2.49,.14,black)
 block(0,-.23,.48,4,2.57,.61,orange,.19)
 block(0,1.59,.02,1.75,.23,.32,black)
 for(const s of [-1,1]){
  block(.77*s,1.29,.02,.22,.68,.32,black)
  block(1.42*s,1.04,.18,.57,.15,.91,black)
  block(1.42*s,.87,.77,.55,.46,.15,black)
  block(1.42*s,.87,.86,.34,.09,.02,0x77736a)
  for(const i of [1.16,1.45,1.74])block(i*s,-.43,.8,.12,1.86,.13)
  for(const i of [-1.21,.64])block(1.96*s,i,0,.15,.23,1.39)
  block(1.44*s,-1.52,0,.54,.18,1.21,black)
 }
 block(0,-.23,.8,1.66,.65,.1,black)
 for(const x of [-.39,0,.39])block(x,-.23,.86,.2,.41,.04,white,.014).rotation.z=-.32
 host.append(render.domElement)
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let x=0,y=0
 function resize(){
  camera.aspect=host.clientWidth/Math.max(1,host.clientHeight)
  camera.position.z=Math.max(8.1,9.3/camera.aspect)
  camera.updateProjectionMatrix()
  render.setPixelRatio(Math.min(devicePixelRatio,1.6))
  render.setSize(host.clientWidth,host.clientHeight)
 }
 const size=new ResizeObserver(resize);size.observe(host);resize()
 host.onpointermove=e=>{x=e.offsetX/host.clientWidth-.5;y=e.offsetY/host.clientHeight-.5}
 host.onpointerleave=()=>x=y=0
 function frame(time){
  const k=motion.matches?0:1
  model.rotation.set(.31+k*y*.3,-.48+k*(x*.7+Math.sin(time*.001)*.09),-.12)
  model.position.y=k*Math.sin(time*.0014)*.09
  render.render(scene,camera)
 }
 const io=new IntersectionObserver(([e])=>render.setAnimationLoop(e.isIntersecting?frame:null))
 io.observe(host)
 return ()=>{io.disconnect();size.disconnect();host.onpointermove=host.onpointerleave=null
  render.setAnimationLoop(null);model.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
  render.dispose();render.domElement.remove()}
}
