import {useEffect,useRef,useState} from 'react'
import {useTranslation} from 'react-i18next'
import {Link} from 'react-router-dom'
import {ArrowLeft,ArrowRight} from 'lucide-react'
const kinds=['Tools','Drones','Projectors']
export default function Stage(){
 const {t}=useTranslation(),box=useRef(),index=useRef(0)
 const [n,choose]=useState(0),[progress,load]=useState(0)
 function select(i){index.current=(i+3)%3;choose(index.current)}
 useEffect(()=>{
  let dead=false,stop
  import('./equipment').then(({mount})=>{
   if(!dead)stop=mount(box.current,index,load,select)
  }).catch(()=>{if(!dead)load(-1)})
  return ()=>{dead=true;stop?.()}
 },[])
 return <div className="stage"><div className="viewport" ref={box} aria-hidden="true"/>
 <small>R / 0{n+1} &nbsp; {progress<0?'':progress+'%'}</small>
 {progress!==100&&<strong>{progress<0?'R / 0'+(n+1):progress+'%'}</strong>}
 <div className="dial"><button aria-label={t('categories.'+kinds[(n+2)%3])} onClick={()=>select(n-1)}><ArrowLeft/></button>
 <Link to={'/products?category='+kinds[n]}>{t('categories.'+kinds[n])} ↗</Link>
 <button aria-label={t('categories.'+kinds[(n+1)%3])} onClick={()=>select(n+1)}><ArrowRight/></button></div></div>
}
