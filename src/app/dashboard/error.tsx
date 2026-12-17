"use client";
export default function DashboardError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-lg p-8 text-slate-100"><h1 className="text-2xl font-semibold">No se pudo cargar tu espacio</h1><p className="mt-3 text-slate-400">No se han mostrado detalles de conexión. Intenta nuevamente o vuelve a iniciar sesión.</p><button onClick={reset} className="mt-5 rounded-lg bg-violet-500 px-4 py-3 font-semibold">Reintentar</button></main>;
}
