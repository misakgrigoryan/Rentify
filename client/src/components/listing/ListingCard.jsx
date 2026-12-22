import {Estimate} from "../../trust/Fx";
import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { MapPin, Star } from "lucide-react";
import { getCategoryIcon } from "../../lib/categories.js";
import { localized } from "../../lib/i18nContent.js";
import FavoriteButton from "./FavoriteButton.jsx";

// index staggers the entrance. The photo drifts as the card scrolls, and the card glides when a filter moves it.
export default function ListingCard({ listing, index = 0, onRemoved }) {
  const { t, i18n } = useTranslation();
  const route = useLocation();
  const Icon = getCategoryIcon(listing.category);
  const [failed,fail]=useState(null);
  const image = listing.imageUrls?.[0]!==failed && listing.imageUrls?.[0];
  const unit = listing.unit === "HOUR" ? t("common.hour") : t("common.day");
  const title = localized(listing, "title", i18n.language);

  const mediaRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: mediaRef, offset: ["start end", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 });

  function onMove(e) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  }

  function onLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <motion.div
      layout
      initial={{ y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index,4) * 0.045, type: "spring", stiffness: 200, damping: 20 }}
      className="h-full [perspective:900px]"
    >
      <Link state={route.pathname==="/products"?{filters:route.search}:undefined} to={`/products/${listing.id}`} className="group block h-full">
        <motion.div
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
          whileHover={{ y: -8 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative h-full overflow-hidden rounded-3xl bg-surface shadow-sm ring-1 ring-border transition-shadow duration-500 hover:shadow-2xl hover:shadow-black/10"
        >
          <div ref={mediaRef} className="relative flex h-44 items-center justify-center overflow-hidden bg-bg">
            <motion.div style={{ y: parallaxY }} className="absolute inset-0 flex items-center justify-center">
              {image ? (
                <motion.img
                  layoutId={`listing-photo-${listing.id}`}
                  src={image} loading={index<3?"eager":"lazy"} decoding="async" onError={()=>fail(image)}
                  alt={title}
                  className="h-full w-full object-contain p-3 transition-transform duration-700 ease-out group-hover:scale-110"
                />
              ) : (
                <Icon
                  size={64}
                  aria-hidden="true"
                  className="text-primary transition-transform duration-700 ease-out group-hover:-rotate-6 group-hover:scale-125"
                />
              )}
            </motion.div>
            <span className="absolute left-3 top-3 rounded-full bg-surface px-3 py-1 text-xs font-bold text-primary shadow-sm">
              {t(`categories.${listing.category}`)}
            </span>
          </div>

          <FavoriteButton onRemoved={onRemoved} listingId={listing.id} />

          <div className="relative p-4 pt-6">
            <h3 className="font-bold text-text break-words">{title}</h3>

            <p className="mt-2 flex items-center gap-1 text-sm text-muted">
              <MapPin size={14} aria-hidden="true" /> {listing.location}
              <span className="mx-1">·</span>
              <Star size={14} className="text-accent" aria-hidden="true" /> {listing.rating ? listing.rating : t("common.new")}
            </p>
            <span className="mt-4 block border-t border-border pt-3 text-lg font-semibold text-text">
              {Number(listing.price).toLocaleString()} {listing.currency}
              <span className="text-sm font-normal text-muted"> / {unit}</span><Estimate amount={listing.price} currency={listing.currency}/>
            </span>

          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
