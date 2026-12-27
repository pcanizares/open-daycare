# SPEC 02 — Directorio de niños y perfil infantil (`/kids` y `/kids/[slug]`)

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-27
> **Objetivo:** Implementar las rutas `/kids` y `/kids/[slug]` replicando el estilo visual de `references/pantallas/ninos.dc.html` y `references/pantallas/perfil-nino.dc.html`, con datos mock tipados, buscador en cliente, shell responsive compartido y navegación integrada desde el ítem “Niños” del sidebar.

## Alcance

**Entra:**

- Crear `/kids` (`app/kids/page.tsx`) a partir de `references/pantallas/ninos.dc.html`: cabecera “GESTIÓN” / “Niños”, CTA “Agregar niño”, buscador “Buscar niño…”, separador “SALA SOLES” con conteo, grid de 2 columnas con los 8 niños del mockup y efecto hover de tarjeta (`border-color: #F2A78E`, `translateY(-2px)`).
- Crear `/kids/[slug]` (`app/kids/[slug]/page.tsx`) a partir de `references/pantallas/perfil-nino.dc.html`: enlace “Volver a Niños”, avatar grande con inicial, nombre, subtítulo “X años · Sala Soles”, botón “Editar”, tarjeta de alergias/notas, tarjeta de datos (fecha de nacimiento, sala, ingreso), botón “Resumen del día”, tarjeta “PADRES VINCULADOS” con estados y enlace “Vincular otro padre”.
- Generar la página de perfil para los 8 niños mock; Mateo Fernández replica exactamente el contenido del mockup.
- Extraer el shell responsive actual de `components/home/HomeFeed.tsx` y `components/home/Sidebar.tsx` a `components/shared/AppShell.tsx` y `components/shared/Sidebar.tsx`: sidebar fija de 248px en `>= lg`, barra superior móvil con logo y hamburguesa, drawer con overlay y cierre por Escape/overlay/navegación.
- Marcar el ítem activo del sidebar según `usePathname()`: “Feed” activo solo en `/`, “Niños” activo en `/kids` y cualquier `/kids/[slug]`.
- Actualizar el `href` del ítem “Niños” en `app/_data_mock.ts` de `/ninos` a `/kids`.
- Buscador de `/kids` funcional en cliente: filtra por nombre sin distinguir mayúsculas ni tildes, actualiza el conteo visible y muestra estado vacío si no hay coincidencias.
- Enlazar CTAs a rutas placeholder: “Agregar niño” → `/kids/new`, “Editar” → `/kids/[slug]/edit`, “Resumen del día” → `/kids/[slug]/summary`, “Vincular otro padre” → `/kids/[slug]/link-parent`, “Volver a Niños” → `/kids`.
- Metadata por ruta: `/kids` con título “Niños · OpenDayCare” y `generateMetadata` en `/kids/[slug]` con el nombre del niño; `notFound()` para slugs inexistentes.
- Responsive: en `< lg` el grid de niños pasa a una columna, las dos columnas del perfil se apilan y la barra superior + drawer funcionan en ambas pantallas.
- Datos mock tipados en `app/_data_mock.ts` (estructuras `Child`, `ParentLink` y `childrenMock`).
- Verificar que el feed de `/` no sufre regresiones tras extraer el shell compartido.

**Fuera de alcance (para specs futuras):**

- Autenticación, sesión real, roles o protección de rutas.
- Base de datos, API, fetch real o persistencia.
- Crear las páginas destino de los placeholders (`/kids/new`, `/kids/[slug]/edit`, `/kids/[slug]/summary`, `/kids/[slug]/link-parent`).
- Crear, editar, vincular padres o enviar invitaciones reales; cualquier operación CRUD.
- Contenido del “Resumen del día”, formularios de alta/edición o flujos de invitación.
- Filtros por sala, ordenamiento, paginación o estados de carga/error.
- Redirección o página en `/ninos`.
- Tests automatizados, dependencias nuevas y cambios de configuración (`next.config.ts`) o de fuentes/tema global más allá de lo necesario.

## Modelo de datos

Se amplía `app/_data_mock.ts` sin introducir persistencia ni backend.

