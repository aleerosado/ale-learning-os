import lessons from "../../../prisma/data/foundations-v1.json";
import CodeExample from "./code-example";

type Lesson = typeof lessons[number];
export function getFoundationsLesson(number: number, title: string) {
  return lessons.find(l => l.week === number && l.title === title);
}
export function FoundationsLesson({lesson,mode}:{lesson:Lesson;mode:"theory"|"practice"}) {
  return <section className="mb-5 rounded-2xl border border-[#55466f] bg-[#1b1e2e] p-5 sm:p-6">
    {mode==="theory"?<>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Teoría de la semana</h2><span className="rounded-full bg-[#302843] px-3 py-1 text-xs text-violet-200">10 min de lectura + reflexión</span></div>
      <p className="mt-3 text-sm text-slate-300"><b>Objetivo:</b> {lesson.goal}</p>
      <div className="mt-5 grid gap-3 md:grid-cols-2">{lesson.concepts.map(([title,body])=><article key={title} className="rounded-xl border border-[#373b51] bg-[#151827] p-4"><h3 className="font-semibold text-violet-200">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{body}</p></article>)}</div>
      <div className="mt-5 rounded-xl border border-[#373b51] p-4"><h3 className="font-semibold">Aplicación en biotecnología</h3><p className="mt-2 text-sm leading-6 text-slate-300">{lesson.case}</p></div>
      <div className="mt-4 rounded-xl border border-[#373b51] p-4"><h3 className="font-semibold">Lectura del domingo</h3><a href={lesson.reading.url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-violet-300 hover:underline">{lesson.reading.title} ↗</a><p className="mt-2 text-sm leading-6 text-slate-300">{lesson.reading.task}</p></div>
      <div className="mt-4 rounded-xl border border-[#373b51] p-4"><h3 className="font-semibold">Prompt engineering</h3><p className="mt-2 text-sm leading-6 text-slate-300">{lesson.prompt}</p></div>
    </>:<>
      <div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-bold">Notebook guiado · Semana {lesson.week}</h2><a href="https://colab.research.google.com/" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#b9a7ff] px-4 py-2 text-sm font-semibold text-[#181529]">Abrir Google Colab ↗</a></div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{lesson.exercise}</p>
      <p className="mt-2 text-xs text-slate-400">Copia el código inicial en un notebook de Python. Completa los TODO antes de consultar la solución. No se ejecuta código dentro de Ale Learning OS.</p>
      <div className="mt-4"><CodeExample code={lesson.starter} label="Código inicial"/></div>
      <details className="mt-4 rounded-xl border border-[#3e455c] p-4"><summary className="cursor-pointer font-medium text-violet-200">Ver solución orientativa</summary><p className="mt-3 text-sm text-slate-400">Ejecuta el código inicial y luego esta celda.</p><div className="mt-3"><CodeExample code={lesson.solution} label="Solución"/></div><p className="mt-3 text-sm leading-6 text-slate-300"><b>Resultado esperado:</b> {lesson.expected}</p></details>
      <p className="mt-4 text-sm text-slate-400">Completa también los laboratorios y la evaluación ampliada que aparecen debajo; registra tu evidencia en el formulario existente.</p>
    </>}
  </section>;
}
