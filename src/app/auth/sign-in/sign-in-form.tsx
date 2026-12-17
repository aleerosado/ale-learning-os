"use client";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export default function SignInForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);
    try {
      const result = await authClient.signIn.email({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (result.error) {
        setError("No pudimos iniciar sesión. Revisa tus credenciales y la verificación de tu cuenta.");
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setError("No pudimos conectar con la autenticación. Intenta nuevamente.");
    } finally { setPending(false); }
  }
  return <form onSubmit={submit} className="mt-6 space-y-4">
    <label className="block text-sm">Correo electrónico
      <input name="email" type="email" autoComplete="email" required className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5" />
    </label>
    <label className="block text-sm">Contraseña
      <input name="password" type="password" autoComplete="current-password" required className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5" />
    </label>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    <button disabled={pending} type="submit" className="w-full rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-3 font-medium disabled:opacity-60">{pending ? "Ingresando..." : "Ingresar"}</button>
  </form>;
}
