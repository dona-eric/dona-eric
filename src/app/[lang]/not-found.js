"use client";

import Link from "next/link";
import { localePath } from "@/lib/i18n";
import { useLang } from "@/components/LangProvider";

export default function NotFound() {
  const { lang, t } = useLang();
  return (
    <header className="wrap page-head" style={{ minHeight: "60vh" }}>
      <p className="label label--red">{t("Erreur 404 · p > 0,05")}</p>
      <h1 className="display">{t("Cette page est introuvable.")}</h1>
      <p className="lead">
        {t("Nous n'avons pas pu rejeter l'hypothèse nulle : il n'y a rien à cette adresse. Elle a peut-être changé pendant la refonte.")}
      </p>
      <div className="btns" style={{ marginTop: 28 }}>
        <Link href={localePath(lang, "/")} className="btn btn--ink">{t("Retour à l'accueil")}</Link>
        <Link href={localePath(lang, "/projects")} className="btn">{t("Voir les travaux")}</Link>
      </div>
    </header>
  );
}
