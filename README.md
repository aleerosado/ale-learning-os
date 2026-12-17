# Ale Learning OS

Plataforma de aprendizaje personal: roadmap de IA Engineering, Prompt Engineering y Biotecnología (maqueta v5, 52 semanas).

## Sprint 1 — entorno de desarrollo

- Next.js 16.1.1, TypeScript, Tailwind CSS 4, Prisma 7.2 y Neon PostgreSQL.
- Rama GitHub: `develop`. Vercel: Preview del equipo `ariwa-team`.
- Neon: proyecto `polished-flower-89693696`, rama `development` (`br-dark-mud-avalidff`), base `neondb`.
- CLI, build y runners de seed siguen bloqueados en production. La inicialización puntual de production fue autorizada por la propietaria; no repetirla automáticamente. No compartir cadenas de conexión ni secretos.

## Desarrollo local

Requiere Node.js 22.12+ y npm.

```bash
npm ci
npm run db:validate
npm run db:generate
npm run typecheck
npm run build
npm run dev
```

Configura `DATABASE_URL` exclusivamente con la conexión de Neon development en un archivo local excluido de Git. Para autenticación, añade `NEON_AUTH_BASE_URL` del mismo branch y `NEON_AUTH_COOKIE_SECRET` (secreto aleatorio de al menos 32 caracteres). En Vercel se mantienen como secretos del Preview específico de `develop`. El build normal **no** ejecuta migraciones ni seed.

## Base de datos

- Migración inicial: `prisma/migrations/20261215000000_initial/migration.sql`.
- Fuente curricular: `prisma/data/roadmap-v5.json`; seed: `prisma/seed.ts`.
- Validación ejecutada en development: 33 tablas de aplicación, 52 semanas y 1.260 registros curriculares.
- Equivalencia de schema: `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` (exit 0).
- Baseline: `prisma migrate resolve --applied 20261215000000_initial` registrado con checksum correcto; `prisma migrate status` exitoso.
- `prisma db seed` ejecutado sobre development: las huellas y conteos de 17 tablas curriculares permanecieron iguales. El seed rechaza endpoints no autorizados.
- La reconciliación fue una tarea puntual protegida por entorno, rama, commit y checksum; su activación y hook de build fueron retirados. No repetir el baseline en un entorno nuevo: allí corresponde un flujo de migración revisado contra la rama de development autorizada.

## Verificación

- [Preview develop](https://ale-learning-os-git-develop-ariwa-team.vercel.app/)
- [Health check](https://ale-learning-os-git-develop-ariwa-team.vercel.app/api/health): devuelve `status: ok`, `database: development`, `weeks: 52`.
- [GitHub Actions](https://github.com/aleerosado/ale-learning-os/actions)
- [Neon Auth / login](https://ale-learning-os-git-develop-ariwa-team.vercel.app/auth/sign-in): registro público deshabilitado, dashboard y API de identidad protegidos.
- La validación positiva de inicio/cierre y persistencia de sesión requiere una cuenta privada autorizada.


## Sprint 2.2 — Fundamentos de ML (semanas 1–8)

- `prisma/data/foundations-v1.json`: teoría, aplicación biotech, lectura, prompt y notebook guiado de ocho semanas. Las soluciones se ejecutan en Python/Colab, no en el servidor web.
- `prisma/data/foundations-v1.sql`: extensión curricular idempotente; 8 evaluaciones independientes de 10 preguntas, 8 lecturas vinculadas y XP único por pregunta. Conserva los quizzes originales y el progreso.
- En una base development ya inicializada: `npm run db:seed:foundations` (endpoint bloqueado a Neon development; nunca desde el build normal). El seed v5 existente se conserva.
- La evaluación ampliada exige 80% para aprobar y otorga 10 XP por respuesta correcta, una vez por pregunta por inscripción.

## Sprint 2.3 — Deep Learning y visión (semanas 9–16)

- Lecciones ampliadas con teoría, notebooks guiados, documentación gratuita, Udemy/Coursera, preparación AWS y entregable Cervical AI. Mantiene el catálogo original y añade recursos específicos sin duplicar Stanford/MONAI.
- `prisma/data/deep-learning-v1.sql`: 8 quizzes de 10 preguntas, 7 nuevos recursos, enlaces y lectura dominical. Ejecutar únicamente en development inicializado: `npm run db:seed:deep-learning`. Usa el mismo runner protegido de fundamentos; no forma parte del build.
- Notebooks 9–15: ejemplos sintéticos PyTorch, preparados para Colab; semana 16: scikit-learn, partición por grupos y baseline sintético. No representan resultados clínicos reales.
- La guía de certificación AWS es material de preparación, no un examen completo. Precios y disponibilidad de cursos dependen de la cuenta del estudiante.

## Producción — autenticación privada

- Rama `main`, Vercel Production, Neon proyecto `polished-flower-89693696`, rama `production` (`br-holy-mountain-avnzwx6z`).
- Configurar exclusivamente en Production los secretos `ALE_PRODUCTION_DATABASE_URL`, `ALE_PRODUCTION_AUTH_BASE_URL` y `ALE_PRODUCTION_AUTH_COOKIE_SECRET`. Ninguno tiene fallback a Preview, development, ni a la integración Prisma Postgres. El runtime exige la rama Git `main` y los endpoints de production aprobados.
- Auth privada por OTP. El registro público continúa bloqueado tanto en Neon Auth como en la API de aplicación. El perfil e inscripción se aprovisionan de forma privada y separada; no se copian sesiones, progreso ni credenciales de development.
- Migración inicial aplicada una sola vez mediante SQL revisado y registro de checksum; el catálogo curricular se copió únicamente desde tablas de aprendizaje, no de usuarios. El build y todos los comandos de migración/seed habituales conservan sus restricciones de development.
- Para operación de correo de producción configurar SMTP propio según el checklist de Neon. No confundir prueba de OTP con validación de entrega fiable en producción.

## Sprint 2.4–2.8 — semanas 17–52

- Cinco bloques ampliados: Transformers y prompts; LLM/RAG/agentes; MLOps y seguridad; IA y biotecnología; investigación y capstone. Incluyen 36 notebooks locales, recursos gratuitos y de pago, datasets, guías profesionales y entregables reales. Los notebooks sintéticos no implican que servicios externos hayan sido ejecutados ni que un modelo tenga validación clínica.
- 360 preguntas adicionales (10 por semana); quizzes con aprobación al 80% y 10 XP por acierto único. Se conservan 52 preguntas originales y 160 ampliadas de semanas 1–16.
- `npm run db:seed:remaining`: solo development, endpoint verificado, cinco SQL idempotentes en una transacción. El build y los comandos rutinarios no escriben production. Cualquier promoción curricular posterior requiere una carga revisada y separada de secretos/progreso.
