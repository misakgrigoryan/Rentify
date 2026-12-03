import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import ListingCard from "../components/listing/ListingCard.jsx";
import HeroCarousel from "../components/home/HeroCarousel.jsx";
import StatsStrip from "../components/home/StatsStrip.jsx";
import PopularStrip from "../components/home/PopularStrip.jsx";
import Testimonials from "../components/home/Testimonials.jsx";
import ServiceTiles from "../components/home/ServiceTiles.jsx";
import { CATEGORY_ICONS, SERVICE_ICONS } from "../lib/categories.js";
import api from "../lib/api.js";

const label = "font-mono text-xs uppercase tracking-[0.18em] text-muted";
const heading = "mt-4 text-4xl font-medium leading-[1.05] tracking-[-0.035em] md:text-5xl";

export default function Home() {
  const { t } = useTranslation();
  const [listings, setListings] = useState([]);

  useEffect(() => {
    api.get("/listings", { params: { limit: 6 } })
      .then((res) => setListings(res.data.listings))
      .catch(() => setListings([]));
  }, []);

  const steps = [t("home.step1"), t("home.step2"), t("home.step3")];
  const marquee = [...Object.keys(CATEGORY_ICONS), ...Object.keys(SERVICE_ICONS)];
  const words = t("home.heroTitle").split(" ");

  return (
    <div className="overflow-hidden">
      {/* Hero: large type on the left, live listing preview on the right */}
      <section className="mx-auto grid min-h-[84vh] max-w-6xl items-center gap-16 px-5 py-20 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Reveal><span className={label}>Rentify</span></Reveal>
          <h1 className="mt-6 text-5xl font-medium leading-[1.02] tracking-[-0.04em] md:text-7xl">
            {words.map((w, i) => (
              <motion.span
                key={`${w}-${i}`}
                initial={{ opacity: 0, y: "0.6em", filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="mr-[0.25em] inline-block"
              >
                {w}
              </motion.span>
            ))}
          </h1>
          <Reveal delay={0.4}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-muted">{t("home.heroText")}</p>
          </Reveal>
          <Reveal delay={0.5}>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/products"><Button size="lg">{t("home.browseItems")} <ArrowRight size={16} aria-hidden="true" /></Button></Link>
              <Link to="/listings/new"><Button size="lg" variant="secondary"><Plus size={16} aria-hidden="true" /> {t("home.listItem")}</Button></Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.3}>
          <HeroCarousel listings={listings} />
        </Reveal>
      </section>

      {/* Scrolling strip of every category and profession */}
      <section aria-hidden="true" className="relative overflow-hidden border-y border-border py-6">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="flex w-max gap-14 whitespace-nowrap"
        >
          {[...marquee, ...marquee].map((c, i) => (
            <span key={`${c}-${i}`} className="font-mono text-2xl uppercase tracking-tight text-muted/50 md:text-3xl">
              {t(`categories.${c}`)} <span className="text-text">/</span>
            </span>
          ))}
        </motion.div>
      </section>

      <StatsStrip listings={listings} />

      {/* Categories as a bordered grid */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className={label}>{t("home.categories")}</p>
          <h2 className={heading}>{t("home.categories")}</h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border md:grid-cols-4">
          {Object.keys(CATEGORY_ICONS).map((c, i) => {
            const Icon = CATEGORY_ICONS[c];
            return (
              <Reveal key={c} delay={i * 0.06} className="h-full">
                <Link
                  to="/products"
                  className="group flex h-full min-h-[220px] flex-col justify-between bg-surface p-7 transition-colors duration-500 hover:bg-accent hover:text-white"
                >
                  <Icon size={28} aria-hidden="true" />
                  <span className="text-xl font-medium tracking-tight">{t(`categories.${c}`)}</span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <ServiceTiles />

      <PopularStrip listings={listings} />

      {/* Featured listings */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <Reveal>
          <p className={label}>{t("home.featured")}</p>
          <h2 className={heading}>{t("home.featured")}</h2>
        </Reveal>
        {listings.length === 0 ? (
          <p className="mt-10 text-muted">{t("home.noListings")}</p>
        ) : (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.slice(0, 6).map((listing, i) => (
              <Reveal key={listing.id} delay={(i % 3) * 0.1}>
                <ListingCard listing={listing} index={0} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <Testimonials />

      {/* How it works as numbered panels */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className={label}>{t("home.howItWorks")}</p>
          <h2 className={heading}>{t("home.howItWorks")}</h2>
        </Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step} delay={i * 0.12} className="h-full">
              <div className="flex h-full min-h-[240px] flex-col justify-between bg-surface p-8">
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <p className="mt-16 text-2xl font-medium leading-snug tracking-tight">{step}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="mx-auto max-w-6xl px-5 pb-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-accent px-8 py-16 text-center text-white md:px-16 md:py-24">
            <h2 className="text-4xl font-medium tracking-[-0.035em] md:text-6xl">{t("home.listItem")}</h2>
            <div className="mt-10 flex justify-center">
              <Link to="/listings/new" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-medium text-accent transition-transform duration-300 hover:scale-[1.02]">
                <Plus size={16} aria-hidden="true" /> {t("home.listItem")}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
