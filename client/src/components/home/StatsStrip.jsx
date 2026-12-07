import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { animate, motion, useInView } from "framer-motion";
import { extra } from "../../lib/extraText.js";
import { SERVICE_ICONS } from "../../lib/categories.js";
import api from "../../lib/api.js";

// Counts from 0 to the value once the number is on screen
function CountUp({ to, run }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [to, run]);
  return <>{n}</>;
}

export default function StatsStrip({ listings }) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [total, setTotal] = useState(0);

  useEffect(() => {
    api.get("/listings", { params: { limit: 1 } })
      .then((res) => setTotal(res.data.total))
      .catch(() => setTotal(0));
  }, []);

  const cities = new Set(listings.map((l) => l.location)).size;
  const stats = [
    { value: total, label: extra("items", lang) },
    { value: cities, label: extra("cities", lang) },
    { value: Object.keys(SERVICE_ICONS).length, label: extra("professions", lang) },
  ];

  return (
    <section ref={ref} className="mx-auto max-w-6xl px-5 py-16">
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border sm:grid-cols-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="bg-bg p-8"
          >
            <p className="text-5xl font-medium tracking-[-0.04em] md:text-6xl">
              <CountUp to={s.value} run={inView} />
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