```ts
// app/_data_mock.ts

export type NavItem = {
  label: string;
  href: string;
  icon: "home" | "children" | "notices" | "account";
}; // se elimina `active` estático; el estado activo se calcula en AppShell con usePathname

export type ParentStatus = "active" | "pending";

export type ParentRelation = "mother" | "father";

export type ParentLink = {
  name: string;
  initial: string;
  avatarBg: string; // color de fondo del avatar, texto blanco
  relation: ParentRelation;
  status: ParentStatus;
};

export type Child = {
  slug: string;
  name: string;
  initial: string;
  avatarBg: string;
  avatarFg: string;
  age: number; // años mostrados
  room: string; // "Soles"
  birthDate: string; // etiqueta visible, p. ej. "12 mar 2022"
  joinedAt: string; // etiqueta visible, p. ej. "feb 2025"
  allergyLabel?: string; // badge de tarjeta, p. ej. "MANÍ", "LACTOSA"
  allergyNotes?: string; // texto de la tarjeta de alergias/notas
  parents: ParentLink[];
};

export const childrenMock: Child[] = [
  /* 8 niños */
];
```

Datos de los 8 niños (el orden del array es el orden de render en `/kids`):

| Niño            | Slug              | Edad | Nacimiento  | Ingreso  | Alergia / notas                                                                 | Padres                                                                      |
| --------------- | ----------------- | ---- | ----------- | -------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Mateo Fernández | `mateo-fernandez` | 3    | 12 mar 2022 | feb 2025 | `MANÍ` — “Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.” | Lucía Fernández (`mother`, `active`), Diego Fernández (`father`, `pending`) |
| Sofía Méndez    | `sofia-mendez`    | 2    | 4 may 2023  | mar 2025 | —                                                                               | Camila Méndez (`mother`, `active`)                                          |
| Benjamín Ruiz   | `benjamin-ruiz`   | 3    | 21 ene 2022 | feb 2024 | —                                                                               | Martín Ruiz (`father`, `active`), Paula Giménez (`mother`, `active`)        |
| Valentina Soto  | `valentina-soto`  | 2    | 9 sep 2022  | abr 2025 | —                                                                               | —                                                                           |
| Tomás Díaz      | `tomas-diaz`      | 3    | 17 nov 2021 | feb 2025 | `LACTOSA` — “Intolerancia a la lactosa. Usar leche sin lactosa.”                | Andrés Díaz (`father`, `active`)                                            |
| Emma Castro     | `emma-castro`     | 2    | 2 feb 2023  | mar 2025 | —                                                                               | Julia Castro (`mother`, `active`)                                           |
| Lucas Romero    | `lucas-romero`    | 3    | 30 jul 2021 | ene 2025 | —                                                                               | Nicolás Romero (`father`, `active`)                                         |
| Olivia Vega     | `olivia-vega`     | 2    | 28 ago 2022 | abr 2025 | —                                                                               | Florencia Vega (`mother`, `active`)                                         |

Convenciones de presentación (derivadas en UI, no almacenadas):

- Avatares de niño: `initial`, `avatarBg`, `avatarFg` de Mateo, Sofía, Benjamín, Valentina, Tomás, Emma, Lucas y Olivia replican exactamente los colores del mockup `ninos.dc.html`. Los avatares de padres usan la paleta del mockup (`#C9B6E8`, `#A9C7E8`, `#F4B8CC`, `#A9D9E8`) con inicial blanca.
- Subtítulo de tarjeta: `"{age} años · {parentCountLabel}"`, donde 0 → “sin padres vinculados”, 1 → “1 padre vinculado”, N → “{N} padres vinculados”.
- Badge de tarjeta, por prioridad: si `parents.length === 0` → `VINCULAR` (`bg #F9D2DE`, `color #C56486`); si no, si existe `allergyLabel` → `allergyLabel` (`bg #FBD8CC`, `color #D9684A`); si no, chevron derecho (`stroke #CBB89F`) como en el mockup.
- Estado de padre: `active` → línea “{relation} · activa” y badge `ACTIVA` (`bg #CFEBD8`, `color #3E9B6C`); `pending` → línea “{relation} · invitación enviada” y badge `PENDIENTE` (`bg #F7E7A6`, `color #9A7B1E`).
- Relación de padre: `mother` → “Mamá”; `father` → “Papá”.
- Tarjeta de alergias/notas en el perfil: se renderiza solo si el niño tiene `allergyNotes`.
- Tarjeta de padres: si `parents.length === 0` muestra el texto “Todavía no hay padres vinculados.” y mantiene el enlace “Vincular otro padre”.

Reglas de código (según `AGENTS.md`):

