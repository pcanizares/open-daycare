# SPEC 03 — Pantallas de login y activación de cuenta

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-27
> **Objetivo:** Implementar las rutas `/login` y `/activate-account` replicando el look visual de `references/pantallas/login.dc.html` y `references/pantallas/activar-cuenta.dc.html`, como pantallas estáticas sin autenticación ni base de datos.

## Alcance

**Entra:**

- Crear la ruta `/login` (`app/login/page.tsx`) tomando como referencia `references/pantallas/login.dc.html`.
- Crear la ruta `/activate-account` (`app/activate-account/page.tsx`) tomando como referencia `references/pantallas/activar-cuenta.dc.html`.
- Replicar el look visual de ambas plantillas con Tailwind CSS v4 (colores, tipografía Fredoka/Nunito, radios, bordes, sombras, espaciados, gradientes, iconos SVG y layout).
- Login único: eliminar por completo el bloque “INGRESO COMO” y los botones “Personal/Familia” de la plantilla; no dejar selector visible ni lógica de rol.
- Mantener en `/login` la composición visual de acceso: marca OpenDayCare + panel ilustrado izquierdo, y panel derecho con título “Iniciar sesión”, texto “Ingresá para ver el día de hoy.”, campos Email/Contraseña, enlace “¿Olvidaste tu contraseña?” y CTA “Iniciar sesión”.
- Mantener en `/activate-account` la composición visual del mockup: ícono/logo, título, texto introductorio, tarjeta de invitación (“M”, “Te invitaron a seguir a”, “Mateo · Sala Soles”), campos “CÓDIGO DE INVITACIÓN”, “EMAIL”, “CREAR CONTRASEÑA”, bloque visual de consentimiento marcado y CTA “Activar mi cuenta”.
- Estado visual precargado equivalente al mockup (valores por defecto visibles: email en login, código `7K4P9`, email y contraseña en activar cuenta, consentimiento mostrado como marcado). Sin validación, sin submit real, sin manejo de estado de formulario.
- Navegación con `next/link` usando este mapeo:
  - `/login` CTA “Iniciar sesión” → `/`
  - `/login` “¿Olvidaste tu contraseña?” → `/forgot-password` (placeholder, ruta no creada)
  - `/login` “Activá tu cuenta” → `/activate-account`
  - `/activate-account` CTA “Activar mi cuenta” → `/login`
  - `/activate-account` “¿Ya tenés cuenta? Iniciar sesión” → `/login`
- Metadata por ruta: `/login` con título “Iniciar sesión · OpenDayCare”; `/activate-account` con título “Activar cuenta · OpenDayCare”.
- Responsive: conservar la intención visual de las plantillas. `/login` muestra dos columnas en desktop (`>= lg`) y se apila en pantallas menores sin scroll horizontal. `/activate-account` mantiene el formulario centrado y legible en móvil.
- Componentes presentacionales en `components/auth/`: `LoginScreen.tsx` y `ActivateAccountScreen.tsx`; las páginas de `app/` solo componen y exportan metadata.

**Fuera de alcance (para specs futuras):**

- Autenticación real, sesiones, roles, protección de rutas o redirecciones por estado de usuario.
- Base de datos, API, server actions, persistencia o verificación real de código de invitación.
- Validación de formularios, mensajes de error, estados de carga, recuperación de contraseña o flujo real de activación.
- Crear rutas destino placeholder (`/forgot-password`, `/familia-feed` u otras) o cualquier pantalla adicional.
- Selector/flujo “Personal/Familia” (eliminado en esta spec).
- Lógica interactiva del consentimiento (checkbox real con estado), mostrar/ocultar contraseña o autocompletado avanzado.
- Tests automatizados y cambios de configuración (`next.config.ts`), dependencias nuevas o cambios de tema global más allá de lo ya existente.

## Modelo de datos

Esta feature no introduce estructuras de datos nuevas ni mocks. Reutiliza la configuración visual/global existente de SPEC 01 (fuentes Fredoka/Nunito, paleta y estilos base en `app/layout.tsx` y `app/globals.css`) y contenido estático definido en los componentes de pantalla.

