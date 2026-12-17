import { redirect } from "next/navigation";
import { getDevelopmentAuth } from "@/lib/auth/server";
import SignOut from "./sign-out";
export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const auth = getDevelopmentAuth();
  if (!auth) redirect("/auth/sign-in");
  const { data } = await auth.getSession().catch(() => ({ data: null }));
  if (!data?.user) redirect("/auth/sign-in");
  return <main className="mx-auto max-w-5xl p-8">
    <header className="flex flex-wrap justify-between items-center gap-4"><div><p className="text-sm text-violet-300">Ale Learning OS</p><h1 className="mt-2 text-3xl font-semibold">Hola, {data.user.name || "estudiante"}</h1></div><SignOut /></header>
    <section className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6"><h2 className="text-xl font-medium">Learning Path</h2><p className="mt-2 text-slate-400">Sesión autenticada. Tu progreso estará disponible desde aquí.</p></section>
  </main>;
}
