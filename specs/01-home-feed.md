# SPEC 01 — Home feed estático (plantilla Sala Soles)

> **Estado:** Aprobado
> **Depende de:** —
> **Fecha:** 2026-12-26
> **Objetivo:** Recrear la plantilla `references/pantallas/feed.dc.html` como la ruta `/` de OpenDayCare, con estilo visual idéntico, datos mock estáticos y comportamiento responsive con menú hamburguesa.

## Alcance

**Entra:**

- Reemplazar la página inicial por defecto de Next.js con la pantalla de feed (`/`, `app/page.tsx`).
- Reproducir el look & feel del mockup `references/pantallas/feed.dc.html` usando Tailwind CSS (valores lo más cercanos posible al mockup: colores, tipografía, tamaños, radios, sombras, espaciados, bordes, layout).
- Configurar tipografía global con `next/font/google`: `Fredoka` (400,500,600,700) y `Nunito` (400,500,600,700,800, italic 400), reemplazando Geist en `app/layout.tsx`.
- Actualizar `app/layout.tsx`: `lang="es"`, metadata de OpenDayCare (título y descripción acordes al producto/pantalla).
- Ajustar `app/globals.css` al tema cálido del mockup (fondo `#F6ECDF`, texto `#3F362E`, base tipográfica Nunito) e incluir el scrollbar custom del mockup.
- Crear data ficticia tipada en `app/_data_mock.ts` (usuario actual, sala, fecha/conteo, lista de publicaciones) con el contenido del mockup.
- Estructura de componentes en `components/home/`: `HomeFeed.tsx`, `Sidebar.tsx`, `FeedHeader.tsx`, `NewPostPrompt.tsx`, `PostCard.tsx`.
- Sidebar/navegación con los enlaces del mockup mapeados a rutas Next placeholder: logo/feed → `/`, “Nueva publicación”/“Editar”/composer → `/publicaciones/nueva`, “Niños” → `/ninos`, “Avisos” → `/avisos`, “Mi cuenta” → `/mi-cuenta`, cerrar sesión → `/login`, detalle/comentarios → `/publicaciones/1`, foto → `/publicaciones/1/foto`.
- Responsive: desktop `>= lg` (1024px) idéntico al mockup (sidebar fija 248px, contenido centrado máx. 760px). `< lg` barra superior con logo/marca + botón hamburguesa; al abrir, la misma sidebar se muestra como drawer lateral izquierdo con overlay (mismo contenido/estilo); el feed queda debajo a ancho completo con padding reducido.
- Íconos SVG inline equivalentes a los del mockup; placeholder de foto con borde punteado.
- Likes, contadores y acciones visuales/estáticos (sin interacción ni persistencia).

**Fuera de alcance (para specs futuras):**

- Autenticación, sesión real, roles o protección de rutas.
- Base de datos, API, fetch real o persistencia.
- Crear las páginas destino de los links placeholder (`/ninos`, `/avisos`, `/mi-cuenta`, `/login`, `/publicaciones/nueva`, `/publicaciones/1`, `/publicaciones/1/foto`).
- Crear/editar/publicar contenido real, subir fotos, likes/comentarios funcionales.
- Estados dinámicos de feed (vacío, carga, error, paginación, filtros).
- Tests automatizados y cambios de configuración fuera de los necesarios para esta pantalla (no se modifica `next.config.ts`).

## Modelo de datos

Esta feature no introduce base de datos; define una estructura mock tipada para render estático.

```ts
// app/_data_mock.ts
export type NavItem = {
  label: string;
  href: string;
  icon: "home" | "children" | "notices" | "account";
  active?: boolean;
};

export type CurrentUser = { name: string; initial: string; role: string; room: string; avatarColor: string };

export type PostType = "achievement" | "activity" | "announcement";

export type FeedPost = {
  id: string;
  type: PostType;
  author: { name: string; initial: string; avatarBg: string; avatarFg: string; icon?: "megaphone" };
  meta: string; // "14:20 · publicado por vos"
  audience: string; // "Para: familia de Mateo"
  body: string;
  photo?: { label: string; href: string };
  likes: number;
  comments: number;
  detailHref: string;
  editHref: string;
};

export type FeedMock = {
  roomLabel: string; // "GUARDERÍA · SALA SOLES"
  greeting: string; // "Buenas, Caro"
  summary: string; // "12 niños · martes 17 jun"
  sectionLabel: string; // "PUBLICADO HOY"
  currentUser: CurrentUser;
  nav: NavItem[];
  posts: FeedPost[];
};

export const feedMock: FeedMock = {
  /* contenido equivalente al HTML */
};
```

Convenciones:

- Los colores/labels de badge por tipo se resuelven en UI por `type` (`achievement` → "LOGRO" verde, `activity` → "ACTIVIDAD" celeste, `announcement` → "ANUNCIO" azul), manteniendo los valores visuales del mockup.
- El contenido textual (nombres, horas, textos, conteos) replica el mockup.
- Los identificadores de código (tipos, campos, componentes, archivos) van en inglés; el texto visible en la UI se mantiene en español.

## Plan de implementación

