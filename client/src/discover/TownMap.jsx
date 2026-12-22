import {useEffect,useRef} from 'react'
import {useTranslation} from 'react-i18next'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import data from './armenia.json'

// Simplified coordinates from GeoNames AM, grouped by normalized name.
// Natural Earth 1:10m country outline. No user locations leave the browser.
function point(name){
 const key=name.trim().toLowerCase().replaceAll('եւ','և')
 return Object.hasOwn(data.places,key)?data.places[key]:null
}
export default function TownMap({rows,city,select}){
 const host=useRef(),markers=useRef([]),active=useRef(city),cb=useRef(select),{t}=useTranslation()
 cb.current=select;active.current=city
 const groups=new Map()
 for(const row of rows)if(row.location)groups.set(row.location,(groups.get(row.location)||0)+1)
 const signature=JSON.stringify([...groups])
 useEffect(()=>{
  const map=L.map(host.current,{zoomAnimation:false,fadeAnimation:false,scrollWheelZoom:false,zoomSnap:.25,minZoom:5,maxZoom:12,attributionControl:false}).setView([40.1,44.9],7)
  const region=L.polygon(data.shape,{color:'#a69a85',weight:1.3,fillColor:'#fffaf0',fillOpacity:1,interactive:false}).addTo(map)
  const pins=new Map()
  for(const [name,count] of JSON.parse(signature)){
   const pos=point(name)
   if(!pos)continue
   const k=pos.join(',')
   if(!pins.has(k))pins.set(k,{pos,count:0,names:[]})
   const p=pins.get(k);p.count+=count;p.names.push(name)
  }
  for(const {pos,names,count} of pins.values()){
   const label=names.join(' / ')+' · '+count
   const marker=L.marker(pos,{title:label,icon:L.divIcon({className:'town-dot'+(names.includes(active.current)?' chosen':''),html:String(count),iconSize:[36,36]})}).addTo(map)
   markers.current.push({marker,names})
   marker.getElement().setAttribute('aria-label',label)
   const el=document.createElement('span');el.textContent=label
   marker.bindTooltip(el,{permanent:pins.size<=6,direction:'bottom',offset:[0,14],className:'town-name'})
   marker.on('click',()=>cb.current(names[(names.indexOf(active.current)+1)%names.length]))
  }
  const pts=[...pins.values()].map(p=>p.pos)
  if(pts.length===1)map.setView(pts[0],8)
  else map.fitBounds(pts.length?L.latLngBounds(pts):region.getBounds(),{padding:[58,58],maxZoom:11})
  const observer=new ResizeObserver(()=>map.invalidateSize())
  observer.observe(host.current)
  return ()=>{markers.current=[];observer.disconnect();map.remove()}
 },[signature])
 useEffect(()=>{
  for(const {marker,names} of markers.current)marker.getElement()?.classList.toggle('chosen',names.includes(city))
 },[signature,city])
 return <div className="town-box">
  <p>{t('explore.approx')}</p>
  <div className="town-map" data-lenis-prevent="" ref={host} aria-label={t('explore.map')}/>
  <div className="town-credit"><a href="https://www.geonames.org/">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · <a href="https://www.naturalearthdata.com/">Natural Earth</a> · Leaflet</div>
  <div className="tool-row"><button aria-pressed={city==='All'} onClick={()=>select('All')}>{t('browse.allCities')}</button>
  {[...groups].map(([name,count])=><button key={name} aria-pressed={city===name} onClick={()=>select(name)}>{name} · {count}{!point(name)?' *':''}</button>)}</div>
  {[...groups.keys()].some(n=>!point(n))&&<p>* {t('explore.unmapped')}</p>}
 </div>
}
