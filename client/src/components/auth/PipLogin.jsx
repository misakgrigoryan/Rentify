import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "@fontsource/geist/400.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist/800.css";
import "@fontsource/geist-mono/400.css";

// Stage geometry in design units. The stage scales to the window.
// On phones it shows only the card area (cropped), so text stays readable.
const S = 1080;
const LOOP = 14;
const COLS = 15, ROWS = 9, PITCH = 12;
const CARD = { x: 280, y: 380, w: 520 };
const PIP = { x: 420, y: 196, w: 240, h: 200 };
const PIP_CX = PIP.x + PIP.w / 2;
const NAME = "Mila", A = "mila@quelm", B = ".so", PASS = "mila2026";
const REG_DY = 80;

const LAYOUT = {
  login: { H: 920, cardH: 470, shadowTop: 836, emailLabel: 530, emailTop: 560, domainTop: 620, passLabel: 636, passTop: 668, btnTop: 752, msgTop: 822 },
  register: { H: 1460, cardH: 1016, shadowTop: 1416, nameLabel: 530, nameTop: 560, emailLabel: 614, emailTop: 640, domainTop: 698, passLabel: 716, passTop: 748, btnTop: 1316, msgTop: 1382 },
};

const CUR = [
  [0, 930, 940], [0.9, 600, 560], [1.0, 480, 586], [3.1, 480, 586],
  [3.4, 480, 694], [4.6, 480, 694], [4.7, 560, 586], [5.6, 560, 586],
  [6.0, 480, 694], [6.2, 480, 694], [7.2, 480, 694], [8.4, 540, 780],
  [8.5, 540, 780], [9.6, 540, 780], [10.6, 540, 780], [11.2, 930, 940],
  [14, 930, 940],
];
const CLICKS_LOGIN = [1.0, 3.4, 4.7, 6.2, 9.6];
const CLICKS_REG = [0.3, 1.2, 3.6, 4.9, 6.4, 9.8];

const LED_OFF = [22, 30, 40];
const LED_ON = [234, 246, 255];
const RED = [255, 88, 88];
const GREEN = [120, 235, 160];

