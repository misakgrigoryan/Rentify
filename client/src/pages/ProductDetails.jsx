import DateField from "../components/ui/DateField.jsx";
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MapPin, Star, CalendarPlus } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import Card from "../components/ui/Card.jsx";
import FavoriteButton from "../components/listing/FavoriteButton.jsx";
import ReportButton from "../components/listing/ReportButton.jsx";
import MobileBookBar from "../components/listing/MobileBookBar.jsx";
import BookingWheels from "../components/listing/BookingWheels.jsx";
import ShareButton from "../components/listing/ShareButton.jsx";
import PriceQuote from "../components/listing/PriceQuote.jsx";
import ImageZoom from "../components/listing/ImageZoom.jsx";
import Product3D from "../components/listing/Product3D.jsx";
import BackButton from "../components/ui/BackButton.jsx";
import useAuth from "../hooks/useAuth.js";
import { getCategoryIcon } from "../lib/categories.js";
import { localized } from "../lib/i18nContent.js";
import api from "../lib/api.js";

function stars(n) {
  const filled = Math.round(n);
  return "★".repeat(filled) + "☆".repeat(5 - filled);
}

export default function ProductDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [status, setStatus] = useState("loading");
  const filters = new URLSearchParams(useLocation().state?.filters);
  const [dates, setDates] = useState({ startDate: "", endDate: "" });
  const [preview, setPreview] = useState({start:filters.get("start")||"",end:filters.get("end")||""});
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(null);

  useEffect(() => {
    setStatus("loading");
    api.get(`/listings/${id}`)
      .then((res) => { setListing(res.data.listing); setStatus("ready"); })
      .catch(() => setStatus("notfound"));
    api.get(`/reviews/listing/${id}`)
      .then((res) => { setReviews(res.data.reviews); setAverage(res.data.average); })
      .catch(() => { setReviews([]); setAverage(null); });
  }, [id]);

  async function handleBook(e) {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      await api.post("/bookings", {
        listingId: listing.id,
        startDate: new Date(dates.startDate).toISOString(),
        endDate: new Date(dates.endDate).toISOString(),
      });
      setIsError(false);
      setMessage(t("product.requestSent"));
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || t("common.requestError"));
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading") return <p className="mx-auto max-w-6xl px-4 py-10 text-muted">{t("common.loading")}</p>;
  if (status === "notfound") {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10">
        <p>{t("product.notFound")}</p>
        <Link to="/products" className="text-primary underline">{t("product.backToBrowse")}</Link>
      </section>
    );
  }

  const Icon = getCategoryIcon(listing.category);
  const isOwner = user && user.id === listing.ownerId;
  const unit = listing.unit === "HOUR" ? t("common.hour") : t("common.day");
  const title = localized(listing, "title", i18n.language);
  const description = localized(listing, "description", i18n.language);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <BackButton />
      <MobileBookBar listing={listing} user={user} />
      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex h-80 items-center justify-center overflow-hidden rounded-3xl bg-accent/20 shadow-sm ring-1 ring-border sm:h-[420px]">
          {listing.imageUrls?.[0] ? (
            <Product3D image={listing.imageUrls?.[0]} layoutId={`listing-photo-${listing.id}`} title={title} price={listing.price} currency={listing.currency} location={listing.location} unitLabel={listing.unit === "HOUR" ? t("common.hour") : t("common.day")} />
          ) : (
            <Icon size={120} className="text-primary" />
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{t(`categories.${listing.category}`)}</span>
          <div className="flex flex-wrap items-center gap-2"><FavoriteButton listingId={listing.id} inline /><ShareButton title={title} /></div>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight">{title}</h1>
          <p className="mt-2 flex items-center gap-1 text-muted"><MapPin size={16} /> {listing.location} · {t("product.listedBy")} <Link to={`/owners/${listing.owner?.id}`} className="font-semibold text-primary underline">{listing.owner?.name}</Link></p>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-accent">
            <Star size={16} />
            {average !== null ? t("product.averageLine", { stars: stars(average), average, count: reviews.length }) : t("product.noRating")}
          </p>
          <p className="mt-5 text-4xl font-extrabold text-primary">
            {Number(listing.price).toLocaleString()} {listing.currency}
            <span className="text-base font-normal text-muted"> / {unit}</span>
          </p>
          <p className="mt-5 whitespace-pre-line leading-relaxed text-text/80">{description}</p>
          {user && user.id !== listing.ownerId && (<Link to={`/messages?with=${listing.owner?.id}&listing=${listing.id}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface px-5 py-2.5 text-sm font-bold text-primary shadow-sm ring-1 ring-primary/40 hover:bg-primary hover:text-bg">{t("messages.messageOwner")}</Link>)}

          {user && user.id !== listing.ownerId && <ReportButton listingId={listing.id} />}


          {!isOwner && listing.kind!=="SERVICE" && <p className="mt-6 border-l-2 border-primary pl-3 text-sm text-muted">{t("market.safety")}</p>}
          <div className="mt-8">
            {isOwner ? (
              <p className="text-sm text-muted">{t("product.yourListing")}</p>
            ) : !user ? (
              <div className="grid gap-4 rounded-2xl border border-border bg-surface p-5">
                <h2 className="text-xl font-semibold">{t("market.estimate")}</h2>
                {["start","end"].map(key=><Input key={key} type="datetime-local"
                  label={t(key==="start"?"product.from":"product.to")}
                  value={preview[key]} min={key==="end"?preview.start:undefined}
                  onChange={e=>setPreview({...preview,[key]:e.target.value})}/>)}
                {preview.start && preview.end && preview.start>=preview.end &&
                  <p role="alert" className="text-sm text-danger">{t("market.range")}</p>}
                <PriceQuote listing={listing} start={preview.start} end={preview.end}/>
                <p className="text-sm text-muted">{t("market.note")}</p>
                <Link to="/login" className="rounded-full bg-primary py-3 px-4 text-center font-medium">{t("product.loginToBook")}</Link>
              </div>
            ) : (
              <Card>
                <form onSubmit={handleBook} className="flex flex-col gap-3">
                  <h2 className="flex items-center gap-2 font-bold"><CalendarPlus size={18} className="text-primary" /> {t("product.bookingTitle")}</h2>
<div className="col-span-full">
  <BookingWheels listing={listing} startDate={dates.startDate} endDate={dates.endDate} onChange={(s, e) => setDates({ ...dates, startDate: s, endDate: e })} />
</div>
                  <DateField id="startDate" name="startDate" label={t("product.from")} value={dates.startDate} onChange={(e) => setDates({ ...dates, startDate: e.target.value })} required />
                  <DateField id="endDate" name="endDate" label={t("product.to")} value={dates.endDate} onChange={(e) => setDates({ ...dates, endDate: e.target.value })} required />
                  <PriceQuote listing={listing} start={dates.startDate} end={dates.endDate} />
                  {message && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`rounded-2xl p-3 text-sm ${isError ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}>{message}</motion.p>
                  )}
                  <Button type="submit" loading={submitting} className="w-full">{t("product.sendRequest")}</Button>
                </form>
              </Card>
            )}
          </div>
        </motion.div>
      </div>

      <div className="mt-16">
        <h2 className="text-2xl font-extrabold">{t("product.reviews")}</h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-muted">{t("product.noReviews")}</p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {reviews.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-border">
                <p className="text-lg text-accent">{stars(r.rating)}</p>
                {r.comment && <p className="mt-3 leading-relaxed">{r.comment}</p>}
                <p className="mt-4 text-sm font-semibold text-muted">{r.reviewer?.name} · {new Date(r.createdAt).toLocaleDateString()}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
