import {Suspense,useEffect} from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MotionConfig } from "framer-motion";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import CookieBanner from "./CookieBanner.jsx";
import CursorFollower from "./CursorFollower.jsx";
import ScrollToTop from "./ScrollToTop.jsx";

// Keep navigation mounted while each page loads.
// Animations switch off for users who ask for reduced motion in their system settings.
export default function Layout() {
  const location = useLocation();
  const { t,i18n } = useTranslation();
  useEffect(()=>{
    document.documentElement.lang=i18n.language;
    const name = {products:"nav.browse",dashboard:"nav.dashboard",favorites:"nav.favorites",messages:"nav.messages",profile:"profile.title",login:"nav.login"}[location.pathname.split("/")[1]];
    document.title=name ? t(name)+" · Rentify" : "Rentify";
  },[location.pathname,i18n.language,t]);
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
          <Suspense key={location.pathname} fallback={<p role="status" className="min-h-[70vh] px-6 pt-16 text-center text-muted">{t("common.loading")}</p>}>
            <Outlet/>
          </Suspense>
        </main>
        <Footer />
        <CookieBanner />
        {["/login","/register"].includes(location.pathname) && <CursorFollower />}
      </div>
    </MotionConfig>
  );
}
