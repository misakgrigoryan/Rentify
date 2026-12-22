import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import PageShell from "../components/ui/PageShell.jsx";
import ImageUpload from "../components/listing/ImageUpload.jsx";
import useAuth from "../hooks/useAuth.js";
import { CATEGORY_ICONS } from "../lib/categories.js";
import api from "../lib/api.js";

const ITEM_CATEGORIES = Object.keys(CATEGORY_ICONS);
const SERVICE_CATEGORIES = ["Plumber", "Electrician", "Carpenter", "Painter", "Cleaner", "Driver", "Mover", "Gardener", "Photographer", "Tutor", "Mechanic", "Cook"];
const OTHER = "__OTHER__";
const CATEGORY_RE = /^[\p{L}\p{N} -]{2,40}$/u;

const emptyForm = {
  kind: "ITEM", title: "", description: "", price: "", currency: "AMD", unit: "DAY",
  category: "Tools", customCategory: "", location: "", imageUrls: [],
  titleHy: "", titleRu: "", descriptionHy: "", descriptionRu: "",
};

const selectClass = "rounded-2xl border-2 border-border bg-surface px-4 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15";
const areaClass = "rounded-2xl border-2 border-border bg-surface px-4 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15";

function listFor(kind) {
  return kind === "SERVICE" ? SERVICE_CATEGORIES : ITEM_CATEGORIES;
}

