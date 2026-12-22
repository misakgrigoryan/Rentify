import {useFX,DisplayCurrency} from "../trust/Fx";
import { SearchTools } from "../discover/Tools";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, Search, CalendarRange, X, MapPin, ArrowUpDown, Briefcase, Package } from "lucide-react";
import ListingCard from "../components/listing/ListingCard.jsx";
import ListingSkeleton from "../components/listing/ListingSkeleton.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import { CATEGORY_ICONS, SERVICE_ICONS } from "../lib/categories.js";
import api from "../lib/api.js";

const TownMap=lazy(()=>import("../discover/TownMap"));
const ITEM_CATEGORIES = Object.keys(CATEGORY_ICONS);
const SERVICE_CATEGORIES = Object.keys(SERVICE_ICONS);

const selectClass = "w-full rounded-2xl border-2 border-border bg-surface px-4 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15";

import { localized } from "../lib/i18nContent.js";

export default function Products() {
  const { t, i18n } = useTranslation();
  const {rates}=useFX();
  const [params, write] = useSearchParams();
  const kind = params.get("kind") === "SERVICE" ? "SERVICE" : "ITEM";
  const search = params.get("q") || "";
  const category = params.get("category") || "All";
  const city = params.get("city") || "All";
  const sort = params.get("sort") || "newest";
  const currency = params.get("currency") || "";
  const period = params.get("period") || "";
  const dates = { start: params.get("start") || "", end: params.get("end") || "" };
  function change(fields) {
    const next = new URLSearchParams(params);
    for (const [k,v] of Object.entries(fields)) {
      if (!v || v === "All" || (k==="sort" && v==="newest")) next.delete(k);
      else next.set(k,v);
    }
    write(next,{replace:true,preventScrollReset:true});
  }
  const setCategory = category => change({category});
  const setCity = city => change({city});
  const setSearch = q => change({q});
  const setSort = sort => change({sort});
  const setDates = dates => change(dates);
  const [expanded,expand]=useState(false);
  const [map,toggle]=useState(false);
  const [selected,update]=useState([]);
  const [retry,again] = useState(0);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const startDate = new Date(dates.start);
  const endDate = new Date(dates.end);
  const hasDates = kind === "ITEM" && endDate > startDate;
  const pills = kind === "SERVICE" ? SERVICE_CATEGORIES : ITEM_CATEGORIES;
  const icons = kind === "SERVICE" ? SERVICE_ICONS : CATEGORY_ICONS;

  function switchKind(next) {
    if(next!==kind) write(next==="SERVICE"?{kind:next}:{});
  }

  useEffect(() => {
    setLoading(true);
    setError("");
    const controller = new AbortController();
    const signal = controller.signal;
    const timer = setTimeout(() => {
    let request;
    if (hasDates) {
      request = api.get("/listings/available", {
        signal, params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      });
    } else {
      const q = { kind };
      if (search) q.search = search;
      if (category !== "All") q.category = category;
      request = (async()=>{
        const rows=[];
        let page=1;
        while(!signal.aborted){
          const {data}=await api.get("/listings",{params:{...q,page,limit:50},signal});
          rows.push(...data.listings);
          if(!data.listings.length || page>=Number(data.totalPages||1))break;
          page++;
        }
        return {data:{listings:rows}};
      })();
    }
    request
      .then((res) => {
        if(!signal.aborted) setListings(res.data.listings);
        setError("");
      })
      .catch((err) => !signal.aborted && setError(err.response?.data?.message || t("browse.loadError")))
      .finally(() => !signal.aborted && setLoading(false));
    }, search ? 200 : 0);
    return () => {clearTimeout(timer);controller.abort()};
  }, [search, category, kind, dates.start, dates.end, t, retry]);

  const cities = useMemo(
    () => [...new Set([...(city==="All"?[]:[city]),...listings.map((l) => l.location)])].sort(),
    [listings,city]
  );

  // Keep only the chosen kind (items or services), then apply the other filters
  const matches = useMemo(() => {
    const list = listings.filter((l) => {
      const byKind = (l.kind || "ITEM") === kind;

      const byCategory = category === "All" || l.category === category;
      const byTitle = !hasDates || [l.title,localized(l,"title",i18n.language)].some(v=>v?.toLowerCase().includes(search.toLowerCase()));
      return (!currency || l.currency===currency) && (!period || l.unit===period) && byKind && byCategory && byTitle;
    });
    const sorted = [...list];
    if (sort === "priceLow" || sort === "priceHigh") {
      if(rates&&sorted.every(l=>rates[l.currency])){
        sorted.sort((a,b)=>a.unit.localeCompare(b.unit)||(sort==="priceLow"?1:-1)*(Number(a.price)/rates[a.currency]-Number(b.price)/rates[b.currency]));
      }else{
      const group = l => (l.currency === "AMD" ? "0" : l.currency) + "/" + l.unit;
      sorted.sort((a,b)=>group(a).localeCompare(group(b)) ||
        (sort === "priceLow" ? 1 : -1) * (Number(a.price)-Number(b.price)));
      }
    }
    if (sort === "rating") sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sort === "newest") sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sorted;
  }, [listings, kind, city, category, search, sort, hasDates, rates, currency, period, i18n.language]);

  const visible=city==="All"?matches:matches.filter(l=>l.location===city);
  const countText = visible.length===1 ? t(kind==="SERVICE"?"market.service":hasDates?"market.available":"market.item") : kind === "SERVICE"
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
    <section className="catalog-page mx-auto max-w-6xl px-4 py-10">
      <div className="relative -mx-4 bg-bg/90 px-4 pb-4 pt-2 backdrop-blur-xl">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-extrabold">
          {t(kind==="SERVICE"?"browse.tabServices":"browse.title")}
        </motion.h1>

        {/* Items / Services switch */}
        <div className="kind-picker mt-4 inline-flex gap-1 rounded-2xl bg-surface p-1.5 shadow-sm ring-1 ring-border">
        {[
          { value: "ITEM", label: t("browse.tabItems"), Icon: Package },
          { value: "SERVICE", label: t("browse.tabServices"), Icon: Briefcase },
        ].map(({ value, label, Icon }) => (
          <button
            key={value}
            onClick={() => switchKind(value)}
            className={`relative flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${kind === value ? "text-black" : "text-muted hover:text-text"}`}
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
      <div className="category-picker mt-6 flex flex-wrap gap-2">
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
                active ? "text-black ring-primary" : "bg-surface text-text ring-border hover:ring-primary"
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

      <div className="catalog-body mt-8 grid gap-6 md:grid-cols-[285px_minmax(0,1fr)]">
        <aside className="flex h-fit flex-col gap-4 rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-border">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-[38px] text-muted" />
            <div className="pl-9">
              <Input id="search" label={t("browse.search")} placeholder={t(kind==="SERVICE"?"browse.profession":"browse.searchPlaceholder")} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          <button className="filters-toggle" aria-controls="catalog-options" aria-expanded={expanded} onClick={()=>expand(!expanded)}>
            <SlidersHorizontal size={18}/>{t("compact.filters")} {Array.from(params.keys()).filter(k=>!["q","kind","category"].includes(k)).length||""}
          </button>
          <div id="catalog-options" data-expanded={expanded}>
          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-2 text-sm font-bold"><MapPin size={16} /> {t("browse.city")}</span>
            <select aria-label={t("browse.city")} value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
              <option value="All">{t("browse.allCities")}</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-2 text-sm font-bold"><ArrowUpDown size={16} /> {t("browse.sort")}</span>
            <select aria-label={t("browse.sort")} value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass}>
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {["currency","period"].map(field=><label key={field} className="min-w-0">{t("market."+field)}
              <select className="w-full mt-2 rounded-xl border border-border bg-surface p-2" value={field==="currency"?currency:period} onChange={e=>change({[field]:e.target.value})}>
                <option value="">{t("market.all")}</option>
                {(field==="currency"?["AMD","USD","EUR","RUB"]:["HOUR","DAY"]).map(v=><option key={v} value={v}>{field==="currency"?v:t("common."+v.toLowerCase())}</option>)}
              </select>
            </label>)}
          </div>
          <DisplayCurrency/>
          <button className="text-sm text-primary underline" onClick={()=>write(kind==="SERVICE"?{kind}:{})}>{t("market.reset")}</button>
          {kind === "ITEM" && (
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <span className="flex items-center gap-2 text-sm font-bold"><CalendarRange size={16} /> {t("browse.availableDates")}</span>
              {["start","end"].map(key=><Input key={key} id={key} type="datetime-local" className="w-full min-w-0 text-sm !px-2"
                label={t(key==="start"?"browse.from":"browse.to")} value={dates[key]}
                min={key==="end" ? dates.start : undefined}
                onChange={e=>change({[key]:e.target.value})}/>)}
              {dates.start && dates.end && !hasDates && <p role="alert" className="text-danger text-sm">{t("market.range")}</p>}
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
          <button className="filters-done" onClick={()=>{expand(false);document.querySelector(".filters-toggle")?.focus()}}>{t("compact.show")} · {visible.length}</button>
          </div>
        </aside>

        <div className="min-w-0">
          <SearchTools {...{params,write,map,toggle,selected,update}}/>
          {map&&!loading&&!error&&<Suspense fallback={<p>{t("common.loading")}</p>}><TownMap rows={matches} city={city} select={setCity}/></Suspense>}
          {error && <p className="mb-3 rounded-2xl bg-danger/10 p-3 text-sm text-danger">{error} <button className="underline" onClick={()=>again(retry+1)}>{t("studio.retry")}</button></p>}
          {!error && <p aria-live="polite" className="mb-4 text-sm font-semibold text-muted">{loading ? t("common.loading") : countText}</p>}
          {!rates && sort.startsWith("price") && (!currency || !period) && <p className="mb-4 text-sm text-muted">{t("market.group")}</p>}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <ListingSkeleton key={i} />)}
            </div>
          ) : error ? null : visible.length === 0 ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl bg-surface p-10 text-center shadow-sm ring-1 ring-border">
              <p className="text-muted">{t(kind==="SERVICE"?"market.empty":"browse.noMatch")}</p>
              <div className="mt-6">
                <p className="text-sm font-semibold text-muted">{t("browse.tryThese")}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {pills.map((c) => {
                    const Icon = icons[c];
                    return (
                      <button
                        key={c}
                        onClick={() => { change({category:c,q:"",city:""}); }}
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
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {visible.map((listing,i)=>{
                const checked=selected.some(l=>l.id===listing.id);
                return <div key={listing.id} className="compare-card">
                  <ListingCard listing={listing} index={i}/>
                  <label><input type="checkbox" checked={checked} disabled={!checked&&selected.length>=3}
                    onChange={()=>update(old=>checked?old.filter(l=>l.id!==listing.id):[...old,listing])}/>{t("explore.compare")}</label>
                </div>
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
