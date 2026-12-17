"use client";
import {useState} from "react";
export default function CodeExample({code,label}:{code:string;label:string}) {
  const [status,setStatus]=useState("");
  async function copy(){try{await navigator.clipboard.writeText(code);setStatus("Copiado");}catch{setStatus("Selecciona y copia el código manualmente.");}}
  return <div className="overflow-hidden rounded-xl border border-[#3e455c] bg-[#10131f]"><div className="flex items-center justify-between gap-3 border-b border-[#3e455c] px-4 py-2"><span className="text-xs font-medium text-slate-300">{label} · Python</span><button type="button" onClick={copy} className="rounded-lg border border-[#4b5065] px-3 py-1.5 text-xs text-violet-200 hover:border-violet-300">Copiar</button></div><pre tabIndex={0} className="overflow-x-auto p-4 text-xs leading-6 text-slate-200 sm:text-sm"><code>{code}</code></pre>{status&&<p role="status" className="px-4 pb-3 text-xs text-violet-200">{status}</p>}</div>;
}
