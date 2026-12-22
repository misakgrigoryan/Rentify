import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CalendarRange, X, MapPin, ArrowUpDown, Briefcase, Package } from "lucide-react";
import ListingCard from "../components/listing/ListingCard.jsx";
import ListingSkeleton from "../components/listing/ListingSkeleton.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import { CATEGORY_ICONS, SERVICE_ICONS } from "../lib/categories.js";
import api from "../lib/api.js";

const ITEM_CATEGORIES = Object.keys(CATEGORY_ICONS);
const SERVICE_CATEGORIES = Object.keys(SERVICE_ICONS);

const selectClass = "w-full rounded-2xl border-2 border-border bg-surface px-4 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15";

// Reads "02.10.2026" or "02.10.2026 10:00" (day.month.year, optional time). Returns a Date or null.
function parseTyped(text) {
  const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})(?:[ T]+(\d{1,2}):(\d{2}))?\s*$/.exec(text || "");
  if (!m) return null;
  const [, d, mo, y, h = "0", mi = "0"] = m;
  const date = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
  if (date.getDate() !== Number(d) || date.getMonth() !== Number(mo) - 1) return null;
  return date;
}

export default function Products() {
  const { t } = useTranslation();
  const [params] = useSearchParams();

  // Links from Home can open Browse already on Services, or on a given profession
  const startKind = params.get("kind") === "SERVICE" ? "SERVICE" : "ITEM";
  const startCategory = params.get("category") || "All";

  const [kind, setKind] = useState(startKind);
  const [search, setSearch] = useState(params.get("q") || "");
  const [category, setCategory] = useState(startCategory);
  const [city, setCity] = useState("All");
  const [sort, setSort] = useState("newest");
  const [dates, setDates] = useState({ start: "", end: "" });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const startDate = parseTyped(dates.start);
  const endDate = parseTyped(dates.end);
  const hasDates = Boolean(startDate && endDate && endDate > startDate);
  const pills = kind === "SERVICE" ? SERVICE_CATEGORIES : ITEM_CATEGORIES;
  const icons = kind === "SERVICE" ? SERVICE_ICONS : CATEGORY_ICONS;

  function switchKind(next) {
    setKind(next);
    setCategory("All");
  }

  useEffect(() => {
    setLoading(true);
    let request;
    if (hasDates) {
      request = api.get("/listings/available", {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
    } else {
      const q = { kind };
      if (search) q.search = search;
      if (category !== "All") q.category = category;
      request = api.get("/listings", { params: q });
    }
    request
      .then((res) => {
        setListings(res.data.listings);
        setError("");
      })
      .catch((err) => setError(err.response?.data?.message || t("browse.loadError")))
      .finally(() => setLoading(false));
  }, [search, category, kind, dates.start, dates.end, t]);

  const cities = useMemo(
    () => [...new Set(listings.map((l) => l.location))].sort(),
    [listings]
  );

  // Keep only the chosen kind (items or services), then apply the other filters
  const visible = useMemo(() => {
    const list = listings.filter((l) => {
      const byKind = (l.kind || "ITEM") === kind;
      const byCity = city === "All" || l.location === city;
      const byCategory = category === "All" || l.category === category;
      const byTitle = !hasDates || l.title.toLowerCase().includes(search.toLowerCase());
      return byKind && byCity && byCategory && byTitle;
    });
    const sorted = [...list];
    if (sort === "priceLow") sorted.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "priceHigh") sorted.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "rating") sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sort === "newest") sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sorted;
  }, [listings, kind, city, category, search, sort, hasDates]);

  const countText = kind === "SERVICE"
    ? t("browse.servicesCount", { count: visible.length })
    : hasDates
      ? t("browse.itemsFoundFree", { count: visible.length })
      : t("browse.itemsFound", { count: visible.length });

  const sortOptions = [
    { value: "newest", label: t("browse.sortNewest") },
    { value: "priceLow", label: t("browse.sortPriceLow") },
    { value: "priceHigh", label: t("browse.sortPriceHigh") },
    { value: "rating", label: t("browse.sortRating") },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="sticky top-16 z-30 -mx-4 bg-bg/90 px-4 pb-4 pt-2 backdrop-blur-xl">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-extrabold">
          {t("browse.title")}
        </motion.h1>

        {/* Items / Services switch */}
        <div className="mt-4 inline-flex gap-1 rounded-2xl bg-surface p-1.5 shadow-sm ring-1 ring-border">
        {[
          { value: "ITEM", label: t("browse.tabItems"), Icon: Package },
          { value: "SERVICE", label: t("browse.tabServices"), Icon: Briefcase },
        ].map(({ value, label, Icon }) => (
          <button
            key={value}
            onClick={() => switchKind(value)}
            className={`relative flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${kind === value ? "text-bg" : "text-muted hover:text-text"}`}
          >
            {kind === value && (
              <motion.span layoutId="kind-switch" className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", stiffness: 350, damping: 30 }} />
            )}
            <span className="relative flex items-center gap-2"><Icon size={16} /> {label}</span>
          </button>
        ))}
      </div>
      </div>

      {/* Category or profession pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {["All", ...pills].map((c) => {
          const Icon = icons[c];
          const active = category === c;
          return (
            <motion.button
              key={c}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setCategory(c)}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${
                active ? "text-bg ring-primary" : "bg-surface text-text ring-border hover:ring-primary"
              }`}
            >
              {active && (
                <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 350, damping: 30 }} />
              )}
              <span className="relative flex items-center gap-2">
                {Icon && <Icon size={16} />}
                {c === "All" ? (kind === "SERVICE" ? t("browse.allProfessions") : t("browse.all")) : t(`categories.${c}`)}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-[260px_1fr]">
        <aside className="flex h-fit flex-col gap-4 rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-border">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-[38px] text-muted" />
            <div className="pl-9">
              <Input id="search" label={t("browse.search")} placeholder={t("browse.searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-2 text-sm font-bold"><MapPin size={16} /> {t("browse.city")}</span>
            <select value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
              <option value="All">{t("browse.allCities")}</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-2 text-sm font-bold"><ArrowUpDown size={16} /> {t("browse.sort")}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass}>
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {kind === "ITEM" && (
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <span className="flex items-center gap-2 text-sm font-bold"><CalendarRange size={16} /> {t("browse.availableDates")}</span>
              <Input id="from" label={t("browse.from")} inputMode="numeric" placeholder="02.10.2026 10:00" value={dates.start} onChange={(e) => setDates({ ...dates, start: e.target.value })} error={dates.start && !startDate ? t("browse.dateInvalid") : undefined} hint={t("browse.dateFormat")} />
              <Input id="to" label={t("browse.to")} inputMode="numeric" placeholder="03.10.2026 10:00" value={dates.end} onChange={(e) => setDates({ ...dates, end: e.target.value })} error={dates.end && !endDate ? t("browse.dateInvalid") : undefined} hint={t("browse.dateFormat")} />
              <AnimatePresence>
                {(dates.start || dates.end) && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                    <Button size="sm" variant="ghost" className="w-full" onClick={() => setDates({ start: "", end: "" })}>
                      <X size={14} /> {t("browse.clearDates")}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </aside>

        <div>
          {error && <p className="mb-3 rounded-2xl bg-danger/10 p-3 text-sm text-danger">{error}</p>}
          <p className="mb-4 text-sm font-semibold text-muted">{loading ? t("common.loading") : countText}</p>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <ListingSkeleton key={i} />)}
            </div>
          ) : visible.length === 0 ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl bg-surface p-10 text-center shadow-sm ring-1 ring-border">
              <p className="text-muted">{t("browse.noMatch")}</p>
              <div className="mt-6">
                <p className="text-sm font-semibold text-muted">{t("browse.tryThese")}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {pills.map((c) => {
                    const Icon = icons[c];
                    return (
                      <button
                        key={c}
                        onClick={() => { setCategory(c); setSearch(""); }}
                        className="flex cursor-pointer items-center gap-2 rounded-full bg-border/60 px-4 py-2 text-sm font-semibold text-text ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        {Icon && <Icon size={14} aria-hidden="true" />}
                        {t(`categories.${c}`)}
                      </button>
                    );
                  })}
                </div>
                {search && (
                  <button onClick={() => setSearch("")} className="mt-5 cursor-pointer text-sm font-bold text-primary underline underline-offset-4 transition-colors hover:text-primary-hover">
                    {t("browse.clearSearch")}
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((listing, i) => (
                <ListingCard key={listing.id} listing={listing} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
