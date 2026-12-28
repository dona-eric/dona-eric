"use client";

import { useState } from "react";
import Link from "next/link";
import { request } from "@/lib/api";
import { academyContent, COHORT_DATES } from "@/config/academy.config";
import { dateLocale, localePath } from "@/lib/i18n";
import { useRegistrationOpen } from "./CohortStatus";
import { useLang } from "./LangProvider";

const EMPTY = { first_name: "", last_name: "", email: "", country: "", profession: "", current_level: "", objective: "", motivation: "" };
const REQUIRED = ["first_name", "last_name", "email", "country", "profession", "current_level", "objective"];

export default function BootcampForm() {
  const { lang, tr } = useLang();
  const { FORM_OPTIONS } = academyContent(lang);
  const open = useRegistrationOpen();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [emailSent, setEmailSent] = useState(null);

  const start = new Date(COHORT_DATES.start).toLocaleDateString(dateLocale(lang), { day: "numeric", month: "long", year: "numeric" });
  const set = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

  const submit = async (e) => {
    e.preventDefault();
    if (REQUIRED.some((k) => !form[k].trim())) return setError(tr("Please fill in all required fields.", "Veuillez remplir tous les champs obligatoires."));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError(tr("Please enter a valid email address.", "Veuillez entrer une adresse email valide."));
    setStatus("loading");
    try {
      const res = await request("academy/register", "POST", form);
      setEmailSent(typeof res?.emailSent === "boolean" ? res.emailSent : null);
      setStatus("success");
    } catch (err) {
      const byCode = {
        DUPLICATE_EMAIL: tr("This email is already pre-registered.", "Cette adresse email est déjà pré-inscrite."),
        TOO_MANY_REQUESTS: tr("Too many attempts. Please try again in a few minutes.", "Trop de tentatives. Réessayez dans quelques minutes."),
        REGISTRATIONS_CLOSED: tr("Pre-registration for this cohort is closed.", "Les pré-inscriptions pour cette cohorte sont closes."),
      };
      setError(byCode[err.code] || (err.status === 400 ? tr("Some fields are invalid. Please check the form.", "Certains champs sont invalides. Vérifiez le formulaire.") : null) || err.message);
      setStatus("error");
    }
  };

  if (open === null) return <div style={{ minHeight: 200 }} />;

  if (!open && status !== "success") {
    return (
      <div className="card">
        <p className="label label--red">{tr("Pre-registration closed", "Pré-inscriptions closes")}</p>
        <p style={{ marginTop: 10 }}>
          {tr(`Pre-registration for this cohort is closed. The cohort starts on ${start}. To hear about the next one, write to me or follow the YouTube channel.`,
            `Les pré-inscriptions pour cette cohorte sont closes. La cohorte démarre le ${start}. Pour être informé de la prochaine, écrivez-moi ou suivez la chaîne YouTube.`)}
        </p>
        <div className="btns">
          <Link href={localePath(lang, "/contact")} className="btn btn--ink">{tr("Get notified", "Être prévenu")} <span className="arrow">→</span></Link>
          <a href="https://www.youtube.com/@mlacademie" target="_blank" rel="noopener noreferrer" className="btn">YouTube ↗</a>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="card" role="status">
        <p className="label" style={{ color: "var(--green)" }}>{tr("Pre-registration confirmed", "Pré-inscription confirmée")}</p>
        {emailSent === false ? (
          <p style={{ marginTop: 10 }}>
            {tr("Your seat is saved for ", "Votre place est bien enregistrée pour ")}<b>{form.email}</b>.{" "}
            {tr("The welcome email could not be sent right now: we will send it again shortly. Nothing else to do on your side.",
              "L'email de bienvenue n'a pas pu partir pour l'instant : nous vous le renverrons très vite. Rien d'autre à faire de votre côté.")}
          </p>
        ) : (
          <p style={{ marginTop: 10 }}>
            {tr("A welcome email has been sent to ", "Un email de bienvenue a été envoyé à ")}<b>{form.email}</b>.{" "}
            {tr(`Check your spam folder if it has not arrived within a few minutes. Next step: an invitation to a short profile interview by video call. The cohort starts on ${start}.`,
              `Vérifiez vos spams s'il n'arrive pas d'ici quelques minutes. Prochaine étape : une invitation à un court entretien de profil en visio. La cohorte démarre le ${start}.`)}
          </p>
        )}
      </div>
    );
  }

  const opt = (list) => list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>);

  return (
    <form className="form card" onSubmit={submit} noValidate>
      <div className="form-row">
        <div className="field"><label htmlFor="bc-fn">{tr("First name *", "Prénom *")}</label><input id="bc-fn" name="first_name" value={form.first_name} onChange={set} autoComplete="given-name" /></div>
        <div className="field"><label htmlFor="bc-ln">{tr("Last name *", "Nom *")}</label><input id="bc-ln" name="last_name" value={form.last_name} onChange={set} autoComplete="family-name" /></div>
      </div>
      <div className="field"><label htmlFor="bc-em">Email *</label><input id="bc-em" name="email" type="email" value={form.email} onChange={set} autoComplete="email" /></div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="bc-co">{tr("Country *", "Pays *")}</label>
          <select id="bc-co" name="country" value={form.country} onChange={set}><option value="">{tr("Select", "Sélectionnez")}</option>{opt(FORM_OPTIONS.countries)}</select>
        </div>
        <div className="field"><label htmlFor="bc-pr">Profession *</label><input id="bc-pr" name="profession" value={form.profession} onChange={set} placeholder={tr("Student, developer…", "Étudiant, développeur…")} /></div>
      </div>
      <div className="field">
        <label htmlFor="bc-lv">{tr("Current level *", "Niveau actuel *")}</label>
        <select id="bc-lv" name="current_level" value={form.current_level} onChange={set}><option value="">{tr("Select your level", "Sélectionnez votre niveau")}</option>{opt(FORM_OPTIONS.levels)}</select>
      </div>
      <div className="field">
        <label htmlFor="bc-ob">{tr("Your goal *", "Votre objectif *")}</label>
        <select id="bc-ob" name="objective" value={form.objective} onChange={set}><option value="">{tr("What do you want to become?", "Que souhaitez-vous devenir ?")}</option>{opt(FORM_OPTIONS.objectives)}</select>
      </div>
      <div className="field">
        <label htmlFor="bc-mo">{tr("Why do you want to join MLAcademy? (optional)", "Pourquoi souhaitez-vous intégrer MLAcademy ? (optionnel)")}</label>
        <textarea id="bc-mo" name="motivation" value={form.motivation} onChange={set} placeholder={tr("Your motivation, your expectations…", "Votre motivation, vos attentes…")} />
      </div>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      <div>
        <button type="submit" className="btn btn--ink" disabled={status === "loading"}>
          {status === "loading" ? tr("Registering…", "Inscription en cours…") : tr("Book my seat", "Je réserve ma place")} <span className="arrow">→</span>
        </button>
      </div>
    </form>
  );
}
