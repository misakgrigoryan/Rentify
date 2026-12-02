import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PipLogin from "../components/auth/PipLogin.jsx";
import useAuth from "../hooks/useAuth.js";

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit({ email, password }) {
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.status === 401 ? t("auth.loginError") : t("common.networkError"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto w-full px-4 py-6">
      <PipLogin mode="login" onSubmit={onSubmit} submitting={submitting} />
      {error && <p role="alert" className="mx-auto mt-4 max-w-md rounded-2xl bg-danger/10 p-3 text-center text-sm text-danger">{error}</p>}
      <p className="mt-6 text-center text-sm text-muted">
        {t("auth.noAccount")}{" "}
        <Link to="/register" className="font-semibold text-primary hover:underline">{t("auth.signUp")}</Link>
        {" · "}
        <Link to="/forgot-password" className="font-semibold text-primary hover:underline">{t("auth.forgotPassword")}</Link>
      </p>
    </section>
  );
}
