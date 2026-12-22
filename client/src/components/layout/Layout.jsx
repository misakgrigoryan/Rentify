import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import CookieBanner from "./CookieBanner.jsx";
import CursorFollower from "./CursorFollower.jsx";
import ScrollToTop from "./ScrollToTop.jsx";

// Wraps every page. Each page fades and slides in when the route changes.
// Animations switch off for users who ask for reduced motion in their system settings.
export default function Layout() {
  const location = useLocation();
  const { t } = useTranslation();
  return (
    <MotionConfig reducedMotion="user">
      <div data-studio={!["/login","/register"].includes(location.pathname) ? "" : undefined} className="flex min-h-screen flex-col bg-bg text-text">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:font-bold focus:text-bg"
        >
          {t("a11y.skip")}
        </a>
        <Navbar />
        <ScrollToTop />
        <main data-view={location.pathname.split("/")[1]} id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
        <CookieBanner />
        {["/login","/register"].includes(location.pathname) && <CursorFollower />}
      </div>
    </MotionConfig>
  );
}
