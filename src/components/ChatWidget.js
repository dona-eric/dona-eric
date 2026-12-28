"use client";

import { useEffect, useRef, useState } from "react";
import { request } from "@/lib/api";
import { useLang } from "./LangProvider";

const GREETING = {
  en: "Hi! I'm Dona's AI assistant. Ask me anything about his background, projects or skills.",
  fr: "Bonjour ! Je suis l'assistant IA de Dona. Posez-moi une question sur son parcours, ses projets ou ses compétences.",
};

export default function ChatWidget() {
  const { tr, tx } = useLang();
  const [open, setOpen] = useState(false);
  // The greeting follows the page language until the conversation starts.
  const [messages, setMessages] = useState([{ role: "assistant", greeting: true, content: "" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setLoading(true);
    try {
      const history = messages.map((m) => ({ role: m.role, content: m.greeting ? tx(GREETING) : m.content }));
      const data = await request("chat", "POST", { message: text, history });
      setMessages([...next, { role: "assistant", content: data.reply || tr("No answer available.", "Aucune réponse disponible.") }]);
    } catch {
      setMessages([...next, { role: "assistant", content: tr("Sorry, a connection error occurred. Please try again.", "Désolé, une erreur de connexion est survenue. Veuillez réessayer.") }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label={tr("Ask the author", "Demandez à l'auteur")}>
          <div className="chat-top">
            <b>{tr("Ask the author", "Demandez à l'auteur")}</b>
            <span className="label">{tr("AI assistant", "Assistant IA")}</span>
          </div>
          <div className="chat-log" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg chat-msg--${m.role}`}>
                {m.greeting ? tx(GREETING) : m.content}
              </div>
            ))}
            {loading && <div className="chat-msg chat-msg--assistant muted">…</div>}
            <div ref={endRef} />
          </div>
          <form className="chat-form" onSubmit={send}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tr("Your question…", "Votre question…")}
              aria-label={tr("Your question", "Votre question")}
              maxLength={800}
            />
            <button type="submit" className="btn btn--ink btn--sm" disabled={loading || !input.trim()}>
              {tr("Send", "Envoyer")}
            </button>
          </form>
        </div>
      )}
      <button type="button" className="chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          {open ? (
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" />
          ) : (
            <path d="M2 3h12v8H6l-3 3v-3H2z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          )}
        </svg>
        {open ? tr("Close", "Fermer") : tr("Ask a question", "Poser une question")}
      </button>
    </>
  );
}
