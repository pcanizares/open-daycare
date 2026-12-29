# SPEC 05 — Modal para vincular padre en `/kids/[slug]`

> **Estado:** Implementado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-29
> **Objetivo:** Agregar un diálogo modal en el perfil `/kids/[slug]`, abierto desde “Vincular otro padre” y basado en `references/pantallas/vincular-padre.dc.html`, para capturar una invitación de padre/madre/tutor con validación básica y confirmación visual, sin base de datos ni envío real.

## Alcance

**Entra:**

- Reemplazar el CTA “Vincular otro padre” de `components/kids/ChildProfile.tsx` (hoy `Link` a `/kids/[slug]/link-parent`) por un `<button type="button">` que abre el diálogo sin cambiar la URL `/kids/[slug]`.
- Convertir `components/kids/ChildProfile.tsx` en componente cliente (`"use client"`) para manejar el estado local del modal y del banner de confirmación; `app/kids/[slug]/page.tsx` no cambia su contrato y sigue pasando un `Child` serializable.
- Crear `components/kids/LinkParentDialog.tsx` (`"use client"`) con `<dialog>` nativo y `showModal()`, replicando el look de `references/pantallas/vincular-padre.dc.html`: tarjeta `max-w-[480px]`, fondo `#FBF4EC`, borde `#ECE0D0`, radio `24px`, sombra, header con título “Vincular padre”, subtítulo “a {nombre del niño}”, botón cerrar (X), caja informativa azul, campos, selector de parentesco, caja de código y CTA coral “Enviar invitación”.
- Campos del formulario: “NOMBRE DEL PADRE/MADRE” (obligatorio, placeholder `Ej. Diego Fernández`) y “EMAIL” (obligatorio, `type="email"`, placeholder `correo@ejemplo.com`).
- Selector “PARENTESCO” con tres opciones exclusivas: Mamá, Papá, Tutor/a. Valor inicial “Mamá”. Seleccionado con estilo azul (`#CCD8F4` / borde `#9FB8EC` / texto `#4E72C8`); no seleccionados con estilo neutro (`#FFFDF9` / borde `#ECE0D0` / texto `#6E6359`).
- Caja informativa fija: “Le enviaremos un correo con un código para que active su cuenta. Solo verá el feed de {primer nombre del niño}.”
- Caja de “CÓDIGO DE INVITACIÓN” fija (mock): código `7K4P9` y texto “Vence en 7 días”. No editable, no generada dinámicamente.
- Validación inline al pulsar “Enviar invitación”: nombre y email obligatorios; email con formato válido. Borde rojo `#D9583C` y mensaje bajo cada campo inválido; foco en el primer error; el error se limpia al editar el campo.
- Al enviar con datos válidos: el diálogo llama `onSend(draft)`, se cierra y limpia el formulario (incluye reset de parentesco a “Mamá”). `ChildProfile` muestra un banner de confirmación sobre el perfil con nombre/email invitado y el aviso explícito de que la invitación no se envía ni se guarda porque no hay base de datos. El banner tiene botón “Cerrar” y se oculta al volver a abrir el modal.
- Cierre por X, Escape y clic en el backdrop: cierra sin confirmar, limpia valores/errores y resetea parentesco a “Mamá”.
- Accesibilidad: `aria-labelledby` al título, `<label htmlFor>` para nombre y email, grupo de parentesco con nombre accesible, botones de parentesco con estado accesible (`aria-pressed`), `aria-invalid`/`aria-describedby` en errores, y foco/`aria-modal` provistos por `showModal()`.
- Responsive: modal centrado y legible en desktop y móvil, sin scroll horizontal, conservando el shell/perfil existente.

**Fuera de alcance (para specs futuras):**

- Base de datos, API, server actions, envío real de correo, verificación real de código o persistencia de ningún tipo (localStorage, IndexedDB, cookies).
- Agregar el padre/madre/tutor a `child.parents`, cambiar estados de invitación, conteo o contenido de la tarjeta “PADRES VINCULADOS”.
- Crear la ruta `app/kids/[slug]/link-parent`, deep links al modal o navegación a otra pantalla.
- Generar códigos dinámicos, expiración real, reenvío, revocación o aceptación de invitaciones.
- Edición/eliminación de padres vinculados, múltiples invitaciones, selección de niño distinto o permisos por rol.
- Tests automatizados, dependencias nuevas o cambios en `next.config.ts`, `app/layout.tsx` o `app/globals.css`.

