"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { localePath } from "@/lib/i18n";
import { useLang } from "./LangProvider";

export default function ProjectsTable({ rows, categories, lang }) {
  const { t } = useLang();
  const router = useRouter();
  const [cat, setCat] = useState("all");
  const shown = cat === "all" ? rows : rows.filter((r) => r.category === cat);

  return (
    <>
      <div className="pj-filter" role="group" aria-label={t("Filtrer par domaine")}>
        {categories.map((c) => {
          const n = c.id === "all" ? rows.length : rows.filter((r) => r.category === c.id).length;
          if (!n) return null;
          return (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label} <span className="num">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="tbl-wrap">
        <table className="tbl pj-tbl">
          <caption>
            <b>{t("Tableau 2.")}</b> {t("Projets, du plus récent au plus ancien.")}{" "}
            <span className="muted">n = {shown.length}</span>
          </caption>
          <thead>
            <tr>
              <th className="pj-n">#</th>
              <th>{t("Projet")}</th>
              <th className="pj-hide">{t("Stack")}</th>
              <th>{t("Statut")}</th>
              <th className="r">{t("Liens")}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const href = localePath(lang, `/projects/${r.id}`);
              const n = rows.indexOf(r) + 1;
              return (
                <tr key={r.id} className="tbl-row-link" onClick={(e) => { if (!e.target.closest("a")) router.push(href); }}>
                  <td className="pj-n num muted">{String(n).padStart(2, "0")}</td>
                  <td>
                    <Link href={href} className="pj-title"><strong>{r.title}</strong></Link>
                    <span className="pj-sub">{r.subtitle}</span>
                  </td>
                  <td className="pj-hide"><span className="kw">{r.stack.join(" · ")}</span></td>
                  <td><span className={`status status--${r.status}`}>{r.statusLabel}</span></td>
                  <td className="r pj-links">
                    <a href={r.github} target="_blank" rel="noopener noreferrer">Code ↗</a>
                    {r.demo && <a href={r.demo} target="_blank" rel="noopener noreferrer">{t("Démo", { context: "tableau" })} ↗</a>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
