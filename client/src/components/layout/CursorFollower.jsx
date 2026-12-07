import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

// A small dot that follows the mouse and grows over links and buttons.
// Only on devices with a mouse, and hidden on small screens.
export default function CursorFollower() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 });
  const sy = useSpring(y, { stiffness: 500, damping: 40 });
  const [big, setBig] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e) => { x.set(e.clientX - 10); y.set(e.clientY - 10); };
    const over = (e) => setBig(Boolean(e.target.closest?.("a,button,[role='spinbutton']")));
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
    };
  }, []);

  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      animate={{ scale: big ? 2.6 : 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="pointer-events-none fixed left-0 top-0 z-[60] hidden h-5 w-5 rounded-full bg-white mix-blend-difference md:block"
    />
  );
}
