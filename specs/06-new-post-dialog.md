# SPEC 06 — Modal para nueva publicación desde el menú lateral

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-29
> **Objetivo:** Agregar un diálogo modal abierto desde el botón «Nueva publicación» del menú lateral, basado en `references/pantallas/crear-publicacion.dc.html`, con selección múltiple de niños o «Toda la sala», tipo y descripción validados y confirmación visual sin base de datos.

## Alcance

**Entra:**

- Reemplazar el `Link` a `/publicaciones/nueva` del CTA «Nueva publicación» en `components/shared/Sidebar.tsx` por un `<button type="button">` que abre el diálogo sin cambiar la ruta. Aplica tanto a la sidebar fija de desktop como al drawer móvil de `AppShell`.
- Convertir `components/shared/Sidebar.tsx` en componente cliente (`"use client"`) con una prop `onCreatePost: () => void`; en el drawer móvil el CTA llama también `onNavigate?.()` para cerrar el menú antes de abrir el modal.
- Crear `components/shared/CreatePostDialog.tsx` (`"use client"`) con `<dialog>` nativo y `showModal()`, replicando `references/pantallas/crear-publicacion.dc.html`: tarjeta `max-w-[580px]`, fondo `#FBF4EC`, borde `#ECE0D0`, radio `24px`, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, header «Cancelar» / «Nueva publicación» / «Publicar», tipografía Fredoka/Nunito y el espaciado/color de cada bloque de la plantilla.
- Bloque «PARA»: los 8 niños de `childrenMock` (`Mateo`, `Sofía`, `Benjamín`, `Valentina`, `Tomás`, `Emma`, `Lucas`, `Olivia`) como chips con avatar circular (`avatarBg`/`avatarFg`, inicial, primer nombre) más el chip «Toda la sala». Multi-selección de niños; «Toda la sala» y la selección de niños son mutuamente excluyentes en ambos sentidos. Arranca sin selección y exige al menos una opción.
- Estado visual de los chips «PARA»: seleccionado con borde `#3F362E`, fondo `#3F362E` y texto `#fff`; no seleccionado con borde `#ECE0D0`, fondo `#FFFDF9` y texto `#6E6359`. Avatar `26px`, radio `999px`, padding `6px 14px 6px 6px` para niños y `6px 16px` para «Toda la sala».
- Bloque «TIPO»: 7 categorías en una sola selección, sin preselección, con los colores exactos de la plantilla: Comida (`#9A7B1E` / `#fff`), Siesta (`#E7DCF6` / `#7B5FC0`), Actividad (`#2E89A6` / `#fff`), Logro (`#CFEBD8` / `#3E9B6C`), Ánimo (`#F9D2DE` / `#C56486`), Foto (`#FBD8CC` / `#D9684A`) y Anuncio (`#CCD8F4` / `#4E72C8`). El tipo elegido se marca con un anillo `#3F362E` separado del borde y `aria-pressed="true"`.
- Bloque «DESCRIPCIÓN»: `<textarea>` vacío con placeholder `Contá cómo le fue hoy…`, `min-height: 120px`, borde `#EADFD0`, radio `14px`; obligatorio.
- Bloque «FOTOS» decorativo: dos tiles de `96×96px` con la cámara SVG y el tile punteado «Agregar» de la plantilla, sin `<input type="file">`, sin subida ni vista previa, marcado como no interactivo (`aria-hidden="true"`).
- Validación inline al pulsar «Publicar»: destinatarios, tipo y descripción obligatorios; error bajo cada bloque inválido y borde rojo `#D9583C` en la descripción; foco en el primer control inválido; cada error se limpia al corregir su campo.
- Al publicar con datos válidos: `CreatePostDialog` llama `onPublish(draft)`, cierra el modal y resetea el formulario. `AppShell` muestra un banner de confirmación sobre el contenido con el destinatario, el tipo y el aviso explícito de que la publicación no se guarda porque todavía no hay base de datos, con botón «Cerrar». El banner se oculta al volver a abrir el modal.
- Cierre por «Cancelar», Escape y clic en el backdrop: cierra sin confirmar y limpia selección, descripción y errores.
- Accesibilidad: `aria-labelledby` hacia «Nueva publicación», grupos con nombre accesible para «PARA» y «TIPO», `aria-pressed` en cada chip, `aria-invalid`/`aria-describedby` en los bloques con error, y foco/`aria-modal` provistos por `showModal()`.
- Responsive: `w-[calc(100%-32px)]` + `max-w-[580px]` + `max-h-[calc(100dvh-32px)] overflow-y-auto`, chips con `flex-wrap`, legible en 390px y 1280px sin scroll horizontal, conservando `AppShell` y los demás accesos.