- Código limpio: nombres de archivos, tipos, campos, componentes, funciones y variables en inglés; solo los textos visibles al usuario van en español (incluidos `label` del nav y etiquetas como “Mamá”/“Papá”, que se mapean en UI desde valores en inglés).
- TypeScript estricto (`npx tsc --noEmit`): sin `any`, sin supresiones `@ts-ignore`/`@ts-expect-error` y props tipadas explícitamente.
- Imports internos con el alias `@/*`; navegación con `next/link`; componentes de servidor por defecto y `"use client"` limitado a `AppShell` y `KidsDirectory`.
- Tailwind CSS v4 con los tokens/valores arbitrarios existentes (`bg-[#...]`, `text-[...]`), sin librerías de UI nuevas ni cambios en `next.config.ts`.
- Antes de escribir código de App Router/Tailwind, consultar las guías locales en `node_modules/next/dist/docs/` y Context7 para APIs vigentes de Next.js 16.5.3 (params asíncronos, `generateStaticParams`, `generateMetadata`, metadata).
- Verificaciones con Playwright MCP guardando capturas y snapshots en `.playwright-mcp/` (carpeta ya ignorada por git).

## Plan de implementación

Nota previa al código: revisar `node_modules/next/dist/docs/` y Context7 sobre rutas dinámicas con `cacheComponents`, `generateStaticParams`, `generateMetadata` y `usePathname` en client components antes de tocar los archivos.

1. **Datos mock de niños.** En `app/_data_mock.ts`, cambiar el `href` de “Niños” a `/kids`, quitar `active` de `NavItem` (dejando el feed funcionando como hasta ahora) y añadir `ParentStatus`, `ParentRelation`, `ParentLink`, `Child` y `childrenMock` con los 8 niños de la tabla. Verificación manual: `npx tsc --noEmit` pasa y el feed sigue renderizando.
2. **Extraer shell compartido.** Crear `components/shared/Sidebar.tsx` (mover el actual y recibir `activeHref` o un `isActive` por ítem) y `components/shared/AppShell.tsx` (`"use client"`) con barra superior móvil, hamburguesa, drawer, overlay, cierre por Escape y cálculo de activo con `usePathname()`; refactorizar `HomeFeed.tsx` para renderizar solo el contenido dentro de `AppShell` y eliminar `components/home/Sidebar.tsx`. Verificación manual: `/` se ve igual que antes en desktop y móvil; “Niños” enlaza a `/kids`; en `/` se marca Feed activo.
3. **Listado estático `/kids`.** Crear `components/kids/ChildCard.tsx` (tarjeta con avatar, nombre, subtítulo, badge/chevron y `Link` a `/kids/{slug}`, hover `hover:-translate-y-0.5 hover:border-[#F2A78E]`), `components/kids/KidsDirectory.tsx` y `app/kids/page.tsx` con metadata; renderizar cabecera, CTA “Agregar niño” (`/kids/new`), buscador, separador “SALA SOLES · 8 niños” y grid responsive de 8 tarjetas. Verificación manual con Playwright MCP en `.playwright-mcp/`: `/kids` muestra las 8 tarjetas con datos y badges correctos.
4. **Buscador en cliente.** Convertir `KidsDirectory.tsx` en componente cliente con `useState` para la consulta, filtro por nombre normalizado (`NFD`, sin diacríticos, minúsculas), conteo actualizado, mensaje de estado vacío (“Sin resultados”) y restauración de los 8 niños al limpiar el input. Verificación manual: escribir “sofia” muestra a Sofía; “mateo” muestra a Mateo; un texto inexistente muestra el estado vacío; borrar restaura los 8.
5. **Perfil `/kids/[slug]`.** Crear `components/kids/ChildProfile.tsx` con la composición del mockup (volver, cabecera, tarjeta de alergias condicional, datos, CTA “Resumen del día” y tarjeta de padres con estado vacío) y `app/kids/[slug]/page.tsx` con `generateStaticParams` para los 8 slugs, `generateMetadata` por niño, `params` asíncrono y `notFound()` si el slug no existe. Verificación manual con Playwright MCP en `.playwright-mcp/`: `/kids/mateo-fernandez` coincide con el mockup; los otros 7 slugs renderizan; `/kids/inexistente` da 404.
6. **Ajuste responsive del perfil.** En `ChildProfile.tsx`, aplicar el layout de dos columnas solo en `>= lg` (izquierda flexible, derecha 300px) y apilado en móvil con la cabecera envolviendo; verificar con Playwright MCP (capturas/snapshots en `.playwright-mcp/`) que `/kids` y `/kids/[slug]` usan el drawer y no hay desbordes horizontales.

## Criterios de aceptación

