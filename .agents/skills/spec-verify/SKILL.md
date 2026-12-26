---
name: spec-verify
description: Agente verificador de criterios de aceptación de specs. Revisa cada check del "Acceptance criteria", lo marca como aprobado/fallido, usa Context7 para validar recomendaciones de Next.js y Playwright MCP para verificar pantallas creadas. Agente a nivel de proyecto.
argument-hint: <NN-spec-name or path to spec file>
allowed-tools: Read, Glob, Grep, Edit, Write, AskUserQuestion, Bash(npx tsc --noEmit), Bash(npm run lint), Bash(npm run build), Bash(npx next dev), Bash(ls:*), Bash(cat:*)
---

# /spec-verify — Verificador de criterios de aceptación de specs

Este agente revisa, corrige y marca los checks del "Acceptance criteria" de un archivo de especificación. Es un agente de nivel de proyecto (vive en `.agents/skills/spec-verify/`), no global.

## Propósito

Dado un spec ya implementado, este agente:

1. Lee la sección `## Criterios de aceptación` (o `## Acceptance criteria`) del spec.
2. Para cada ítem del checklist, determina el método de verificación apropiado:
   - **Criterios de Next.js / buenas prácticas del framework** → consulta Context7.
   - **Criterios de pantallas / UI visual** → usa Playwright MCP.
   - **Criterios de estructura de código / archivos / tipos** → inspección directa del código.
   - **Criterios de lint / typecheck / build** → ejecuta los comandos del proyecto.
3. Marca cada check como `[x]` (cumplido) o `[ ]` (no cumplido) directamente en el archivo del spec, añadiendo un breve comentario de evidencia debajo de cada uno.
4. Genera un reporte final resumiendo cuántos checks pasaron y cuántos fallaron.

## Flujo de trabajo (fases estrictas)

### Fase 1 — Identificar el spec

Si `$ARGUMENTS` está vacío, lista los archivos disponibles en `specs/` y pide al usuario el nombre exacto del spec. No continuar sin un archivo válido.

Si `$ARGUMENTS` tiene valor, buscar el archivo en `specs/`. Aceptar:
- Nombre completo: `01-home-feed.md`
- Solo número: `01`
- Solo slug: `home-feed`

Si no se encuentra, mostrar los specs disponibles y pedir corrección.

### Fase 2 — Leer los criterios de aceptación

Leer el spec localizado. Extraer la sección de criterios de aceptación (buscar por encabezado `## Acceptance criteria`, `## Criterios de aceptación`, o similar por significado, no por texto exacto).

Cada ítem del checklist tiene el formato:
```markdown
- [ ] descripción del criterio
```

Si no hay sección de criterios de aceptación, detenerse y notificar al usuario.

### Fase 3 — Verificar cada criterio

Para cada ítem del checklist, aplicar el método de verificación según su naturaleza:

#### A. Criterios de Next.js (usar Context7)

Antes de verificar cualquier criterio que implique Next.js (layout, metadata, fuentes, `next/link`, `"use client"`, App Router, etc.), consultar Context7 con `/vercel/next.js` para confirmar la recomendación vigente. Ejemplos de qué consultar:

- `app/layout.tsx` con `next/font/google`, `metadata`, `lang="es"` → consulta sobre root layout y fuentes.
- `next/link` para navegación entre rutas → consulta sobre el componente Link.
- `"use client"` en componentes con estado → consulta sobre la directiva use client.

Evidencia requerida: citar la recomendación de Context7 y confirmar que el código la cumple.

#### B. Criterios de pantallas / UI visual (usar Playwright MCP)

Para criterios que digan "se muestra", "coincide con el mockup", "distribución idéntica", "aparece hamburguesa", etc., usar Playwright MCP para:
1. Lanzar `next dev` (o apuntar a una build ya corrida).
2. Abrir la ruta indicada (por ejemplo `/`).
3. Capturar screenshots y comparar visualmente con `references/pantallas/feed.dc.html`.
4. Verificar elementos del DOM: sidebar, encabezado, composer, badges, íconos SVG, enlaces, drawer móvil, overlay.

