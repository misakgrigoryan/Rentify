import {useEffect,useRef} from 'react'

export default function Case(){
 const ref=useRef(null)
 useEffect(()=>{
  const host=ref.current
  let dispose,dead=false
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   observer.disconnect()
   import('./caseScene').then(({createCase})=>{
    if(!dead)dispose=createCase(host)
   }).catch(()=>host.classList.add('no-case'))
  },{rootMargin:'380px'})
  observer.observe(host)
  return ()=>{dead=true;observer.disconnect();dispose?.()}
 },[])
 return <div className="case-view" aria-hidden="true" ref={ref}><span>R</span></div>
}