1. **Base de tema y fuentes.** En `app/layout.tsx` cargar `Fredoka` y `Nunito` con `next/font/google`, exponer variables CSS, poner `lang="es"` y metadata de OpenDayCare. En `app/globals.css` definir base cálida (fondo/texto/fuente por defecto) y scrollbar custom; mantener import de Tailwind. Verificación manual: la app carga con fondo `#F6ECDF` y tipografías correctas.
2. **Datos mock.** Crear `app/_data_mock.ts` con los tipos y `feedMock` con los 3 posts, usuario, sala y rutas placeholder indicadas. Verificación manual: `npx tsc --noEmit` pasa.
3. **Componentes presentacionales del home.** Crear `components/home/Sidebar.tsx`, `FeedHeader.tsx`, `NewPostPrompt.tsx` y `PostCard.tsx` usando Tailwind para replicar el markup/estilo del mockup (incluyendo SVGs inline y placeholder de foto enlazado). Verificación manual: componentes renderizan sin errores de tipos.
4. **Composición responsive con hamburguesa.** Crear `components/home/HomeFeed.tsx` como componente cliente (`"use client"`) que maneje el estado abierto/cerrado del drawer móvil; renderiza barra superior móvil (logo + hamburguesa), sidebar de escritorio fija y drawer móvil con overlay sobre el contenido. Verificación manual: en desktop se ve igual al mockup; en ancho móvil aparece hamburguesa y abre/cierra el drawer.
5. **Ensamble de ruta `/`.** Reemplazar `app/page.tsx` para importar `feedMock` y renderizar `HomeFeed`. Verificación manual: `npm run dev` muestra `/` con el feed completo, links con rutas placeholder y sin errores en consola.

## Criterios de aceptación

- [ ] Al abrir `/` se muestra el feed con sidebar, encabezado (“GUARDERÍA · SALA SOLES”, “Buenas, Caro”, “12 niños · martes 17 jun”), composer “Compartí un momento…”, separador “PUBLICADO HOY” y las 3 publicaciones del mockup (tipo `achievement`/LOGRO, tipo `activity`/ACTIVIDAD con foto, tipo `announcement`/ANUNCIO).
- [ ] El estilo visual coincide con `references/pantallas/feed.dc.html`: paleta cálida, tipografías Fredoka/Nunito, radios, bordes, sombras, badges e íconos SVG equivalentes.
- [ ] `app/layout.tsx` usa Fredoka y Nunito (no Geist), `lang="es"` y metadata de OpenDayCare.
- [ ] En viewport `>= 1024px` la distribución es idéntica al mockup (sidebar izquierda fija 248px + contenido principal con max-width 760px).
- [ ] En viewport `< 1024px` aparece una barra superior con logo y botón hamburguesa; al pulsarlo se abre la sidebar como drawer lateral izquierdo con overlay; al cerrar/overlay se oculta.
- [ ] Los enlaces navegan a las rutas placeholder definidas (`/`, `/publicaciones/nueva`, `/ninos`, `/avisos`, `/mi-cuenta`, `/login`, `/publicaciones/1`, `/publicaciones/1/foto`) y no quedan links `.dc.html`.
- [ ] La data del feed proviene de `app/_data_mock.ts` (no hardcodeada directamente en el JSX de la página).
- [ ] No se agregó autenticación, base de datos ni páginas destino nuevas.
- [ ] `npm run lint` y `npx tsc --noEmit` pasan sin errores.

## Decisiones

- **Sí:** Tailwind CSS para implementar el estilo, aproximando los valores inline del mockup. Mantiene el stack del repo y permite responsive.
- **No:** Copiar el HTML con estilos inline tal cual. Quedaría rígido y poco idiomático.
- **Sí:** Reemplazar Geist por Fredoka/Nunito en `layout.tsx` y `lang="es"`. Evita mezcla de fuentes y alinea la app al diseño.
- **Sí:** Rutas Next placeholder reales (no se crean páginas). Deja la navegación lista sin ampliar alcance.
- **No:** Links `#` o crear rutas destino vacías. `#` no refleja estructura; crear rutas amplía alcance.
- **Sí:** Data mock tipada en `app/_data_mock.ts`. Facilita reemplazo futuro por DB.
- **Sí:** Identificadores de código en inglés (`PostType = "achievement" | "activity" | "announcement"`), textos visibles en español. Cumple la regla de código limpio del proyecto sin alterar el diseño.
- **Sí:** Componentes en `components/home/` (`HomeFeed`, `Sidebar`, `FeedHeader`, `NewPostPrompt`, `PostCard`) y `components/shared/` solo si aparece algo común (no aplica en esta spec).
- **Sí:** Menú hamburguesa con drawer lateral + overlay en `< lg` (componente cliente para toggle). Conserva el look del mockup en móvil.
- **No:** Drawer con librería externa o reescritura visual móvil distinta. Se mantiene el mismo lenguaje visual.
- **Sí:** Scrollbar custom del mockup en `globals.css`.
- **Sí:** Likes/comentarios/editar estáticos. Sin auth/DB no hay interacción real.
- **No:** Incluir `support.js` ni atributos `data-dc-*` del export.

## Riesgos

| Riesgo                                                                                | Mitigación                                                                                                           |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| La fidelidad “idéntica” con Tailwind puede diferir por 1-2px respecto a inline styles | Usar valores arbitrarios de Tailwind (`text-[14.5px]`, `bg-[#F6ECDF]`, etc.) donde el token por defecto no coincida. |
| El drawer móvil introduce estado cliente en una app con `cacheComponents` habilitado  | Limitar `"use client"` a `components/home/HomeFeed.tsx` (solo toggle UI); datos siguen siendo estáticos.             |
| Fuentes externas (Google Fonts) cambian métricas si fallan                            | Usar `next/font/google` con `display: "swap"` y fallbacks (`system-ui`, `sans-serif`) equivalentes al mockup.        |

## Qué **no** hay en esta spec

- Autenticación, base de datos o backend.
- Páginas/rutas destino reales más allá de `/`.
- Interacciones reales (publicar, editar, like, comentar, subir foto).
- Tests automatizados.

Cada uno de esos puntos, si se implementa, va en su propia spec.
