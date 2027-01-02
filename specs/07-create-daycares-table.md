# SPEC 07 — Primera tabla `daycares` con migración en Supabase

> **Estado:** Implementado
> **Depende de:** Ninguna
> **Fecha:** 2027-01-02
> **Objetivo:** Crear la tabla raíz `public.daycares` en Supabase mediante migraciones versionadas, con RLS activo, lectura pública para clientes (`anon`/`authenticated`), escrituras restringidas al backend y cuatro guarderías semilla encabezadas por «Guardería Sala Soles».

## Alcance

**Entra:**

- Aplicar migraciones al proyecto remoto de Supabase mediante MCP `apply_migration`, siguiendo el patrón del historial existente (`20270102095418_create_test_table`, `20270102095617_drop_test_table`).
- Migración `create_daycares` (ya aplicada): crear `public.daycares` con `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`, `name text NOT NULL`, `address text` nullable, `created_at timestamptz NOT NULL DEFAULT now()` y `updated_at timestamptz NOT NULL DEFAULT now()`; habilitar RLS; revocar privilegios de `anon`/`authenticated`; insertar las 4 filas semilla.
- Migración `allow_daycares_public_read`: permitir lectura pública de clientes concediendo `GRANT SELECT ON TABLE public.daycares TO anon, authenticated` y creando una política RLS de `SELECT` para `anon, authenticated` con `USING (true)`. No conceder `INSERT`/`UPDATE`/`DELETE` a clientes ni crear políticas de escritura.
- Insertar en la migración inicial cuatro filas con UUIDs fijos: `Guardería Sala Soles` (principal), `Guardería Sala Lunitas`, `Guardería Sala Estrellitas` y `Guardería Sala Arcoíris`, cada una con dirección de ejemplo.
- Verificar el resultado con `list_migrations`, `list_tables`, `execute_sql` y `get_advisors`.

**Fuera de alcance (para specs futuras):**

- Crear `users`, `rooms`, `children` o cualquier otra tabla del esquema de referencia.
- Políticas RLS basadas en `daycare_id`: aún no existe `users` ni autenticación vinculada.
- Escrituras de cliente (políticas/grants de `INSERT`/`UPDATE`/`DELETE` para `anon`/`authenticated`).
- Cliente `@supabase/supabase-js` o `@supabase/ssr`, variables de entorno en Next.js, consultas desde la UI o cambio de pantallas/mocks.
- Trigger automático de `updated_at` (solo `DEFAULT now()`) ni uso de CLI local de Supabase.
- Tests pgTAP, ramas de desarrollo, Storage, Realtime o Edge Functions.

## Modelo de datos

```sql
create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Acceso (migración `allow_daycares_public_read`):

```sql
grant select on table public.daycares to anon, authenticated;

create policy "daycares_public_read"
  on public.daycares
  for select
  to anon, authenticated
  using (true);
