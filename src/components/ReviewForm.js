"use client";

import { useState } from "react";
import { request } from "@/lib/api";
import { useLang } from "./LangProvider";

export default function ReviewForm() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", rating: 5, comment: "" });
  const [state, setState] = useState({ status: "idle", error: "" });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) {
      setState({ status: "error", error: t("Le nom et l'avis sont obligatoires.") });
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
        {t("Merci. Votre avis a bien été reçu et apparaîtra ici sous peu.")}
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" className="btn" style={{ marginTop: 32 }} onClick={() => setOpen(true)}>
        {t("Soumettre un avis")}
      </button>
    );
  }

  return (
    <form className="form card" style={{ marginTop: 32, maxWidth: 640 }} onSubmit={submit} noValidate>
      <p className="label">{t("Nouvel avis")}</p>
      <div className="form-row">
        <div className="field">
          <label htmlFor="rv-name">{t("Nom complet *")}</label>
          <input id="rv-name" value={form.name} onChange={set("name")} autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="rv-role">{t("Rôle / formation suivie")}</label>
          <input id="rv-role" value={form.role} onChange={set("role")} placeholder={t("Étudiant MLAcademy")} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="rv-rating">{t("Note")}</label>
        <select id="rv-rating" value={form.rating} onChange={set("rating")}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} / 5</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="rv-comment">{t("Votre avis *")}</label>
        <textarea id="rv-comment" value={form.comment} onChange={set("comment")} maxLength={1200} required
          placeholder={t("Clarté des explications, méthode, suivi des projets…")} />
      </div>
      {state.status === "error" && <p className="alert alert--error" role="alert">{state.error}</p>}
      <div className="btns">
        <button type="submit" className="btn btn--ink" disabled={state.status === "sending"}>
          {state.status === "sending" ? t("Envoi…") : t("Publier")}
        </button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>{t("Annuler")}</button>
      </div>
    </form>
  );
}
