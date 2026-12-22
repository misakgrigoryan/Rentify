import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MessageCircle } from "lucide-react";

// Phones only: price, Book (jumps to the dates) and Message, pinned to the bottom of the screen
export default function MobileBookBar({ listing, user }) {
  const { t } = useTranslation();
  const unit = listing.unit === "HOUR" ? t("common.hour") : t("common.day");
  const isOwner = user && user.id === listing.ownerId;

  const [nearFooter, setNearFooter] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer || isOwner) return;
    const observer = new IntersectionObserver(([entry]) => setNearFooter(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, [isOwner]);

  function goToBooking() {
    document.getElementById("startDate")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  if (isOwner || nearFooter) return null;

  return (
    <div
      className="rent-bar fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-surface/95 px-4 pt-3 shadow-2xl backdrop-blur md:hidden"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <p className="min-w-0 flex-1 truncate text-lg font-extrabold text-primary">
        {Number(listing.price).toLocaleString()} {listing.currency}
        <span className="text-sm font-normal text-muted"> / {unit}</span>
      </p>
      {user && (
        <Link
          to={`/messages?with=${listing.owner?.id}&listing=${listing.id}`}
          aria-label={t("messages.messageOwner")}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-primary ring-1 ring-primary/40"
        >
          <MessageCircle size={20} aria-hidden="true" />
        </Link>
      )}
      {!user ? (
        <Link to="/login" className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-bg">
          {t("nav.login")}
        </Link>
      ) : <button
        type="button"
        onClick={goToBooking}
        className="h-12 shrink-0 rounded-full bg-primary px-6 text-sm font-bold text-bg shadow-lg shadow-primary/30"
      >
        {t("mobileBar.book")}
      </button>}
    </div>
  );
}
