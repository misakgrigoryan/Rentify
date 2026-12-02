import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PipLogin from "../components/auth/PipLogin.jsx";
import AgeWheel from "../components/ui/AgeWheel.jsx";
import useAuth from "../hooks/useAuth.js";

// Same rule as the server: +374 or 0, then 8 digits (spaces and dashes are ignored)
const PHONE_OK = (value) => /^(\+374\d{8}|0\d{8})$/.test(value.replace(/[\s\-()]/g, ""));

const fieldBox = {
  boxSizing: "border-box", height: 52, width: "100%", borderRadius: 16, border: "2px solid #e5e5e5",
  padding: "0 18px", fontSize: 18, color: "#111", background: "#fff", fontFamily: "inherit", outline: "none",
};

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState(16); // used only in the browser, never sent or stored
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // While the Pip loop runs, the age and both boxes fill in by themselves.
  // Touching the page (pip:live) stops the demo.
  useEffect(() => {
    let timers = [];
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const start = () => {
      clear();
      setAge(16);
      setTerms(false);
      setPrivacy(false);
      timers.push(setTimeout(() => setAge(23), 8800));
      timers.push(setTimeout(() => setTerms(true), 9400));
      timers.push(setTimeout(() => setPrivacy(true), 9700));
      timers.push(setTimeout(() => { setTerms(false); setPrivacy(false); }, 11900));
    };
    const stop = () => {
      clear();
      setTerms(false);
      setPrivacy(false);
    };
    start();
    window.addEventListener("pip:loop", start);
    window.addEventListener("pip:live", stop);
    return () => {
      clear();
      window.removeEventListener("pip:loop", start);
      window.removeEventListener("pip:live", stop);
    };
  }, []);

  // Called by the Create account button at the bottom of the Pip stage
  async function onSubmit({ name, email, password }) {
    setError("");
    if (phone && !PHONE_OK(phone)) { setError(t("auth.phoneInvalid")); return; }
    if (age < 18) { setError(t("auth.mustBeAdult")); return; }
    if (!terms || !privacy) { setError(t("auth.consentRequired")); return; }
    setSubmitting(true);
    try {
      await register({ name, email, password, phone, acceptedTerms: true, isAdult: true });
      navigate("/");
    } catch (err) {
      if (err.response?.status === 409) setError(t("auth.emailExists"));
      else setError(err.response?.data?.message || t("common.networkError"));
    } finally {
      setSubmitting(false);
    }
  }

  const extra = (
    <div style={{ position: "absolute", left: 320, top: 0, width: 440, height: 0, zIndex: 3, fontFamily: "Geist, system-ui, sans-serif", color: "#111" }}>
      <label htmlFor="pip-phone" style={{ position: "absolute", top: 830, left: 0, fontSize: 14, fontWeight: 600, color: "#333" }}>{t("auth.phone")}</label>
      <input
        id="pip-phone"
        type="tel"
        placeholder="+374 77 123 456"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="pip-field"
        style={{ ...fieldBox, position: "absolute", top: 852, left: 0 }}
      />

      <div style={{ position: "absolute", top: 926, left: 0, width: 440 }}>
        <AgeWheel label={t("auth.ageLabel")} hint={t("auth.ageHint")} value={age} onChange={setAge} min={16} max={85} widthClass="w-full" />
      </div>

      <fieldset style={{ position: "absolute", top: 1230, left: 0, width: 440, margin: 0, padding: 0, border: 0, display: "grid", gap: 10 }}>
        <legend style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t("auth.consentLegend")}</legend>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15, lineHeight: 1.4, color: "#222" }}>
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} style={{ width: 18, height: 18, marginTop: 2, accentColor: "#111" }} />
          <span>{t("auth.agreeTerms")} <Link to="/terms" style={{ fontWeight: 600, color: "#111", textDecoration: "underline" }}>{t("terms.link")}</Link></span>
        </label>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15, lineHeight: 1.4, color: "#222" }}>
          <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} style={{ width: 18, height: 18, marginTop: 2, accentColor: "#111" }} />
          <span>{t("auth.agreePrivacy")} <Link to="/privacy" style={{ fontWeight: 600, color: "#111", textDecoration: "underline" }}>{t("privacy.link")}</Link></span>
        </label>
      </fieldset>

      {error && (
        <p role="alert" style={{ position: "absolute", top: 1406, left: 0, width: 440, margin: 0, fontSize: 14, color: "#c53030" }}>{error}</p>
      )}
    </div>
  );

  return (
    <section className="mx-auto w-full px-4 py-6">
      <PipLogin mode="register" onSubmit={onSubmit} submitting={submitting} extra={extra} />
      <p className="mt-6 text-center text-sm text-muted">
        {t("auth.alreadyRegistered")}{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">{t("auth.loginButton")}</Link>
      </p>
    </section>
  );
}
