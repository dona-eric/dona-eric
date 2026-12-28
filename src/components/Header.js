"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV, ROLE } from "@/lib/site";
import { localePath, stripLocale } from "@/lib/i18n";
import { useLang } from "./LangProvider";
import ThemeToggle from "./ThemeToggle";

export default function Header({ lang }) {
  const { tr, tx } = useLang();
  const path = stripLocale(usePathname());
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  // Close the mobile menu after navigating.
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
  }

  const isActive = (item) => [item.path, ...(item.also || [])].some((p) => path === p || path.startsWith(`${p}/`));

  return (
    <header className="head">
      <div className="wrap head-in">
        <Link href={localePath(lang, "/")} className="brand" aria-label={tr("Home", "Accueil")}>
          <span className="brand-psi" aria-hidden="true">ψ</span>
          <span className="brand-name">Dona Eric Koulodji</span>
          <span className="brand-role">{tx(ROLE)}</span>
        </Link>

        <nav className="nav" aria-label={tr("Main", "Principale")}>
          {NAV.map((item) => (
            <Link key={item.path} href={localePath(lang, item.path)} aria-current={isActive(item) ? "page" : undefined}>
              {tx(item.label)}
            </Link>
          ))}
        </nav>

        <div className="head-tools">
          <div className="lang" role="group" aria-label={tr("Language", "Langue")}>
            <Link href={localePath("en", path)} hrefLang="en" aria-current={lang === "en" ? "true" : undefined}>EN</Link>
            <Link href={localePath("fr", path)} hrefLang="fr" aria-current={lang === "fr" ? "true" : undefined}>FR</Link>
          </div>
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mnav"
            aria-label={open ? tr("Close menu", "Fermer le menu") : tr("Open menu", "Ouvrir le menu")}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              {open ? (
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" />
              ) : (
                <path d="M2 5h12M2 11h12" stroke="currentColor" strokeWidth="1.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mnav" className="mnav" hidden={!open} aria-label={tr("Main", "Principale")}>
        {NAV.map((item, i) => (
          <Link key={item.path} href={localePath(lang, item.path)} aria-current={isActive(item) ? "page" : undefined}>
            {tx(item.label)} <span>§{i + 1}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
