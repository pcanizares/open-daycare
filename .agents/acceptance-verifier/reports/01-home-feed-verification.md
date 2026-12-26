# Verificación — Spec 01-home-feed.md

**Spec:** `specs/01-home-feed.md`
**Fecha:** 2026-12-26
**Verificador:** Agente Verificador de Acceptance Criteria (nivel de proyecto)

| # | Criterio de aceptación | Estado | Evidencia |
|---|------------------------|--------|-----------|
| 1 | Al abrir `/` se muestra el feed con sidebar, encabezado (“GUARDERÍA · SALA SOLES”, “Buenas, Caro”, “12 niños · martes 17 jun”), composer “Compartí un momento…”, separador “PUBLICADO HOY” y las 3 publicaciones del mockup (tipo `achievement`/LOGRO, tipo `activity`/ACTIVIDAD con foto, tipo `announcement`/ANUNCIO). | ⚠️ Revisar visualmente | Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/. |
| 2 | El estilo visual coincide con `references/pantallas/feed.dc.html`: paleta cálida, tipografías Fredoka/Nunito, radios, bordes, sombras, badges e íconos SVG equivalentes. | ⚠️ Revisar visualmente | Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/. |
| 3 | `app/layout.tsx` usa Fredoka y Nunito (no Geist), `lang="es"` y metadata de OpenDayCare. | ⚠️ Revisar con Context7 | Validar contra documentación oficial de Next.js vía Context7 antes de marcar. |
| 4 | En viewport `>= 1024px` la distribución es idéntica al mockup (sidebar izquierda fija 248px + contenido principal con max-width 760px). | ⚠️ Revisar visualmente | Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/. |
| 5 | En viewport `< 1024px` aparece una barra superior con logo y botón hamburguesa; al pulsarlo se abre la sidebar como drawer lateral izquierdo con overlay; al cerrar/overlay se oculta. | ⚠️ Revisar visualmente | Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/. |
| 6 | Los enlaces navegan a las rutas placeholder definidas (`/`, `/publicaciones/nueva`, `/ninos`, `/avisos`, `/mi-cuenta`, `/login`, `/publicaciones/1`, `/publicaciones/1/foto`) y no quedan links `.dc.html`. | ✅ Cumplido | No hay referencias a .dc.html en app/ ni components/. |
| 7 | La data del feed proviene de `app/_data_mock.ts` (no hardcodeada directamente en el JSX de la página). | ❌ No cumplido | dataMockExists=true, importsMock=false. |
| 8 | No se agregó autenticación, base de datos ni páginas destino nuevas. | ✅ Cumplido | No hay dependencias de auth/DB ni código relacionado en app/. |
| 9 | `npm run lint` y `npx tsc --noEmit` pasan sin errores. | ✅ Cumplido | tsc --noEmit y npm run lint pasaron sin errores. |

## Resumen

- ✅ Cumplidos: 3
- ❌ No cumplidos: 1
- ⚠️ Revisar manualmente: 5

## Detalle por criterio

### Criterio 1
**Texto:** `Al abrir `/` se muestra el feed con sidebar, encabezado (“GUARDERÍA · SALA SOLES”, “Buenas, Caro”, “12 niños · martes 17 jun”), composer “Compartí un momento…”, separador “PUBLICADO HOY” y las 3 publicaciones del mockup (tipo `achievement`/LOGRO, tipo `activity`/ACTIVIDAD con foto, tipo `announcement`/ANUNCIO).`  
**Estado:** ⚠️ Revisar visualmente  
**Método:** visual  
**Evidencia:** Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/.


### Criterio 2
**Texto:** `El estilo visual coincide con `references/pantallas/feed.dc.html`: paleta cálida, tipografías Fredoka/Nunito, radios, bordes, sombras, badges e íconos SVG equivalentes.`  
**Estado:** ⚠️ Revisar visualmente  
**Método:** visual  
**Evidencia:** Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/.


### Criterio 3
**Texto:** ``app/layout.tsx` usa Fredoka y Nunito (no Geist), `lang="es"` y metadata de OpenDayCare.`  
**Estado:** ⚠️ Revisar con Context7  
**Método:** nextjs  
**Evidencia:** Validar contra documentación oficial de Next.js vía Context7 antes de marcar.


### Criterio 4
**Texto:** `En viewport `>= 1024px` la distribución es idéntica al mockup (sidebar izquierda fija 248px + contenido principal con max-width 760px).`  
**Estado:** ⚠️ Revisar visualmente  
**Método:** visual  
**Evidencia:** Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/.


### Criterio 5
**Texto:** `En viewport `< 1024px` aparece una barra superior con logo y botón hamburguesa; al pulsarlo se abre la sidebar como drawer lateral izquierdo con overlay; al cerrar/overlay se oculta.`  
**Estado:** ⚠️ Revisar visualmente  
**Método:** visual  
**Evidencia:** Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/.


### Criterio 6
**Texto:** `Los enlaces navegan a las rutas placeholder definidas (`/`, `/publicaciones/nueva`, `/ninos`, `/avisos`, `/mi-cuenta`, `/login`, `/publicaciones/1`, `/publicaciones/1/foto`) y no quedan links `.dc.html`.`  
**Estado:** ✅ Cumplido  
**Método:** static  
**Evidencia:** No hay referencias a .dc.html en app/ ni components/.


### Criterio 7
**Texto:** `La data del feed proviene de `app/_data_mock.ts` (no hardcodeada directamente en el JSX de la página).`  
**Estado:** ❌ No cumplido  
**Método:** static  
**Evidencia:** dataMockExists=true, importsMock=false.


### Criterio 8
**Texto:** `No se agregó autenticación, base de datos ni páginas destino nuevas.`  
**Estado:** ✅ Cumplido  
**Método:** static  
**Evidencia:** No hay dependencias de auth/DB ni código relacionado en app/.


### Criterio 9
**Texto:** ``npm run lint` y `npx tsc --noEmit` pasan sin errores.`  
**Estado:** ✅ Cumplido  
**Método:** static  
**Evidencia:** tsc --noEmit y npm run lint pasaron sin errores.


## Notas

- Los checks de tipo **visual** requieren Playwright MCP + modelo con visión para comparar screenshots contra `references/screenshots/`.
- Los checks de tipo **nextjs** se validan contra la documentación oficial de Next.js vía Context7.
- Los checks de tipo **static** se verifican con `npm run lint`, `npx tsc --noEmit$ y búsqueda de texto en el código del proyecto.