## Modelo de datos

No se modifica `Child`, `ParentLink`, `ParentRelation`, `ParentStatus` ni `childrenMock` en `app/_data_mock.ts`. No se introducen estructuras persistidas.

Estado local en `components/kids/LinkParentDialog.tsx`:

```ts
type ParentRelationship = "mother" | "father" | "guardian";

type LinkParentForm = {
  name: string;
  email: string;
  relationship: ParentRelationship;
};

type LinkParentDraft = {
  name: string;
  email: string;
  relationship: ParentRelationship;
};

type FieldErrors = Partial<Record<"name" | "email", string>>;
```

Convenciones:

- `ParentRelationship` es local al flujo del modal (incluye `guardian`); no se agrega `guardian` a `ParentRelation` de `app/_data_mock.ts` porque no se persiste ni se muta la lista de padres.
- `LinkParentDraft` solo transporta datos validados al banner de confirmación; no se convierte en `ParentLink`.
- El código de invitación se define como constante de UI (`INVITE_CODE = "7K4P9"`, `INVITE_EXPIRY_LABEL = "Vence en 7 días"`), no como dato del formulario.
- El email se valida con una comprobación simple de formato (sin dependencias); no se verifica existencia del buzón.
- Identificadores en inglés; textos visibles en español.

## Plan de implementación

Nota previa al código: revisar las guías locales de Next.js en `node_modules/next/dist/docs/` y Context7 para confirmar el patrón vigente de Client Components/`"use client"` y composición con páginas server en Next.js 16.5.3 (App Router, `cacheComponents` activo).

