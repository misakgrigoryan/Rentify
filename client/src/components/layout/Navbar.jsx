import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Menu, Moon, Sun, X } from "lucide-react";
import Button from "../ui/Button.jsx";
import NotificationBell from "./NotificationBell.jsx";
import useAuth from "../../hooks/useAuth.js";
import i18n from "../../i18n/index.js";
import { getTheme, setTheme } from "../../lib/theme.js";

const LANGS = ["hy", "en", "ru"];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n: inst } = useTranslation();
  const [dark, setDark] = useState(getTheme() === "dark");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(()=>{
    if(!open)return;
    const mq=matchMedia("(min-width:1280px)");
    function close(e){if(e.key==="Escape"||mq.matches)setOpen(false)}
    mq.addEventListener("change",close);
    window.addEventListener("keydown",close);
    return ()=>{mq.removeEventListener("change",close);window.removeEventListener("keydown",close)};
  },[open]);
  // Close the mobile menu when the page changes
  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "MODERATOR";
  const links = !user && !["/login","/register"].includes(location.pathname) ? [
    {to:"/products",label:t("nav.browse")},
    {to:"/listings/new",label:t("home.listItem")},
  ] : [
    { to: "/products", label: t("nav.browse") },
    { to: "/dashboard", label: t("nav.dashboard") },
    { to: "/favorites", label: t("nav.favorites") },
    { to: "/messages", label: t("nav.messages") },
    ...(isAdmin ? [{ to: "/admin", label: t("nav.admin") }] : []),
  ];

  function changeLang(lng) {
    i18n.changeLanguage(lng);
    localStorage.setItem("rentify_lang", lng);
  }

  function toggleTheme() {
    const next = !dark;
    setTheme(next ? "dark" : "light");
    setDark(next);
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <Fragment>
      <header
        className={`site-top sticky top-0 z-40 transition-all duration-500 ${
          scrolled ? "border-b border-border/60 bg-bg/75 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-text text-bg">
              <KeyRound size={16} aria-hidden="true" />
            </span>
            <span className="text-lg font-medium tracking-tight">Rentify</span>
          </Link>

          <nav aria-label={t("menu.main")} className="hidden items-center gap-5 xl:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm transition-colors duration-300 ${isActive ? "text-text" : "text-muted hover:text-text"}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 font-mono text-xs uppercase sm:flex">
              {LANGS.map((lng) => (
                <button
                  key={lng}
                  onClick={() => changeLang(lng)}
                  aria-pressed={inst.language === lng}
                  className={`transition-colors duration-300 ${inst.language === lng ? "text-text" : "text-muted hover:text-text"}`}
                >
                  {lng}
                </button>
              ))}
            </div>

            {user && <NotificationBell />}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? t("menu.light") : t("menu.dark")}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:text-text"
            >
              {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>

            {user ? (
              <>
                <Link to="/profile" className="hidden text-sm font-medium xl:inline truncate max-w-32">{user.name}</Link>
                <Button variant="secondary" size="sm" onClick={handleLogout} className="logout-wide">
                  {t("nav.logout")}
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block">
                  <Button variant="secondary" size="sm">{t("nav.login")}</Button>
                </Link>
                <Link to="/register" className="hidden sm:block">
                  <Button size="sm">{t("nav.signup")}</Button>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={open ? t("menu.close") : t("menu.open")}
              className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-border xl:hidden"
            >
              {open ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu sits outside the header, so the blur does not trap it */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent="" className="phone-menu fixed inset-x-0 bottom-0 top-16 z-50 overflow-y-auto bg-bg px-5 pb-10 pt-6 xl:hidden"
          >
            <nav onClick={e=>{if(e.target.closest("a"))setOpen(false)}} aria-label={t("menu.mobile")} className="flex flex-col">
              {user && <NavLink className="block border-b border-border" to="/profile">{t("profile.title")}</NavLink>}
              {links.map((link, i) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                  className="border-b border-border"
                >
                  <NavLink to={link.to} className="block py-5 text-3xl font-medium tracking-tight">
                    {link.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <div className="mt-8 flex items-center gap-5 font-mono text-sm uppercase">
              {LANGS.map((lng) => (
                <button
                  key={lng}
                  onClick={() => changeLang(lng)}
                  aria-pressed={inst.language === lng}
                  className={inst.language === lng ? "text-text" : "text-muted"}
                >
                  {lng}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3">
              {user ? (
                <Button variant="secondary" onClick={handleLogout}>{t("nav.logout")}</Button>
              ) : (
                <>
                  <Link to="/login"><Button variant="secondary" className="w-full">{t("nav.login")}</Button></Link>
                  <Link to="/register"><Button className="w-full">{t("nav.signup")}</Button></Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Fragment>
  );
}
