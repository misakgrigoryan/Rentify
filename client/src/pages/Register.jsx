import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PipLogin from "../components/auth/PipLogin.jsx";
import AgeWheel from "../components/ui/AgeWheel.jsx";
import Input from "../components/ui/Input.jsx";
import useAuth from "../hooks/useAuth.js";

// Same rule as the server: +374 or 0, then 8 digits (spaces and dashes are ignored)
const PHONE_OK = (value) => /^(\+374\d{8}|0\d{8})$/.test(value.replace(/[\s\-()]/g, ""));

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState(25); // used only in the browser, never sent or stored
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Called by the Create account button on the Pip stage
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

  const checkClass = "mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-primary)]";

  return (
    <section className="mx-auto w-full px-4 py-6">
      <PipLogin mode="register" onSubmit={onSubmit} submitting={submitting} />

      <div className="mx-auto mt-6 grid max-w-md gap-5 rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <Input id="phone" name="phone" label={t("auth.phone")} type="tel" placeholder="+374 77 123 456" value={phone} onChange={(e) => setPhone(e.target.value)} />

        <AgeWheel label={t("auth.ageLabel")} hint={t("auth.ageHint")} value={age} onChange={setAge} min={1} max={100} />

        <fieldset className="grid gap-3 rounded-2xl bg-bg p-4">
          <legend className="sr-only">{t("auth.consentLegend")}</legend>
          <label className="flex items-start gap-3 text-sm leading-relaxed">
            <input type="checkbox" className={checkClass} checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>{t("auth.agreeTerms")} <Link to="/terms" className="font-semibold text-primary underline">{t("terms.link")}</Link></span>
          </label>
          <label className="flex items-start gap-3 text-sm leading-relaxed">
            <input type="checkbox" className={checkClass} checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
            <span>{t("auth.agreePrivacy")} <Link to="/privacy" className="font-semibold text-primary underline">{t("privacy.link")}</Link></span>
          </label>
        </fieldset>

        {error && <p role="alert" className="rounded-2xl bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        {t("auth.alreadyRegistered")}{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">{t("auth.loginButton")}</Link>
      </p>
    </section>
  );
}
