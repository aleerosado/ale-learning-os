"use client";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export default function SignInForm() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email"|"code">("email");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(""); setPending(true);
    try {
      if (step === "email") {
        const result = await authClient.emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: "sign-in" });
        if (result.error) { setError("No pudimos enviar el código. Verifica tu correo autorizado o inténtalo más tarde."); return; }
        setStep("code");
      } else {
        const result = await authClient.signIn.emailOtp({ email: email.trim().toLowerCase(), otp: otp.trim() });
        if (result.error) { setError("El código es inválido o expiró. Solicita uno nuevo."); return; }
        window.location.assign("/dashboard");
      }
    } catch { setError("No pudimos conectar con la autenticación. Intenta nuevamente."); }
    finally { setPending(false); }
  }
  return <form onSubmit={submit} className="mt-6 space-y-4">
    {step === "email" ? <label className="block text-sm">Correo electrónico
      <input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5" />
    </label> : <>
      <p className="text-sm text-slate-300">Revisa tu bandeja de entrada o spam e introduce el código de un solo uso.</p>
      <label className="block text-sm">Código de verificación
        <input value={otp} onChange={e=>setOtp(e.target.value.replace(/[^0-9]/g,"").slice(0,6))} autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-3 text-center text-2xl tracking-[0.3em]" />
      </label>
      <button type="button" className="text-sm text-violet-300 underline" disabled={pending} onClick={()=>{setStep("email");setOtp("");setError("");}}>Cambiar correo o solicitar nuevo código</button>
    </>}
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    <button disabled={pending} type="submit" className="w-full rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-3 font-medium disabled:opacity-60">{pending ? "Procesando..." : step === "email" ? "Enviar código" : "Iniciar sesión"}</button>
  </form>;
}
