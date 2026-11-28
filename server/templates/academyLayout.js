/* Shared shell for the MLAcademy emails (inline styles: email clients ignore <style>). */

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const C = {
  ink: "#0f172a",
  text: "#334155",
  muted: "#64748b",
  line: "#e2e8f0",
  soft: "#f8fafc",
  brand: "#4f46e5",
};

/** Key/value rows inside a soft box. rows: [[label, valueHtml], …] */
export function infoBox(title, rows, { tone = "neutral" } = {}) {
  const tones = {
    neutral: { bg: C.soft, border: C.line, title: C.ink },
    brand: { bg: "#eef2ff", border: "#c7d2fe", title: "#3730a3" },
    success: { bg: "#f0fdf4", border: "#86efac", title: "#166534" },
  };
  const t = tones[tone] || tones.neutral;
  return `
              <div style="background-color:${t.bg};border:1px solid ${t.border};border-radius:12px;padding:18px 20px;margin:0 0 24px;">
                ${title ? `<p style="margin:0 0 10px;font-weight:800;color:${t.title};font-size:14px;">${title}</p>` : ""}
                <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:${C.text};">
                  ${rows
                    .map(
                      ([k, v]) =>
                        `<tr><td style="padding:5px 0;width:150px;font-weight:600;vertical-align:top;">${k}</td><td style="padding:5px 0;color:${C.ink};">${v}</td></tr>`
                    )
                    .join("")}
                </table>
              </div>`;
}

export const p = (html) => `<p style="margin:0 0 16px;font-size:15px;color:${C.text};line-height:1.7;">${html}</p>`;

export function button(href, label, color = C.brand) {
  return `<a href="${href}" target="_blank" style="display:inline-block;background-color:${color};color:#ffffff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px;">${label}</a>`;
}

export function signature(contact) {
  return `
              <div style="border-top:1px solid ${C.line};padding-top:20px;margin-top:8px;">
                <p style="margin:0 0 4px;font-weight:700;color:${C.ink};font-size:14px;">Dona Eric KOULODJI</p>
                <p style="margin:0 0 12px;color:${C.muted};font-size:13px;">MLAcademy &amp; DTech-Africa</p>
                <p style="margin:0;color:${C.muted};font-size:13px;line-height:1.5;">
                  Une question ? Écrivez-nous à
                  <a href="mailto:${contact}" style="color:${C.brand};text-decoration:none;font-weight:600;">${contact}</a>
                </p>
              </div>`;
}

export function layout({ title, kicker = "MLAcademy", heading, subheading = "", badge = "", body, footer }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0f172a;padding:40px 15px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);padding:40px 36px;text-align:center;">
            <p style="margin:0 0 6px;color:rgba(255,255,255,0.85);font-size:12px;text-transform:uppercase;letter-spacing:2.5px;font-weight:700;">${kicker}</p>
            <h1 style="margin:0;color:#ffffff;font-size:25px;line-height:1.3;font-weight:800;">${heading}</h1>
            ${subheading ? `<p style="margin:10px 0 0;color:rgba(255,255,255,0.9);font-size:15px;line-height:1.5;">${subheading}</p>` : ""}
            ${badge ? `<div style="display:inline-block;margin-top:18px;padding:8px 20px;background:rgba(255,255,255,0.2);border-radius:100px;color:#ffffff;font-size:13px;font-weight:700;">${badge}</div>` : ""}
          </td>
        </tr>
        <tr><td style="padding:32px 36px 36px;">${body}</td></tr>
        <tr>
          <td style="padding:18px 36px;background-color:${C.soft};border-top:1px solid ${C.line};text-align:center;">
            <p style="margin:0 0 6px;color:#94a3b8;font-size:12px;">${footer || "Vous recevez cet email suite à votre pré-inscription à MLAcademy."}</p>
            <p style="margin:0;color:${C.muted};font-size:12px;">
              LinkedIn : <a href="https://www.linkedin.com/company/dtech-africa" style="color:#0a66c2;text-decoration:none;">DTech-Africa</a> ·
              YouTube : <a href="https://www.youtube.com/@mlacademie" style="color:#ff0000;text-decoration:none;">@mlacademie</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
