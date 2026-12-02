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

  const extra = error ? (
    <div style={{ position: "absolute", left: 320, top: 820, width: 440, zIndex: 3 }}>
      <p role="alert" style={{ margin: 0, fontSize: 14, color: "#c53030" }}>{error}</p>
    </div>
  ) : null;

  return (
    <section className="mx-auto w-full px-4 py-6">
      <PipLogin mode="login" onSubmit={onSubmit} submitting={submitting} extra={extra} />
      <p className="mt-6 text-center text-sm text-muted">
        {t("auth.noAccount")}{" "}
        <Link to="/register" className="font-semibold text-primary hover:underline">{t("auth.signUp")}</Link>
        {" · "}
        <Link to="/forgot-password" className="font-semibold text-primary hover:underline">{t("auth.forgotPassword")}</Link>
      </p>
    </section>
  );
}
