# SPEC 04 — Modal para agregar niño en `/kids`

> **Estado:** Aprobado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-27
> **Objetivo:** Agregar un diálogo modal en `/kids`, abierto desde el botón «Agregar niño» y basado en `references/pantallas/agregar-nino.dc.html`, con campos obligatorios validados, máscara de fecha `dd/mm/aaaa`, selector de salas mock y confirmación de guardado sin base de datos ni modificación del listado.

## Alcance

**Entra:**

- Convertir el CTA «Agregar niño» de `components/kids/KidsDirectory.tsx` de `Link` a `/kids/new` en un `<button>` que abre el diálogo sin cambiar la ruta `/kids`.
- Crear `components/kids/AddChildDialog.tsx` (`"use client"`) con `<dialog>` nativo y `showModal()`, replicando `references/pantallas/agregar-nino.dc.html`: tarjeta `max-w-[520px]`, header «Cancelar» / «Agregar niño» / «Guardar», tipografía Fredoka/Nunito, paleta cálida, radios `14px`/`24px`, bordes `#EADFD0`/`#ECE0D0` y sombra de la plantilla.
- Campos del formulario: «NOMBRE COMPLETO» (obligatorio, placeholder `Ej. Martina López`), «FECHA DE NACIMIENTO» (obligatoria, placeholder `dd/mm/aaaa`), «SALA» (obligatoria, select con placeholder «Seleccioná una sala»), «ALERGIAS (ETIQUETAS)» (opcional, placeholder `Ej. Maní, Lactosa`) y «NOTAS MÉDICAS» (opcional, textarea con placeholder `Indicaciones, medicación, contactos…`).
- Máscara propia de fecha sin dependencias: `inputMode="numeric"`, `maxLength={10}`, solo dígitos, inserción automática de `/` tras los dígitos 2 y 4, y validación de fecha de calendario real no futura.
- Mock de salas en `app/_data_mock.ts` con cuatro opciones: Soles, Lunas, Estrellas y Arcoíris.
- Validación inline al pulsar «Guardar»: nombre, fecha y sala obligatorios; borde rojo `#D9583C` y mensaje de error bajo cada campo inválido; foco en el primer error; los errores se limpian al corregir el campo.
- Al guardar con datos válidos: el diálogo llama a `onSave(draft)`, cierra el modal y limpia el formulario; `KidsDirectory` muestra un banner de confirmación sobre el listado con el nombre cargado y el aviso de que todavía no hay base de datos, con un botón «Cerrar». El banner se limpia al volver a abrir el modal.
- `KidsDirectory` conserva `childrenMock` sin estado de niños: los 8 niños, el separador «SALA SOLES», el conteo «8 niños», las tarjetas y el buscador no se modifican.
- Cierre por «Cancelar», Escape y clic en el backdrop, sin guardar ni mostrar confirmación, limpiando errores y valores del formulario.
- Accesibilidad: `aria-labelledby` hacia el título «Agregar niño», `<label htmlFor>` para los 5 campos, `aria-invalid` y `aria-describedby` en los errores, y gestión de foco y `aria-modal` provista por `showModal()`.
- Responsive: modal centrado y legible en desktop y móvil, sin scroll horizontal, conservando el `AppShell` de SPEC 02.

**Fuera de alcance (para specs futuras):**

- Base de datos, API, server actions, `fetch` o persistencia de ningún tipo (localStorage, IndexedDB, cookies).
- Agregar el niño a la lista en memoria, derivar un objeto `Child`, generar slugs/avatares o actualizar el conteo de `/kids`.
- Crear la ruta `/kids/new`, abrir perfiles para niños no persistidos ni modificar `ChildCard` o `ChildProfile`.
- Agrupar o filtrar `/kids` por sala, ni cambiar el separador fijo «SALA SOLES» de SPEC 02.
- Editar o eliminar niños, vincular padres, subir fotos o convertir Alergias en un input de chips interactivos.
- Validación de nombres duplicados, envío real de datos o notificaciones.
- Tests automatizados, dependencias nuevas o cambios en `next.config.ts`, `app/layout.tsx` y `app/globals.css`.

## Modelo de datos

Se amplía `app/_data_mock.ts`; `Child` y `childrenMock` de SPEC 02 no cambian.