## Plan de implementación

Nota previa al código: revisar las guías locales de Next.js en `node_modules/next/dist/docs/` y Context7 para confirmar las APIs vigentes de Next.js 16.5.3 App Router para páginas (`page.tsx`) y `metadata` en rutas estáticas.

1. **Crear pantalla de login.** Crear `components/auth/LoginScreen.tsx` con el markup/estilos equivalentes a `references/pantallas/login.dc.html`, eliminando el bloque “INGRESO COMO” y conservando panel de marca, campos Email/Contraseña, enlace de recuperación y CTA. Usar `next/link` para los enlaces/CTA del mapeo definido y valores visuales por defecto (`caro@opendaycare.com`, placeholder de contraseña). Verificación manual: la pantalla renderiza sin errores de tipos y no aparece texto “INGRESO COMO”, “Personal” ni “Familia”.
2. **Crear ruta `/login`.** Crear `app/login/page.tsx` como server component que exporta `metadata` (`title: "Iniciar sesión · OpenDayCare"`) y renderiza `LoginScreen`. Verificación manual: abrir `/login` muestra la pantalla con el layout esperado.
3. **Crear pantalla de activación.** Crear `components/auth/ActivateAccountScreen.tsx` con el markup/estilos equivalentes a `references/pantallas/activar-cuenta.dc.html`: encabezado, tarjeta de invitado, campos código/email/contraseña, bloque de consentimiento marcado y CTA/enlace de inicio de sesión. Usar `next/link` para CTA y enlace secundario según mapeo. Verificación manual: la pantalla muestra los valores `7K4P9`, `lucia.fernandez@gmail.com`, “Mateo · Sala Soles” y el consentimiento marcado.
4. **Crear ruta `/activate-account`.** Crear `app/activate-account/page.tsx` como server component que exporta `metadata` (`title: "Activar cuenta · OpenDayCare"`) y renderiza `ActivateAccountScreen`. Verificación manual: abrir `/activate-account` muestra la pantalla con el layout esperado.
5. **Verificación visual y técnica.** Revisar responsive en desktop/móvil, confirmar enlaces del mapeo y ausencia de selector de rol/DB/auth. Tomar capturas con Playwright MCP y guardarlas en `.playwright-mcp/`. Ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build`. Verificación manual: no hay errores nuevos y las capturas quedan en `.playwright-mcp/`.

## Criterios de aceptación

- [x] Al abrir `/login` se muestra una pantalla de login único con panel de marca OpenDayCare y formulario con título “Iniciar sesión”, texto “Ingresá para ver el día de hoy.”, campos “EMAIL” y “CONTRASEÑA”, enlace “¿Olvidaste tu contraseña?” y CTA “Iniciar sesión”.

  > ✅ Verificado: inspección de `components/auth/LoginScreen.tsx` confirma marca “OpenDayCare”, panel izquierdo con copy, heading “Iniciar sesión”, texto “Ingresá para ver el día de hoy.”, labels “EMAIL”/“CONTRASEÑA”, enlace “¿Olvidaste tu contraseña?” y CTA “Iniciar sesión”. Playwright (http://localhost:3000/login, server local en puerto 3000) capturó `.playwright-mcp/spec03-login-desktop.png` y snapshot `.playwright-mcp/spec03-login-desktop.yml` mostrando esos elementos.

- [x] En `/login` no aparece el selector “INGRESO COMO” ni los botones “Personal”/“Familia”, y no existe lógica de rol en la UI.

  > ✅ Verificado: búsqueda `rg "INGRESO COMO|Personal/Familia|Personal|Familia"` en `app/login`, `components/auth`, `app/activate-account` no devolvió coincidencias (solo menciones históricas en specs/referencias HTML). `LoginScreen.tsx` no contiene estado, handlers ni condicionales de rol; es componente presentacional sin `"use client"`.

- [x] El CTA “Iniciar sesión” en `/login` navega a `/`, “¿Olvidaste tu contraseña?” navega a `/forgot-password` y “Activá tu cuenta” navega a `/activate-account`.

  > ✅ Verificado: `components/auth/LoginScreen.tsx` usa `next/link` con `href="/"` (CTA), `href="/forgot-password"` (recuperación) y `href="/activate-account"` (“Activá tu cuenta”). Playwright snapshot de `/login` expone los links con URLs `/`, `/forgot-password`, `/activate-account`. Context7 Next.js (`/vercel/next.js`) confirma patrón App Router: `import Link from 'next/link'` + `<Link href="...">`.

- [x] Al abrir `/activate-account` se muestra el formulario visual del mockup con título “Bienvenida a OpenDayCare”, tarjeta “Te invitaron a seguir a / Mateo · Sala Soles”, campos “CÓDIGO DE INVITACIÓN”, “EMAIL”, “CREAR CONTRASEÑA”, consentimiento marcado y CTA “Activar mi cuenta”.

  > ✅ Verificado: `components/auth/ActivateAccountScreen.tsx` contiene título, texto introductorio, inicial “M”, tarjeta “Te invitaron a seguir a / Mateo · Sala Soles”, inputs con defaults `7K4P9`, `lucia.fernandez@gmail.com`, `contraseña` (type password) y bloque de consentimiento con ícono check. Playwright capturó `.playwright-mcp/spec03-activate-desktop.png` y `.playwright-mcp/spec03-activate-desktop.yml` en `/activate-account` mostrando esos contenidos.

- [x] En `/activate-account`, “Activar mi cuenta” navega a `/login` y “¿Ya tenés cuenta? Iniciar sesión” navega a `/login`.

  > ✅ Verificado: `components/auth/ActivateAccountScreen.tsx` define ambos enlaces con `Link` de `next/link` apuntando a `href="/login"` (CTA y enlace secundario). Playwright snapshot de `/activate-account` muestra ambos links con URL `/login`.

- [x] El estilo visual de ambas rutas respeta la plantilla correspondiente (paleta cálida, tipografías Fredoka/Nunito, gradientes, radios, bordes, sombras e iconografía SVG equivalente) y no requiere cambios en `app/globals.css` ni `app/layout.tsx`.

  > ✅ Verificado: ambos componentes usan clases Tailwind con paleta/gradientes/radios/sombras (`#FBF4EC`, gradiente coral, `rounded-[14px]`, sombras) y tipografía `font-[family-name:var(--font-fredoka)]`; SVGs de sol/check presentes. `app/layout.tsx` y `app/globals.css` conservan la configuración de SPEC 01 (Fredoka/Nunito, `lang="es"`, `metadata`, tema). `git status --short` solo muestra `specs/03-login-activate-account.md` modificado (sin cambios en layout/globals).

