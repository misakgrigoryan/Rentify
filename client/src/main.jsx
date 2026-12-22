import "./fonts.css";
import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist-mono/400.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./i18n/index.js";
import "./index.css";
import SmoothScroll from "./components/layout/SmoothScroll.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter><SmoothScroll>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SmoothScroll></BrowserRouter>
  </StrictMode>
);

import "./studio.css";
import "./accounts.css";

import "./pages/closing.css";
import "./responsive.css";
