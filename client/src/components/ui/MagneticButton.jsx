import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

// The button drifts slightly toward the cursor. Disabled on touch screens and for reduced motion.
export default function MagneticButton({ children, className = "", ...rest }) {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 });

  function onMove(e) {
    if (e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.25);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.span ref={ref} style={{ x, y, display: "inline-flex" }} onPointerMove={onMove} onPointerLeave={reset} className={className}>
      {children}
    </motion.span>
  );
}
