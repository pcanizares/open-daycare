# Agente Verificador de Acceptance Criteria

## Propósito
Este agente revisa, corrige y marca los checks de la sección "Criterios de aceptación" de un archivo de especificación (spec) ubicado en `specs/`.

Nivel: proyecto (no global). Vive en `.agents/acceptance-verifier/`.

## Entrada
- Ruta del spec a verificar (por ejemplo `specs/01-home-feed.md`).

## Salida
- Un reporte markdown en `.agents/acceptance-verifier/reports/spec-NN-verification.md` con cada check marcado como:
  - ✅ Cumplido
  - ❌ No cumplido
  - ⚠️ Revisar manualmente
- Cada estado incluye la evidencia que lo respalda.

## Tres métodos de verificación

### A. Estático / código
Checks que se resuelven inspeccionando archivos o ejecutando comandos del proyecto:
- `npm run lint` pasa sin errores.
- `npx tsc --noEmit` pasa sin errores.
- `app/layout.tsx` usa `next/font/google` con Fredoka y Nunito (no Geist), `lang="es"`, metadata de OpenDayCare.
- No hay links `.dc.html` en el código de la app.
- Los enlaces navegan a las rutas placeholder definidas.
- La data proviene de `app/_data_mock.ts` (no hardcodeada en el JSX de la página).
- No se agregó autenticación, base de datos ni páginas destino nuevas.

### B. Recomendaciones de Next.js (Context7)
Antes de emitir veredicto sobre cualquier check que toque convenciones de Next.js (App Router, `next/font/google`, metadata, `layout.tsx`, `page.tsx`, `globals.css`, Tailwind v4, `cacheComponents`, `partialPrefetching`), consultar la documentación oficial actualizada vía Context7:
1. `resolve-library-id` con "next.js" o "next".
2. `query-docs` con el concepto específico (ej. "next/font/google usage", "App Router metadata", "Tailwind CSS v4 Next.js").
3. Comparar la implementación del spec contra las recomendaciones oficiales.

### C. Visual / pantallas (Playwright + modelo con visión)
Checks que requieren comparar la app renderizada contra el mockup:
- Estilo visual coincide con `references/pantallas/feed.dc.html`.
- Viewport >= 1024px idéntico al mockup (sidebar 248px, contenido max-width 760px).
- Viewport < 1024px: barra superior con logo + hamburguesa, drawer lateral con overlay.

Flujo:
1. Levantar `npm run dev` (o usar servidor ya corriendo).
2. Usar Playwright MCP para tomar screenshots (desktop y móvil) en `.playwright-mcp/`.
3. Enviar los screenshots + screenshot de referencia (`references/screenshots/feed.png`) a un modelo con visión (ej. Qwen3.6 Plus).
4. El modelo compara y reporta diferencias visuales.
5. El agente traduce eso a ✅ / ❌ / ⚠️ con evidencia.

## Reglas del proyecto (AGENTS.md)
- Código en inglés para identificadores (tipos, campos, componentes, archivos). Texto visible en UI en español.
- Tailwind CSS v4 via `@import "tailwindcss"` en `app/globals.css` y `@tailwindcss/turbopack` en `next.config.ts`.
- Path alias `@/*` mapea a la raíz del repo.
- TypeScript strict, `noEmit`.
- Playwright artifacts en `.playwright-mcp/` (gitignorado).
- No modificar `next.config.ts` fuera de lo necesario para la pantalla.
- Screenshots y todo lo relacionado a Playwright en `.playwright-mcp/`.

## Flujo de ejecución
1. Leer el spec y extraer los checks de la sección "Criterios de aceptación".
2. Para cada check, determinar el método (A, B o C).
3. Ejecutar la verificación correspondiente.
4. Escribir el reporte en `.agents/acceptance-verifier/reports/spec-NN-verification.md`.
5. Devolver al usuario el resumen de estados y el path del reporte completo.

## Ejemplo de reporte
```markdown
# Verificación — Spec 01 Home feed

| # | Criterio | Estado | Evidencia |
|---|----------|--------|-----------|
| 1 | Feed con sidebar, encabezado, 3 publicaciones | ✅ | screenshot + DOM |
| 2 | Estilo visual coincide con mockup | ⚠️ | Diferencia de 2px en badge (ver screenshot) |
| 3 | layout.tsx usa Fredoka/Nunito, lang="es" | ✅ | grep + tsc |
| 9 | lint y tsc pasan | ❌ | `npm run lint` falla en X |
```
