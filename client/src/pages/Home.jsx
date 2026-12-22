import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {useTranslation} from 'react-i18next'
import {ArrowUpRight,Search,CalendarCheck,PackageCheck,MapPin} from 'lucide-react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import ListingCard from '../components/listing/ListingCard'
import ServiceTiles from '../components/home/ServiceTiles'
import Testimonials from '../components/home/Testimonials'
import {CATEGORY_ICONS} from '../lib/categories'
import api from '../lib/api'
import Case from './Case'
import './closing.css'
import Stage from './Stage'
gsap.registerPlugin(ScrollTrigger)
export default function Home(){
 const {t,i18n}=useTranslation(),nav=useNavigate(),root=useRef(null),slide=useRef(null)
 const [items,set]=useState(null),[retry,again]=useState(0)
 useEffect(()=>{
  let active=true
  set(null)
  api.get('/listings',{params:{limit:6}}).then(r=>{if(active)set(r.data.listings)}).catch(()=>{if(active)set(false)})
  return ()=>{active=false}
 },[retry])
 useLayoutEffect(()=>{
  const mm=gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.from('.intro h1 span',{y:26,stagger:.09,duration:.65,ease:'power3.out'})
   root.current.querySelectorAll('section:not(:first-child):not(.outro)').forEach(el=>{
    gsap.from(el,{y:42,scrollTrigger:{trigger:el,start:'top bottom',end:'top 62%',scrub:.5}})
   })
  },root)
  mm.add('(min-width:900px) and (min-height:700px) and (prefers-reduced-motion:no-preference)',()=>{
   const intro=root.current.querySelector('.intro')
   let previous=0
   ScrollTrigger.create({trigger:intro,start:'top 64px',end:'+=85%',pin:true,pinSpacing:true,refreshPriority:1,
    onUpdate:self=>{
     const next=Math.min(2,Math.floor(self.progress*3))
     if(previous!==next){previous=next;slide.current?.(next)}
    }
   })
  },root)
  return ()=>mm.revert()
 },[])
 useEffect(()=>{
  const id=requestAnimationFrame(()=>ScrollTrigger.refresh())
  return ()=>cancelAnimationFrame(id)
 },[items,i18n.language])
 return <div ref={root} className="studio" lang={i18n.language}>
 <section className="intro"><div>
 <small><MapPin size={15}/> {t('studio.region')} &nbsp; / &nbsp; RENTIFY</small>
 <h1><span>{t('studio.why')}</span><span>{t('studio.rent')}</span></h1>
 <p>{t('home.heroText')}</p>
 <form onSubmit={e=>{e.preventDefault();nav('/products?q='+encodeURIComponent(e.currentTarget.q.value.trim()))}}>
 <Search size={20}/><input name="q" aria-label={t('studio.query')} placeholder={t('studio.query')}/><button aria-label={t('nav.browse')}><ArrowUpRight/></button></form>
 <Link className="jump" to="/products">{t('home.browseItems')} ↗</Link>
 </div><Stage slide={slide}/></section>
 <section className="catalog"><div><small>02 / 06</small><h2>{t('home.categories')}</h2></div>
 <div>{Object.entries(CATEGORY_ICONS).map(([c,Icon])=><Link key={c} to={'/products?category='+c}><Icon/>{t('categories.'+c)}<ArrowUpRight/></Link>)}</div></section>
 <ServiceTiles/>
 <section><small>04 / 06</small><h2>{t('home.featured')}</h2>
 {items===null?<div className="tiles" aria-busy="true">{[1,2,3].map(i=><div className="h-52 animate-pulse bg-border" key={i}/>)}</div>:items===false?<p role="alert">{t('studio.error')} <button className="underline" onClick={()=>again(retry+1)}>{t('studio.retry')}</button></p>:items.length?<div className="tiles">{items.map(l=><ListingCard key={l.id} listing={l} index={0}/>)}</div>:<p>{t('home.noListings')}</p>}
 <Link className="jump" to="/products">{t('home.browseItems')} ↗</Link></section>
 <section className="guide">
  <small>05 / 06</small>
  <h2>{t('home.howItWorks')}</h2>
  <ol>{[Search,CalendarCheck,PackageCheck].map((Icon,i)=>(
   <li key={i}>
    <div><Icon size={27} strokeWidth={1.7}/><span>0{i+1}</span></div>
    <h3>{t('home.step'+(i+1))}</h3>
    <p>{t('closing.'+['one','two','three'][i])}</p>
   </li>
  ))}</ol>
  <Testimonials/>
 </section>
 <section className="outro">
  <div><small>06 / 06</small>
   <h2>{t('closing.title')}</h2>
   <p>{t('closing.subtitle')}</p>
   <Link to="/listings/new">{t('home.listItem')} <ArrowUpRight size={20}/></Link>
  </div>
  <Case/>
 </section>
 </div>
}
