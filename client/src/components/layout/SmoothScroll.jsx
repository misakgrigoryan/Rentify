import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Smooth, momentum-based page scrolling, tuned to feel like lenis.dev.
// Turned off only for users who ask for reduced motion.
export default function SmoothScroll({ children }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.085,            // how softly it catches up (lower = smoother, longer glide)
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      smoothWheel: true,
      syncTouch: false,
      // The age wheel and any other element with data-lenis-prevent keep their own scrolling
      prevent: (node) => node.closest?.("[data-lenis-prevent]") !== null,
    });

    window.lenis = lenis; // lets you test in the console: lenis.scrollTo(0)

    let raf = 0;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete window.lenis;
    };
  }, []);

  return children;
}
