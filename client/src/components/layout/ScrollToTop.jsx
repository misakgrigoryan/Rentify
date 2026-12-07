import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

// Resets the scroll position on every page change, before the new page is painted.
// Works with Lenis too, so smooth scrolling does not carry the old position over.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