- [x] `/kids` muestra “GESTIÓN”, “Niños”, CTA “Agregar niño”, buscador “Buscar niño…”, “SALA SOLES”, “8 niños” y las 8 tarjetas en el orden del mockup con nombre, inicial, subtítulo de edad/padres y badge correspondiente (Mateo `MANÍ`, Valentina `VINCULAR`, Tomás `LACTOSA`, resto chevron).
  > ✅ Verificado: Playwright MCP en `/kids` (`.playwright-mcp/verify-kids-desktop.yml` y `verify-kids-desktop.png`): cabecera “GESTIÓN”/“Niños”, CTA “Agregar niño” (`/kids/new`), input con placeholder “Buscar niño…”, “SALA SOLES” y “8 niños”; 8 tarjetas en orden con hrefs `/kids/{slug}` y badges comprobados en DOM (Mateo `MANÍ`, Valentina `VINCULAR`, Tomás `LACTOSA`; Sofía, Benjamín, Emma, Lucas y Olivia con chevron SVG).
- [x] Cada tarjeta de `/kids` navega a `/kids/{slug}` con el slug correcto y el hover aplica borde `#F2A78E` y elevación.
  > ✅ Verificado: las 8 tarjetas son `Link` con hrefs `/kids/mateo-fernandez`, `/kids/sofia-mendez`, `/kids/benjamin-ruiz`, `/kids/valentina-soto`, `/kids/tomas-diaz`, `/kids/emma-castro`, `/kids/lucas-romero` y `/kids/olivia-vega` (`.playwright-mcp/verify-kids-desktop.yml`). Hover medido con Playwright MCP en `components/kids/ChildCard.tsx`: `border-color: rgb(242, 167, 142)` (`#F2A78E`) y `translate: 0px -2px`.
- [x] El input “Buscar niño…” filtra en cliente por nombre sin distinguir mayúsculas ni tildes (p. ej. “sofia” encuentra a Sofía), actualiza el conteo visible y muestra un estado vacío cuando no hay coincidencias; al limpiarlo vuelven los 8.
  > ✅ Verificado: Playwright MCP (`.playwright-mcp/verify-kids-search-empty.png`): “sofia” deja solo a Sofía Méndez y actualiza el conteo a “1 niño” sin cambiar la URL `/kids`; “zzzz” muestra “0 niños” y “Sin resultados”; al limpiar el input vuelven las 8 tarjetas y “8 niños”. Lógica en `components/kids/KidsDirectory.tsx` (`toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")`).
- [x] `/kids/mateo-fernandez` reproduce el mockup `perfil-nino.dc.html`: “Volver a Niños”, avatar `M`, “Mateo Fernández”, “3 años · Sala Soles”, “Editar”, alerta de alergia al maní con el texto exacto, filas “Fecha de nacimiento: 12 mar 2022”, “Sala: Soles”, “Ingreso: feb 2025”, botón “Resumen del día”, “PADRES VINCULADOS” con Lucía (`ACTIVA`) y Diego (`PENDIENTE`), y “Vincular otro padre”.
  > ✅ Verificado: Playwright MCP en `/kids/mateo-fernandez` (`.playwright-mcp/verify-profile-mateo-desktop.yml` y `verify-profile-mateo-desktop.png`): “Volver a Niños” (`/kids`), avatar `M`, “Mateo Fernández”, “3 años · Sala Soles”, “Editar” (`/kids/mateo-fernandez/edit`), “Alergias y notas” con “Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.”, filas “Fecha de nacimiento” → “12 mar 2022”, “Sala” → “Soles”, “Ingreso” → “feb 2025”, “Resumen del día” (`/kids/mateo-fernandez/summary`), “PADRES VINCULADOS” con Lucía Fernández (`Mamá · activa`, `ACTIVA`) y Diego Fernández (`Papá · invitación enviada`, `PENDIENTE`), y “Vincular otro padre” (`/kids/mateo-fernandez/link-parent`).
- [x] Los 8 slugs de `childrenMock` renderizan su perfil con los datos de la tabla; los niños sin alergia no muestran la tarjeta de alertas; Valentina muestra el estado vacío de padres y “Vincular otro padre”; un slug inexistente devuelve 404.
  > ✅ Verificado: los 8 slugs responden 200 con título `{nombre} · OpenDayCare` y datos de la tabla; solo Mateo y Tomás muestran “Alergias y notas”; Valentina muestra “Todavía no hay padres vinculados.” y “Vincular otro padre” (`.playwright-mcp/profile-valentina-desktop.yml`); `/kids/inexistente` devuelve 404.
