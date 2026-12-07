import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { parseTyped, toLocalValue, toTyped } from "../../lib/dateFormat.js";

// A text field for dates typed as DD.MM.YYYY (optional HH:mm).
// It reports the same "YYYY-MM-DDTHH:mm" value as the old date input,
// so existing booking code works unchanged. Wheels and typing both stay in sync.
export default function DateField({ id, name, label, value = "", onChange, required, className = "", hint, min, ...rest }) {
  const { t } = useTranslation();
  const [text, setText] = useState(toTyped(value));
  const [invalid, setInvalid] = useState(false);

  // When the value changes from outside (for example, from the booking wheels), show it
  useEffect(() => {
    if (toLocalValue(parseTyped(text)) !== value) {
      setText(toTyped(value));
      setInvalid(false);
    }
  }, [value]);

  function emit(next) {
    onChange?.({ target: { name, value: next } });
  }

  function handleChange(e) {
    const raw = e.target.value;
    setText(raw);
    if (raw.trim() === "") {
      setInvalid(false);
      emit("");
      return;
    }
    const date = parseTyped(raw);
    setInvalid(!date);
    emit(toLocalValue(date));
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label htmlFor={id} className="text-sm font-semibold">{label}</label>}
      <input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="02.10.2026 10:00"
        value={text}
        onChange={handleChange}
        required={required}
        aria-invalid={invalid ? "true" : undefined}
        aria-describedby={id ? `${id}-help` : undefined}
        className={`rounded-2xl border-2 bg-surface px-4 py-2.5 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 ${invalid ? "border-danger" : "border-border"} ${className}`}
        {...rest}
      />
      <p id={id ? `${id}-help` : undefined} className={`text-xs ${invalid ? "font-semibold text-danger" : "text-muted"}`}>
        {invalid ? t("dateField.invalid") : hint || t("dateField.format")}
      </p>
    </div>
  );
}
