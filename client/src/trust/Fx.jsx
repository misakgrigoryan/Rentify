import {useSyncExternalStore,useEffect} from 'react'
import {useTranslation} from 'react-i18next'
import api from '../lib/api'
import './trust.css'
const options=['AMD','USD','EUR','RUB']
let target='AMD'
try{const v=localStorage.getItem('rentify-display');if(options.includes(v))target=v}catch{}
let state={target},pending=false
const listeners=new Set()
function subscribe(cb){listeners.add(cb);return ()=>listeners.delete(cb)}
function update(changes){state={...state,...changes};listeners.forEach(cb=>cb())}
function refresh(){
 if(pending||Date.now()<(state.next||0))return
 pending=true
 api.get('/trust/rates',{timeout:10000}).then(({data})=>{
  if(!options.every(c=>Number.isFinite(data.rates?.[c])&&data.rates[c]>0))throw Error()
  update({...data,failed:false,next:Date.now()+3600000})
 }).catch(()=>update({rates:null,failed:true,next:Date.now()+60000})).finally(()=>{pending=false})
}
export function useFX(){
 const value=useSyncExternalStore(subscribe,()=>state)
 useEffect(()=>{refresh();window.addEventListener('focus',refresh);return ()=>window.removeEventListener('focus',refresh)},[])
 return value
}
export function DisplayCurrency(){
 const {target,date,failed}=useFX(),{t}=useTranslation()
 return <label className="fx-choice">{t('trust.display')}
 <select value={target} onChange={e=>{
  update({target:e.target.value})
  try{localStorage.setItem('rentify-display',e.target.value)}catch{}
 }}>{options.map(c=><option key={c}>{c}</option>)}</select>
 <small>{failed?t('trust.unavailable'):date?'Frankfurter · '+date+' · '+t('trust.estimate'):t('common.loading')}</small>
 </label>
}
export function Estimate({amount,currency}){
 const {rates,target,date}=useFX()
 if(!rates||target===currency||!rates[currency])return null
 return <small className="fx-value" title={'Frankfurter · '+date}>≈ {(Number(amount)*rates[target]/rates[currency]).toLocaleString(undefined,{maximumFractionDigits:2})} {target}</small>
}
