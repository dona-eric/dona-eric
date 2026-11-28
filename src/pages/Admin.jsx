import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { request } from "../api/apiClient";
import "../styles/Admin.css";

/*
  MLAcademy admin dashboard — only usable with ADMIN_TOKEN (server env var).
  The token is kept in sessionStorage (or localStorage if "remember this device").
*/

const KEY = "mlacademy_admin_token";
const readToken = () => {
  try {
    return sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
};
const saveToken = (t, remember) => {
  try {
    sessionStorage.setItem(KEY, t);
    if (remember) localStorage.setItem(KEY, t);
  } catch {
    /* storage unavailable */
  }
};
const clearToken = () => {
  try {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

const api = (token, path, method = "GET", body = null) =>
  request(`admin/${path}`, method, body, { "x-admin-token": token });

const STATUS = {
  welcome: { sent: ["ok", "Envoyée"], failed: ["ko", "Échec"] },
  invite: {
    meet_invite_sent: ["ok", "Envoyée"],
    meet_invite_failed: ["ko", "Échec"],
    meet_invite_pending: ["wait", "En attente"],
  },
  seat: { seat_sent: ["ok", "Confirmée"], seat_failed: ["ko", "Échec"] },
};

function Pill({ kind, value }) {
  const [tone, label] = STATUS[kind][value] || ["none", "—"];
  return <span className={`adm-pill adm-pill--${tone}`}>{label}</span>;
}

const fmtDate = (s) => {
  if (!s) return "—";
  const d = new Date(String(s).replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime())
    ? s
    : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Porto-Novo" });
};

function toCsv(rows) {
  const cols = ["id", "first_name", "last_name", "email", "country", "profession", "current_level", "objective", "motivation", "registered_at", "welcome", "invite", "seat"];
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(";"), ...rows.map((r) => cols.map((c) => cell(r[c])).join(";"))].join("\n");
}

/* ─────────── Login ─────────── */
function Login({ onLogin, error, loading }) {
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(false);
  return (
    <form
      className="adm-login"
      onSubmit={(e) => {
        e.preventDefault();
        if (token.trim()) onLogin(token.trim(), remember);
      }}
    >
      <span className="q-label">MLAcademy · Admin</span>
      <h1>Espace administrateur</h1>
      <p>Accès réservé. Saisissez le jeton administrateur (variable ADMIN_TOKEN du serveur).</p>
      <label className="adm-field">
        <span>Jeton administrateur</span>
        <input type="password" autoComplete="current-password" value={token} onChange={(e) => setToken(e.target.value)} autoFocus />
      </label>
      <label className="adm-check">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Se souvenir de cet appareil
      </label>
      {error && <div className="adm-error" role="alert">{error}</div>}
      <button className="q-btn q-btn--accent" disabled={loading || !token.trim()}>
        {loading ? "Vérification…" : "Se connecter"}
      </button>
    </form>
  );
}

/* ─────────── Seat confirmation dialog ─────────── */
function SeatDialog({ reg, onClose, onConfirm, busy }) {
  const [discount, setDiscount] = useState("");
  const [payment, setPayment] = useState("");
  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} data-lenis-prevent>
        <h2>Confirmer la place</h2>
        <p>
          Envoie l'email « Votre place est confirmée » à <strong>{reg.first_name} {reg.last_name}</strong> ({reg.email}).
        </p>
        <label className="adm-field">
          <span>Réduction accordée (facultatif)</span>
          <input placeholder="ex. 30 %" value={discount} onChange={(e) => setDiscount(e.target.value)} maxLength={40} />
        </label>
        <label className="adm-field">
          <span>Instructions de paiement (facultatif)</span>
          <textarea
            rows={4}
            placeholder="Laisser vide : « notre équipe vous transmet les instructions de paiement sous 48 h »"
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            maxLength={1500}
          />
        </label>
        <div className="adm-dialog-actions">
          <button className="q-btn" type="button" onClick={onClose} disabled={busy}>Annuler</button>
          <button
            className="q-btn q-btn--accent"
            type="button"
            disabled={busy}
            onClick={() => onConfirm({ discount: discount.trim() || undefined, paymentInstructions: payment.trim() || undefined })}
          >
            {busy ? "Envoi…" : "Envoyer la confirmation"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────── Dashboard ─────────── */
export default function Admin() {
  const [token, setToken] = useState(readToken);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [seatFor, setSeatFor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null);
  const [q, setQ] = useState("");

  const load = useCallback(async (t = token) => {
    if (!t) return;
    setLoading(true);
    setError("");
    try {
      setData(await api(t, "academy/registrations"));
    } catch (err) {
      if (err.status === 401 || err.status === 503) {
        clearToken();
        setToken("");
        setData(null);
      }
      setError(err.status === 401 ? "Jeton invalide." : err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) load(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (t, remember) => {
    setLoading(true);
    setError("");
    try {
      const res = await api(t, "academy/registrations");
      saveToken(t, remember);
      setToken(t);
      setData(res);
    } catch (err) {
      setError(err.status === 401 ? "Jeton invalide." : err.status === 503 ? "ADMIN_TOKEN n'est pas configuré sur le serveur." : err.message);
    } finally {
      setLoading(false);
    }
  };

  const run = async (label, fn) => {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const res = await fn();
      setNotice(label(res));
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const regs = useMemo(() => data?.registrations || [], [data]);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return regs;
    return regs.filter((r) => [r.first_name, r.last_name, r.email, r.country, r.profession, r.objective].join(" ").toLowerCase().includes(s));
  }, [regs, q]);

  if (!token || !data) {
    return (
      <div className="adm">
        <Helmet>
          <title>Admin — MLAcademy</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="q-container">
          {token && loading ? <p className="adm-loading">Chargement…</p> : <Login onLogin={login} error={error} loading={loading} />}
        </div>
      </div>
    );
  }

  const c = data.cohort;
  const deadline = new Date(c.deadline);
  const daysLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 86400000));
  const count = (k, v) => regs.filter((r) => r[k] === v).length;
  const kpis = [
    { v: `${regs.length}/${c.seats}`, l: "Pré-inscrits / places" },
    { v: count("welcome", "sent"), l: "Bienvenue envoyée", warn: count("welcome", "sent") < regs.length },
    { v: count("invite", "meet_invite_sent"), l: "Invitation entretien" },
    { v: count("seat", "seat_sent"), l: "Places confirmées" },
    { v: daysLeft, l: `Jours avant clôture (${deadline.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })})` },
  ];
  const pendingInvites = regs.filter((r) => r.welcome === "sent" && r.invite !== "meet_invite_sent").length;
  const failedWelcome = regs.filter((r) => r.welcome !== "sent").length;

  const exportCsv = () => {
    const blob = new Blob(["﻿" + toCsv(regs)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mlacademy-inscrits-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="adm">
      <Helmet>
        <title>Admin — MLAcademy</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="q-container">
        <header className="adm-head">
          <div>
            <span className="q-label">MLAcademy · {c.name}</span>
            <h1>Tableau de bord</h1>
          </div>
          <div className="adm-head-actions">
            <button className="q-btn q-btn--sm" onClick={() => load()} disabled={loading}>{loading ? "…" : "Actualiser"}</button>
            <button className="q-btn q-btn--sm" onClick={exportCsv}>Export CSV</button>
            <button className="q-btn q-btn--sm" onClick={() => { clearToken(); setToken(""); setData(null); }}>Déconnexion</button>
          </div>
        </header>

        <section className="adm-kpis">
          {kpis.map((k) => (
            <div key={k.l} className={`adm-kpi ${k.warn ? "is-warn" : ""}`}>
              <span className="adm-kpi-v">{k.v}</span>
              <span className="adm-kpi-l">{k.l}</span>
            </div>
          ))}
        </section>

        <section className="adm-panel">
          <div>
            <h2>Entretiens de profil</h2>
            {data.upcomingSlots.length ? (
              <p>Prochains créneaux proposés : {data.upcomingSlots.map((s) => `${s.label} à ${s.time}`).join(" · ")}</p>
            ) : (
              <p className="adm-warn">Aucun créneau à venir avec lien Meet : les nouvelles invitations sont mises en attente. Ajoutez des créneaux dans server/config/academy.js et ACADEMY_MEET_URL sur Render.</p>
            )}
          </div>
          <div className="adm-panel-actions">
            <button
              className="q-btn q-btn--sm"
              disabled={busy || !pendingInvites || !data.upcomingSlots.length}
              onClick={() => run((r) => `Invitations : ${r.sent} envoyée(s), ${r.failed} échec(s).`, () => api(token, "academy/send-invites", "POST"))}
            >
              Envoyer les invitations en attente ({pendingInvites})
            </button>
            <button
              className="q-btn q-btn--sm"
              disabled={busy || !failedWelcome}
              onClick={() => run((r) => `Bienvenue : ${r.report.academy.sent} envoyé(s), ${r.report.academy.failed} échec(s).`, () => api(token, "resend-emails", "POST"))}
            >
              Renvoyer les bienvenues non reçues ({failedWelcome})
            </button>
          </div>
        </section>

        {notice && <div className="adm-notice" role="status">{notice}</div>}
        {error && <div className="adm-error" role="alert">{error}</div>}

        <div className="adm-toolbar">
          <input className="adm-search" placeholder="Rechercher un nom, un email, un pays…" value={q} onChange={(e) => setQ(e.target.value)} />
          <span className="q-label">{filtered.length} inscrit(s)</span>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th><th>Inscrit</th><th>Profil</th><th>Inscrit le</th>
                <th>Bienvenue</th><th>Invitation</th><th>Place</th><th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <React.Fragment key={r.id}>
                  <tr className={open === r.id ? "is-open" : ""}>
                    <td className="adm-mono">{r.id}</td>
                    <td>
                      <button className="adm-name" onClick={() => setOpen(open === r.id ? null : r.id)}>
                        {r.first_name} {r.last_name}
                      </button>
                      <a className="adm-email" href={`mailto:${r.email}`}>{r.email}</a>
                    </td>
                    <td>
                      <span>{r.profession} · {r.country}</span>
                      <small>{r.objective}</small>
                    </td>
                    <td className="adm-mono">{fmtDate(r.registered_at)}</td>
                    <td><Pill kind="welcome" value={r.welcome} /></td>
                    <td><Pill kind="invite" value={r.invite} /></td>
                    <td><Pill kind="seat" value={r.seat} /></td>
                    <td>
                      <button
                        className={`q-btn q-btn--sm ${r.seat === "seat_sent" ? "" : "q-btn--accent"}`}
                        disabled={busy || r.seat === "seat_sent"}
                        onClick={() => setSeatFor(r)}
                      >
                        {r.seat === "seat_sent" ? "Confirmée" : "Confirmer la place"}
                      </button>
                    </td>
                  </tr>
                  {open === r.id && (
                    <tr className="adm-detail">
                      <td />
                      <td colSpan={7}>
                        <dl>
                          <div><dt>Niveau</dt><dd>{r.current_level}</dd></div>
                          <div><dt>Objectif</dt><dd>{r.objective}</dd></div>
                          <div><dt>Motivation</dt><dd>{r.motivation || "—"}</dd></div>
                        </dl>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {!filtered.length && (
                <tr><td colSpan={8} className="adm-empty">Aucun inscrit.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {seatFor && (
        <SeatDialog
          reg={seatFor}
          busy={busy}
          onClose={() => setSeatFor(null)}
          onConfirm={(opts) =>
            run(
              (res) => `Place confirmée : email envoyé à ${res.to}.`,
              async () => {
                const res = await api(token, `academy/${seatFor.id}/confirm-seat`, "POST", opts);
                setSeatFor(null);
                return res;
              }
            )
          }
        />
      )}
    </div>
  );
}
