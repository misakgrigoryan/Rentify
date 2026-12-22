import {useRef,useState} from "react";
import {useTranslation} from "react-i18next";
import {ChevronLeft,ChevronRight,Expand,X,ZoomIn,ZoomOut} from "lucide-react";

export default function Gallery({photos,title,Icon}){
  const {t}=useTranslation();
  const dialog=useRef(null);
  const [index,setIndex]=useState(0);
  const [zoom,setZoom]=useState(false);
  const [broken,mark]=useState({});
  const urls=(photos||[]).filter(Boolean);
  const url=urls[index];
  function go(i){
    if(!urls.length)return;
    setIndex((i+urls.length)%urls.length);
    setZoom(false);
  }
  const picture=()=>url&&!broken[url]
    ? <img src={url} alt={title} onError={()=>mark(old=>({...old,[url]:true}))}/>
    : <Icon size={84} aria-label={title}/>;
  const controls=urls.length>1&&<>
    <button type="button" onClick={()=>go(index-1)} aria-label={t("closing.prev")}><ChevronLeft/></button>
    <span aria-live="polite">{index+1} / {urls.length}</span>
    <button type="button" onClick={()=>go(index+1)} aria-label={t("closing.next")}><ChevronRight/></button>
  </>;
  return <div className="photo-deck" onKeyDown={e=>{
    if(e.key==="ArrowLeft")go(index-1);
    if(e.key==="ArrowRight")go(index+1);
  }}>
    <button type="button" className="cover-shot" disabled={!url||broken[url]} onClick={()=>dialog.current.showModal()} aria-label={t("detail.open")}>
      {picture()}{url&&!broken[url]&&<Expand size={22}/>}
    </button>
    {urls.length>1&&<>
      <div className="photo-nav">{controls}</div>
      <div className="photo-strip">{urls.map((src,i)=>
        <button key={i} type="button" aria-pressed={i===index} aria-label={title+" "+(i+1)} onClick={()=>go(i)}>
          {broken[src]?<Icon/>:<img src={src} loading="lazy" alt=""/>}
        </button>)}</div>
    </>}
    <dialog aria-label={title} ref={dialog} onClose={()=>setZoom(false)} data-lenis-prevent="">
      <div className="photo-nav">{controls}
        <button aria-label={t("detail.zoom")} aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
        <button aria-label={t("cookieBanner.close")} onClick={()=>dialog.current.close()}><X/></button>
      </div>
      <div className={'full-shot'+(zoom?' enlarged':'')} key={index+String(zoom)}>{picture()}</div>
    </dialog>
  </div>
}