- [x] En viewport `>= 1024px` `/login` se muestra en dos columnas; en `< 1024px` las secciones se apilan sin overflow horizontal. `/activate-account` se mantiene centrada y legible en móvil.

  > ✅ Verificado: `LoginScreen.tsx` usa `grid grid-cols-1 ... lg:grid-cols-[1.05fr_1fr]` y contenedores `w-full/max-w`; `ActivateAccountScreen.tsx` usa `flex min-h-screen items-center justify-center` con `max-w-[440px]`. Playwright screenshots responsive: `.playwright-mcp/spec03-login-desktop.png` (1280x800, dos columnas), `.playwright-mcp/spec03-login-mobile.png` (390x844, apilado), `.playwright-mcp/spec03-activate-mobile.png` (390x844, centrado/legible).

- [x] Las rutas exportan metadata de título correcta (“Iniciar sesión · OpenDayCare” y “Activar cuenta · OpenDayCare”).

  > ✅ Verificado: `app/login/page.tsx` exporta `export const metadata: Metadata = { title: "Iniciar sesión · OpenDayCare" };`; `app/activate-account/page.tsx` exporta `title: "Activar cuenta · OpenDayCare"`. Context7 Next.js (`/vercel/next.js`) confirma API vigente: exportar objeto `metadata` de tipo `Metadata` en `page.tsx/layout.tsx` (App Router, Server Component).

