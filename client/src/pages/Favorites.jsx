import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Heart } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ListingCard from "../components/listing/ListingCard.jsx";
import PageShell from "../components/ui/PageShell.jsx";
import useAuth from "../hooks/useAuth.js";
import {localized} from "../lib/i18nContent";
import api from "../lib/api.js";

export default function Favorites() {
  const { t,i18n } = useTranslation();
  const { user, loading } = useAuth();
  const [query,search]=useState("");
  const [kind,filter]=useState("ALL");
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!user) return;
    api.get("/favorites")
      .then((res) => { setItems(res.data.listings); setStatus("ready"); })
      .catch(() => setStatus("error"));
  }, [user]);

  if (loading) return <PageShell title={t("favorites.title")}><p className="text-muted">{t("common.loading")}</p></PageShell>;
  if (!user) {
    return (
      <PageShell title={t("favorites.title")}>
        <p className="text-muted"><Link to="/login" className="font-semibold text-primary underline">{t("auth.loginButton")}</Link>{i18n.language==="hy" ? "" : i18n.language==="ru" ? ", " : " "}{t("favorites.loginPrompt")}</p>
      </PageShell>
    );
  }

  const shown=items.filter(item=>(kind==="ALL"||(item.kind||"ITEM")===kind)&&
    [localized(item,"title",i18n.language),item.title,item.location].some(v=>v?.toLowerCase().includes(query.trim().toLowerCase())));
  return (
    <PageShell title={t("favorites.title")}>
      {status === "loading" ? (
        <p className="text-muted">{t("common.loading")}</p>
      ) : status === "error" ? (
        <p className="text-danger">{t("dashboard.loadError")}</p>
      ) : items.length === 0 ? (
        <EmptyState icon={Heart} title={t("favorites.empty")}>
          <p className="mb-5">{t("favorites.emptyHint")}</p>
          <Link to="/products"><Button>{t("home.browseItems")}</Button></Link>
        </EmptyState>
      ) : (
        <>
        <div className="saved-tools">
          <input type="search" aria-label={t("accountUI.saved")} placeholder={t("accountUI.saved")} value={query} onChange={e=>search(e.target.value)}/>
          {["ALL","ITEM","SERVICE"].map((id,i)=><button key={id} aria-pressed={kind===id} onClick={()=>filter(id)}>{t(["detail.all","browse.tabItems","browse.tabServices"][i])}</button>)}
          <span aria-live="polite">{shown.length} / {items.length}</span>
        </div>
        {!shown.length&&<button className="underline" onClick={()=>{search("");filter("ALL")}}>{t("market.reset")}</button>}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((listing, i) => (
            <ListingCard onRemoved={()=>setItems(old=>old.filter(item=>item.id!==listing.id))} key={listing.id} listing={listing} index={i} />
          ))}
        </div></>
      )}
    </PageShell>
  );
}
