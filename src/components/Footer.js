import Link from "next/link";
import { SOCIALS } from "@/data/profile";
import { AUTHOR, CV_URL, EMAIL, NAV, SITE_URL } from "@/lib/site";
import { localePath, makeT } from "@/lib/i18n";
import CopyButton from "./CopyButton";

export default function Footer({ lang }) {
  const { tr, tx } = makeT(lang);
  const year = new Date().getFullYear();
  const bibtex = `@misc{koulodji${year},
  author = {${AUTHOR}},
  title  = {${tr("Portfolio: statistics and deployed AI systems", "Portfolio : statistique et systèmes IA déployés")}},
  year   = {${year}},
  url    = {${SITE_URL}${localePath(lang, "/")}}
}`;

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <p className="label">{tr("End matter", "Annexes")}</p>
            <p className="small" style={{ marginTop: 12 }}>
              {tr("Correspondence:", "Correspondance :")}
              <br />
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>

          <div>
            <h2>{tr("References", "Références")}</h2>
            <ol className="refs">
              {SOCIALS.map((s, i) => (
                <li key={s.label}>
                  <span className="ref-n">[{i + 1}]</span>
                  <span>
                    {s.label}. <a href={s.href} target="_blank" rel="noopener noreferrer">{s.value}</a>
                  </span>
                </li>
              ))}
              <li>
                <span className="ref-n">[{SOCIALS.length + 1}]</span>
                <span>
                  {tr("Curriculum vitae", "Curriculum vitae")}. <a href={CV_URL} target="_blank" rel="noopener noreferrer">PDF</a>
                </span>
              </li>
            </ol>
          </div>

          <div>
            <h2>{tr("Cite this page", "Citer cette page")}</h2>
            <pre className="cite">
              {bibtex}
              <span className="cite-copy">
                <CopyButton text={bibtex} label={tr("Copy", "Copier")} done={tr("Copied", "Copié")} />
              </span>
            </pre>
          </div>
        </div>

        <div className="foot-base">
          <span>© {year} {AUTHOR} · Cotonou, {tr("Benin", "Bénin")}</span>
          <nav aria-label={tr("Footer", "Pied de page")} style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {NAV.map((n) => (
              <Link key={n.path} href={localePath(lang, n.path)} style={{ textDecoration: "none" }}>
                {tx(n.label)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
