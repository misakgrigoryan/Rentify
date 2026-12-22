import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
export function mount(host,index,progress,select){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,50)
 cam.position.z=9
 host.append(renderer.domElement)
 const ink=0x202127,rubber=0x101114,steel=0xc4c7ca,orange=0xff5400,ivory=0xfff3d9
 const rotors=[],models=[],pi=Math.PI
 let group
 function mesh(g,color,x,y,z){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness:color===steel?.62:.13,roughness:.38}))
  m.position.set(x,y,z);group.add(m);return m
 }
 const box=(x,y,z,w,h,d,c,r=.065)=>mesh(new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
 function tube(x,y,z,r,h,c,axis='x',r2=r){
  const m=mesh(new T.CylinderGeometry(r,r2,h,36),c,x,y,z)
  if(axis==='x')m.rotation.z=pi/2
  if(axis==='z')m.rotation.x=pi/2
  return m
 }
 function model(){group=new T.Group();scene.add(group);models.push(group)}
 model()
 // Impact drill, overmoulded grip, battery and stepped chuck
 box(.39,.92,0,2.13,1.04,1.02,orange,.29)
 box(1.38,.92,0,.36,.9,.94,ink,.16)
 box(.48,-.17,0,.7,1.83,.73,ink,.18).rotation.z=.18
 box(.69,-.34,0,.39,1.57,.76,orange,.14).rotation.z=.18
 box(.04,.2,0,.32,.45,.43,rubber)
 box(.61,-1.19,0,1.34,.41,1,orange,.12)
 box(.52,-1.48,0,1.78,.53,1.23,ink,.12)
 box(.52,-1.64,0,1.8,.12,1.24,rubber)
 for(const s of [-1,1]){
  box(.54,-1.45,s*.616,.8,.16,.018,ivory)
  box(.25,.92,s*.511,.93,.4,.025,ink)
  for(let i=0;i<3;i++)box(.05+i*.18,.92,s*.53,.09,.22,.02,ivory).rotation.z=-.32
  for(let i=0;i<5;i++)box(.85+i*.085,1,s*.502,.043,.32,.025,ink).rotation.z=-.2
 }
 tube(-.72,.92,0,.54,.27,steel)
 tube(-1.04,.92,0,.515,.46,ink)
 tube(-1.32,.92,0,.47,.12,orange)
 tube(-1.63,.92,0,.34,.55,rubber,'x',.46)
 tube(-1.97,.92,0,.26,.16,steel)
 tube(-2.3,.92,0,.055,.55,ink)
 for(let i=0;i<24;i++){const a=i*pi/12;box(-1.03,.92+.51*Math.cos(a),.51*Math.sin(a),.36,.045,.053,rubber).rotation.x=a}
 group.position.x=.32;progress(33)
 model()
 box(0,0,0,1.08,.64,1.94,ivory,.23)
 box(0,-.2,0,1.12,.36,1.78,ink,.16)
 box(0,-.32,.98,.65,.59,.5,rubber,.12)
 tube(0,-.32,1.25,.245,.15,steel,'z');tube(0,-.32,1.34,.19,.1,0x123755,'z')
 for(const x of [-1,1])for(const z of [-1,1]){
  box(.86*x,0,.77*z,1.68,.18,.24,ink).rotation.y=-x*z*.54
  tube(x*1.55,.1,z*1.18,.21,.48,ink,'y')
  tube(x*1.55,.26,z*1.18,.215,.08,orange,'y')
  const blade=box(x*1.55,.38,z*1.18,1.9,.048,.135,rubber)
  blade.rotation.y=x*z*.65;rotors.push(blade)
  tube(x*1.55,.41,z*1.18,.095,.13,steel,'y')
 }
 progress(66)
 model()
 box(0,0,0,3.65,1.94,2.38,ivory,.28)
 box(0,0,1.13,3.53,1.69,.24,ink,.14)
 for(let i=0;i<14;i++)box(-1.53+i*.11,0,1.255,.046,1.29,.06,rubber)
 for(const [r,z,c] of [[.8,1.27,rubber],[.71,1.36,orange],[.67,1.4,ink],[.55,1.48,steel],[.51,1.52,0x182d49],[.37,1.54,0x254974]])tube(.82,0,z,r,.105,c,'z')
 tube(.69,.15,1.6,.083,.01,ivory,'z')
 for(let i=0;i<12;i++)box(-1.827,0,-.8+i*.14,.025,1.1,.055,ink)
 for(const x of [-1,1])tube(x*1.27,-1,.63,.19,.22,ink,'y')
 scene.add(new T.HemisphereLight(0xffffff,0xffdec6,1.85))
 for(const [x,y,z,v] of [[-4,6,5,3],[3,2,-4,4],[4,1,4,1]]){
  const light=new T.DirectionalLight(0xffffff,v);light.position.set(x,y,z);scene.add(light)
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let x=0,y=0,visible=true,prev=-1,start=0,last=0
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(w,h)
 cam.aspect=w/h;cam.position.z=Math.max(9,10/cam.aspect);cam.updateProjectionMatrix()}
 const ro=new ResizeObserver(resize);ro.observe(host);resize()
 const io=new IntersectionObserver(([e])=>visible=e.isIntersecting);io.observe(host)
 host.onpointermove=e=>{x=e.offsetX/host.clientWidth-.5;y=e.offsetY/host.clientHeight-.5}
 host.onpointerleave=()=>x=y=0
 const trigger=!reduce.matches&&matchMedia('(min-width:900px) and (min-height:700px)').matches?ScrollTrigger.create({trigger:host.closest('.intro'),start:'top 64px',end:'+=85%',onUpdate:s=>{const i=Math.min(2,Math.floor(s.progress*3));if(i!==index.current)select(i)}}):null
 renderer.setAnimationLoop(time=>{
  if(!visible||document.hidden||time-last<16)return
  last=time
  const n=index.current,m=models[n]
  if(prev!==n){start=time;prev=n;models.forEach(o=>o.visible=o===m)}
  const k=reduce.matches?0:Math.max(0,1-(time-start)/500)**3
  m.rotation.set([.2,.51,.31][n]+(reduce.matches?0:y*.4),[.55,-.46,.48][n]+(reduce.matches?0:x*.85+Math.sin(time*.0007)*.13)+k*1.2,n===0?.15:-.07)
  m.scale.setScalar((1-k*.28)*(n===1?.95:1))
  if(!reduce.matches)rotors.forEach((r,i)=>r.rotation.y=time*.009*(i%2?1:-1))
  renderer.render(scene,cam)
  if(progress){progress(100);progress=null}
 })
 return ()=>{trigger?.kill();ro.disconnect();io.disconnect();host.onpointermove=host.onpointerleave=null;renderer.setAnimationLoop(null);scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});renderer.dispose();renderer.domElement.remove()}
}
