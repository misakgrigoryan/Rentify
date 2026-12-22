import {Estimate} from "../trust/Fx";
import {useState,useRef} from 'react'
import {useTranslation} from 'react-i18next'
import {Link} from 'react-router-dom'
import {Bookmark,MapPinned,Columns2,X,Calculator} from 'lucide-react'
import {localized} from '../lib/i18nContent'
import useAuth from '../hooks/useAuth'
import './tools.css'

export function SearchTools(props){
 const {user}=useAuth()
 const store='rentify:searches:v1:'+(user?.id??'guest')
 return <SearchPanel key={store} store={store} {...props}/>
}
function SearchPanel({params,write,store,map,toggle,selected,update}){
 const {t,i18n}=useTranslation(),dialog=useRef()
 const [open,setOpen]=useState(false),[label,name]=useState(''),[failed,fail]=useState(false)
 const [saved,setSaved]=useState(()=>{
  try{
   const data=JSON.parse(localStorage.getItem(store)||'[]')
   return Array.isArray(data)?data.filter(x=>typeof x?.name==='string'&&typeof x.query==='string'):[]
  }catch{return []}
 })
 function save(list){
  try{localStorage.setItem(store,JSON.stringify(list));setSaved(list);fail(false);name('')}
  catch{fail(true)}
 }
 const query=new URLSearchParams(params);query.sort()
 const current=query.toString()
 return <div className="market-tools">
  <div className="tool-row">
   <button aria-pressed={map} onClick={()=>toggle(!map)}><MapPinned size={17}/>{t('explore.map')}</button>
   <button aria-expanded={open} onClick={()=>setOpen(!open)}><Bookmark size={17}/>{t('explore.saved')} ({saved.length})</button>
   <button disabled={!selected.length} onClick={()=>dialog.current.showModal()}><Columns2 size={17}/>{t('explore.compare')} ({selected.length}/3)</button>
   {selected.length>0&&<button onClick={()=>update([])}>{t('explore.clear')}</button>}
  </div>
  {open&&<div className="saved-box">
   <form className="tool-row" onSubmit={e=>{e.preventDefault();if(label.trim())save([{name:label.trim(),query:current},...saved.filter(x=>x.query!==current)])}}>
    <input required maxLength={60} value={label} onChange={e=>name(e.target.value)} aria-label={t('explore.name')} placeholder={t('explore.name')}/>
    <button disabled={!label.trim()} type="submit">{t('explore.save')}</button>
   </form>
   <p>{failed?t('explore.failed'):t('explore.local')}</p>
   {saved.map(s=><div className="saved-entry" key={s.query}>
    <button onClick={()=>{write(new URLSearchParams(s.query));setOpen(false)}}>{s.name} ↗</button>
    <button aria-label={t('common.delete')+' '+s.name} onClick={()=>save(saved.filter(x=>x.query!==s.query))}><X size={18}/></button>
   </div>)}
  </div>}
  <dialog className="compare-sheet" ref={dialog} aria-label={t('explore.compare')} data-lenis-prevent="">
   <div className="saved-entry"><h2>{t('explore.compare')}</h2><button aria-label={t('cookieBanner.close')} onClick={()=>dialog.current.close()}><X/></button></div>
   <div className="compare-scroll"><table><thead><tr><th>{t('explore.compare')}</th>{selected.map(l=><th key={l.id}>
    {l.imageUrls?.[0]&&<img src={l.imageUrls[0]} alt=""/>}
    <Link to={'/products/'+l.id} state={{filters:'?'+current}}>{localized(l,'title',i18n.language)} ↗</Link>
   </th>)}</tr></thead><tbody>
   {[
    ['explore.rate',l=><>{Number(l.price).toLocaleString()} {l.currency} / {t(l.unit==='HOUR'?'common.hour':'common.day')}<Estimate amount={l.price} currency={l.currency}/></>],
    ['browse.city',l=>l.location],['browse.category',l=>t('categories.'+l.category)],
    ['explore.rating',l=>Number(l.rating)>0?'★ '+l.rating:t('product.noRating')],
    ['detail.description',l=>localized(l,'description',i18n.language)||'—']
   ].map(([key,value])=><tr key={key}><th>{t(key)}</th>{selected.map(l=><td key={l.id}>{value(l)}</td>)}</tr>)}
   </tbody></table></div>
  </dialog>
 </div>
}

export function RentBuy({listing}){
 const {t,i18n}=useTranslation()
 const [buy,setBuy]=useState(''),[duration,setDuration]=useState('1')
 const unit=t(listing.unit==='HOUR'?'common.hour':'common.day')
 const rate=Number(listing.price),total=rate*Number(duration),difference=Number(buy)-total
 const valid=Number(buy)>0&&Number.isSafeInteger(Number(duration))&&Number(duration)>0&&Number.isFinite(total)&&rate>0
 const money=v=>v.toLocaleString(i18n.language,{maximumFractionDigits:2})+' '+listing.currency
 return <details className="rent-buy">
  <summary><Calculator size={19}/>{t('explore.calc')}</summary>
  <label>{t('explore.buy')} ({listing.currency})<input type="number" min="0" step=".01" value={buy} onChange={e=>setBuy(e.target.value)}/></label>
  <label>{t('explore.duration')} ({unit})<input type="number" min="1" step="1" value={duration} onChange={e=>setDuration(e.target.value)}/></label>
  <output aria-live="polite">{valid?<>{t('explore.total')} · {money(total)}<strong>{t(difference>0?'explore.less':difference<0?'explore.more':'explore.equal')} {difference!==0&&money(Math.abs(difference))}</strong>{t('explore.break')} {Math.ceil(Number(buy)/rate)} × {unit}</>:t('explore.enter')}</output>
  <p>{t('explore.note')}</p>
 </details>
}
