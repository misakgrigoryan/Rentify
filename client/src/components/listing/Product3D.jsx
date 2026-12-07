import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { animate, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { MapPin, Package } from "lucide-react";

// A 3D stage for the listing photo. The photo swings like a turntable, follows the pointer,
// and the price and title float forward in depth as the page scrolls.
export default function Product3D({ image, layoutId, title, price, currency, location, unitLabel }) {
  const { t } = useTranslation();
  const ref = useRef(null);

  const turn = useMotionValue(0);
  const px = useSpring(0, { stiffness: 120, damping: 20 });
  const py = useSpring(0, { stiffness: 120, damping: 20 });

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  // Gentle turntable swing (skipped for reduced motion)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const controls = animate(turn, [-22, 22, -22], { duration: 14, repeat: Infinity, ease: "easeInOut" });
    return () => controls.stop();
  }, [turn]);

  const rotateY = useTransform([turn, px, p], ([a, x, s]) => a + x * 18 + (s - 0.5) * 70);
  const rotateX = useTransform([py, p], ([y, s]) => -y * 12 + 6 - (s - 0.5) * 10);
  const shadowScale = useTransform(p, [0, 1], [0.6, 1.1]);
  const badgeZ = useTransform(p, [0.1, 0.45], [0, 160]);
  const badgeY = useTransform(p, [0.1, 0.45], [40, -20]);
  const badgeOpacity = useTransform(p, [0.05, 0.3], [0, 1]);
  const titleZ = useTransform(p, [0.2, 0.5], [0, 90]);

  function onPointerMove(e) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    py.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  }

  function onPointerLeave() {
    px.set(0);
    py.set(0);
  }

  return (
    <div className="w-full">
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="relative h-[440px] w-full [perspective:1400px] md:h-[560px]"
      >
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {/* Floor shadow under the object */}
          <motion.div
            aria-hidden="true"
            style={{ scale: shadowScale }}
            className="absolute bottom-12 h-10 w-72 rounded-full bg-text/15 blur-xl"
          />

          {/* Orbit ring, tilted flat and turning */}
          <span
            aria-hidden="true"
            className="absolute h-[22rem] w-[22rem] animate-spin rounded-full border border-dashed border-border [animation-duration:24s] [transform:rotateX(72deg)] md:h-[28rem] md:w-[28rem]"
          />

          {/* The product plane */}
          <div className="relative flex h-72 w-72 items-center justify-center overflow-hidden rounded-[2rem] bg-surface shadow-2xl ring-1 ring-border md:h-96 md:w-96 [backface-visibility:hidden]">
            {image ? (
              <motion.img
                layoutId={layoutId}
                src={image}
                alt={title}
                className="h-full w-full object-contain p-6"
              />
            ) : (
              <Package size={96} className="text-muted" aria-hidden="true" />
            )}
          </div>

          {/* Price tag that floats forward as you scroll */}
          <motion.div
            style={{ z: badgeZ, y: badgeY, opacity: badgeOpacity }}
            className="absolute -right-2 top-6 rounded-2xl bg-text px-4 py-2.5 text-bg shadow-2xl md:right-0"
          >
            <span className="font-medium">{Number(price).toLocaleString()} {currency}</span>
            <span className="ml-1 text-xs opacity-70">/ {unitLabel}</span>
          </motion.div>

          {/* Title card that comes forward a little later */}
          <motion.div
            style={{ z: titleZ }}
            className="absolute -left-2 bottom-10 rounded-2xl bg-surface px-4 py-3 shadow-xl ring-1 ring-border md:left-0"
          >
            <p className="font-medium tracking-tight">{title}</p>
            {location && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                <MapPin size={12} aria-hidden="true" /> {location}
              </p>
            )}
          </motion.div>
        </motion.div>
      </div>
      <p className="mt-2 text-center font-mono text-xs uppercase tracking-[0.16em] text-muted">
        {t("product3d.hint")}
      </p>
    </div>
  );
}