const STR = {
  en: { fillName: "Please enter your name", fillEmail: "Please enter your email", fillPassword: "Please enter your password", quiet: "Quiet spaces", welcome: "Welcome back", createTitle: "Create account", email: "Email", name: "Name", password: "Password", signIn: "Sign in", create: "Create account", checking: "Checking", domain: "Add the domain", welcomeName: "Welcome back, Mila", welcomeNew: "Welcome, Mila" },
  hy: { fillName: "Խնդրում ենք գրել ձեր անունը", fillEmail: "Խնդրում ենք գրել ձեր էլ. փոստը", fillPassword: "Խնդրում ենք գրել ձեր գաղտնաբառը", quiet: "Հանգիստ տարածքներ", welcome: "Բարի վերադարձ", createTitle: "Ստեղծել հաշիվ", email: "Էլ. փոստ", name: "Անուն", password: "Գաղտնաբառ", signIn: "Մուտք", create: "Ստեղծել հաշիվ", checking: "Ստուգում", domain: "Ավելացրեք դոմենը", welcomeName: "Բարի վերադարձ, Միլա", welcomeNew: "Բարի գալուստ, Միլա" },
  ru: { fillName: "Пожалуйста, введите имя", fillEmail: "Пожалуйста, введите эл. почту", fillPassword: "Пожалуйста, введите пароль", quiet: "Тихие пространства", welcome: "С возвращением", createTitle: "Создать аккаунт", email: "Эл. почта", name: "Имя", password: "Пароль", signIn: "Войти", create: "Создать аккаунт", checking: "Проверка", domain: "Добавьте домен", welcomeName: "С возвращением, Мила", welcomeNew: "Добро пожаловать, Мила" },
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sm = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const inRange = (t, a, b) => t >= a && t < b;
const now = () => performance.now() / 1000;
const lerpC = (a, b, v) => a.map((c, i) => Math.round(c + (b[i] - c) * v));
const isBadEmail = (v) => v.includes("@") && !/@[^@\s]+\.[^@\s]+$/.test(v);

function loginCursor(t) {
  if (t <= CUR[0][0]) return CUR[0];
  for (let i = 0; i < CUR.length - 1; i++) {
    const a = CUR[i], b = CUR[i + 1];
    if (t <= b[0]) {
      const u = (t - a[0]) / (b[0] - a[0] || 1);
      return [a[0], a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    }
  }
  return CUR[CUR.length - 1];
}

// Vertical offset for the register cursor. It glides down to the bottom button, then back.
function regDy(lt) {
  if (lt < 8.4) return 80;
  if (lt < 9.4) return 80 + 484 * (lt - 8.4);
  if (lt < 10.6) return 564;
  if (lt < 11.2) return 564 - 484 * ((lt - 10.6) / 0.6);
  return 80;
}

function cursorAt(t, reg) {
  if (reg && t < 1.2) {
    if (t < 0.3) { const u = t / 0.3; return [t, 930 + (480 - 930) * u, 940 + (586 - 940) * u]; }
    return [t, 480, 586];
  }
  const lt = reg ? t - 0.2 : t;
  const c = loginCursor(lt);
  return reg && lt >= 1.0 ? [c[0], c[1], c[2] + regDy(lt)] : c;
}

function typedCount(str, start, end, t) {
  if (t < start) return 0;
  const step = (end - start) / str.length;
  return Math.min(str.length, Math.floor((t - start) / step) + 1);
}

function hopAt(str, start, end, t) {
  const n = typedCount(str, start, end, t);
  if (!n) return 0;
  const step = (end - start) / str.length;
  const u = (t - (start + (n - 1) * step)) / 0.2;
  return u >= 0 && u < 1 ? Math.sin(u * Math.PI) * 10 : 0;
}

function alertAt(t) {
  if (t < 3.1 || t > 5.9) return 0;
  return Math.min(sm((t - 3.1) / 0.3), 1 - sm((t - 5.4) / 0.5));
}

function textsAt(t, reg) {
  const lt = reg ? t - 0.2 : t;
  const clearAll = lt >= 11.9;
  return {
    name: reg && !clearAll ? NAME.slice(0, typedCount(NAME, 0.5, 1.1, t)) : "",
    email: clearAll ? "" : A.slice(0, typedCount(A, 1.6, 3.0, lt)) + B.slice(0, typedCount(B, 4.9, 5.4, lt)),
    pass: clearAll ? "" : PASS.slice(0, typedCount(PASS, 7.2, 8.4, lt)),
  };
}

function basePose(cx, cy) {
  return {
    face: "dot",
    lx: clamp(Math.round((cx - PIP_CX) / 160), -1, 1),
    ly: clamp(Math.round((cy - 296) / 200), -1, 1),
    lean: clamp((cx - PIP_CX) / 700, -0.5, 0.5) * 18,
    hop: 0, shake: 0, nod: 0, sink: 0, lift: 0, jump: 0, squash: 0,
    alert: 0, green: 0, cover: 0, ring: 0, spin: 0, label: "sign",
  };
}

function poseTL(t, reg) {
  const cur = cursorAt(t, reg);
  const p = basePose(cur[1], cur[2]);

  if (reg && t < 1.2) {
    p.face = t >= 0.5 ? "narrow" : "dot";
    p.lx = t >= 0.5 ? clamp(Math.round(-1 + (2 * typedCount(NAME, 0.5, 1.1, t)) / NAME.length), -1, 1) : 0;
    p.hop = hopAt(NAME, 0.5, 1.1, t);
    return p;
  }

  const lt = reg ? t - 0.2 : t;
  p.alert = alertAt(lt);

  if (inRange(lt, 1.0, 3.1)) {
    p.face = "narrow";
    p.lx = clamp(Math.round(-1 + (2 * typedCount(A, 1.6, 3.0, lt)) / A.length), -1, 1);
    p.hop = hopAt(A, 1.6, 3.0, lt);
  }
  if (inRange(lt, 3.1, 4.6)) {
    p.face = "cross";
    p.shake = inRange(lt, 3.1, 4.3) ? Math.sin((lt - 3.1) * 26) * 8 * (1 - (lt - 3.1) / 1.2) : 0;
  }
  if (inRange(lt, 4.6, 5.9)) {
    p.face = "narrow";
    p.lx = 1;
    p.hop = hopAt(B, 4.9, 5.4, lt);
  }
  if (inRange(lt, 5.9, 6.4)) {
    p.face = "arc";
    p.nod = Math.sin((lt - 5.9) * Math.PI * 4) * 6 * (1 - (lt - 5.9) / 0.5);
  }

  const cover = Math.max(0, sm((lt - 6.4) / 0.4) - sm((lt - 7.0) / 0.4));
  if (inRange(lt, 6.4, 7.0)) p.face = "covered";
  if (inRange(lt, 7.0, 8.5)) p.face = "peek";
  p.cover = cover;
  p.sink = 14 * cover;

  if (inRange(lt, 8.5, 9.6)) {
    p.face = "star";
    p.green = sm((lt - 8.5) / 0.4);
  }
  if (inRange(lt, 9.6, 10.8)) {
    p.face = "loader";
    p.ring = (lt - 9.6) * 14;
    p.green = 1;
    p.label = "checking";
    p.spin = (lt - 9.6) * 720;
  }
  if (inRange(lt, 10.8, 11.6)) {
    const q = (lt - 10.8) / 0.8;
    p.face = "heart";
    p.green = 1;
    p.label = "welcome";
    p.jump = -26 * Math.abs(Math.sin(q * Math.PI));
    p.squash = 0.1 * Math.sin(q * Math.PI * 2) * (1 - q);
  }
  if (lt >= 8.5) p.lift = 14 * (sm((lt - 8.5) / 0.5) - sm((lt - 11.0) / 0.4));

  if (inRange(lt, 11.6, 13.3)) {
    p.face = "sleep";
    p.sink = 150 * (sm((lt - 11.6) / 0.8) - sm((lt - 12.6) / 0.6));
    p.green = 1 - sm((lt - 11.6) / 0.4);
  }
  return p;
}

function poseLive(ui, t) {
  const p = basePose(ui.cx, ui.cy);
  if (ui.focus === "password") {
    p.face = "covered"; p.cover = 1; p.sink = 14;
  } else if (ui.focus === "name" || ui.focus === "email") {
    const text = ui.focus === "name" ? ui.name : ui.email;
    const n = Math.min(text.length, 20);
    p.face = n ? "narrow" : "dot";
    p.lx = clamp(Math.round(-1 + (2 * n) / 20), -1, 1);
    const u = (t - ui.keyAt) / 0.2;
    p.hop = u >= 0 && u < 1 ? Math.sin(u * Math.PI) * 10 : 0;
  } else if (ui.emailBad) {
    p.face = "cross"; p.alert = 1;
  } else if (ui.submitting) {
    p.face = "loader"; p.ring = t * 14; p.green = 1; p.lift = 14; p.label = "checking"; p.spin = t * 720;
  } else if (ui.hover) {
    p.face = "star"; p.green = 1; p.lift = 14;
  } else if (t - ui.clickedAt < 1.6) {
    p.face = "heart"; p.green = 1; p.lift = 14;
  } else if (t - ui.lastActive > 5) {
    p.face = "sleep"; p.sink = 40;
  }
  return p;
}

const PAT = {
  dot: [[0, 0], [1, 0], [0, 1], [1, 1]],
  narrow: [[-1, 0], [0, 0], [1, 0]],
  cross: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  star: [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]],
  heart: [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1]],
  arc: [[-1, 0], [0, -1], [1, 0]],
  sleep: [[-1, 1], [0, 1], [1, 1]],
};
const MOUTH = {
  flat: [[6, 6], [7, 6], [8, 6]],
  smile: [[5, 5], [6, 6], [7, 6], [8, 6], [9, 5]],
  frown: [[5, 7], [6, 6], [7, 6], [8, 6], [9, 7]],
};
const MOUTH_OF = { dot: "flat", narrow: "flat", cross: "frown", arc: "smile", star: "smile", heart: "smile", sleep: "flat", peek: "flat" };
const PERIM = [];
for (let x = 0; x <= 14; x++) PERIM.push([x, 0]);
for (let y = 1; y <= 8; y++) PERIM.push([14, y]);
for (let x = 13; x >= 0; x--) PERIM.push([x, 8]);
for (let y = 7; y >= 1; y--) PERIM.push([0, y]);