```ts
export type RoomOption = {
  id: string; // "soles" | "lunas" | "estrellas" | "arcoiris"
  name: string; // "Soles" | "Lunas" | "Estrellas" | "Arcoíris"
};

export const roomsMock: RoomOption[] = [
  { id: "soles", name: "Soles" },
  { id: "lunas", name: "Lunas" },
  { id: "estrellas", name: "Estrellas" },
  { id: "arcoiris", name: "Arcoíris" },
];
```

Estado local en `components/kids/AddChildDialog.tsx`:

```ts
type AddChildForm = {
  name: string;
  birthDate: string; // "dd/mm/aaaa"
  roomId: string; // "" hasta seleccionar
  allergies: string; // texto libre separado por comas
  medicalNotes: string;
};

type ValidatedChildDraft = {
  name: string;
  birthDate: string; // "dd/mm/aaaa"
  roomName: string; // nombre visible de la sala elegida
  allergies: string;
  medicalNotes: string;
};

type FieldErrors = Partial<Record<"name" | "birthDate" | "roomId", string>>;
```

Convenciones:

- El `value` del `<select>` es `RoomOption.id`; `ValidatedChildDraft.roomName` guarda `RoomOption.name` solo para el mensaje de confirmación.
- `ValidatedChildDraft` existe únicamente para pasar los datos validados al banner; no se persiste ni se convierte en `Child`.
- Las fechas se validan construyendo `new Date(year, month - 1, day)` en hora local, nunca desde cadena ISO UTC, para evitar desfases de día.
- Identificadores, tipos y funciones en inglés; solo los textos visibles al usuario en español.

## Plan de implementación

Nota previa al código: revisar `node_modules/next/dist/docs/` y Context7 sobre componentes cliente y `<dialog>` en Next.js 16.5.3 con `cacheComponents`, además de Tailwind CSS v4.

1. **Mock de salas.** Agregar `RoomOption` y `roomsMock` a `app/_data_mock.ts` sin modificar `Child` ni `childrenMock`. Verificación manual: `npx tsc --noEmit` pasa y `/kids` se ve idéntico.
2. **Estructura del diálogo.** Crear `components/kids/AddChildDialog.tsx` con el markup y estilos de `references/pantallas/agregar-nino.dc.html`, controlado con `useRef<HTMLDialogElement>` + `showModal()`/`close()`, cierre por «Cancelar», Escape y backdrop, y `aria-labelledby`. Verificación manual: abrir el modal desde `/kids` muestra la tarjeta con los 5 campos y se cierra sin efectos por las tres vías.
3. **Máscara y validación.** Implementar en `AddChildDialog.tsx` el formateo `dd/mm/aaaa`, la validación de obligatorios y fecha real no futura, los mensajes inline por campo y el foco al primer error. Verificación manual: enviar vacío muestra 3 errores; `31/02/2022`, `12/13/2020`, `12/03` y una fecha futura se rechazan; `12/03/2022` pasa.
4. **CTA y confirmación.** En `KidsDirectory.tsx`, reemplazar el `Link` por un `<button>` con estado local para abrir el diálogo y otro para el banner de confirmación; conectar `onSave(draft)` para mostrar el aviso con el nombre y la aclaración «sin base de datos», y limpiar el banner al reabrir el modal. Verificación manual: guardar válido cierra el modal, muestra la confirmación y deja los 8 niños, el conteo y el buscador exactamente como antes.
5. **Verificación visual y técnica.** Revisar desktop (1280px) y móvil (390px) con Playwright MCP guardando capturas/snapshots en `.playwright-mcp/` (modal abierto, errores de validación y confirmación tras guardar). Ejecutar `npx tsc --noEmit`, `npm run lint` y `npm run build`. Verificación manual: sin errores nuevos ni scroll horizontal.

## Criterios de aceptación