**Fuera de alcance (para specs futuras):**

- Base de datos, API, server actions, `fetch` o persistencia de ningún tipo (localStorage, IndexedDB, cookies).
- Agregar la publicación a `feedMock.posts`, actualizar contadores, fechas o tarjetas del feed.
- Crear la ruta `/publicaciones/nueva`, deep links al modal ni cambiar `NewPostPrompt` («Compartí un momento…») o los `editHref` de `PostCard`, que siguen apuntando a `/publicaciones/nueva` según SPEC 01.
- Subir, adjuntar o previsualizar fotos reales; el bloque «FOTOS» es solo visual.
- Edición de publicaciones existentes, programación, visibilidad por padres, comentarios o likes funcionales.
- Tests automatizados, dependencias nuevas o cambios en `next.config.ts`, `app/layout.tsx` ni `app/globals.css`.

## Modelo de datos

Se amplía `app/_data_mock.ts` con las categorías de UI; `Child`, `childrenMock`, `PostType`, `FeedPost` y `feedMock` no cambian.

```ts
export type PostCategory = "food" | "nap" | "activity" | "achievement" | "encouragement" | "photo" | "announcement";

export type PostCategoryOption = {
  id: PostCategory;
  label: string; // "Comida" | "Siesta" | ... | "Anuncio"
  bg: string;
  fg: string;
};

export const postCategoriesMock: PostCategoryOption[] = [
  { id: "food", label: "Comida", bg: "#9A7B1E", fg: "#fff" },
  { id: "nap", label: "Siesta", bg: "#E7DCF6", fg: "#7B5FC0" },
  { id: "activity", label: "Actividad", bg: "#2E89A6", fg: "#fff" },
  { id: "achievement", label: "Logro", bg: "#CFEBD8", fg: "#3E9B6C" },
  { id: "encouragement", label: "Ánimo", bg: "#F9D2DE", fg: "#C56486" },
  { id: "photo", label: "Foto", bg: "#FBD8CC", fg: "#D9684A" },
  { id: "announcement", label: "Anuncio", bg: "#CCD8F4", fg: "#4E72C8" },
];
```

Estado local en `components/shared/CreatePostDialog.tsx`:

```ts
type CreatePostForm = {
  selectedChildSlugs: string[];
  isWholeRoom: boolean; // mutuamente excluyente con selectedChildSlugs
  category: PostCategory | null;
  description: string;
};

type CreatePostDraft = {
  audienceLabel: string; // "Toda la sala" o nombres separados por ", "
  categoryLabel: string;
  description: string;
};

type FieldErrors = Partial<Record<"audience" | "category" | "description", string>>;
```

Convenciones:

- Los niños se derivan de `childrenMock`; el nombre visible del chip es `child.name.split(" ")[0]`, el avatar usa `child.initial`, `child.avatarBg` y `child.avatarFg`. No se agrega un mock nuevo de niños.
- `PostCategory` es local a este modal y no sustituye a `PostType` (`"achievement" | "activity" | "announcement"`) de `FeedPost`, porque no se crea ningún `FeedPost`.
- `CreatePostDraft` solo transporta los datos validados al banner de confirmación; no se persiste ni se convierte en publicación.
- Identificadores, tipos y funciones en inglés; textos visibles en español.

