"use client";

import Link from "next/link";
import { localePath } from "@/lib/i18n";
import { useLang } from "@/components/LangProvider";

export default function NotFound() {
  const { lang, tr } = useLang();
  return (
    <header className="wrap page-head" style={{ minHeight: "60vh" }}>
      <p className="label label--red">{tr("Error 404 · p > 0.05", "Erreur 404 · p > 0,05")}</p>
      <h1 className="display">{tr("This page was not found.", "Cette page est introuvable.")}</h1>
      <p className="lead">
        {tr("We failed to reject the null hypothesis: there is nothing at this address. It may have moved during the redesign.",
          "Nous n'avons pas pu rejeter l'hypothèse nulle : il n'y a rien à cette adresse. Elle a peut-être changé pendant la refonte.")}
      </p>
      <div className="btns" style={{ marginTop: 28 }}>
        <Link href={localePath(lang, "/")} className="btn btn--ink">{tr("Back home", "Retour à l'accueil")}</Link>
        <Link href={localePath(lang, "/projects")} className="btn">{tr("See the work", "Voir les travaux")}</Link>
      </div>
    </header>
  );
}