- [ ] El CTA «Agregar niño» de `/kids` es un `<button>` que abre el modal sin cambiar la URL `/kids`, y no queda ningún enlace a `/kids/new` en `/kids`.
- [ ] El modal reproduce la plantilla `agregar-nino.dc.html`: tarjeta de ancho máximo 520px, header «Cancelar» / «Agregar niño» / «Guardar» y los campos «NOMBRE COMPLETO», «FECHA DE NACIMIENTO», «SALA», «ALERGIAS (ETIQUETAS)» y «NOTAS MÉDICAS» con sus placeholders.
- [ ] El selector de sala ofrece exactamente Soles, Lunas, Estrellas y Arcoíris desde `roomsMock`, arranca en «Seleccioná una sala» y permite elegir una opción.
- [ ] Al escribir dígitos en «FECHA DE NACIMIENTO» se insertan los `/` automáticamente hasta completar `dd/mm/aaaa`, se ignoran caracteres no numéricos y el campo admite máximo 10 caracteres.
- [ ] Pulsar «Guardar» con nombre, fecha o sala vacíos no cierra el modal, muestra un error inline bajo cada campo faltante y enfoca el primer error.
- [ ] Pulsar «Guardar» con fecha incompleta, inexistente (`31/02/2022`, `12/13/2020`) o futura muestra el error inline en «FECHA DE NACIMIENTO» y no muestra confirmación.
- [ ] «ALERGIAS (ETIQUETAS)» y «NOTAS MÉDICAS» son opcionales: se puede guardar con ambos vacíos cuando los tres obligatorios son válidos.
- [ ] Guardar válido cierra el modal, resetea el formulario y muestra en `/kids` un banner de confirmación con el nombre cargado y el aviso de que todavía no hay base de datos; el banner se cierra manualmente y desaparece al volver a abrir el modal.
- [ ] Tras guardar, `/kids` sigue mostrando exactamente los 8 niños de `childrenMock` en el mismo orden, el separador «SALA SOLES», el conteo «8 niños» y los mismos resultados de búsqueda.
- [ ] «Cancelar», Escape y el clic en el backdrop cierran el modal sin mostrar confirmación y limpian errores y valores.
- [ ] El diálogo expone `aria-labelledby`, labels asociados a los 5 campos y `aria-invalid`/`aria-describedby` en los campos con error.
- [ ] El modal es legible y no genera scroll horizontal en 390px ni en 1280px, sin romper el shell compartido.
- [ ] Todos los identificadores de código están en inglés, los textos visibles en español, sin `any` ni supresiones de TypeScript, y las capturas de verificación quedan en `.playwright-mcp/`.
- [ ] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores nuevos.

## Decisiones

- **Sí:** `<dialog>` nativo con `showModal()`. Aporta cierre por Escape, foco atrapado y `aria-modal` sin código extra.
- **No:** overlay `<div>` con `role="dialog"`. Requeriría reimplementar foco, Escape y bloqueo de scroll manualmente.
- **Sí:** CTA `<button>` en `/kids` sin ruta `/kids/new`. El alta ocurre en el mismo contexto y evita una ruta placeholder sin diseño.
- **Sí:** validar, mostrar confirmación de «sin base de datos» y cerrar, sin tocar el listado. Cumple el alcance pedido sin simular persistencia.
- **No:** agregar el niño a la lista en memoria ni derivar un `Child`. El usuario lo descartó explícitamente al revisar la propuesta; evita también slugs, avatares y perfiles inexistentes.
- **No:** localStorage, IndexedDB ni backend. Aún no hay base de datos y la persistencia no fue pedida.
- **Sí:** cuatro salas con placeholder vacío. Hace que la validación de «SALA» sea real, a diferencia del «Soles» preseleccionado del mockup.
- **Sí:** máscara propia sobre input texto. Garantiza `dd/mm/aaaa` y evita dependencias nuevas, a diferencia de `type="date"` o una librería.
- **Sí:** errores inline al enviar y Alergias como texto libre separado por comas. Fiel a la plantilla y al patrón de validación explícita.

## Riesgos

| Riesgo                                                                           | Mitigación                                                                                                                                |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Validación de fecha con desfase de zona horaria                                  | Construir la fecha con `new Date(year, month - 1, day)` en hora local y comparar contra la fecha local actual, nunca con cadenas ISO UTC. |
| El banner de confirmación puede confundirse con un guardado real                 | Texto explícito «todavía no hay base de datos» y ausencia de cambios en el listado o el conteo.                                           |
| Integración de `<dialog>` con el árbol cliente de `AppShell` (`cacheComponents`) | Confirmar APIs en documentación local de Next.js 16.5.3 y validar con `npm run build` y Playwright MCP.                                   |

## Qué **no** hay en esta spec

- Base de datos, API, server actions ni persistencia de ningún tipo.
- Alta en memoria, modificación del listado, del conteo o del buscador de `/kids`.
- Ruta `/kids/new`, perfiles nuevos ni cambios en `ChildCard` o `ChildProfile`.
- Agrupación por sala, edición/eliminación de niños, chips de alergias ni vinculación de padres.
- Tests automatizados, dependencias nuevas o cambios de configuración global.

Cada uno de esos puntos, si se implementa, va en su propia spec.