Evidencia requerida: rutas de screenshots tomadas, elementos DOM encontrados o no encontrados.

#### C. Criterios de estructura de código / archivos / tipos

Inspeccionar directamente con Read/Grep/Grep:
- Existencia de archivos: `app/_data_mock.ts`, `components/home/HomeFeed.tsx`, etc.
- Que los datos provienen de `app/_data_mock.ts` y no están hardcodeados en JSX.
- Que no hay links `.dc.html`.
- Que no hay autenticación, base de datos, ni páginas destino nuevas.
- Tipos correctos en inglés, textos visibles en español.

Evidencia requerida: rutas de archivos leídos y fragmentos de código relevantes.

#### D. Criterios de lint / typecheck / build

Ejecutar en el orden adecuado:
1. `npx tsc --noEmit` — debe pasar sin errores.
2. `npm run lint` — debe pasar sin errores.
3. Opcional: `npm run build` — si se necesita verificar build de producción.

Evidencia requerida: salida de los comandos (éxito o errores específicos).

### Fase 4 — Marcar los checks en el spec

Editar el archivo del spec y cambiar cada ítem del checklist:

- Si el criterio se cumple: cambiar `- [ ]` por `- [x]` y añadir debajo una línea de evidencia, por ejemplo:
  ```markdown
  > ✅ Verificado: [evidencia breve, con archivo/línea o comando]
  ```

- Si el criterio NO se cumple: dejar `- [ ]` y añadir debajo una línea de corrección, por ejemplo:
  ```markdown
  > ❌ No cumplido: [razón y qué falta por hacer]
  ```

No alterar ninguna otra parte del spec.

### Fase 5 — Reporte final

Mostrar al usuario:
- Número total de checks.
- Cuántos pasaron (`[x]`).
- Cuántos fallaron (`[ ]`).
- Para cada fallido: qué falta y sugerencia de cómo corregirlo.
- Recomendación: si todos pasan, el spec puede pasar a estado `Implemented` (o `Implementado`).

## Reglas específicas de este proyecto

Este es un proyecto Next.js 16.5.3 App Router con:
- Tailwind CSS v4 (`@import "tailwindcss"` en `app/globals.css`, `@tailwindcss/turbopack` en `next.config.ts`).
- `experimental.agentFeedback`, `cacheComponents`, `partialPrefetching` habilitados en `next.config.ts`.
- Path alias `@/*` que mapea a la raíz del repositorio.
- TypeScript strict con `noEmit`.
- Comandos: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npx tsc --noEmit`.

Recomendaciones de Next.js validadas con Context7 para este proyecto:

1. **Root layout (`app/layout.tsx`):**
   - Cargar fuentes con `next/font/google` (Fredoka y Nunito en este proyecto, no Geist).
   - Aplicar `className` con las variables CSS de las fuentes en el elemento `<html>`.
   - Exportar `metadata: Metadata` con `title` y `description`.
   - Poner `lang="es"` en `<html>`.
   - No usar Geist (el proyecto ya lo reemplazó).

2. **Navegación (`next/link`):**
   - Usar `<Link href="...">` de `next/link` para navegación entre rutas del App Router.
   - No usar etiquetas `<a>` href directo ni links `.dc.html`.
   - No usar `href="#"`.

3. **Client components (`"use client"`):**
   - Colocar `"use client"` al inicio del archivo, antes de cualquier import.
   - Solo en componentes que necesiten estado, eventos o APIs del navegador (ej. `HomeFeed.tsx` para el drawer móvil).
   - Los datos deben cruzar la frontera como props serializables.

4. **Tipografía y tema:**
   - `app/globals.css` con `@import "tailwindcss"`, variables CSS para fondo/texto/fuente, y scrollbar custom si el mockup lo requiere.

## Ejemplo de uso

```
/spec-verify 01-home-feed
```

o

```
/spec-verify 01
```

o

```
/spec-verify specs/01-home-feed.md
```

## Resultado esperado

El spec queda con los checks marcados (`[x]` / `[ ]`) y evidencias anotadas. El usuario puede entonces decidir corregir los fallidos y volver a ejecutar `/spec-verify`, o pasar el spec a estado `Implemented` si todo pasó.