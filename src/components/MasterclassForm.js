"use client";

import { useEffect, useRef, useState } from "react";
import { request } from "@/lib/api";
import { useLang } from "./LangProvider";

// `value` stays in French so stored registrations remain consistent across languages.
const DOMAINS = [
  ["Technologie & Informatique", "Technology & IT"], ["Finance & Banque", "Finance & Banking"], ["Santé & Médecine", "Health & Medicine"],
  ["Éducation & Formation", "Education & Training"], ["Commerce & Vente", "Retail & Sales"], ["Marketing & Communication", "Marketing & Communication"],
  ["Agriculture & Agroalimentaire", "Agriculture & Food"], ["Droit & Juridique", "Law & Legal"], ["Administration & Gouvernance", "Public administration & Governance"],
  ["ONG & Humanitaire", "NGOs & Humanitarian"], ["Arts & Culture", "Arts & Culture"], ["Entrepreneuriat", "Entrepreneurship"], ["Autre", "Other"],
];
const EMPTY = { first_name: "", last_name: "", email: "", profession: "", domain: "", message: "" };
const checkable = (email) => email.includes("@") && email.includes(".");

export default function MasterclassForm({ masterclass }) {
  const { lang, tr } = useLang();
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
    if (!fields.first_name.trim()) err.first_name = tr("First name required", "Prénom requis");
    if (!fields.last_name.trim()) err.last_name = tr("Last name required", "Nom requis");
    if (!fields.email.includes("@")) err.email = tr("Invalid email", "Email invalide");
    if (emailStatus === "taken") err.email = tr("This email is already registered", "Cet email est déjà inscrit");
    if (!fields.profession.trim()) err.profession = tr("Profession required", "Profession requise");
    if (!fields.domain) err.domain = tr("Field required", "Domaine requis");
    if (checked.length < reqs.length) err.prerequisites = tr("Please confirm the prerequisites", "Confirmez les prérequis");
    setErrors(err);
    if (Object.keys(err).length) return;

    setState({ status: "loading", error: "", emailSent: null, title: "" });
    try {
      const data = await request("register", "POST", { masterclass_id: masterclass.id, ...fields, prerequisites: checked });
      setState({ status: "success", error: "", emailSent: data.emailSent ?? null, title: data.data?.masterclass || masterclass.title });
      loadSeats();
    } catch (ex) {
      const byCode = {
        DUPLICATE_EMAIL: tr("You are already registered with this email.", "Vous êtes déjà inscrit(e) avec cet email."),
        REGISTRATIONS_CLOSED: tr("Registration is closed for this event.", "Les inscriptions sont closes pour cet événement."),
        NO_SEATS: tr("All seats are taken. Sorry!", "Toutes les places sont prises. Désolé !"),
        TOO_MANY_REQUESTS: tr("Too many attempts. Please try again in a few minutes.", "Trop de tentatives. Réessayez dans quelques minutes."),
      };
      setState({ status: "error", error: byCode[ex.code] || ex.message || tr("Could not reach the server.", "Impossible de contacter le serveur."), emailSent: null, title: "" });
    }
  };

  if (state.status === "success") {
    return (
      <div role="status" style={{ marginTop: 16 }}>
        <p className="label" style={{ color: "var(--green)" }}>{tr("Registration confirmed", "Inscription confirmée")}</p>
        <p>{tr("Your registration for ", "Votre inscription à ")}<b>{state.title}</b>{tr(" is confirmed.", " est confirmée.")}</p>
        {state.emailSent === false && (
          <p className="alert alert--info">
            {tr("The confirmation email could not be sent right now; we will send it again shortly. If it has not arrived before the event, write to ",
              "L'email de confirmation n'a pas pu partir pour l'instant ; nous le renverrons très vite. S'il n'est pas arrivé avant l'événement, écrivez à ")}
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
          {seats.isFull ? tr("Event full", "Événement complet") : tr(`${seats.remaining} seats left`, `${seats.remaining} places restantes`)}
        </p>
      )}
      <div className="form-row">
        {field("first_name", tr("First name *", "Prénom *"), { autoComplete: "given-name" })}
        {field("last_name", tr("Last name *", "Nom *"), { autoComplete: "family-name" })}
      </div>
      {field("email", tr("Work email *", "Email professionnel *"), { type: "email", autoComplete: "email" })}
      {emailStatus === "checking" && <span className="field-hint">{tr("Checking…", "Vérification…")}</span>}
      {emailStatus === "taken" && !errors.email && <span className="field-error">{tr("This email is already registered", "Cet email est déjà inscrit")}</span>}
      {field("profession", "Profession *", { placeholder: tr("e.g. Data Engineer", "ex. Data Engineer") })}
      <div className="field">
        <label htmlFor="mc-domain">{tr("Field *", "Domaine *")}</label>
        <select id="mc-domain" name="domain" value={fields.domain} onChange={set} aria-invalid={!!errors.domain}>
          <option value="">{tr("Select", "Sélectionnez")}</option>
          {DOMAINS.map(([fr, en]) => <option key={fr} value={fr}>{lang === "fr" ? fr : en}</option>)}
        </select>
        {errors.domain && <span className="field-error">{errors.domain}</span>}
      </div>
      <div className="field">
        <label htmlFor="mc-message">{tr("A question for the instructor? (optional)", "Une question pour l'instructeur ? (facultatif)")}</label>
        <textarea id="mc-message" name="message" value={fields.message} onChange={set} rows={3} style={{ minHeight: 90 }} />
      </div>
      {reqs.length > 0 && (
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label" style={{ marginBottom: 8 }}>{tr("Prerequisites *", "Prérequis *")}</legend>
          {reqs.map((r) => (
            <label key={r} className="check"><input type="checkbox" checked={checked.includes(r)} onChange={() => toggle(r)} /> {r}</label>
          ))}
          {errors.prerequisites && <span className="field-error">{errors.prerequisites}</span>}
        </fieldset>
      )}
      {state.status === "error" && <p className="alert alert--error" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn--ink" disabled={state.status === "loading" || seats?.isFull || emailStatus === "taken"}>
        {state.status === "loading" ? tr("Registering…", "Inscription…") : tr("Confirm my registration", "Confirmer mon inscription")}
      </button>
    </form>
  );
}
