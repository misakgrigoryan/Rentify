import {BookingRecord} from "../trust/Trust";
import { formatDate } from "../lib/dateFormat.js";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, MapPin, Calendar } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { Package, Inbox, Clock3, CheckCheck, Plus } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import api from "../lib/api.js";
import { localized } from "../lib/i18nContent.js";

const TABS = ["mine", "requests", "active", "finished"];
const ACTIVE = ["PENDING", "ACCEPTED", "ACTIVE"];
const FINISHED = ["COMPLETED", "REJECTED", "CANCELLED"];

// Colored strip on the left edge of each row, matching its status
const barColors = {
  PENDING: "bg-warning",
  APPROVED: "bg-success",
  REJECTED: "bg-danger",
  ACCEPTED: "bg-info",
  ACTIVE: "bg-info",
  COMPLETED: "bg-success",
  CANCELLED: "bg-muted",
};

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { user, loading } = useAuth();
  const [params,write] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "mine";

  // Opening the Requests tab marks requests as seen, so the bell badge clears
  useEffect(() => {
    if (tab !== "requests" || !user) return;
    api.post("/notifications/seen-requests")
      .then(() => window.dispatchEvent(new Event("rentify:notifications")))
      .catch(() => {});
  }, [tab, user]);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    setStatus("loading");
    let current=true;
    const request =
      tab === "mine" ? api.get("/listings/mine")
      : tab === "requests" ? api.get("/bookings/requests")
      : api.get("/bookings/mine");
    request
      .then((res) => {
        if(!current)return;
        setItems(res.data.listings || res.data.bookings || []);
        setStatus("ready");
      })
      .catch(() => current && setStatus("error"));
    return ()=>{current=false};
  }, [user, tab]);

  async function deleteListing(id) {
    if (!window.confirm(t("dashboard.confirmDelete"))) return;
    try {
      await api.delete(`/listings/${id}`);
      setItems(items.filter((l) => l.id !== id));
      setMessage(t("dashboard.listingDeleted"));
    } catch {
      setMessage(t("dashboard.deleteError"));
    }
  }

  async function changeBooking(id, newStatus) {
    setMessage("");
    try {
      const res = await api.patch(`/bookings/${id}/status`, { status: newStatus });
      setItems(items.map((b) => (b.id === id ? res.data.booking : b)));
    } catch (err) {
      setMessage(err.response?.data?.message || t("dashboard.updateError"));
    }
  }

  if (loading) return <p className="mx-auto max-w-6xl px-4 py-10 text-muted">{t("common.loading")}</p>;
  if (!user) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-muted">
          {t("dashboard.loginPrompt")} <Link to="/login" className="font-semibold text-primary underline">{t("nav.login")}</Link>
        </p>
      </section>
    );
  }

  const visible =
    tab === "active" ? items.filter((b) => ACTIVE.includes(b.status))
    : tab === "finished" ? items.filter((b) => FINISHED.includes(b.status))
    : items;

  const rowClass = "dash-row relative flex flex-col gap-4 overflow-hidden rounded-3xl bg-surface p-5 pl-7 shadow-sm ring-1 ring-border transition-shadow hover:shadow-lg sm:flex-row sm:items-center sm:justify-between";

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <motion.div className="dash-intro" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div><h1 className="text-4xl font-extrabold">{t("dashboard.title")}</h1>
        <p className="mt-1 text-muted">{t("dashboard.welcome", { name: user.name })}</p></div>
        <Link to="/listings/new"><Plus size={19}/>{t("home.listItem")}</Link>
      </motion.div>

      <div className="dash-switch">
        {TABS.map((id,i)=>{
          const Icon=[Package,Inbox,Clock3,CheckCheck][i];
          return <button key={id} aria-pressed={tab===id} onClick={()=>{
            if(tab===id)return;
            setStatus("loading");setMessage("");write({tab:id});
          }}><Icon size={19}/>{id==="mine"?<><span className="sm:hidden">{t("compact.mine")}</span><span className="hidden sm:inline">{t("dashboard.tabs.mine")}</span></>:t("dashboard.tabs."+id)}</button>
        })}
      </div>
      {status==="ready"&&<h2 className="dash-count">{t("dashboard.tabs."+tab)} <span>{visible.length}</span></h2>}

      <AnimatePresence>
        {message && (
          <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-primary/10 p-3 text-sm font-semibold text-primary">
            {message}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-6">
        {status === "loading" ? (
          <p className="text-muted">{t("common.loading")}</p>
        ) : status === "error" ? (
          <p className="text-danger">{t("dashboard.loadError")}</p>
        ) : tab === "mine" ? (
          items.length === 0 ? (
            <EmptyState icon={Package} title={t("dashboard.noListings")}><Link to="/listings/new"><Button>{t("listing.addListing")}</Button></Link></EmptyState>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((listing, i) => (
                <motion.div key={listing.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i,5) * 0.045 }} className={rowClass}>
                  <span className={`absolute inset-y-0 left-0 w-1.5 ${barColors[listing.status] || "bg-primary"}`} />
                  <div>
                    {listing.imageUrls?.[0] && <img className="dash-thumb" src={listing.imageUrls[0]} alt="" loading="lazy"/>}
                    <Link to={`/products/${listing.id}`} className="font-bold text-text hover:text-primary">{localized(listing, "title", i18n.language)}</Link>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted"><MapPin size={14} /> {listing.location} · {Number(listing.price).toLocaleString()} {listing.currency} / {listing.unit === "HOUR" ? t("common.hour") : t("common.day")}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={listing.status} />
                    <Link to={`/listings/${listing.id}/edit`}><Button variant="secondary" size="sm"><Pencil size={14} /> {t("common.edit")}</Button></Link>
                    <Button variant="danger" size="sm" onClick={() => deleteListing(listing.id)}><Trash2 size={14} /> {t("common.delete")}</Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )
        ) : visible.length === 0 ? (
          <EmptyState icon={Inbox} compact>{t("dashboard.nothing")}</EmptyState>
        ) : (
          <div className="flex flex-col gap-4">
            {visible.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i,5) * 0.045 }} className={rowClass}>
                <span className={`absolute inset-y-0 left-0 w-1.5 ${barColors[b.status] || "bg-primary"}`} />
                <div>
                  <Link to={`/products/${b.listing.id}`} className="font-bold text-text hover:text-primary">{localized(b.listing, "title", i18n.language)}</Link>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                    <Calendar size={14} /> {formatDate(b.startDate)} → {formatDate(b.endDate)}
                  </p>
                  {tab === "requests" && <p className="text-sm text-muted">{t("dashboard.from", { name: b.renter.name })}</p>}
                  <BookingRecord booking={b}/>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={b.status} />
                  {tab === "requests" && b.status === "PENDING" && (
                    <>
                      <Button size="sm" onClick={() => changeBooking(b.id, "ACCEPTED")}>{t("actions.accept")}</Button>
                      <Button size="sm" variant="danger" onClick={() => changeBooking(b.id, "REJECTED")}>{t("actions.reject")}</Button>
                    </>
                  )}
                  {tab === "requests" && b.status === "ACCEPTED" && <Button size="sm" onClick={() => changeBooking(b.id, "ACTIVE")}>{t("actions.pickedUp")}</Button>}
                  {tab === "requests" && b.status === "ACTIVE" && <Button size="sm" onClick={() => changeBooking(b.id, "COMPLETED")}>{t("actions.returned")}</Button>}
                  {tab !== "requests" && (b.status === "PENDING" || b.status === "ACCEPTED") && (
                    <Button size="sm" variant="secondary" onClick={() => changeBooking(b.id, "CANCELLED")}>{t("common.cancel")}</Button>
                  )}
                  {tab === "finished" && b.status === "COMPLETED" && user.id === b.renterId && (
                    <Link to={`/review/${b.id}`}><Button size="sm" variant="secondary">{t("actions.leaveReview")}</Button></Link>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
