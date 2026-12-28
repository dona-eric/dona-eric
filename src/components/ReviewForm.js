"use client";

import { useState } from "react";
import { request } from "@/lib/api";
import { useLang } from "./LangProvider";

export default function ReviewForm() {
  const { tr } = useLang();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", rating: 5, comment: "" });
  const [state, setState] = useState({ status: "idle", error: "" });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) {
      setState({ status: "error", error: tr("Name and review are required.", "Le nom et l'avis sont obligatoires.") });
      return;
    }
    setState({ status: "sending", error: "" });
    try {
      await request("reviews", "POST", { ...form, rating: Number(form.rating) });
      setState({ status: "done", error: "" });
    } catch (err) {
      setState({ status: "error", error: err.message });
    }
  };

  if (state.status === "done") {
    return (
      <p className="alert alert--ok" role="status" style={{ marginTop: 32 }}>
        {tr("Thank you. Your review has been received and will appear here shortly.", "Merci. Votre avis a bien été reçu et apparaîtra ici sous peu.")}
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className="btn" style={{ marginTop: 32 }} onClick={() => setOpen(true)}>
        {tr("Submit a review", "Soumettre un avis")}
      </button>
    );
  }

  return (
    <form className="form card" style={{ marginTop: 32, maxWidth: 640 }} onSubmit={submit} noValidate>
      <p className="label">{tr("New review", "Nouvel avis")}</p>
      <div className="form-row">
        <div className="field">
          <label htmlFor="rv-name">{tr("Full name *", "Nom complet *")}</label>
          <input id="rv-name" value={form.name} onChange={set("name")} autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="rv-role">{tr("Role / programme followed", "Rôle / formation suivie")}</label>
          <input id="rv-role" value={form.role} onChange={set("role")} placeholder={tr("MLAcademy student", "Étudiant MLAcademy")} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="rv-rating">{tr("Rating", "Note")}</label>
        <select id="rv-rating" value={form.rating} onChange={set("rating")}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} / 5</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="rv-comment">{tr("Your review *", "Votre avis *")}</label>
        <textarea id="rv-comment" value={form.comment} onChange={set("comment")} maxLength={1200} required
          placeholder={tr("Clarity of explanations, method, project follow-up…", "Clarté des explications, méthode, suivi des projets…")} />
      </div>
      {state.status === "error" && <p className="alert alert--error" role="alert">{state.error}</p>}
      <div className="btns">
        <button type="submit" className="btn btn--ink" disabled={state.status === "sending"}>
          {state.status === "sending" ? tr("Sending…", "Envoi…") : tr("Publish", "Publier")}
        </button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>{tr("Cancel", "Annuler")}</button>
      </div>
    </form>
  );
}
