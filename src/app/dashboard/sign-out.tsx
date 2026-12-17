"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
export default function SignOut() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  async function signOut() {
    setPending(true); setError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) throw Error("Sign-out rejected");
      window.location.replace("/auth/sign-in");
    } catch { setError(true); setPending(false); }
  }
  return <div><button onClick={signOut} disabled={pending} className="rounded-lg border border-slate-600 px-4 py-2 text-sm disabled:opacity-60">{pending ? "Cerrando..." : "Cerrar sesión"}</button>{error && <p role="alert" className="text-sm text-red-300 mt-2">No se pudo cerrar la sesión. Intenta nuevamente.</p>}</div>;
}