- [x] Los CTAs enlazan a `/kids/new`, `/kids/[slug]/edit`, `/kids/[slug]/summary`, `/kids/[slug]/link-parent` y `/kids`; ninguna ruta destino nueva es creada y no hay enlaces `.dc.html`.
  > ✅ Verificado: hrefs comprobados en DOM con Playwright MCP: `/kids/new`, `/kids/{slug}/edit`, `/kids/{slug}/summary`, `/kids/{slug}/link-parent` y `/kids`. Solo existen `app/kids/page.tsx` y `app/kids/[slug]/page.tsx`; las rutas placeholder y `/ninos` devuelven 404. Grep sin coincidencias de `.dc.html` en `app/` y `components/`.
- [x] El ítem “Niños” del sidebar enlaza a `/kids` y tiene estilo activo en `/kids` y `/kids/[slug]`; “Feed” solo está activo en `/`; los demás ítems conservan sus rutas.
  > ✅ Verificado: en `/kids` y `/kids/mateo-fernandez` el sidebar muestra “Niños” con `href="/kids"`, `aria-current="page"` y fondo `#FBE3D8` (`.playwright-mcp/verify-kids-desktop.yml`); en `/` solo “Feed” tiene `aria-current="page"`, y “Avisos”/“Mi cuenta” conservan `/avisos` y `/mi-cuenta`. Lógica en `getActiveHref` de `components/shared/AppShell.tsx` con `usePathname()`.
- [x] El shell compartido mantiene en `/` el mismo aspecto desktop/móvil que SPEC 01 y funciona en ambas pantallas nuevas: en `< lg` hay barra superior con logo y hamburguesa, drawer con overlay y cierre por Escape, overlay o navegación.
  > ✅ Verificado: Playwright MCP en `/` a 1280px y 390px (`.playwright-mcp/verify-feed-desktop.png`, `verify-feed-mobile.png`, `verify-feed-mobile-drawer.png`): sidebar de 248px en `lg`, barra superior con logo y hamburguesa en `< lg`; drawer comprobado en `/kids` y `/kids/mateo-fernandez`, con overlay y cierre por Escape (`/kids` y `/`), overlay (`/kids`) y navegación (`/kids/mateo-fernandez` → `/kids`).
- [x] En `< lg`, `/kids` muestra una sola columna y `/kids/[slug]` apila sus columnas sin scroll horizontal.
  > ✅ Verificado: Playwright MCP a 390×844: `/kids` muestra grid de una columna (`348px`) y `/kids/mateo-fernandez` apila columnas (`flex-direction: column`, bloque derecho debajo del izquierdo, ambos de `348px`), sin scroll horizontal en ambas páginas. Capturas `.playwright-mcp/verify-kids-mobile.png` y `verify-profile-mateo-mobile.png`.
- [x] Los datos provienen de `childrenMock` en `app/_data_mock.ts`; no se añadió autenticación, base de datos ni fetch real.
  > ✅ Verificado: `app/kids/page.tsx` pasa `childrenMock` a `KidsDirectory`; `app/kids/[slug]/page.tsx` resuelve cada niño desde `childrenMock` en `app/_data_mock.ts`. Sin `fetch`, cookies, auth ni base de datos en el código (grep sin resultados relevantes).
- [x] Todos los identificadores de código (archivos, tipos, campos, componentes, funciones, variables) están en inglés y solo los textos visibles están en español; no hay `any` ni supresiones de TypeScript.
  > ✅ Verificado: revisión de `app/_data_mock.ts`, componentes y páginas: identificadores en inglés (`Child`, `ParentLink`, `childrenMock`, `normalizeSearchText`, `getParentCountLabel`, `statusPresentation`, etc.) y textos visibles en español; sin `any` ni `@ts-ignore`/`@ts-expect-error` (grep sin resultados).
- [x] Las verificaciones visuales con Playwright MCP tienen sus capturas/snapshots guardados en `.playwright-mcp/`.
  > ✅ Verificado: `.playwright-mcp/` contiene `verify-kids-desktop.png/.yml`, `verify-kids-mobile.png`, `verify-kids-mobile-drawer.png`, `verify-kids-search-empty.png`, `verify-profile-mateo-desktop.png/.yml`, `verify-profile-mateo-mobile.png/.yml`, `verify-profile-mateo-mobile-drawer.png/.yml`, `verify-feed-desktop.png/.yml`, `verify-feed-mobile.png`, `verify-feed-mobile-drawer.png`, además de los artefactos previos (`kids-desktop.png`, `profile-valentina-desktop.png`, `kids-404.png`, etc.).
- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores nuevos.
  > ✅ Verificado: `npx tsc --noEmit` → exit 0; `npm run lint` → exit 0 (solo 4 warnings preexistentes en `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`); `npm run build` → exit 0 (14 páginas generadas, incluidas las 8 rutas `/kids/[slug]`). Nota no bloqueante: en `next dev` aparece el insight `instant-shell-url-data` en `/kids/[slug]` porque `await params` está fuera de `<Suspense>` con `partialPrefetching`; no afecta build ni criterios.

## Decisiones

- **Sí:** actualizar “Niños” de `/ninos` a `/kids` y marcar activo con `usePathname()`. Reemplaza el placeholder de SPEC 01 sin dejar rutas duplicadas.
- **Sí:** extraer `AppShell` y `Sidebar` a `components/shared/`. Evita triplicar sidebar, drawer y lógica responsive; mantiene una única fuente de verdad para la navegación.
- **No:** duplicar el sidebar dentro de `components/kids/`. Generaría divergencias visuales y de comportamiento móvil.
- **Sí:** perfil completo mock para los 8 niños. Todas las tarjetas conducen a una página válida y coherente con el mockup.
- **No:** perfiles “solo Mateo” o genéricos vacíos. Dejarían enlaces a perfiles incompletos.
- **Sí:** buscador con filtro en cliente. Es liviano, sin backend, y hace útil el input del mockup.
- **Sí:** rutas placeholder en inglés (`/kids/new`, `/kids/[slug]/edit`, `/kids/[slug]/summary`, `/kids/[slug]/link-parent`). Son coherentes con `/kids`.
- **No:** crear páginas vacías para esas rutas. Ampliaría el alcance sin diseño definido.
- **Sí:** `generateStaticParams` + `generateMetadata` + `notFound()`. Alinea la ruta dinámica con `cacheComponents` y Next.js 16.
- **Sí:** datos en `app/_data_mock.ts` junto al modelo de SPEC 01. Mantiene un único archivo de mocks hasta que exista persistencia.
- **Sí:** secciones condicionales en perfil (alergias solo si hay notas; estado vacío de padres). Cubre los datos reales del mockup sin inventar alertas.
- **Sí:** valores de código en inglés (`relation: "mother" | "father"`, `status: "active" | "pending"`) con mapeo a textos visibles en español. Cumple la regla de nombres en inglés de `AGENTS.md`.
- **Sí:** reutilizar fuentes, tema y scrollbar de SPEC 01 sin tocar `layout.tsx` ni `globals.css`. El estilo ya está configurado.
- **No:** modificar `next.config.ts`, añadir librerías o tests automatizados. No son necesarios para esta spec.

## Riesgos

| Riesgo                                                                                                                  | Mitigación                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La ruta dinámica `[slug]` con `cacheComponents` falla si `params` se usa de forma síncrona o sin `generateStaticParams` | Consultar docs locales de Next.js 16.5.3 y Context7; declarar `generateStaticParams` con los 8 slugs, tipar `params: Promise<{ slug: string }>` y hacer `await params`. |
| Extraer el shell de `HomeFeed` altera el layout de SPEC 01                                                              | Mover el markup de sidebar/barra/drawer sin cambiar clases y verificar `/` en desktop y móvil con Playwright MCP (`.playwright-mcp/`).                                  |
| El filtro no encuentra nombres con tildes                                                                               | Normalizar consulta y nombre con `toLowerCase()` + `normalize("NFD").replace(/\p{Diacritic}/gu, "")`.                                                                   |
| Envase cliente de `AppShell` alrededor de páginas servidor                                                              | `AppShell` recibe `children: ReactNode`; las páginas y `ChildProfile` siguen siendo server components.                                                                  |
| Tarjetas o perfil desbordan en móvil por anchos fijos de 300px                                                          | Usar `w-full lg:w-[300px]`, `min-w-0` y `flex-wrap` como en el mockup y el shell de SPEC 01.                                                                            |

## Qué **no** hay en esta spec

- Autenticación, base de datos o backend.
- Crear/editar niños, vincular padres, invitaciones o resumen del día reales.
- Páginas destino de los CTAs placeholder.
- Redirección desde `/ninos`.
- Tests automatizados o cambios de configuración.

Cada uno de esos puntos, si se implementa, va en su propia spec.
