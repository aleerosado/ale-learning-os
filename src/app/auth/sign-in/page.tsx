import Link from "next/link";
import { redirect } from "next/navigation";
import { getDevelopmentAuth } from "@/lib/auth/server";
import SignInForm from "./sign-in-form";

export const dynamic = "force-dynamic";
export default async function SignInPage() {
  const auth = getDevelopmentAuth();
  if (auth) {
    const { data } = await auth.getSession().catch(() => ({ data: null }));
    if (data?.user) redirect("/dashboard");
  }
  return <main className="min-h-screen flex items-center justify-center p-6">
    <section className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-7 shadow-xl">
      <Link href="/" className="text-sm text-violet-300">Ale Learning OS</Link>
      <h1 className="mt-3 text-3xl font-semibold">Iniciar sesión</h1>
      <p className="mt-2 text-sm text-slate-400">Acceso privado a tu espacio de aprendizaje.</p>
      {auth ? <SignInForm /> : <p role="status" className="mt-6 rounded-lg bg-slate-800 p-4 text-slate-300">La autenticación aún no está configurada en este entorno.</p>}
    </section>
  </main>;
}