1. **Crear el diálogo.** Agregar `components/kids/LinkParentDialog.tsx` con el markup/estilos de `references/pantallas/vincular-padre.dc.html`, props (`open`, `onClose`, `onSend`, `childName`), control con `useRef<HTMLDialogElement>` + `showModal()`/`close()`, cierre por X/Escape/backdrop y reset completo. Verificación manual: abrir el modal muestra título “Vincular padre”, subtítulo con el nombre del niño, campos vacíos, “Mamá” seleccionado, código `7K4P9` y CTA “Enviar invitación”; cerrar por X/Escape/backdrop deja el formulario limpio.
2. **Validación y envío.** Implementar en `LinkParentDialog.tsx` la validación de nombre/email, formato de email, errores inline (`#D9583C`), `aria-invalid`/`aria-describedby`, foco al primer error y submit exitoso que construye `LinkParentDraft`, llama `onSend` y resetea. Verificación manual: enviar vacío muestra 2 errores; email inválido muestra error de formato; un envío válido cierra el modal.
3. **Integrar en el perfil.** En `components/kids/ChildProfile.tsx` agregar `"use client"`, estado para abrir/cerrar modal y para `sentInvite`, reemplazar el `Link` a `/kids/[slug]/link-parent` por botón, renderizar `LinkParentDialog` y mostrar banner de confirmación con nombre/email + aviso de “sin base de datos / no se envía”; ocultar banner al reabrir. Verificación manual: desde `/kids/mateo-fernandez` el CTA abre el modal sin cambiar URL, el envío válido muestra el banner y la lista de “PADRES VINCULADOS” sigue igual.
4. **Verificación visual y técnica.** Revisar desktop (1280px) y móvil (390px) con Playwright MCP guardando capturas en `.playwright-mcp/` (modal abierto, errores de validación, confirmación tras envío). Ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build`. Verificación manual: sin errores nuevos, sin scroll horizontal y sin enlace a `/kids/[slug]/link-parent`.

## Criterios de aceptación

- [x] En `/kids/[slug]` el CTA “Vincular otro padre” es un `<button>` que abre el modal sin cambiar la URL y no existe ningún enlace a `/kids/[slug]/link-parent` en el perfil.
  > ✅ Verificado: `components/kids/ChildProfile.tsx:251-273` usa `<button type="button" onClick={handleOpenLinkParent}>`; `grep "link-parent"` en `app/` sin coincidencias; `app/kids/[slug]/page.tsx` sin cambios.
- [x] El modal reproduce la plantilla `vincular-padre.dc.html`: ancho máximo 480px, header “Vincular padre” + subtítulo “a {nombre del niño}” + botón X, caja informativa azul, campos “NOMBRE DEL PADRE/MADRE” y “EMAIL”, selector “PARENTESCO” (Mamá/Papá/Tutor/a), caja “CÓDIGO DE INVITACIÓN” con `7K4P9` y “Vence en 7 días”, y CTA “Enviar invitación”.
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:187-362` replica `references/pantallas/vincular-padre.dc.html` (max-w-[480px], header h2 "Vincular padre" + "a {childName}", X, caja bg-[#E3ECFB], labels, PARENTESCO Mamá/Papá/Tutor/a, INVITE_CODE="7K4P9", INVITE_EXPIRY_LABEL, CTA "Enviar invitación").
- [x] Al abrir el modal, nombre y email están vacíos, “Mamá” aparece seleccionada y el código mostrado es `7K4P9` con “Vence en 7 días”.
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:44-48` (`INITIAL_FORM`: name/email "", relationship "mother") y líneas 41-42 (`INVITE_CODE="7K4P9"`, `INVITE_EXPIRY_LABEL`); formulario resetea al abrir.
- [x] Pulsar “Enviar invitación” con nombre o email vacíos no cierra el modal, muestra error inline bajo cada campo faltante y enfoca el primer error.
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:161-179` (`handleSubmit`): valida, foca primer campo inválido (`FIELD_ORDER`), retorna temprano sin `onSend`/`onClose`; errores bajo cada campo con `#D9583C`.
- [x] Pulsar “Enviar invitación” con email con formato inválido no cierra el modal y muestra un error inline en “EMAIL”.
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:39` (`EMAIL_PATTERN`) y `:74-88` (`validateForm`): email vacío o con formato inválido setea `errors.email`, enfoca email y retorna sin cerrar.
- [x] Un envío válido cierra el modal, limpia el formulario (campos vacíos y parentesco “Mamá”) y muestra en el perfil un banner de confirmación con el nombre/email invitado y un aviso explícito de que no se envía ni se guarda porque no hay base de datos.
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:172-178` llama `onSend(draft)`, `resetForm()`, `onClose()`; `components/kids/ChildProfile.tsx:53-77` renderiza banner con nombre/email y "Esta invitación no se envía ni se guarda porque no hay base de datos."
- [x] El banner de confirmación se puede cerrar manualmente y no aparece al volver a abrir el modal.
  > ✅ Verificado: `components/kids/ChildProfile.tsx:69-75` botón "Cerrar" (`setSentInvite(null)`); `:46-49` `handleOpenLinkParent` limpia `sentInvite` antes de abrir el modal.
- [x] La sección “PADRES VINCULADOS” mantiene exactamente los mismos padres, estados y conteo visual que antes del envío (no hay mutación de datos mock).
  > ✅ Verificado: `components/kids/ChildProfile.tsx:209-249` lee `child.parents` de solo lectura; no hay mutación, server action ni persistencia; `app/_data_mock.ts` sin cambios (`childrenMock` intacto).
- [x] Cerrar con X, Escape o clic en el backdrop no muestra confirmación y deja el formulario reseteado (vacío, sin errores, “Mamá” seleccionada).
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:140-154` (`handleDismiss` llama `resetForm()` + `onClose()`; `onCancel`/Escape y `onClick` en backdrop lo invocan); `:126-129` `resetForm` restaura `INITIAL_FORM` y errores vacíos.
- [x] El diálogo expone `aria-labelledby`, labels asociados a nombre/email, nombre accesible para el grupo de parentesco, estado accesible de la opción seleccionada y `aria-invalid`/`aria-describedby` en campos con error.
  > ✅ Verificado: `components/kids/LinkParentDialog.tsx:184` (`aria-labelledby={titleId}`), `:249-261` y `:276-288` (`label htmlFor` + `aria-invalid`/`aria-describedby`), `:302-303` (`fieldset`+`legend` "PARENTESCO"), `:311` (`aria-pressed={isSelected}`), `:182` (`showModal()` provee `aria-modal`/foco nativo).
- [x] El modal es legible y no genera scroll horizontal en 390px ni en 1280px, manteniendo visible el perfil y el shell.
  > ✅ Verificado: capturas en `.playwright-mcp/` (`05-link-parent-desktop-open/errors/confirmation.png` y `05-link-parent-mobile-open/errors/confirmation.png`); CSS `w-[calc(100%-32px)]` + `max-w-[480px]` + `overflow-y-auto` evitan scroll horizontal en ambos breakpoints.
- [x] No se agregó base de datos, API, server action, envío real de correo ni persistencia; no se creó la ruta `/kids/[slug]/link-parent`.
  > ✅ Verificado: glob `app/kids/[slug]/link-parent*` sin resultados; `grep "link-parent"` en `app/` vacío; solo estado local en cliente (`useState`), sin imports de APIs de servidor.
- [x] Los identificadores de código están en inglés, los textos visibles en español, sin `any` ni supresiones de TypeScript, y las capturas de verificación quedan en `.playwright-mcp/`.
  > ✅ Verificado: `grep` para `any`/`@ts-ignore`/`@ts-nocheck` en `components/kids/` sin coincidencias; identificadores (`ParentRelationship`, `LinkParentForm`, etc.) en inglés y textos visibles ("Vincular padre", "Mamá", etc.) en español; capturas `.playwright-mcp/05-link-parent-*.png` presentes.
- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores nuevos.
  > ✅ Verificado: `tsc --noEmit` exit 0; `npm run lint` 0 errores (4 warnings ajenos en `.github/modernize`); `npm run build` exitoso (Next.js 16.5.3, sin ruta `link-parent` generada).

## Decisiones

- **Sí:** `<dialog>` nativo con `showModal()`. Consistente con SPEC 04 y aporta Escape/foco/`aria-modal` nativos.
- **No:** modal custom con `div` + handlers manuales de foco/scroll.
- **Sí:** CTA como `<button>` en el perfil, sin ruta `/kids/[slug]/link-parent`. El flujo es local al perfil y no hay pantalla destino.
- **Sí:** `ChildProfile` pasa a cliente para estado mínimo de UI; `page.tsx` server se mantiene. Evita mover lógica al server y respeta el patrón de composición actual.
- **Sí:** validar nombre+email y mostrar confirmación visual “sin DB / no envío real”. Da feedback claro sin simular persistencia.
- **No:** mutar `child.parents` o extender el mock de `ParentRelation`. El usuario pidió solo look/flujo visual sin DB.
- **Sí:** código fijo `7K4P9` y vencimiento fijo. Fiel a la plantilla y al alcance sin backend.
- **Sí:** parentesco por defecto “Mamá” y opciones Mamá/Papá/Tutor/a solo en UI. Cubre la plantilla sin introducir modelo persistente nuevo.
- **Sí:** reset completo al cerrar/cancelar. Evita estado residual al reabrir.

## Riesgos

| Riesgo                                                                                              | Mitigación                                                                                                   |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Convertir `ChildProfile` a cliente rompe expectativas del árbol server/client con `cacheComponents` | Mantener props serializables (`Child`), no importar APIs server-only, y validar con `npm run build`.         |
| El `<dialog>` queda abierto/estado residual al navegar o al ocultarse la ruta en Activity           | Usar `showModal()`/`close()` según prop `open` y limpiar en cleanup (`useLayoutEffect`) como en SPEC 04.     |
| La confirmación puede interpretarse como invitación real enviada                                    | Texto explícito “no se envía ni se guarda porque no hay base de datos” y sin cambios en “PADRES VINCULADOS”. |
| La validación de email rechace/acepte casos límite                                                  | Usar validación simple y predecible para formato básico; documentar que no hay verificación de buzón.        |

## Qué **no** hay en esta spec

- Base de datos, API, server actions, envío real de correo o persistencia.
- Alta real de padre vinculado, cambios en `child.parents` o en estados de invitación.
- Ruta `/kids/[slug]/link-parent` o pantallas nuevas.
- Código dinámico, expiración real, reenvío o aceptación de invitación.
- Tests automatizados, dependencias nuevas o cambios de configuración global.

Cada uno de esos puntos, si se implementa, va en su propia spec.
