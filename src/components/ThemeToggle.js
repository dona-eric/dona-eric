"use client";

import { useLang } from "./LangProvider";

// The theme lives on <html data-theme>, set before paint by the layout script.
export default function ThemeToggle() {
  const { tr } = useLang();
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage blocked */
    }
  };
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={tr("Toggle dark mode", "Basculer le mode sombre")}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
      </svg>
    </button>
  );
}
