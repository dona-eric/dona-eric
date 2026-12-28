"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { useNow } from "@/lib/useNow";
import { COHORT_DATES } from "@/config/academy.config";
import { dateLocale } from "@/lib/i18n";
import { useLang } from "./LangProvider";

const DEADLINE = new Date(COHORT_DATES.deadline).getTime();

function left(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Whether pre-registration is still open, judged in the browser (null before mount). */
export function useRegistrationOpen() {
  const now = useNow();
  return now === null ? null : now < DEADLINE;
}

/** Countdown to the pre-registration deadline, then a "closed" notice. Also shows the live sign-up count. */
export default function CohortStatus() {
  const { lang, tr } = useLang();
  const now = useNow();
  const [count, setCount] = useState(0);

  useEffect(() => {
    request("academy/count").then((d) => setCount(d?.count || 0)).catch(() => {});
  }, []);

  const fmt = (iso) => new Date(iso).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
  if (now === null) return <div className="ac-status" aria-hidden="true" />;

  const open = now < DEADLINE;
  const t = left(DEADLINE - now);

  return (
    <div className="ac-status" aria-live="polite">
      {open ? (
        <>
          <p className="label">{tr("Pre-registration closes in", "Fermeture des pré-inscriptions dans")}</p>
          <p className="ac-clock num">
            {[[t.d, tr("d", "j")], [t.h, "h"], [t.m, "min"], [t.s, "s"]].map(([v, u]) => (
              <span key={u}><b>{String(v).padStart(2, "0")}</b>{u}</span>
            ))}
          </p>
        </>
      ) : (
        <>
          <p className="label label--red">{tr("Pre-registration closed", "Pré-inscriptions closes")}</p>
          <p className="small" style={{ margin: "6px 0 0" }}>
            {tr(`Closed on ${fmt(COHORT_DATES.deadline)}. The cohort starts on ${fmt(COHORT_DATES.start)}.`,
              `Closes le ${fmt(COHORT_DATES.deadline)}. La cohorte démarre le ${fmt(COHORT_DATES.start)}.`)}
          </p>
        </>
      )}
      {count > 0 && (
        <p className="small muted" style={{ margin: "8px 0 0" }}>
          n = <span className="num">{count}</span> {tr("pre-registered", "pré-inscrits")}
        </p>
      )}
    </div>
  );
}
