import foundations from "../../../prisma/data/foundations-v1.json";
import deepLearning from "../../../prisma/data/deep-learning-v1.json";
import phase0 from "../../../prisma/data/transformers-prompts-v1.json";
import phase1 from "../../../prisma/data/llm-rag-agents-v1.json";
import phase2 from "../../../prisma/data/mlops-security-v1.json";
import phase3 from "../../../prisma/data/biotech-v1.json";
import phase4 from "../../../prisma/data/capstone-v1.json";
type Lesson = typeof foundations[number] & Partial<Pick<typeof phase0[number], "resources"|"dataset"|"certifications"|"extension">>;
const lessons: Lesson[] = [...foundations, ...deepLearning, ...phase0, ...phase1, ...phase2, ...phase3, ...phase4];
import CodeExample from "./code-example";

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
      {lesson.week>=9&&lesson.week<=16&&<div className="mt-4 rounded-xl border border-[#373b51] p-4">
        <h3 className="font-semibold">Ruta de recursos y certificación</h3>
        <p className="mt-2 text-sm text-slate-400">Elige un recurso principal por sesión; no necesitas completar los tres cursos en paralelo. Dedicación sugerida: 30–60 min del tema, además del laboratorio. Material principalmente en inglés.</p>
        <ul className="mt-3 space-y-3 text-sm">
          <li><span className="font-semibold text-emerald-300">Gratis · </span><a href={lesson.reading.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{lesson.reading.title} ↗</a><p className="text-slate-400">Documentación, material o paper de la semana; acceso libre, sin promesa de certificado.</p></li>
          <li><span className="font-semibold text-violet-200">Udemy · </span><a href="https://www.udemy.com/course/pytorch-for-deep-learning/" target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">PyTorch for Deep Learning Bootcamp ↗</a><p className="text-slate-400">De fundamentos a proyectos; comprueba si está incluido en tu suscripción. Certificado de finalización, no certificación profesional.</p></li>
          <li><span className="font-semibold text-violet-200">Alternativa de pago · </span><a href="https://www.coursera.org/specializations/deep-learning" target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">Deep Learning Specialization · DeepLearning.AI ↗</a><p className="text-slate-400">Nivel intermedio; consulta las opciones de acceso y certificado en Coursera.</p></li>
          <li><span className="font-semibold text-amber-200">Preparación profesional · </span><a href="https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-02/" target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">AWS Machine Learning Engineer – Associate: guía oficial ↗</a><p className="text-slate-400">Estos temas apoyan desarrollo y evaluación de modelos; el examen incluye servicios AWS, despliegue y operaciones que se estudian en fases posteriores. <a href="https://skillbuilder.aws/" target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">AWS Skill Builder ↗</a></p></li>
        </ul>
        {lesson.week===15&&<p className="mt-3 text-sm"><a href="https://arxiv.org/abs/1610.02391" target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">Lectura adicional: Grad-CAM ↗</a></p>}
        {[12,13,15].includes(lesson.week)&&<p className="mt-3 text-sm"><a href="https://www.cs.toronto.edu/~kriz/cifar.html" target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">Dataset CIFAR-10 ↗</a> · practica primero con el notebook sintético.</p>}
        {lesson.week===16&&<div className="mt-4 border-t border-[#373b51] pt-4"><h4 className="font-semibold">Entregable de Cervical AI</h4><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-300"><li>Registra fuente, condiciones y cita de SIPaKMeD.</li><li>Genera un manifiesto de imágenes, clases e IDs de origen verificables.</li><li>Separa train, validación y test por grupos; audita solapamientos y clases.</li><li>Compara baseline y CNN/transfer learning; reporta macro-F1, recall por clase y matriz de confusión.</li><li>Registra errores, limitaciones y versiones en research journal. No es un sistema validado para diagnóstico.</li></ol></div>}
      </div>}
      {lesson.resources&&lesson.dataset&&lesson.certifications&&<div className="mt-4 rounded-xl border border-[#373b51] p-4">
        <h3 className="font-semibold">Ruta de estudio y recursos</h3>
        <p className="mt-2 text-sm text-slate-400">Prioriza una opción por sesión (30–60 min sugeridos), no todo el catálogo. Material principalmente en inglés. Revisa el nivel y la duración total en la plataforma; Udemy depende de tu suscripción, Coursera puede requerir pago.</p>
        <ul className="mt-3 space-y-2 text-sm">{lesson.resources.map(r=><li key={r.url}><span className="font-semibold text-violet-200">{r.modality==="Udemy"?"Udemy · suscripción/pago":r.modality==="Premium"?"Alternativa de pago":r.modality.includes("Free")?"Gratis / documentación":r.modality} · </span><a href={r.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{r.title} ↗</a></li>)}</ul>
        <p className="mt-3 text-xs text-slate-400">Certificados de curso no equivalen a una certificación profesional.</p>
        <div className="mt-4 border-t border-[#373b51] pt-4"><h4 className="font-semibold">Datos de práctica</h4><p className="mt-2 text-sm text-slate-300">{lesson.dataset.url?<a href={lesson.dataset.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{lesson.dataset.title} ↗</a>:lesson.dataset.title}. Verifica condiciones de uso, fuente y versiones; el notebook guiado usa una muestra sintética o ilustrativa.</p></div>
        <div className="mt-4 border-t border-[#373b51] pt-4"><h4 className="font-semibold">Certificación y formación relacionada</h4>{lesson.certifications.map(c=><div key={c.title} className="mt-3 text-sm"><span className="text-amber-200">{c.kind} · </span><a href={c.url} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">{c.title} ↗</a><p><a href={c.prep} target="_blank" rel="noopener noreferrer" className="text-violet-300 hover:underline">Guía y preparación oficial ↗</a></p></div>)}<p className="mt-3 text-xs text-slate-400">Temas de preparación, no preguntas reales del examen; confirma versión, disponibilidad, tarifas y requisitos oficiales antes de inscribirte.</p></div>
      </div>}
      <div className="mt-4 rounded-xl border border-[#373b51] p-4"><h3 className="font-semibold">Prompt engineering</h3><p className="mt-2 text-sm leading-6 text-slate-300">{lesson.prompt}</p></div>
    </>:<>
      <div className="flex flex-wrap justify-between gap-3"><h2 className="text-xl font-bold">Notebook guiado · Semana {lesson.week}</h2><a href="https://colab.research.google.com/" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#b9a7ff] px-4 py-2 text-sm font-semibold text-[#181529]">Abrir Google Colab ↗</a></div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{lesson.exercise}</p>
      <p className="mt-2 text-xs text-slate-400">Copia el código inicial en un notebook de Python. Completa los TODO antes de consultar la solución. No se ejecuta código dentro de Ale Learning OS.</p>
      <div className="mt-4"><CodeExample code={lesson.starter} label="Código inicial"/></div>
      <details className="mt-4 rounded-xl border border-[#3e455c] p-4"><summary className="cursor-pointer font-medium text-violet-200">Ver solución orientativa</summary><p className="mt-3 text-sm text-slate-400">Ejecuta el código inicial y luego esta celda.</p><div className="mt-3"><CodeExample code={lesson.solution} label="Solución"/></div><p className="mt-3 text-sm leading-6 text-slate-300"><b>Resultado esperado:</b> {lesson.expected}</p></details>
      {lesson.extension&&<div className="mt-4 rounded-xl border border-[#373b51] p-4"><h3 className="font-semibold">Práctica con herramientas reales y entregable</h3><p className="mt-2 text-sm leading-6 text-slate-300">{lesson.extension}</p><p className="mt-2 text-xs text-slate-400">El notebook anterior enseña el mecanismo con datos locales y no ejecuta servicios externos ni demuestra resultados clínicos.</p></div>}
      <p className="mt-4 text-sm text-slate-400">Completa también los laboratorios y la evaluación ampliada que aparecen debajo; registra tu evidencia en el formulario existente.</p>
    </>}
  </section>;
}
