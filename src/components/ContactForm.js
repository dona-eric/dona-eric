"use client";

import { useState } from "react";
import { FORMSPREE_URL } from "@/lib/site";
import { useLang } from "./LangProvider";

export default function ContactForm() {
  const { t } = useLang();
  const [form, setForm] = useState({ sender: "", subject: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | invalid | sending | success | error
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.sender.trim() || !form.subject.trim() || !form.message.trim()) return setStatus("invalid");
    setStatus("sending");
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: form.sender, subject: form.subject, message: form.message }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
      setForm({ sender: "", subject: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="ct-email">{t("Votre email")}</label>
        <input id="ct-email" type="email" autoComplete="email" value={form.sender} onChange={set("sender")} placeholder="name@company.com" />
      </div>
      <div className="field">
        <label htmlFor="ct-subject">{t("Sujet")}</label>
        <input id="ct-subject" value={form.subject} onChange={set("subject")} placeholder={t("ex. Modèle d'attrition pour un assureur")} />
      </div>
      <div className="field">
        <label htmlFor="ct-message">{t("Le problème, en quelques lignes")}</label>
        <textarea id="ct-message" value={form.message} onChange={set("message")} rows={7}
          placeholder={t("Contexte, données disponibles, décision à éclairer, échéance…")} />
      </div>
      {status === "invalid" && <p className="alert alert--error" role="alert">{t("Merci de remplir les trois champs.")}</p>}
      {status === "error" && <p className="alert alert--error" role="alert">{t("L'envoi a échoué. Écrivez-moi directement par email ou WhatsApp.")}</p>}
      {status === "success" && <p className="alert alert--ok" role="status">{t("Message reçu. Réponse sous 24 heures.")}</p>}
      <div>
        <button type="submit" className="btn btn--ink" disabled={status === "sending"}>
          {status === "sending" ? t("Envoi…") : t("Envoyer le message")} <span className="arrow">→</span>
        </button>
      </div>
    </form>
  );
}
