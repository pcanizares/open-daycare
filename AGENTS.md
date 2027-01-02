<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Project

- Next.js 16.5.3 App Router app (single package). Package manager: npm (`package-lock.json`).
- TypeScript is strict (`tsconfig.json`, `noEmit`); path alias `@/*` maps to the repo root.
- Tailwind CSS v4 is wired via `@import "tailwindcss"` in `app/globals.css` and `@tailwindcss/turbopack` in `next.config.ts`.

## Commands

- `npm run dev` — start Next dev server (also maintains the managed Next.js blocks above).
- `npm run build` — production build.
- `npm run start` — serve production build.
- `npm run lint` — ESLint (`eslint-config-next` core-web-vitals + TypeScript).
- `npx tsc --noEmit` — typecheck (no `typecheck` script).
- No test runner/script is configured.

## Structure

- `app/` is the app entry surface: `layout.tsx` (root layout, Geist fonts/metadata), `page.tsx` (home route), `globals.css`, `favicon.ico`.
- `public/` contains static assets.
- `references/pantallas/` contains static HTML mockups and `references/screenshots/` contains design screenshots; treat as design reference, not application code.

## Repo-specific notes

- `next.config.ts` enables `experimental.agentFeedback`, `cacheComponents`, and `partialPrefetching`; account for these when changing routing/data-fetching behavior.
- Spec workflow skills live in `.agents/skills/spec` and `.agents/skills/spec-impl`; specs go in `specs/`. Any spec related to the database (schema, migrations, RLS, SQL functions, seeds, etc.) must be created in `specs/database/`. Follow the skill/config rules before creating or implementing specs.
- Playwright MCP is configured in `opencode.json` (`npx @playwright/mcp@latest`). Store Playwright screenshots/artifacts in `.playwright-mcp/` (gitignored).
- Use Context7 for up-to-date Next.js/framework/library docs before writing library-specific code or API/config guidance.

## MCPs

- Playwright: screenshots y cualquier artefacto relacionado deben guardarse en `.playwright-mcp/` (configurado en `opencode.json`).
- Context7: usar para obtener documentación actualizada de frameworks/librerías antes de escribir código o configuración dependiente de APIs.
- Supabase: MCP disponible en el entorno (Code Mode, `tools.supabase`). Usarlo para inspeccionar esquema/datos, ejecutar SQL, revisar logs/advisors, migraciones y operaciones del proyecto. No exponer `service_role`/secret keys en cliente; preferir publishable/anon según corresponda y seguir las reglas de seguridad de Supabase.

## Supabase

- Este proyecto usa Supabase como backend (DB/Auth/Storage/etc.). La referencia de esquema objetivo está en `../07-DB-Schema` (ver `references.docs` en `opencode.json`); tratarla como referencia de diseño, no como estado garantizado de la base de datos.
- Antes de trabajar con Supabase, cargar la skill `supabase`. Para cualquier cambio SQL/Postgres (tablas, columnas, tipos, migraciones, RLS, índices, funciones, triggers, queries), cargar también `supabase-postgres-best-practices`.
- **Migraciones obligatorias:** cada vez que se manipule la base de datos (crear/alterar/eliminar tablas, columnas, tipos, índices, constraints, policies, funciones, triggers, vistas, seeds/datos, etc.), hacerlo mediante una migración versionada. Aplicar el cambio con MCP `apply_migration` (nombre descriptivo) y guardar una copia local en `supabase/migrations/<version>_<name>.sql` con el mismo contenido/orden. No hacer cambios de esquema o datos con SQL ad-hoc sin migración. Mantener alineados el historial remoto de Supabase y los archivos locales.
- Antes de cambios de esquema, inspeccionar tablas/estructura actual y revisar advisors/logs cuando aplique. Nunca ejecutar comandos de SO desde SQL.
- Aplicar prácticas de seguridad: RLS en tablas expuestas, políticas con modelo de acceso real, no usar `user_metadata` para autorización, cuidar vistas/funciones `SECURITY DEFINER`, y validar cambios con consultas/pruebas.

## Spec Driven Development - Skills

- `/spec`: crear especificaciones (`.agents/skills/spec`).
- `/spec-impl`: implementar especificaciones (`.agents/skills/spec-impl`).
- `/spec-verify`: verificar criterios de aceptación de specs; marca checks aprobados/fallidos, usa Context7 para validar recomendaciones de Next.js y Playwright MCP para verificar pantallas (`.agents/skills/spec-verify`).
- `supabase`: guía operativa para tareas de Supabase (CLI/MCP, migraciones, seguridad, debugging, docs). Instalada en `.agents/skills/supabase`.
- `supabase-postgres-best-practices`: mejores prácticas de Postgres para diseño, SQL, RLS, performance y diagnóstico. Instalada en `.agents/skills/supabase-postgres-best-practices`.

## Verificación de specs

- `verify-spec` — Ejecuta el agente spec-verify para revisar los criterios de aceptación de una spec (se invoca como habilidad/sistema `/spec-verify`). Úsalo tras implementar una spec para confirmar que todos los checks de aceptación están cubiertos y verificados.

## Reglas de código

- Usar código limpio, nombres, funciones, variables, etc. en inglés.
