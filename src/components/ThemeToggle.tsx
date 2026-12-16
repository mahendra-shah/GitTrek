"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePref } from "@/hooks/useTheme";

const OPTIONS: { value: ThemePref; label: string; hint: string; Icon: typeof Sun }[] = [
  { value: "system", label: "Auto", hint: "Follows your device", Icon: Monitor },
  { value: "dark", label: "Night", hint: "Dark violet and gold", Icon: Moon },
  { value: "light", label: "Parchment", hint: "Warm paper and ink", Icon: Sun },
];

/** Header control for choosing Auto / Night / Parchment. The choice is remembered on this device. */
export function ThemeToggle() {
  const { pref, setPref } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const Current = OPTIONS.find(o => o.value === pref)?.Icon ?? Monitor;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="gt-theme" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="gt-btn gt-btn--ghost gt-btn--sm gt-btn--icon"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="gt-theme-menu"
        title="Change theme"
        aria-label="Change theme"
        onClick={() => setOpen(o => !o)}
      >
        <Current size={16} aria-hidden="true" />
      </button>

      {open && (
        <div id="gt-theme-menu" role="group" aria-label="Theme" className="gt-theme-menu">
          {OPTIONS.map(({ value, label, hint, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={pref === value}
              onClick={() => {
                setPref(value);
                setOpen(false);
                buttonRef.current?.focus();
              }}
            >
              <Icon size={15} aria-hidden="true" />
              <span>
                <b>{label}</b>
                <small>{hint}</small>
              </span>
              {pref === value && <Check size={14} aria-hidden="true" className="gt-theme-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
