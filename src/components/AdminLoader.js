"use client";

import dynamic from "next/dynamic";

// The dashboard reads its token from browser storage, so it only renders in the browser.
const AdminApp = dynamic(() => import("./AdminApp"), { ssr: false, loading: () => <p className="wrap empty">Chargement…</p> });

export default function AdminLoader() {
  return <AdminApp />;
}
