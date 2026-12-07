import { motion } from "framer-motion";

// A hairline that draws from left to right when it scrolls into view
export default function Divider() {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto h-px max-w-6xl origin-left bg-border"
    />
  );
}
