import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { KeyRound } from "lucide-react";
import { BUSINESS } from "../../config/business.js";
import { SOCIAL } from "../../config/social.js";

function InstagramIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4L3 11l6 2 2 7 3-4 5 4 2-16z" />
      <path d="M9 13l12-9" />
    </svg>
  );
}

export default function Footer() {
  const { t } = useTranslation();

  const legal = [
    { to: "/privacy", label: t("privacy.link") },
    { to: "/terms", label: t("terms.link") },
    { to: "/refund", label: t("refund.link") },
    { to: "/cookies", label: t("cookies.link") },
    { to: "/data-request", label: t("dataRequest.link") },
  ];
  return (
    <footer className="base">
      <div className="columns">
        <div>
          <Link className="signature" to="/"><KeyRound size={32}/> Rentify</Link>
          <p>{t("footer.tagline")}</p>
        </div>
        <nav aria-label={t("closing.explore")}>
          <b>{t("closing.explore")}</b>
          <Link to="/products">{t("nav.browse")}</Link>
          <Link to="/products?kind=SERVICE">{t("home.servicesAll")}</Link>
          <Link to="/dashboard">{t("nav.dashboard")}</Link>
          <Link to="/favorites">{t("nav.favorites")}</Link>
          <Link to="/listings/new">{t("home.listItem")}</Link>
        </nav>
        <nav aria-label={t("closing.terms")}>
          <b>{t("closing.terms")}</b>
          {legal.map(l=><Link key={l.to} to={l.to}>{l.label}</Link>)}
        </nav>
        <div>
          <b>{t("closing.contact")}</b>
          <a href={'mailto:'+BUSINESS.email}>{BUSINESS.email}</a>
          <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer"><InstagramIcon/> Instagram</a>
          <a href={SOCIAL.telegram} target="_blank" rel="noopener noreferrer"><TelegramIcon/> Telegram</a>
        </div>
      </div>
      <div className="credits"><span>{t("footer.rights")}</span><span>{BUSINESS.name} · {t("closing.status")} · {t("studio.region")}</span></div>
    </footer>
  )
}