export default function AddListing() {
  const { t } = useTranslation();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [ready, setReady] = useState(!isEdit);
  const [error, setError] = useState("");
  const [uploading,setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/listings/${id}`)
      .then((res) => {
        const l = res.data.listing;
        const kind = l.kind || "ITEM";
        const known = listFor(kind).includes(l.category);
        setForm({
          kind,
          title: l.title, description: l.description, price: String(Number(l.price)),
          currency: l.currency, unit: l.unit,
          category: known ? l.category : OTHER,
          customCategory: known ? "" : l.category,
          location: l.location, imageUrls: l.imageUrls || [],
          titleHy: l.titleHy || "", titleRu: l.titleRu || "",
          descriptionHy: l.descriptionHy || "", descriptionRu: l.descriptionRu || "",
        });
        setReady(true);
      })
      .catch(() => setError(t("listingForm.loadError")));
  }, [id, isEdit, t]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function chooseKind(kind) {
    setForm({ ...form, kind, category: listFor(kind)[0], customCategory: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if(uploading || submitting)return;
    setError("");
    const category = form.category === OTHER ? form.customCategory.trim() : form.category;
    if (!CATEGORY_RE.test(category)) {
      setError(t("listingForm.customInvalid"));
      return;
    }
    setSubmitting(true);
    const body = {
      kind: form.kind,
      title: form.title, description: form.description, price: form.price,
      currency: form.currency, unit: form.unit, category, location: form.location,
      imageUrls: form.imageUrls,
      titleHy: form.titleHy, titleRu: form.titleRu,
      descriptionHy: form.descriptionHy, descriptionRu: form.descriptionRu,
    };
    try {
      const res = isEdit ? await api.put(`/listings/${id}`, body) : await api.post("/listings", body);
      navigate(`/products/${res.data.listing.id}`);
    } catch (err) {
      setError(err.response?.data?.message || t("listingForm.saveError"));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageShell title={t("listingForm.addTitle")}><p className="text-muted">{t("common.loading")}</p></PageShell>;
  if (!user) {
    return (
      <PageShell title={t("listingForm.addTitle")}>
        <p className="text-muted"><Link to="/login" className="font-semibold text-primary underline">{t("nav.login")}</Link> {t("listingForm.loginFirst")}</p>
      </PageShell>
    );
  }
  if (!ready) return <PageShell title={t("listingForm.editTitle")}><p className="text-muted">{t("listingForm.loadingListing")}</p></PageShell>;

  const kindButton = (kind, label) => (
    <button
      type="button"
      onClick={() => chooseKind(kind)}
      className={`relative flex-1 rounded-2xl px-4 py-3 text-sm font-bold ring-1 transition-colors ${form.kind === kind ? "text-bg ring-primary" : "bg-bg text-text ring-border hover:ring-primary"}`}
    >
      {form.kind === kind && <motion.span layoutId="kind-pill" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: "spring", stiffness: 350, damping: 30 }} />}
      <span className="relative">{label}</span>
    </button>
  );

  return (
    <PageShell
      title={isEdit ? t("listingForm.editTitle") : t("listingForm.addTitle")}
      subtitle={isEdit ? t("listingForm.editSubtitle") : t("listingForm.addSubtitle")}
    >
      <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid max-w-3xl gap-5 rounded-3xl bg-surface p-8 shadow-xl shadow-primary/10 ring-1 ring-border" onSubmit={handleSubmit}>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">{t("listingForm.kind")}</span>
          <div className="flex gap-3">
            {kindButton("ITEM", t("listingForm.kindItem"))}
            {kindButton("SERVICE", t("listingForm.kindService"))}
          </div>
        </div>

        <Input id="title" name="title" label={t("listingForm.title")} value={form.title} onChange={handleChange} required />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="description" className="text-sm font-semibold">{t("listingForm.description")}</label>
          <textarea id="description" name="description" rows={4} value={form.description} onChange={handleChange} required className={areaClass} />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input id="price" name="price" label={t("listingForm.price")} type="number" min="1" value={form.price} onChange={handleChange} required />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="currency" className="text-sm font-semibold">{t("listingForm.currency")}</label>
            <select id="currency" name="currency" value={form.currency} onChange={handleChange} className={selectClass}>
              <option>AMD</option><option>USD</option><option>EUR</option><option>RUB</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="unit" className="text-sm font-semibold">{t("listingForm.pricePer")}</label>
            <select id="unit" name="unit" value={form.unit} onChange={handleChange} className={selectClass}>
              <option value="DAY">{t("common.day")}</option>
              <option value="HOUR">{t("common.hour")}</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="category" className="text-sm font-semibold">{t("listingForm.category")}</label>
            <select id="category" name="category" value={form.category} onChange={handleChange} className={selectClass}>
              {listFor(form.kind).map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
              <option value={OTHER}>{t("listingForm.otherCategory")}</option>
            </select>
          </div>
        </div>

        {form.category === OTHER && (
          <div className="flex flex-col gap-1.5">
            <Input id="customCategory" name="customCategory" label={t("listingForm.customCategory")} value={form.customCategory} onChange={handleChange} maxLength={40} required />
            <p className="text-xs text-muted">{t("listingForm.customHint")}</p>
          </div>
        )}

        <Input id="location" name="location" label={t("listingForm.location")} value={form.location} onChange={handleChange} required />
        <div className="grid gap-4 sm:grid-cols-2">
          {form.imageUrls.map((url,i)=><div key={i} className="grid gap-2">
            <ImageUpload value={url} onChange={()=>setForm(f=>({...f,imageUrls:f.imageUrls.filter((_,j)=>j!==i)}))}/>
            {i===0?<strong className="text-sm">{t("detail.cover")}</strong>:
              <button type="button" className="text-sm text-primary underline" onClick={()=>setForm(f=>({...f,imageUrls:[url,...f.imageUrls.filter((_,j)=>j!==i)]}))}>{t("detail.choose")}</button>}
          </div>)}
          <ImageUpload key="add" onBusy={setUploading} onChange={url=>setForm(f=>({...f,imageUrls:[...f.imageUrls,url]}))}/>
        </div>

        <div className="grid gap-5 rounded-2xl bg-bg p-5">
          <p className="text-sm font-bold text-primary">{t("listingForm.translationsTitle")}</p>
          <p className="-mt-3 text-xs text-muted">{t("listingForm.translationsHint")}</p>
          <Input id="titleHy" name="titleHy" label={`${t("listingForm.title")} (HY)`} value={form.titleHy} onChange={handleChange} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="descriptionHy" className="text-sm font-semibold">{t("listingForm.description")} (HY)</label>
            <textarea id="descriptionHy" name="descriptionHy" rows={3} value={form.descriptionHy} onChange={handleChange} className={areaClass} />
          </div>
          <Input id="titleRu" name="titleRu" label={`${t("listingForm.title")} (RU)`} value={form.titleRu} onChange={handleChange} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="descriptionRu" className="text-sm font-semibold">{t("listingForm.description")} (RU)</label>
            <textarea id="descriptionRu" name="descriptionRu" rows={3} value={form.descriptionRu} onChange={handleChange} className={areaClass} />
          </div>
        </div>

        {error && <p className="rounded-2xl bg-danger/10 p-3 text-sm text-danger">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={uploading} loading={submitting}>{isEdit ? t("listingForm.saveChanges") : t("listingForm.publish")}</Button>
          {isEdit && <Link to="/dashboard"><Button type="button" variant="secondary">{t("common.cancel")}</Button></Link>}
        </div>
      </motion.form>
    </PageShell>
  );
}
