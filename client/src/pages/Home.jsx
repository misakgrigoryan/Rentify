import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import SectionLabel from "../components/ui/SectionLabel.jsx";
import ScrollProgress from "../components/ui/ScrollProgress.jsx";
import MagneticButton from "../components/ui/MagneticButton.jsx";
import Divider from "../components/ui/Divider.jsx";
import WordReveal from "../components/ui/WordReveal.jsx";
import ListingCard from "../components/listing/ListingCard.jsx";
import HeroCarousel from "../components/home/HeroCarousel.jsx";
import StatsStrip from "../components/home/StatsStrip.jsx";
import PopularStrip from "../components/home/PopularStrip.jsx";
import Testimonials from "../components/home/Testimonials.jsx";
import ServiceTiles from "../components/home/ServiceTiles.jsx";
import { CATEGORY_ICONS, SERVICE_ICONS } from "../lib/categories.js";
import api from "../lib/api.js";

const heading = "text-4xl font-medium leading-[1.05] tracking-[-0.035em] md:text-6xl";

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
      <ScrollProgress />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-16 md:min-h-[82vh] md:grid-cols-[1.1fr_0.9fr] md:pt-24">
        <div>
          <Reveal><SectionLabel index="01">Rentify</SectionLabel></Reveal>
          <h1 className="mt-8 text-5xl font-medium leading-[1.0] tracking-[-0.045em] md:text-7xl">
            {words.map((w, i) => (
              <motion.span
                key={`${w}-${i}`}
                initial={{ opacity: 0, y: "0.5em" }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="mr-[0.22em] inline-block"
              >
                {w}
              </motion.span>
            ))}
          </h1>
          <Reveal delay={0.35}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-muted">{t("home.heroText")}</p>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-10 flex flex-wrap gap-3">
              <MagneticButton>
                <Link to="/products"><Button size="lg">{t("home.browseItems")} <ArrowRight size={16} aria-hidden="true" /></Button></Link>
              </MagneticButton>
              <Link to="/listings/new"><Button size="lg" variant="secondary"><Plus size={16} aria-hidden="true" /> {t("home.listItem")}</Button></Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.25}>
          <HeroCarousel listings={listings} />
        </Reveal>
      </section>

      {/* Marquee */}
      <section aria-hidden="true" className="overflow-hidden border-y border-border py-6">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="flex w-max gap-12 whitespace-nowrap font-mono text-sm uppercase tracking-[0.14em] text-muted"
        >
          {[...marquee, ...marquee].map((c, i) => (
            <span key={`${c}-${i}`}>{t(`categories.${c}`)} <span className="text-text">/</span></span>
          ))}
        </motion.div>
      </section>

      <StatsStrip listings={listings} />
      <Divider />

      {/* Categories: heading stays pinned while the rows scroll */}
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <div className="md:sticky md:top-28 md:self-start">
          <Reveal><SectionLabel index="02">{t("home.categories")}</SectionLabel></Reveal>
          <WordReveal className={`mt-6 ${heading}`} text={t("home.categories")} />
        </div>
        <div>
          {Object.keys(CATEGORY_ICONS).map((c, i) => {
            const Icon = CATEGORY_ICONS[c];
            return (
              <Reveal key={c} delay={i * 0.05}>
                <Link to="/products" className="group flex items-center justify-between gap-6 border-t border-border py-7 transition-colors duration-300 last:border-b hover:text-accent">
                  <span className="flex items-center gap-5">
                    <span className="font-mono text-sm text-muted">0{i + 1}</span>
                    <span className="text-2xl font-medium tracking-tight md:text-4xl">{t(`categories.${c}`)}</span>
                  </span>
                  <Icon size={24} aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
      <Divider />

      <ServiceTiles />
      <Divider />

      <PopularStrip listings={listings} />
      <Divider />

      {/* Featured listings */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <SectionLabel index="03">{t("home.featured")}</SectionLabel>
        </Reveal>
        <WordReveal className={`mt-6 ${heading}`} text={t("home.featured")} />
        {listings.length === 0 ? (
          <p className="mt-10 text-muted">{t("home.noListings")}</p>
        ) : (
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border sm:grid-cols-2 lg:grid-cols-3">
            {listings.slice(0, 6).map((listing, i) => (
              <Reveal key={listing.id} delay={(i % 3) * 0.08} className="bg-bg">
                <ListingCard listing={listing} index={0} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
      <Divider />

      <Testimonials />
      <Divider />

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <SectionLabel index="04">{t("home.howItWorks")}</SectionLabel>
        </Reveal>
        <WordReveal className={`mt-6 ${heading}`} text={t("home.howItWorks")} />
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step} delay={i * 0.1} className="h-full">
              <div className="flex h-full min-h-[260px] flex-col justify-between bg-bg p-8">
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
          <div className="flex flex-col items-start justify-between gap-10 rounded-3xl bg-text p-10 text-bg md:flex-row md:items-end md:p-16">
            <h2 className="max-w-xl text-4xl font-medium leading-[1.05] tracking-[-0.035em] md:text-6xl">{t("home.listItem")}</h2>
            <Link to="/listings/new" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-7 font-medium text-white transition-colors duration-200 hover:bg-primary-hover">
              <Plus size={16} aria-hidden="true" /> {t("home.listItem")}
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
