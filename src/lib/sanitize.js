// Minimal allow-list sanitizer for short rich text coming from Notion (event write-ups).
const ALLOWED = new Set(["br", "p", "b", "strong", "i", "em", "ul", "ol", "li", "a"]);

export function sanitizeHtml(html = "") {
  return String(html)
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (tag, name, attrs) => {
      const n = name.toLowerCase();
      if (!ALLOWED.has(n)) return "";
      if (tag.startsWith("</")) return `</${n}>`;
      if (n === "a") {
        const href = attrs.match(/href\s*=\s*"(https?:\/\/[^"]+)"/i)?.[1];
        return href ? `<a href="${href.replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">` : "<a>";
      }
      return n === "br" ? "<br/>" : `<${n}>`;
    });
}

export const stripTags = (html = "") => String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