function bitsFor(p) {
  const out = new Uint8Array(COLS * ROWS);
  const set = (x, y) => { if (x >= 0 && x < COLS && y >= 0 && y < ROWS) out[y * COLS + x] = 1; };
  if (p.face === "loader") {
    const start = Math.floor(p.ring);
    for (let k = 0; k < 8; k++) {
      const [x, y] = PERIM[(start + k) % PERIM.length];
      set(x, y);
    }
    return out;
  }
  if (p.face === "covered") return out;
  const isPeek = p.face === "peek";
  const pattern = PAT[isPeek ? "dot" : p.face] || PAT.dot;
  const centers = isPeek ? [[10, 3]] : [[4, 3], [10, 3]];
  for (const [cx, cy] of centers) {
    for (const [dx, dy] of pattern) set(cx + p.lx + dx, cy + p.ly + dy);
  }
  for (const [x, y] of MOUTH[MOUTH_OF[p.face] || "flat"]) set(x, y);
  return out;
}

export default function PipLogin({ mode = "login", onSubmit, submitting = false, extra = null }) {
  const { i18n } = useTranslation();
  const T = STR[i18n.language] || STR.en;
  const reg = mode === "register";
  const L = reg ? LAYOUT.register : LAYOUT.login;
  const H = L.H;
  const [msg, setMsg] = useState("");

  const wrapRef = useRef(null), stageRef = useRef(null), pipRef = useRef(null);
  const ballRef = useRef(null), earLRef = useRef(null), earRRef = useRef(null);
  const ledRefs = useRef([]);
  const handLRef = useRef(null), handRRef = useRef(null);
  const nameRef = useRef(null), emailRef = useRef(null), passRef = useRef(null), domainRef = useRef(null);
  const btnTextRef = useRef(null), spinRef = useRef(null);
  const cursorRef = useRef(null), rippleRef = useRef(null);
  const view = useRef({ s: 1, x: 0, y: 0 });
  const propsRef = useRef({});
  propsRef.current = { onSubmit, T, reg };
  const uiRef = useRef({
    live: false, cx: 930, cy: 940, focus: null, emailBad: false, badAt: -99, hover: false,
    clickedAt: -99, keyAt: -99, lastActive: 0, name: "", email: "", submitting: false,
  });
  uiRef.current.submitting = submitting;

  function goLive() {
    setMsg("");
    const ui = uiRef.current;
    if (!ui.live) {
      ui.live = true;
      window.dispatchEvent(new Event("pip:live"));
      if (nameRef.current) nameRef.current.value = "";
      if (emailRef.current) emailRef.current.value = "";
      if (passRef.current) passRef.current.value = "";
      ui.name = ""; ui.email = ""; ui.focus = null; ui.emailBad = false;
    }
    ui.lastActive = now();
  }

  function toStage(e) {
    const r = wrapRef.current.getBoundingClientRect();
    const v = view.current;
    return [(e.clientX - r.left) / v.s + v.x, (e.clientY - r.top) / v.s + v.y];
  }

  function submit() {
    const ui = uiRef.current;
    const TT = propsRef.current.T;
    const name = (nameRef.current?.value || "").trim();
    const email = (emailRef.current.value || "").trim();
    const password = passRef.current.value || "";
    if (reg && !name) { setMsg(TT.fillName); return; }
    if (!email) { setMsg(TT.fillEmail); return; }
    if (isBadEmail(email)) { ui.emailBad = true; ui.badAt = now(); setMsg(""); return; }
    if (!password) { setMsg(TT.fillPassword); return; }
    setMsg("");
    propsRef.current.onSubmit({ name, email, password });
  }

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rec = new URLSearchParams(window.location.search).has("rec");
    const ui = uiRef.current;
    const reg = mode === "register";
    const H = reg ? LAYOUT.register.H : LAYOUT.login.H;

    // Desktop: the whole stage. Phone: only the card area, cropped and enlarged.
    const layout = (wrapW) => {
      const mobile = wrapW < 700;
      const v = mobile ? { x: 240, y: 120, w: 600, h: H - 120 } : { x: 0, y: 120, w: S, h: H - 120 };
      const s = wrapW / v.w;
      view.current = { s, x: v.x, y: v.y };
      wrapRef.current.style.height = `${v.h * s}px`;
      stageRef.current.style.transform = `scale(${s}) translate(${-v.x}px, ${-v.y}px)`;
    };
    layout(wrapRef.current.clientWidth);
    const ro = new ResizeObserver(([entry]) => layout(entry.contentRect.width));
    ro.observe(wrapRef.current);

    const drawFrame = (t, live) => {
      const T = propsRef.current.T;
      const p = live ? poseLive(ui, t) : poseTL(t, reg);

      const cache = new Map();
      const bitsAt = (time) => {
        const key = time.toFixed(3);
        if (!cache.has(key)) cache.set(key, bitsFor(live ? poseLive(ui, time) : poseTL(time, reg)));
        return cache.get(key);
      };
      const onC = lerpC(LED_ON, RED, p.alert);
      for (let i = 0; i < COLS * ROWS; i++) {
        const el = ledRefs.current[i];
        if (!el) continue;
        const x = i % COLS, y = (i - x) / COLS;
        const off = (x + y) * 0.004;
        let v = 0;
        for (let k = 0; k < 4; k++) v += bitsAt(t - off - k * 0.03)[i];
        v /= 4;
        const c = lerpC(LED_OFF, onC, v);
        el.style.background = `rgb(${c.join(",")})`;
        el.style.boxShadow = v > 0.08
          ? `0 0 ${3 + 6 * v}px ${1 + 2 * v}px rgba(${onC.join(",")},${0.2 + 0.5 * v})`
          : "none";
      }

      const light = lerpC(lerpC([255, 255, 255], RED, p.alert), GREEN, p.green);
      const lightCss = `rgb(${light.join(",")})`;
      ballRef.current.style.background = lightCss;
      earLRef.current.style.background = lightCss;
      earRRef.current.style.background = lightCss;
      ballRef.current.style.boxShadow = p.alert + p.green > 0.05 ? `0 0 14px 4px rgba(${light.join(",")},0.6)` : "none";

      pipRef.current.style.transform =
        `translate(0px, ${p.sink - p.lift + p.jump + p.nod}px) rotate(${p.lean + p.shake}deg) scale(${1 + p.squash}, ${1 - p.squash})`;

      const rim = [[395, 366], [685, 366]];
      const cov = [[492, 286], [588, 286]];
      [handLRef, handRRef].forEach((ref, i) => {
        const x = rim[i][0] + (cov[i][0] - rim[i][0]) * p.cover;
        const y = rim[i][1] + (cov[i][1] - rim[i][1]) * p.cover + p.sink * 0.5;
        ref.current.style.transform = `translate(${x - 17}px, ${y - 17}px)`;
      });

      if (!live) {
        const tx = textsAt(t, reg);
        if (nameRef.current) nameRef.current.value = tx.name;
        emailRef.current.value = tx.email;
        passRef.current.value = tx.pass;
      }
      const em = emailRef.current;
      const shakeEnv = live ? Math.max(0, 1 - (now() - ui.badAt) / 2.5) : (t < 4.4 ? p.alert : 0);
      const shake = live && !ui.emailBad ? 0 : Math.sin(t * 40) * 6 * shakeEnv;
      em.style.transform = `translateX(${shake}px)`;
      const border = lerpC([229, 229, 229], RED, p.alert);
      em.style.borderColor = p.alert > 0.01 ? `rgb(${border.join(",")})` : "";
      domainRef.current.style.opacity = p.alert;
      domainRef.current.style.filter = `blur(${(6 * (1 - p.alert)).toFixed(2)}px)`;

      const idle = reg ? T.create : T.signIn;
      const done = reg ? T.welcomeNew : T.welcomeName;
      const label = p.label === "checking" ? T.checking : p.label === "welcome" ? done : idle;
      if (btnTextRef.current.textContent !== label) btnTextRef.current.textContent = label;
      spinRef.current.style.opacity = p.label === "checking" ? 1 : 0;
      spinRef.current.style.transform = `rotate(${p.spin}deg)`;

      const cur = cursorRef.current, rip = rippleRef.current;
      if (live) {
        cur.style.opacity = 0;
        rip.style.opacity = 0;
      } else {
        const c = cursorAt(t, reg);
        cur.style.opacity = t < (reg ? 11.6 : 11.4) ? 1 : 0;
        cur.style.transform = `translate(${c[1] - 4}px, ${c[2] - 2}px)`;
        const clicks = reg ? CLICKS_REG : CLICKS_LOGIN;
        let rt = -1;
        for (const k of clicks) if (t >= k && t < k + 0.35) rt = k;
        rip.style.opacity = rt >= 0 ? 1 - (t - rt) / 0.35 : 0;
        rip.style.transform = `translate(${c[1] - 20}px, ${c[2] - 20}px) scale(${rt >= 0 ? 0.4 + ((t - rt) / 0.35) * 1.2 : 0.4})`;
      }
    };

    let loopStart = now();
    let raf = 0;
    const frame = () => {
      const tNow = now();
      if (ui.live && tNow - ui.lastActive > 20 && !ui.focus) {
        ui.live = false;
        loopStart = tNow;
        window.dispatchEvent(new Event("pip:loop"));
      }
      const t = ui.live ? tNow : (tNow - loopStart) % LOOP;
      drawFrame(t, ui.live);
      raf = requestAnimationFrame(frame);
    };

    window.__render = (sec) => drawFrame(sec, false);

    if (reduce) drawFrame(3.0, false);
    else if (rec) drawFrame(0, false);
    else raf = requestAnimationFrame(frame);

    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [mode]);

  const fieldStyle = (top) => ({
    position: "absolute", left: 320, top, width: 440, height: 52, boxSizing: "border-box",
    borderRadius: 16, border: "2px solid #e5e5e5", padding: "0 18px", fontSize: 18,
    color: "#111", background: "#fff", zIndex: 3, fontFamily: "inherit", outline: "none",
  });
  const labelStyle = (top) => ({ position: "absolute", left: 320, top, zIndex: 3, fontSize: 14, fontWeight: 600, color: "#333" });
  const handStyle = { position: "absolute", left: 0, top: 0, width: 34, height: 34, borderRadius: "50%", background: "#fff", border: "3px solid #111", zIndex: 4 };

  return (
    <div
      ref={wrapRef}
      onPointerDown={goLive}
      onPointerMove={(e) => {
        const [x, y] = toStage(e);
        uiRef.current.cx = x;
        uiRef.current.cy = y;
        goLive();
      }}
      style={{
        position: "relative", margin: "0 auto", width: "100%", maxWidth: 1000,
        overflow: "hidden", background: "transparent",
        fontFamily: "Geist, system-ui, sans-serif", userSelect: "none",
      }}
    >
      <style>{`
        .pip-field:focus, .pip-field:focus-visible { border-color: #111 !important; box-shadow: 0 0 0 4px rgba(17,17,17,.08); }
      `}</style>

      <div ref={stageRef} style={{ position: "absolute", left: 0, top: 0, width: S, height: H, transformOrigin: "0 0" }}>
        <div aria-hidden="true" style={{ position: "absolute", left: 250, top: L.shadowTop, width: 580, height: 36, borderRadius: "50%", background: "radial-gradient(rgba(40,30,20,.25), transparent 70%)" }} />

        <div ref={pipRef} aria-hidden="true" style={{ position: "absolute", left: PIP.x, top: PIP.y, width: PIP.w, height: PIP.h, transformOrigin: "50% 100%", zIndex: 1 }}>
          <div style={{ position: "absolute", left: 118, top: -44, width: 4, height: 44, background: "#111" }} />
          <div ref={ballRef} style={{ position: "absolute", left: 108, top: -60, width: 24, height: 24, borderRadius: "50%", border: "3px solid #111", background: "#fff" }} />
          <div ref={earLRef} style={{ position: "absolute", left: -12, top: 78, width: 14, height: 40, borderRadius: 8, border: "3px solid #111", background: "#fff" }} />
          <div ref={earRRef} style={{ position: "absolute", right: -12, top: 78, width: 14, height: 40, borderRadius: 8, border: "3px solid #111", background: "#fff" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "64px 64px 56px 56px", background: "#fff", border: "4px solid #111", boxSizing: "border-box" }} />
          <div style={{ position: "absolute", left: 22, top: 30, width: 196, height: 124, borderRadius: 24, background: "#07090c", border: "3px solid #111", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: 8, top: 8, width: 180, height: 108 }}>
              {Array.from({ length: COLS * ROWS }, (_, i) => (
                <span
                  key={i}
                  ref={(el) => { ledRefs.current[i] = el; }}
                  style={{
                    position: "absolute", left: (i % COLS) * PITCH, top: Math.floor(i / COLS) * PITCH,
                    width: 8, height: 8, borderRadius: "50%", background: "#16202a",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: L.cardH, borderRadius: 36, background: "#fff", boxShadow: "0 30px 80px -20px rgba(40,30,20,.35)", zIndex: 2 }} />
        <div style={{ position: "absolute", left: 320, top: 412, zIndex: 3, fontFamily: "'Geist Mono', monospace", fontSize: 15, letterSpacing: ".14em", textTransform: "uppercase", color: "#7a7a7a" }}>
          {T.quiet}
        </div>
        <div style={{ position: "absolute", left: 320, top: 440, zIndex: 3, fontSize: 40, fontWeight: 600, letterSpacing: "-.02em", color: "#111" }}>
          {reg ? T.createTitle : T.welcome}
        </div>

        {reg && (
          <>
            <label htmlFor="pip-name" style={labelStyle(L.nameLabel)}>{T.name}</label>
            <input id="pip-name" ref={nameRef} type="text" autoComplete="name" className="pip-field" style={fieldStyle(L.nameTop)}
              onFocus={() => { goLive(); uiRef.current.focus = "name"; }}
              onBlur={() => { uiRef.current.focus = null; }}
              onChange={(e) => { const ui = uiRef.current; ui.name = e.target.value; ui.keyAt = now(); ui.lastActive = now(); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
            />
          </>
        )}

        <label htmlFor="pip-email" style={labelStyle(L.emailLabel)}>{T.email}</label>
        <input
          id="pip-email"
          ref={emailRef}
          type="email"
          autoComplete="email"
          className="pip-field"
          style={fieldStyle(L.emailTop)}
          onFocus={() => { goLive(); uiRef.current.focus = "email"; uiRef.current.emailBad = false; }}
          onBlur={() => { const ui = uiRef.current; ui.focus = null; ui.emailBad = isBadEmail(ui.email); if (ui.emailBad) ui.badAt = now(); }}
          onChange={(e) => { const ui = uiRef.current; ui.email = e.target.value; ui.keyAt = now(); ui.lastActive = now(); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
        />
        <div ref={domainRef} style={{ position: "absolute", left: 320, top: L.domainTop, zIndex: 3, fontSize: 14, color: "#d64545", opacity: 0 }}>
          {T.domain}
        </div>

        <label htmlFor="pip-pass" style={labelStyle(L.passLabel)}>{T.password}</label>
        <input
          id="pip-pass"
          ref={passRef}
          type="password"
          autoComplete={reg ? "new-password" : "current-password"}
          className="pip-field"
          style={fieldStyle(L.passTop)}
          onFocus={() => { goLive(); uiRef.current.focus = "password"; }}
          onBlur={() => { uiRef.current.focus = null; }}
          onChange={() => { uiRef.current.keyAt = now(); uiRef.current.lastActive = now(); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
        />

        <button
          type="button"
          onClick={submit}
          onPointerEnter={() => { uiRef.current.hover = true; }}
          onPointerLeave={() => { uiRef.current.hover = false; }}
          onPointerDown={() => { uiRef.current.clickedAt = now(); }}
          style={{
            position: "absolute", left: 320, top: L.btnTop, width: 440, height: 56, borderRadius: 16,
            background: "#000", color: "#fff", border: 0, fontSize: 18, fontWeight: 600, zIndex: 3,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
          }}
        >
          <span ref={spinRef} style={{ width: 18, height: 18, borderRadius: "50%", border: "3px solid rgba(255,255,255,.35)", borderTopColor: "#fff", opacity: 0 }} />
          <span ref={btnTextRef}>{reg ? T.create : T.signIn}</span>
        </button>

        {msg && (
          <p role="alert" style={{ position: "absolute", left: 320, top: L.msgTop, width: 440, zIndex: 3, margin: 0, fontSize: 14, fontWeight: 600, color: "#c53030" }}>{msg}</p>
        )}
        {/* Extra fields and messages, drawn inside the same stage */}
        {extra}

        <div ref={handLRef} aria-hidden="true" style={handStyle} />
        <div ref={handRRef} aria-hidden="true" style={handStyle} />

        <div ref={rippleRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 40, height: 40, borderRadius: "50%", border: "3px solid rgba(0,0,0,.45)", opacity: 0, zIndex: 9, pointerEvents: "none" }} />
        <svg ref={cursorRef} aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" style={{ position: "absolute", left: 0, top: 0, zIndex: 10, pointerEvents: "none", opacity: 0 }}>
          <path d="M4 2v18l5-5 4 8 3-1.5-4-7.5h7z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
