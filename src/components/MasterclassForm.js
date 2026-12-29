"use client";

import { useEffect, useRef, useState } from "react";
import { request } from "@/lib/api";
import { msg } from "@/lib/i18n";
import { useLang } from "./LangProvider";

// `value` stays in French so stored registrations remain consistent across languages.
// The French label is also the value stored with the registration.
const DOMAINS = [
  msg("Technologie & Informatique"), msg("Finance & Banque"), msg("Santé & Médecine"),
  msg("Éducation & Formation"), msg("Commerce & Vente"), msg("Marketing & Communication"),
  msg("Agriculture & Agroalimentaire"), msg("Droit & Juridique"), msg("Administration & Gouvernance"),
  msg("ONG & Humanitaire"), msg("Arts & Culture"), msg("Entrepreneuriat"), msg("Autre"),
];
const EMPTY = { first_name: "", last_name: "", email: "", profession: "", domain: "", message: "" };
const checkable = (email) => email.includes("@") && email.includes(".");

export default function MasterclassForm({ masterclass }) {
  const { t, tx } = useLang();
  const reqs = masterclass.prerequisites;
  const [fields, setFields] = useState(EMPTY);
  const [checked, setChecked] = useState([]);
  const [errors, setErrors] = useState({});
  const [seats, setSeats] = useState(null);
  const [emailCheck, setEmailCheck] = useState({ email: "", taken: false });
  const [state, setState] = useState({ status: "idle", error: "", emailSent: null, title: "" });
  const timer = useRef(null);

  const emailStatus = !checkable(fields.email) ? "idle" : emailCheck.email !== fields.email ? "checking" : emailCheck.taken ? "taken" : "ok";

  const loadSeats = () => request(`count/${masterclass.id}`).then(setSeats).catch(() => {});
  useEffect(() => {
    request(`count/${masterclass.id}`).then(setSeats).catch(() => {});
  }, [masterclass.id]);

  // Live duplicate check, debounced.
  useEffect(() => {
    const email = fields.email;
    if (!checkable(email)) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      let taken = false;
      try {
        taken = !!(await request(`check/${masterclass.id}?email=${encodeURIComponent(email)}`))?.alreadyRegistered;
      } catch {
        /* offline: let the server decide on submit */
      }
      setEmailCheck({ email, taken });
    }, 600);
    return () => clearTimeout(timer.current);
  }, [fields.email, masterclass.id]);

  const set = (e) => {
    setFields({ ...fields, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };
  const toggle = (r) => setChecked((c) => (c.includes(r) ? c.filter((x) => x !== r) : [...c, r]));

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!fields.first_name.trim()) err.first_name = t("Prénom requis");
    if (!fields.last_name.trim()) err.last_name = t("Nom requis");
    if (!fields.email.includes("@")) err.email = t("Email invalide");
    if (emailStatus === "taken") err.email = t("Cet email est déjà inscrit");
    if (!fields.profession.trim()) err.profession = t("Profession requise");
    if (!fields.domain) err.domain = t("Domaine requis");
    if (checked.length < reqs.length) err.prerequisites = t("Confirmez les prérequis");
    setErrors(err);
    if (Object.keys(err).length) return;

    setState({ status: "loading", error: "", emailSent: null, title: "" });
    try {
      const data = await request("register", "POST", { masterclass_id: masterclass.id, ...fields, prerequisites: checked });
      setState({ status: "success", error: "", emailSent: data.emailSent ?? null, title: data.data?.masterclass || masterclass.title });
      loadSeats();
    } catch (ex) {
      const byCode = {
        DUPLICATE_EMAIL: t("Vous êtes déjà inscrit(e) avec cet email."),
        REGISTRATIONS_CLOSED: t("Les inscriptions sont closes pour cet événement."),
        NO_SEATS: t("Toutes les places sont prises. Désolé !"),
        TOO_MANY_REQUESTS: t("Trop de tentatives. Réessayez dans quelques minutes."),
      };
      setState({ status: "error", error: byCode[ex.code] || ex.message || t("Impossible de contacter le serveur."), emailSent: null, title: "" });
    }
  };

  if (state.status === "success") {
    return (
      <div role="status" style={{ marginTop: 16 }}>
        <p className="label" style={{ color: "var(--green)" }}>{t("Inscription confirmée")}</p>
        <p>{t("Votre inscription à ")}<b>{state.title}</b>{t(" est confirmée.")}</p>
        {state.emailSent === false && (
          <p className="alert alert--info">
            {t("L'email de confirmation n'a pas pu partir pour l'instant ; nous le renverrons très vite. S'il n'est pas arrivé avant l'événement, écrivez à ")}
            <b>dtech.afrik@gmail.com</b>.
          </p>
        )}
      </div>
    );
  }

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={`mc-${name}`}>{label}</label>
      <input id={`mc-${name}`} name={name} value={fields[name]} onChange={set} aria-invalid={!!errors[name]} {...props} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <form className="form" onSubmit={submit} noValidate style={{ marginTop: 16 }}>
      {seats && (
        <p className={`alert ${seats.isFull || seats.remaining <= 5 ? "alert--error" : "alert--info"}`}>
          {seats.isFull ? t("Événement complet") : t("{remaining} places restantes", { remaining: seats.remaining })}
        </p>
      )}
      <div className="form-row">
        {field("first_name", t("Prénom *"), { autoComplete: "given-name" })}
        {field("last_name", t("Nom *"), { autoComplete: "family-name" })}
      </div>
      {field("email", t("Email professionnel *"), { type: "email", autoComplete: "email" })}
      {emailStatus === "checking" && <span className="field-hint">{t("Vérification…")}</span>}
      {emailStatus === "taken" && !errors.email && <span className="field-error">{t("Cet email est déjà inscrit")}</span>}
      {field("profession", "Profession *", { placeholder: t("ex. Data Engineer") })}
      <div className="field">
        <label htmlFor="mc-domain">{t("Domaine *")}</label>
        <select id="mc-domain" name="domain" value={fields.domain} onChange={set} aria-invalid={!!errors.domain}>
          <option value="">{t("Sélectionnez")}</option>
          {DOMAINS.map((d) => <option key={d.fr} value={d.fr}>{tx(d)}</option>)}
        </select>
        {errors.domain && <span className="field-error">{errors.domain}</span>}
      </div>
      <div className="field">
        <label htmlFor="mc-message">{t("Une question pour l'instructeur ? (facultatif)")}</label>
        <textarea id="mc-message" name="message" value={fields.message} onChange={set} rows={3} style={{ minHeight: 90 }} />
      </div>
      {reqs.length > 0 && (
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label" style={{ marginBottom: 8 }}>{t("Prérequis *")}</legend>
          {reqs.map((r) => (
            <label key={r} className="check"><input type="checkbox" checked={checked.includes(r)} onChange={() => toggle(r)} /> {r}</label>
          ))}
          {errors.prerequisites && <span className="field-error">{errors.prerequisites}</span>}
        </fieldset>
      )}
      {state.status === "error" && <p className="alert alert--error" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn--ink" disabled={state.status === "loading" || seats?.isFull || emailStatus === "taken"}>
        {state.status === "loading" ? t("Inscription…") : t("Confirmer mon inscription")}
      </button>
    </form>
  );
}
