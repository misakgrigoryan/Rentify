const pad = (n) => String(n).padStart(2, "0");

// Reads "02.10.2026" or "02.10.2026 10:00" (day.month.year, optional time). Returns a Date or null.
export function parseTyped(text) {
  const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})(?:[ T]+(\d{1,2}):(\d{2}))?\s*$/.exec(text || "");
  if (!m) return null;
  const [, d, mo, y, h = "0", mi = "0"] = m;
  const date = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
  if (date.getDate() !== Number(d) || date.getMonth() !== Number(mo) - 1) return null;
  return date;
}

// Date -> "YYYY-MM-DDTHH:mm" (the format the booking code already uses)
export function toLocalValue(date) {
  if (!date) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// "YYYY-MM-DDTHH:mm" -> "DD.MM.YYYY HH:mm"
export function toTyped(local) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local || "");
  if (!m) return "";
  return `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}`;
}

// Any date from the server -> "DD.MM.YYYY HH:mm" for display
export function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return "";
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