## Plan de implementación

Nota previa al código: revisar `node_modules/next/dist/docs/` y Context7 sobre Client Components/`"use client"` y `<dialog>` en Next.js 16.5.3 con `cacheComponents`, además de Tailwind CSS v4.

1. **Categorías mock.** Agregar `PostCategory`, `PostCategoryOption` y `postCategoriesMock` a `app/_data_mock.ts` sin tocar `Child`, `childrenMock`, `PostType` ni `feedMock`. Verificación manual: `npx tsc --noEmit` pasa y las pantallas existentes no cambian.
2. **Estructura del diálogo.** Crear `components/shared/CreatePostDialog.tsx` con el markup y estilos de `references/pantallas/crear-publicacion.dc.html`, los 8 niños de `childrenMock`, las 7 categorías, el bloque «FOTOS» decorativo, cierre por «Cancelar»/Escape/backdrop y reset completo. Verificación manual: renderiza la tarjeta de 580px con los cuatro bloques y cierra sin efectos por las tres vías.
3. **Selección «Para» y validación.** Implementar la exclusividad entre «Toda la sala» y los niños, la selección única de tipo, la validación de los tres campos obligatorios, los errores inline con foco al primero y el `onPublish(draft)` en caso válido. Verificación manual: elegir «Toda la sala» desmarca niños y viceversa; publicar vacío muestra 3 errores; completar los 3 campos cierra el modal.
4. **Integración en el shell.** En `components/shared/Sidebar.tsx` añadir `"use client"`, la prop `onCreatePost` y convertir el CTA en `<button>`; en `components/shared/AppShell.tsx` manejar `isCreatePostDialogOpen` y `publishedDraft`, renderizar el diálogo y el banner de confirmación con el aviso de «sin base de datos» y «Cerrar», limpiando el banner al reabrir. Verificación manual: el CTA abre el modal sin cambiar la URL, también desde el drawer móvil, y el feed queda intacto tras publicar.
5. **Verificación visual y técnica.** Revisar desktop (1280px) y móvil (390px) con Playwright MCP guardando capturas en `.playwright-mcp/` (modal abierto, errores de validación y confirmación). Ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build`. Verificación manual: sin errores nuevos ni scroll horizontal.

## Criterios de aceptación

- [x] El CTA «Nueva publicación» de `components/shared/Sidebar.tsx` es un `<button>` que abre el modal sin cambiar la URL y no queda ningún enlace a `/publicaciones/nueva` en la sidebar ni en el drawer móvil.
  > ✅ Verificado: `components/shared/Sidebar.tsx` línea 94-115 — `<button type="button">` con `onClick={() => { onNavigate?.(); onCreatePost(); }}`. No hay `<Link href="/publicaciones/nueva">` en Sidebar ni en el drawer (usa el mismo componente).
- [x] El modal reproduce `references/pantallas/crear-publicacion.dc.html`: tarjeta `max-w-[580px]` con fondo `#FBF4EC`, borde `#ECE0D0`, radio `24px`, header «Cancelar» / «Nueva publicación» / «Publicar» y los bloques «PARA», «TIPO», «DESCRIPCIÓN» y «FOTOS».
  > ✅ Verificado: `components/shared/CreatePostDialog.tsx` línea 225 — `className` con `max-w-[580px]`, `bg-[#FBF4EC]`, `border border-[#ECE0D0]`, `rounded-[24px]`. Header con Cancelar/Nueva publicación/Publicar (líneas 229-249). Bloques PARA/TIPO/DESCRIPCIÓN/FOTOS presentes. Playwright confirmó: max-width 580px, bg rgb(251,244,236), border-radius 24px en `.playwright-mcp/spec06-desktop-modal-open.png`.
