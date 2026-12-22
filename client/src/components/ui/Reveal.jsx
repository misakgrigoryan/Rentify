import { motion } from "framer-motion";

// Gently lifts into view the first time it scrolls on screen
export default function Reveal({ children, delay = 0, y = 32, className = "" }) {
  return (
    <motion.div
      initial={{ y: Math.min(14,y) }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "60px" }}
      transition={{ duration: 0.32, delay: Math.min(0.12,delay), ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
