import {useEffect,useState} from 'react'
import {useTranslation} from 'react-i18next'
import api from '../lib/api'
import useAuth from '../hooks/useAuth'
import './trust.css'

function useData(path){
 const [data,set]=useState(null),[error,fail]=useState(false),[busy,wait]=useState(false)
 const [version,reload]=useState(0)
 useEffect(()=>{
  let live=true
  fail(false)
  api.get('/trust/'+path).then(r=>{if(live)set(r.data)}).catch(()=>{if(live)fail(true)})
  return ()=>{live=false}
 },[path,version])
 async function post(route,body){
  if(busy)return
  wait(true);fail(false)
  try{
   const r=await api.post('/trust/'+route,body)
   if(path==='identity')set(r.data)
   else reload(v=>v+1)
   return true
  }catch{fail(true);return false}
  finally{wait(false)}
 }
 const {t}=useTranslation()
 const info=error?<p role="alert">{t('trust.failed')} <button onClick={()=>reload(v=>v+1)}>{t('studio.retry')}</button></p>:!data?<p>{t('common.loading')}</p>:null
 return {data,post,busy,info}
}
export function Identity(){
 const {data,post,busy,info}=useData('identity'),{t}=useTranslation()
 return <div className="trust-box identity">
  <h2>{t('trust.identity')}</h2>{info}
  {data&&<><strong>{t('trust.'+data.status)}</strong>
  {data.status!=='APPROVED'&&<><p>{t('trust.instructions')}</p>
  {data.code&&<code>{data.code}</code>}
  <button type="button" disabled={busy} onClick={()=>post('identity',{})}>{t('trust.request')}</button></>}</>}
 </div>
}
function CheckQueue(){
 const {data,post,busy,info}=useData('checks'),{t}=useTranslation()
 const {user}=useAuth()
 return <div>{info}{data?.length===0&&t('dashboard.nothing')}
 {data?.map(r=><form key={r.userId+'-'+r.status} onSubmit={e=>{
  e.preventDefault()
  post('checks/'+r.userId,{approve:true,code:e.currentTarget.elements.code.value})
 }}>
  <strong>#{r.userId} · {r.name} · {t('trust.'+r.status)}</strong>
  {user.id!==r.userId&&<>
   {r.status==='PENDING'&&<>
    <label><input type="checkbox" required/> {t('trust.attest')}</label>
    <input required name="code" placeholder={t('trust.code')} aria-label={t('trust.code')} autoComplete="off"/>
    <button disabled={busy}>{t('trust.approve')}</button>
   </>}
   <button type="button" disabled={busy} onClick={()=>{if(window.confirm(t('trust.reject')+'?'))post('checks/'+r.userId,{approve:false})}}>{t('trust.reject')}</button>
  </>}
 </form>)}</div>
}
function History({data:b,staff=false,post,busy}){
 const {t}=useTranslation(),{user}=useAuth()
 const d=b.dispute
 const who=id=>t(id===b.renterId?'trust.renter':'trust.owner')
 const stages=b.listing.kind==='ITEM'?['PICKUP','RETURN'].filter(s=>
  (s==='PICKUP'?['ACCEPTED','ACTIVE']:['ACTIVE','COMPLETED']).includes(b.status)&&
  !b.notes.some(n=>n.authorId===user.id&&n.stage===s)):[]
 const action=staff?'decision':d?'reply':'open'
 const url=staff?'resolve/'+b.id:'booking/'+b.id+(d?'/reply':'/dispute')
 return <div className="record">
  {b.notes.map(n=><article key={n.id}><strong>{who(n.authorId)} · {t('trust.'+n.stage)} · {t('trust.'+n.condition)}</strong><p>{n.note}</p><small>{new Date(n.createdAt).toLocaleString()}</small></article>)}
  {!staff&&stages.length>0&&<form onSubmit={async e=>{
   e.preventDefault();const f=e.currentTarget
   if(await post('booking/'+b.id+'/report',Object.fromEntries(new FormData(f))))f.reset()
  }}>
   <strong>{t('trust.condition')}</strong>
   <select name="stage" aria-label={t('trust.stage')}>{stages.map(s=><option key={s} value={s}>{t('trust.'+s)}</option>)}</select>
   <select name="condition" aria-label={t('trust.condition')}>{['GOOD','WORN','DAMAGED'].map(s=><option key={s} value={s}>{t('trust.'+s)}</option>)}</select>
   <textarea required maxLength={1200} name="note" placeholder={t('trust.note')} aria-label={t('trust.note')}/>
   <button disabled={busy}>{t('trust.record')}</button>
  </form>}
  {d&&<article><strong>#{d.id} · {t('trust.'+d.status)} · {who(d.authorId)}</strong><p>{d.reason}</p>
   {d.replies.map(r=><p key={r.id}><b>{who(r.authorId)}</b> · {r.body}</p>)}
   {d.decision&&<p><b>{t('trust.decision')}</b> · {d.decision}</p>}
  </article>}
  {(!d||d.status==='OPEN')&&(!staff||![b.renterId,b.listing.ownerId].includes(user.id))&&
   <form key={action} onSubmit={async e=>{
    e.preventDefault();const f=e.currentTarget
    if(await post(url,{text:f.elements.body.value}))f.reset()
   }}>
    <label>{t('trust.'+action)}<textarea name="body" maxLength={1200} required/></label>
    <p>{t('trust.shared')}</p>
    <button disabled={busy}>{t('trust.'+action)}</button>
   </form>}
 </div>
}
function BookingData({id}){
 const state=useData('booking/'+id)
 return <>{state.info}{state.data&&<History {...state}/>}</>
}
function CaseQueue(){
 const s=useData('cases'),{t}=useTranslation()
 return <div>{s.info}{s.data?.length===0&&t('dashboard.nothing')}
 {s.data?.map(b=><details key={b.id}><summary>#{b.id} · {b.listing.title} · {t('trust.'+b.dispute.status)}</summary><History {...s} data={b} staff/></details>)}</div>
}
function Fold({title,children}){
 const [open,toggle]=useState(false)
 return <details className="trust-box" onToggle={e=>{if(e.target===e.currentTarget)toggle(e.currentTarget.open)}}><summary>{title}</summary>{open&&children}</details>
}
export function BookingRecord({booking:b}){
 const {t}=useTranslation()
 if(!['ACCEPTED','ACTIVE','COMPLETED'].includes(b.status))return null
 return <Fold title={t('trust.history')}><BookingData key={b.id+'-'+b.status} id={b.id}/></Fold>
}
export function StaffTools({supervisor}){
 const {t}=useTranslation()
 return <><Fold title={t('trust.cases')}><CaseQueue/></Fold>{supervisor&&<Fold title={t('trust.identity')}><CheckQueue/></Fold>}</>
}