- [x] «PARA» muestra exactamente los 8 niños de `childrenMock` con su primer nombre y avatar circular de la plantilla, más el chip «Toda la sala», y arranca sin ninguna selección.
  > ✅ Verificado: `components/shared/CreatePostDialog.tsx` líneas 261-290 — `childrenMock.map()` renderiza 8 chips con `child.name.split(" ")[0]` y avatar 26px (`child.avatarBg`/`child.avatarFg`). Chip «Toda la sala» en líneas 291-301. `INITIAL_FORM` (línea 41-46) arranca con `selectedChildSlugs: []` y `isWholeRoom: false`. Playwright verificó los 8 chips + «Toda la sala» visibles en `.playwright-mcp/spec06-desktop-modal-open.png`.
- [x] Se pueden seleccionar varios niños a la vez; al elegir «Toda la sala» se desmarcan todos los niños y al elegir un niño se desmarca «Toda la sala».
  > ✅ Verificado: `components/shared/CreatePostDialog.tsx` — `handleToggleWholeRoom` (línea 150-157) establece `isWholeRoom: true` y `selectedChildSlugs: []`. `handleToggleChild` (línea 159-171) establece `isWholeRoom: false` y toggla el child. `selectedChildSlugs` es un array que permite múltiples selecciones.
- [x] «TIPO» ofrece las 7 categorías con los colores de la plantilla, permite una sola selección, arranca sin selección y marca la elegida con el anillo de estado.
  > ✅ Verificado: `app/_data_mock.ts` líneas 355-362 — `postCategoriesMock` con 7 categorías y colores exactos (Comida #9A7B1E/#fff, Siesta #E7DCF6/#7B5FC0, Actividad #2E89A6/#fff, Logro #CFEBD8/#3E9B6C, Ánimo #F9D2DE/#C56486, Foto #FBD8CC/#D9684A, Anuncio #CCD8F4/#4E72C8). `CreatePostDialog.tsx` líneas 317-337 — cada categoría como chip con `style={{ backgroundColor: option.bg, color: option.fg }}`, `aria-pressed` para selección, anillo `ring-[2px] ring-[#3F362E]` cuando está seleccionada. `form.category` inicia en `null`.
- [x] «DESCRIPCIÓN» arranca vacía con el placeholder `Contá cómo le fue hoy…` y «FOTOS» es decorativo, sin `<input type="file">` ni subida.
  > ✅ Verificado: `CreatePostDialog.tsx` línea 45 — `description: ""` inicial. Línea 361 — `placeholder="Contá cómo le fue hoy…"`. Líneas 379-414 — bloque FOTOS con dos tiles 96×96, `aria-hidden="true"`, sin `<input type="file">`. Playwright confirmó 0 inputs de tipo file y textarea vacío en `.playwright-mcp/spec06-desktop-modal-open.png`.
- [x] Pulsar «Publicar» sin destinatarios, sin tipo o sin descripción no cierra el modal, muestra un error inline bajo cada bloque faltante y enfoca el primer error.
  > ✅ Verificado: `CreatePostDialog.tsx` líneas 187-217 — `handleSubmit` valida con `validateForm`, establece errores, encuentra el primer campo inválido con `FIELD_ORDER`, llama `focusFirstError()` y retorna temprano (no cierra el modal ni llama `onPublish`). Playwright confirmó: 3 errores visibles, modal sigue abierto, primer chip (Mateo) enfocado en `.playwright-mcp/spec06-desktop-validation-errors.png`.
- [x] Los errores inline desaparecen al corregir cada campo y la descripción inválida muestra borde `#D9583C`.
  > ✅ Verificado: `CreatePostDialog.tsx` — `clearFieldError` se llama en `handleToggleWholeRoom` (línea 151), `handleToggleChild` (línea 160), `handleSelectCategory` (línea 174), y en `onChange` del textarea (línea 355). Línea 366-369 — `border-[#D9583C]` cuando `errors.description`. Playwright confirmó que los errores desaparecen tras corregir cada campo en `.playwright-mcp/spec06-desktop-validation-errors.png`.
- [x] Publicar con al menos un destinatario, un tipo y una descripción no vacía cierra el modal, resetea el formulario y muestra un banner con el destinatario, el tipo y el aviso explícito de que no se guarda porque no hay base de datos.
  > ✅ Verificado: `CreatePostDialog.tsx` líneas 210-216 — `onPublish({audienceLabel, categoryLabel, description})`, luego `resetForm()` y `onClose()`. `AppShell.tsx` líneas 43-46 — `handlePublishCreatePost` establece `publishedDraft` y cierra el diálogo. Línea 126-132 — banner muestra `publishedDraft.audienceLabel`, `publishedDraft.categoryLabel` y el texto «Esta publicación no se guarda porque todavía no hay base de datos». Playwright confirmó en `.playwright-mcp/spec06-desktop-banner.png`.
- [x] El banner se cierra con «Cerrar» y no aparece al volver a abrir el modal; `feedMock.posts`, el feed y los accesos «Compartí un momento…» / «Editar» no se modifican.
  > ✅ Verificado: `AppShell.tsx` línea 136 — botón «Cerrar» llama `setPublishedDraft(null)`. Línea 39 — `handleOpenCreatePost` establece `setPublishedDraft(null)` antes de abrir. `feedMock` en `app/_data_mock.ts` sin cambios (posts, editHref a `/publicaciones/nueva` intactos). Playwright confirmó en `.playwright-mcp/spec06-desktop-banner.png`.
- [x] «Cancelar», Escape y el clic en el backdrop cierran el modal sin banner y dejan el formulario limpio (sin selección, descripción vacía y sin errores).
  > ✅ Verificado: `CreatePostDialog.tsx` — `handleCancel` (línea 139-142) via `onCancel={handleCancel}` (Escape y backdrop nativo del `<dialog>`), `handleDialogClick` (línea 144-148) para clic en backdrop, ambos llaman `handleDismiss()` → `resetForm()` + `onClose()`. Playwright confirmó Escape y backdrop clic cierran el modal en `.playwright-mcp/spec06-mobile-close.png`.
- [x] El diálogo expone `aria-labelledby`, nombres accesibles para los grupos «PARA» y «TIPO», `aria-pressed` en los chips y `aria-invalid`/`aria-describedby` en los bloques con error.
  > ✅ Verificado: `CreatePostDialog.tsx` — `aria-labelledby={titleId}` en `<dialog>` (línea 222). Fieldsets con `<legend>` PARA/TIPO proporcionan nombres accesibles (líneas 253, 309). `aria-pressed` en cada chip (líneas 271, 293, 325). `aria-invalid`/`aria-describedby` en fieldsets y textarea (líneas 255-256, 311-312, 362-364).
- [x] El modal es legible y no genera scroll horizontal en 390px ni en 1280px, manteniendo `AppShell` y el acceso desde el drawer móvil.
  > ✅ Verificado: `CreatePostDialog.tsx` línea 225 — `w-[calc(100%-32px)]`, `max-w-[580px]`, `max-h-[calc(100dvh-32px)] overflow-y-auto`. Chips con `flex flex-wrap gap-[9px]`. Playwright verificó `document.body.scrollWidth <= document.body.clientWidth` en 390px y 1280px (`.playwright-mcp/spec06-mobile-modal-open.png`, `spec06-desktop-modal-open.png`). Drawer móvil abre el modal y se cierra antes de mostrarlo.
- [x] No se agregó base de datos, API, server action, subida de fotos ni ruta `/publicaciones/nueva`.
  > ✅ Verificado: No hay nuevas rutas de API, server actions, `fetch`, localStorage, IndexedDB ni ruta `/publicaciones/nueva`. `npm run build` completó sin errores. `editHref` de `FeedPost` sigue apuntando a `/publicaciones/nueva` sin cambios en `app/_data_mock.ts`.
- [x] Los identificadores de código están en inglés, los textos visibles en español, sin `any` ni supresiones de TypeScript, y las capturas de verificación quedan en `.playwright-mcp/`.
  > ✅ Verificado: Identificadores en inglés (`selectedChildSlugs`, `isWholeRoom`, `handleSubmit`, etc.), textos visibles en español («Nueva publicación», «PARA», «Cancelar», etc.). No hay `any` ni `@ts-ignore`/`ts-expect-error` en `CreatePostDialog.tsx`, `Sidebar.tsx` ni `AppShell.tsx`. Capturas en `.playwright-mcp/`: `spec06-desktop-modal-open.png`, `spec06-desktop-banner.png`, `spec06-mobile-modal-open.png`, `spec06-mobile-close.png`.
- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores nuevos.
  > ✅ Verificado: `npx tsc --noEmit` pasó sin errores (exit code 0). `npm run lint` pasó con 0 errores (4 warnings pre-existing en `.github/modernize/`, no relacionados). `npm run build` completó exitosamente (Next.js 16.5.3 Turbopack, 9.0s, todas las rutas generadas).

## Decisiones

- **Sí:** `<dialog>` nativo con `showModal()`. Consistente con SPEC 04 y 05; aporta Escape, foco atrapado y `aria-modal` sin código extra.
- **No:** modal custom con `<div>` y manejo manual de foco/scroll.
- **Sí:** estado del modal y del banner en `AppShell`, con `Sidebar` como componente cliente que recibe `onCreatePost`. Permite abrir el modal desde cualquier ruta y mostrar un banner amplio sobre el contenido, sin crear una nueva ruta.
- **Sí:** solo el CTA del sidebar abre el modal. «Compartí un momento…» y «Editar» conservan sus enlaces placeholder de SPEC 01, fuera de este alcance.
- **Sí:** los 8 niños de `childrenMock` en «PARA» y «Toda la sala» como opción excluyente. La plantilla mostraba solo 3 nombres de ejemplo, pero la sala real del mock ya tiene 8 niños y la exclusividad evita destinatarios ambiguos.
- **Sí:** `PostCategory` separado de `PostType` y `postCategoriesMock` en `app/_data_mock.ts`. Cubre los 7 tipos del mockup sin romper el modelo de `FeedPost` ni simular la creación de un post.
- **Sí:** «FOTOS» decorativo sin selector de archivos. El usuario pidió solo ajuste de estilo y no hay backend donde guardar imágenes.
- **Sí:** descripción vacía y obligatoria. Evita publicar con el texto de ejemplo del mockup y mantiene una validación verificable.
- **Sí:** validar y mostrar confirmación «sin base de datos» sin tocar el feed. Sigue el patrón de SPEC 04 y 05.
- **No:** localStorage, IndexedDB ni backend. Aún no hay base de datos.

## Riesgos

| Riesgo                                                                                      | Mitigación                                                                                                                                                 |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El estado en `AppShell` afecta a todas las rutas y puede dejar el banner visible al navegar | State local sin persistencia, reset al abrir el modal y cleanup del `<dialog>` como en SPEC 04/05; validar con `npm run build` y navegación en Playwright. |
| El drawer móvil puede quedar encima del modal al pulsar el CTA                              | Llamar `onNavigate?.()` antes de `onCreatePost()` en el CTA del sidebar.                                                                                   |
| Confusión entre «Toda la sala» y niños seleccionados a la vez                               | Exclusividad rígida en el handler y estado representado como `isWholeRoom` + `selectedChildSlugs`.                                                         |
| `PostCategory` y `PostType` pueden confundirse en implementaciones futuras                  | Documentar en la spec que `PostCategory` es solo UI del modal y no se convierte en `FeedPost`.                                                             |

## Qué **no** hay en esta spec

- Base de datos, API, server actions ni persistencia.
- Alta de publicaciones en `feedMock.posts`, cambios en el feed ni routed `/publicaciones/nueva`.
- Cambios en `NewPostPrompt`, `PostCard` ni sus enlaces «Compartí un momento…» / «Editar».
- Subida o previsualización de fotos.
- Tests automatizados, dependencias nuevas o cambios de configuración global.

Cada uno de esos puntos, si se implementa, va en su propia spec.
