"use client";

import { useCallback, useState } from "react";
import { PORTRAIT } from "@/lib/site";

/* The author's photo. Shows a placeholder while public/eric-donerick.jpg is missing. */
export default function Portrait({ alt, priority = false }) {
  const [failed, setFailed] = useState(false);
  // The image may fail before hydration attaches onError: check its state once it mounts.
  const ref = useCallback((img) => {
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return (
    <div className="plate-frame">
      {failed ? (
        <span className="plate-empty" aria-hidden="true">ψ</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- plain img so a missing file can fall back
        <img
          ref={ref}
          src={PORTRAIT}
          alt={alt}
          width="800"
          height="1000"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