```

Semilla (4 filas, UUIDs fijos para poder referenciarlos en specs futuras):

| `id`                                   | `name`                       | `address`                       |
| -------------------------------------- | ---------------------------- | ------------------------------- |
| `11111111-1111-4111-8111-111111111111` | `Guardería Sala Soles`       | `Av. Sarmiento 1234, Córdoba`   |
| `22222222-2222-4222-8222-222222222222` | `Guardería Sala Lunitas`     | `Calle Los Alisos 456, Córdoba` |
| `33333333-3333-4333-8333-333333333333` | `Guardería Sala Estrellitas` | `Bv. San Juan 789, Córdoba`     |
| `44444444-4444-4444-8444-444444444444` | `Guardería Sala Arcoíris`    | `Ruta 9 Km 12, Córdoba`         |

Convenciones:

- Fiel a `../07-DB-Schema/opendaycare-database-schema.md`: PK `uuid` con `gen_random_uuid()` y timestamps `timestamptz`; se añaden `address` y `updated_at` según lo acordado.
- Los nombres propios de guarderías van en español, igual que el ejemplo de la referencia; la regla de inglés aplica a enums, tags y códigos.
- No hay `daycare_id` ni FK todavía: `daycares` es la entidad raíz.

## Plan de implementación

Nota previa: consultar la documentación vigente de Supabase sobre `apply_migration` y RLS/grants vía MCP antes de ejecutar DDL, y aplicar la guía `supabase` + `supabase-postgres-best-practices`.

1. **Estado previo (solo lectura).** Ejecutar `list_migrations`, `list_tables({ schemas: ["public"], verbose: true })` y `get_advisors`. Verificación: `public` sin tablas y sin migración `create_daycares`; se registran los 2 warnings preexistentes de `public.rls_auto_enable()`. _(Completado durante la implementación.)_
2. **Migración inicial `create_daycares`.** Llamar a MCP `apply_migration` con `name: "create_daycares"` y un script que contenga: `CREATE TABLE public.daycares`, `ALTER TABLE public.daycares ENABLE ROW LEVEL SECURITY`, `REVOKE ALL ON TABLE public.daycares FROM anon, authenticated` y los 4 `INSERT` con UUIDs fijos. Verificación: la herramienta responde sin error y `list_migrations` muestra la nueva versión. _(Completado.)_
3. **Verificación de esquema y datos.** Consultar `list_tables` verbose y `execute_sql` para comprobar tipos, defaults, `relrowsecurity = true`, ausencia de filas duplicadas y exactamente 4 filas con `Guardería Sala Soles` presente. Verificación: cada columna y valor coincide con el modelo de datos. _(Completado.)_
4. **Ajuste de acceso (migración `allow_daycares_public_read`).** Llamar a MCP `apply_migration` con `name: "allow_daycares_public_read"` y un script que contenga: `GRANT SELECT ON TABLE public.daycares TO anon, authenticated;` y `CREATE POLICY "daycares_public_read" ON public.daycares FOR SELECT TO anon, authenticated USING (true);`. No otorgar privilegios de escritura ni crear políticas de escritura. Verificación: la herramienta responde sin error y `list_migrations` muestra la nueva versión.
5. **Verificación de acceso y seguridad.** Comprobar con `execute_sql` que `anon`/`authenticated` tienen `SELECT` pero no `INSERT`/`UPDATE`/`DELETE` sobre `public.daycares`; que `pg_policies` contiene solo `daycares_public_read` (SELECT, roles `anon,authenticated`); que un `SELECT` bajo `set local role anon` / `authenticated` devuelve las 4 filas; que `INSERT`/`UPDATE`/`DELETE` bajo esos roles fallan con `42501`; y ejecutar `get_advisors` para confirmar que no aparecen hallazgos nuevos atribuibles a `public.daycares` (los 2 warnings preexistentes de `public.rls_auto_enable()` permanecen).

## Criterios de aceptación

- [x] `list_migrations` muestra las migraciones `create_daycares` y `allow_daycares_public_read` aplicadas al proyecto remoto de Supabase.
  > ✅ Verificado: MCP `supabase.list_migrations` devolvió 4 migraciones incluyendo `20270102102203 create_daycares` y `20270102103424 allow_daycares_public_read` (además de las 2 de prueba previas).
- [x] `public.daycares` existe con exactamente las columnas `id uuid` (PK, default `gen_random_uuid()`), `name text NOT NULL`, `address text` nullable, `created_at timestamptz NOT NULL DEFAULT now()` y `updated_at timestamptz NOT NULL DEFAULT now()`.
  > ✅ Verificado: `information_schema.columns` (public.daycares) muestra exactamente 5 columnas en orden: `id uuid NOT NULL default gen_random_uuid()`, `name text NOT NULL`, `address text NULL`, `created_at timestamptz NOT NULL default now()`, `updated_at timestamptz NOT NULL default now()`; `list_tables(verbose)` confirma PK `id`.
- [x] `public.daycares` tiene RLS habilitado (`pg_class.relrowsecurity = true`).
  > ✅ Verificado: `supabase.list_tables({schemas:["public"], verbose:true})` reporta `public.daycares` con `rls_enabled: true`.
- [x] `anon` y `authenticated` poseen privilegio `SELECT` pero no poseen `INSERT`, `UPDATE` ni `DELETE` sobre `public.daycares`.
  > ✅ Verificado: `information_schema.role_table_grants` para `public.daycares` muestra solo `SELECT` para `anon` y `authenticated`; `postgres` y `service_role` conservan DELETE/INSERT/REFERENCES/SELECT/TRIGGER/TRUNCATE/UPDATE.
- [x] `pg_policies` contiene exactamente una política para `public.daycares`: `daycares_public_read` para `SELECT` dirigida a `anon, authenticated` con `USING (true)`.
  > ✅ Verificado: `pg_policies` devolvió exactamente 1 fila: `policyname=daycares_public_read`, `cmd=SELECT`, `roles={anon,authenticated}`, `permissive=PERMISSIVE`, `qual=true`, `with_check=null`.
- [x] Una consulta `SELECT` simulando `anon` y `authenticated` sobre `public.daycares` devuelve las 4 filas; operaciones `INSERT`/`UPDATE`/`DELETE` simulando esos roles fallan con `42501`. `postgres`/`service_role` puede leer las 4 filas.
  > ✅ Verificado: `BEGIN; SET LOCAL ROLE anon/authenticated; SELECT ...; ROLLBACK;` devolvió las 4 filas en ambos roles. `INSERT`/`UPDATE`/`DELETE` bajo `anon` y `authenticated` (vía `DO $$ SET LOCAL ROLE ... $$`) fallaron con `ERROR 42501 permission denied for table daycares` (6/6 operaciones). `SELECT` como `postgres` (contexto de `execute_sql`) devolvió las 4 filas; grants confirman `SELECT` para `service_role`.
- [x] La tabla contiene exactamente 4 filas con UUIDs fijos, incluida `Guardería Sala Soles`, y las 4 tienen `address`, `created_at` y `updated_at` no nulos.
  > ✅ Verificado: `SELECT id,name,address,created_at is not null, updated_at is not null FROM public.daycares` devolvió exactamente 4 filas con los UUIDs fijos esperados (`1111…`, `2222…`, `3333…`, `4444…`), incluida `Guardería Sala Soles` (`Av. Sarmiento 1234, Córdoba`), y `created_not_null=true`/`updated_not_null=true` en las 4.
- [x] `get_advisors` no reporta nuevos hallazgos atribuibles a `public.daycares`; los 2 warnings preexistentes de `public.rls_auto_enable()` quedan sin cambios.
  > ✅ Verificado: `supabase.get_advisors(security)` reportó solo 2 WARN preexistentes (`anon_security_definer_function_executable` y `authenticated_security_definer_function_executable`) ambos sobre `public.rls_auto_enable()` (observed 2027-01-02T10:37:32.314Z). `get_advisors(performance)` sin hallazgos. Ningún hallazgo referencia `public.daycares`.
- [x] Se incluyen los archivos de migración locales en `supabase/migrations/` correspondientes a las migraciones aplicadas, y no hay cambios en el código Next.js del repositorio.
  > ✅ Verificado: existen `supabase/migrations/20270102102203_create_daycares.sql` y `supabase/migrations/20270102103424_allow_daycares_public_read.sql`, que corresponden a las migraciones remotas `create_daycares` y `allow_daycares_public_read`. `git status --short` muestra solo artefactos de esta spec (`?? specs/07-create-daycares-table.md`, `?? supabase/`); no hay cambios en código Next.js (`app/`, `components/`, config).

## Decisiones

- **Sí:** `gen_random_uuid()` para `id`. Cumple la convención explícita de la referencia; el volumen de la tabla hace irrelevante la fragmentación de índices UUIDv4.
- **Sí:** `address text` nullable. Permite crear guarderías antes de conocer la dirección, sin bloquear altas futuras.
- **Sí:** `updated_at` con `DEFAULT now()` y sin trigger. Alinea con la convención global `created_at`/`updated_at` sin añadir lógica de trigger en esta primera migración.
- **Sí:** RLS activo con lectura pública explícita. Se concede `GRANT SELECT` y una policy `SELECT` `TO anon, authenticated USING (true)` para permitir que cualquier cliente lea el catálogo de guarderías. Las escrituras quedan restringidas al backend (`postgres`/`service_role`) al no otorgar grants ni policies de `INSERT`/`UPDATE`/`DELETE` para clientes.
- **Sí:** dos migraciones versionadas (`create_daycares` + `allow_daycares_public_read`). La primera ya fue aplicada; el ajuste de acceso se registra como una migración nueva para no reescribir historial remoto.
- **Sí:** UUIDs fijos para las 4 filas del seed. Permiten que specs posteriores (p. ej. `users` o `rooms`) referencien `Guardería Sala Soles` sin consultar por nombre.
- **Sí:** incluir copias locales de las migraciones en `supabase/migrations/` para trazabilidad en el repo, aunque la fuente de verdad ejecutada sea el historial remoto de Supabase (aplicadas vía MCP). No se usa CLI local de Supabase.
- **No:** policies/grants de escritura para `anon`/`authenticated`. Las mutaciones de `daycares` se reservan para backend/service role hasta definir el modelo de administración.

## Riesgos

| Riesgo                                                                             | Mitigación                                                                                                           |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `public.rls_auto_enable()` habilita RLS por event trigger y la migración lo repite | `ENABLE ROW LEVEL SECURITY` es idempotente; se mantiene explícito para que la migración sea autosuficiente.          |
| Exposición pública de lectura de `daycares`                                        | Intencional y limitado a `SELECT`; no hay grants/policies de escritura para clientes y RLS permanece activo.         |
| El ajuste de acceso queda en una migración separada de la creación                 | Aceptado: preserva el historial remoto ya aplicado; ambas migraciones quedan versionadas y verificadas.              |
| Nombres y direcciones de ejemplo del seed se confundan con datos reales            | Se registran explícitamente como semilla de ejemplo en esta spec; `Guardería Sala Soles` es la referencia principal. |

## Qué **no** hay en esta spec

- Otras tablas del esquema (`users`, `rooms`, `children`, `invitations`, `posts`, etc.).
- Políticas RLS de pertenencia ni columna `daycare_id` en otras tablas.
- Políticas/grants de escritura para clientes sobre `daycares`.
- Integración con Next.js, cliente Supabase, variables de entorno ni cambios en mocks/UI.
- Trigger de `updated_at` ni uso de CLI local de Supabase.
- Tests automatizados, ramas, Storage, Realtime o Edge Functions.

Cada uno de esos puntos, si se implementa, va en su propia spec.