- [x] No se agregó autenticación, base de datos, validación real ni rutas destino adicionales; los formularios son solo presentación visual.

  > ✅ Verificado: búsqueda en auth/login/activate no encontró `use client`, server actions, db/prisma/supabase/auth/session handlers. Componentes son presentacionales con `defaultValue`/`placeholder` y CTAs como `Link`; no hay `onSubmit`, validación ni fetch. No se creó ruta `/forgot-password` (solo enlace placeholder). `git status --short` no muestra rutas nuevas fuera de las ya existentes.

- [x] Las verificaciones visuales con Playwright MCP guardan capturas/snapshots en `.playwright-mcp/`.

  > ✅ Verificado: capturas/snapshots generados en esta verificación dentro de `.playwright-mcp/`: `spec03-login-desktop.png/yml`, `spec03-login-mobile.png/yml`, `spec03-activate-desktop.png/yml`, `spec03-activate-mobile.png/yml`.

- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores nuevos.
  > ✅ Verificado: `npx tsc --noEmit` finalizó sin errores (exit 0). `npm run lint` finalizó con 0 errores y 4 warnings preexistentes en `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs` (variables no usadas), sin errores en rutas/componentes auth. `npm run build` (Next.js 16.5.3 Turbopack) compiló OK y prerenderizó `/login` y `/activate-account` como rutas estáticas.

## Decisiones

- **Sí:** crear solo `/login` y `/activate-account`. Cumple el pedido sin ampliar superficie de rutas.
- **Sí:** eliminar completamente el selector “Personal/Familia” del login. El acceso pedido es único.
- **No:** conservar el selector como UI estática. Mantendría una decisión de producto descartada y confundiría el flujo.
- **Sí:** mapear “Iniciar sesión” a `/` y “Activar mi cuenta” a `/login`. Permite navegar el flujo visual sin inventar sesión ni backend.
- **Sí:** “¿Olvidaste tu contraseña?” apunta a `/forgot-password` como placeholder no creado. Mantiene el enlace visible sin ampliar alcance.
- **Sí:** implementar look visual estático con valores por defecto equivalentes al mockup. Respeta la restricción “solo look visual / sin DB”.
- **No:** agregar validación, submit handlers, estado de formulario o toggle de contraseña. No aportan al objetivo visual y agregan comportamiento no pedido.
- **Sí:** usar componentes presentacionales en `components/auth/` y páginas server en `app/`. Mantiene consistencia con la organización del proyecto.
- **Sí:** reutilizar fuentes/tema global existentes de SPEC 01. Evita cambios innecesarios en layout/global CSS.
- **Sí:** usar `next/link` para navegación interna. Alinea con App Router y evita enlaces HTML crudos.

## Riesgos

| Riesgo                                                                                  | Mitigación                                                                                                                            |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| La conversión de HTML inline a Tailwind altera detalles (espaciado, gradiente, sombras) | Usar valores arbitrarios de Tailwind (`bg-[#...]`, `text-[...]`, `shadow-[...]`) y comparar contra las plantillas con Playwright MCP. |
| El layout de dos columnas de `/login` genera overflow en móvil                          | Apilar columnas en `< lg`, usar `min-h-screen`, anchos `w-full` y padding responsivo; verificar con captura móvil.                    |
| Los inputs precargados generan confusión sobre comportamiento real                      | Mantener CTAs como enlaces de navegación y documentar en criterios/alcance que no hay validación ni persistencia.                     |
| Se rompe consistencia visual por cambios globales innecesarios                          | No tocar `app/layout.tsx` ni `app/globals.css`; limitar cambios a rutas/componentes nuevos de auth.                                   |

## Qué **no** hay en esta spec

- Autenticación, sesión, roles o protección de rutas.
- Base de datos, API o persistencia.
- Validación de formularios o recuperación de contraseña real.
- Rutas extra (`/forgot-password`, `/familia-feed`) o pantallas adicionales.
- Interacciones reales de formulario más allá de la navegación por enlaces/CTAs.

Cada uno de esos puntos, si se implementa, va en su propia spec.
