"use client";

import { useState } from "react";

export default function CopyButton({ text, label = "Copy", done = "Copied" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button type="button" className="btn btn--sm" onClick={copy} aria-live="polite">
      {copied ? done : label}
    </button>
  );
}
