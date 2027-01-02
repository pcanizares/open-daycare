# SPEC 08 — Tabla `users` (perfil) y enums de usuario

> **Estado:** Implementado
> **Depende de:** SPEC 07
> **Fecha:** 2027-01-02
> **Objetivo:** Crear los enums `user_role`/`user_status` y la tabla `public.users` vinculada a Supabase Auth y a `daycares`, con RLS activo y un usuario staff de prueba sembrado.

## Alcance

**Entra:**

- Crear enum `public.user_role` con valores `staff`, `parent`, `admin`.
- Crear enum `public.user_status` con valores `pending`, `active`.
- Crear tabla `public.users` (perfil de dominio) con `id uuid` PK/FK a `auth.users(id) ON DELETE CASCADE`, `daycare_id` NOT NULL FK a `public.daycares(id)` (RESTRICT), campos de perfil/preferencias y timestamps, según referencia `07-DB-Schema`.
- Crear función `public.handle_new_auth_user()` (`SECURITY DEFINER`, `set search_path = public, auth`) y trigger `AFTER INSERT ON auth.users` para insertar el perfil en `public.users` leyendo `raw_user_meta_data` (`daycare_id`, `role`, `full_name`, `status` opcional; default `active`).
- Habilitar RLS en `public.users`; `REVOKE ALL` a `anon` y `authenticated`; sin policies de cliente (acceso solo backend/`service_role`/`postgres`).
- Sembrar 1 usuario staff de prueba en `auth.users` + `auth.identities` (email `fernando@google.com`, password `Abc123456@`, email confirmado) con `raw_user_meta_data` que genere el perfil: `daycare_id` = Sala Soles (`11111111-1111-4111-8111-111111111111`), `role` = `staff`, `status` = `active`, `full_name` = `Fernando`.
- Aplicar como migración(es) MCP `apply_migration` y guardar copia local en `supabase/migrations/<version>_<name>.sql`.
- Verificar con `list_tables`/`execute_sql` (tipos, FK, RLS, grants/policies, seed) y `get_advisors`.

**Fuera de alcance (para specs futuras):**

- Tablas `rooms`, `children`, `parent_children`, `invitations`, `posts`, etc., y los demás enums (`relationship_type`, `invitation_status`, `post_type`, `child_status`).
- Policies RLS de lectura/escritura por usuario autenticado (p. ej. "usuario lee su fila").
- Flujo real de signup/login en la UI de Next.js, cliente Supabase (`@supabase/ssr`), sesiones/cookies o middleware.
- Endpoints/server actions para crear/listar usuarios.
- Confirmación de email por correo, recuperación de contraseña, OAuth u otros proveedores.
- Edición de perfil/avatar, Storage, ni gestión de múltiples usuarios/staff.

## Modelo de datos

```sql
create type public.user_role as enum ('staff', 'parent', 'admin');
create type public.user_status as enum ('pending', 'active');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  daycare_id uuid not null references public.daycares(id) on delete restrict,
  role public.user_role not null,
  status public.user_status not null default 'active',
  full_name text not null,
  avatar_url text,
  notify_on_post boolean not null default true,
  daily_summary_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

Trigger de perfil (resumen):

```sql
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.users (id, daycare_id, role, status, full_name)
  values (
    new.id,
    (new.raw_user_meta_data ->> 'daycare_id')::uuid,
    (new.raw_user_meta_data ->> 'role')::public.user_role,
    coalesce((new.raw_user_meta_data ->> 'status')::public.user_status, 'active'),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();
```

Seed (staff de prueba, UUID fijo):

| Campo                               | Valor                                                               |
| ----------------------------------- | ------------------------------------------------------------------- |
| `auth.users.id` / `public.users.id` | `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`                              |
| `email`                             | `fernando@google.com`                                               |
| `password`                          | `Abc123456@` (solo para prueba; se guarda hasheada en `auth.users`) |
| `daycare_id`                        | `11111111-1111-4111-8111-111111111111` (Guardería Sala Soles)       |
| `role`                              | `staff`                                                             |
| `status`                            | `active`                                                            |
| `full_name`                         | `Fernando`                                                          |

Convenciones:

- Sigue `07-DB-Schema`: PK `id` = UUID de Auth, timestamps `timestamptz`, sin duplicar `email/password` en `public.users`.
- Nombres de enum/tabla/columnas en inglés; valor de prueba `full_name` en texto libre.
- Un usuario pertenece a una guardería (`daycare_id` NOT NULL); una guardería puede tener muchos usuarios (FK many-to-one).

## Plan de implementación

1. **Inspección previa (solo lectura).** `list_tables` (public/auth), `list_migrations`, y confirmar que `public.daycares` contiene el UUID de Sala Soles; `get_advisors` (security). Verificación: no existe `public.users` ni los enums.
2. **Migración DDL `create_users`.** `apply_migration` con: crear enums, crear `public.users`, `ENABLE ROW LEVEL SECURITY`, `REVOKE ALL ON TABLE public.users FROM anon, authenticated`, y crear función+trigger `handle_new_auth_user`. Verificación: migración aplicada y tabla/enums visibles.
3. **Migración seed `seed_staff_user`.** `apply_migration` que inserta el usuario en `auth.users` (con `encrypted_password = crypt('Abc123456@', gen_salt('bf'))`, email confirmado, `raw_user_meta_data` con daycare_id/role/full_name/status) y su identidad en `auth.identities` (provider `email`), de forma idempotente (no duplicar si el email/id ya existe). Verificación: existe fila en `auth.users` y el trigger creó la fila en `public.users`.
4. **Verificación SQL.** Confirmar columnas/tipos/defaults/NOT NULL, FK `users.daycare_id -> daycares.id` y `users.id -> auth.users.id`, RLS activo, sin grants para `anon/authenticated`, sin policies, y que el seed tiene role `staff`/status `active`/daycare Sala Soles. Verificación: consultas retornan valores esperados.
5. **Seguridad y trazabilidad.** Ejecutar `get_advisors` (security/performance) y registrar hallazgos atribuibles. Guardar copias locales en `supabase/migrations/<version>_create_users.sql` y `<version>_seed_staff_user.sql` con el SQL aplicado. Verificación: archivos locales coinciden con migraciones remotas; no hay cambios de código Next.js.

## Criterios de aceptación

- [x] Existen los enums `public.user_role` (`staff`,`parent`,`admin`) y `public.user_status` (`pending`,`active`).
  > ✅ Verificado: `pg_type`/`pg_enum` devolvió `user_role={staff,parent,admin}` y `user_status={pending,active}` en esquema `public`.
- [x] `public.users` existe con columnas: `id uuid` PK/FK `auth.users(id)` ON DELETE CASCADE; `daycare_id uuid` NOT NULL FK `daycares(id)`; `role user_role` NOT NULL; `status user_status` NOT NULL default `active`; `full_name text` NOT NULL; `avatar_url text` nullable; `notify_on_post boolean` NOT NULL default `true`; `daily_summary_enabled boolean` NOT NULL default `true`; `created_at`/`updated_at` `timestamptz` NOT NULL default `now()`.
  > ✅ Verificado: `information_schema.columns` y `pg_constraint` confirman las 10 columnas, tipos, nulabilidad y defaults indicados, PK `users_pkey`, `users_id_fkey` (`ON DELETE CASCADE`) y `users_daycare_id_fkey` (`ON DELETE RESTRICT`).
- [x] `public.users` tiene RLS habilitado; `anon` y `authenticated` no tienen privilegios sobre la tabla; no existen policies de cliente.
  > ✅ Verificado: `pg_class.relrowsecurity=true`, `information_schema.role_table_grants` solo lista `postgres` y `service_role`, `pg_policy` vacío y `GET /rest/v1/users` con publishable key devuelve HTTP 401 con código `42501 permission denied for table users`; `POST /rest/v1/rpc/handle_new_auth_user` devuelve 404 (sin acceso vía RPC).
- [x] Existe trigger `AFTER INSERT ON auth.users` que crea el perfil en `public.users` usando `raw_user_meta_data` (daycare_id/role/full_name/status).
  > ✅ Verificado: `on_auth_user_created` activo (`tgenabled=O`), `SECURITY DEFINER`, `search_path=public, auth`, `EXECUTE` revocado a `anon`/`authenticated`; el seed insertó `auth.users` y el trigger creó automáticamente la fila de perfil en `public.users`.
- [x] Existe un usuario staff de prueba: `fernando@google.com` (id `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa`) con perfil `role=staff`, `status=active`, `daycare_id` de Sala Soles, `full_name=Fernando`, y puede autenticarse con la password indicada (hash bcrypt en `auth.users`).
  > ✅ Verificado: fila en `auth.users`/`auth.identities`/`public.users` con los valores esperados; `crypt('Abc123456@', encrypted_password) = encrypted_password` es `true`; `POST /auth/v1/token?grant_type=password` devolvió `200` con `access_token` para ese usuario.
- [x] `get_advisors` no reporta hallazgos nuevos atribuibles a `public.users`/enums/trigger (se anotan preexistentes si los hay).
  > ✅ Verificado: preexistentes sin cambios: `public.rls_auto_enable()` (2 WARN) y `auth_leaked_password_protection` (WARN). INFO esperados por diseño: `rls_enabled_no_policy` en `public.users` (decisión 4A) y `unused_index` sobre `users_daycare_id_idx` (índice nuevo aún sin consultas). Se añadió el índice para evitar `unindexed_foreign_keys` y se revocó `EXECUTE` del trigger a roles públicos para evitar nuevos WARN de `SECURITY DEFINER`.
- [x] Existen copias locales de las migraciones en `supabase/migrations/` y no hay cambios en código Next.js.
  > ✅ Verificado: 4 archivos locales coinciden con el historial remoto (`20270102111729_create_users`, `20270102111745_seed_staff_user`, `20270102111807_index_users_daycare_id`, `20270102111857_fix_staff_user_auth_fields`); `git status` no muestra cambios en `app/`, `components/` ni config de Next.js.

## Decisiones

- **Sí (1A):** FK a `auth.users` + trigger `SECURITY DEFINER` con `search_path` fijo. Fiel a la referencia y evita duplicar auth.
- **Sí (2A):** solo `user_role` y `user_status` porque son los usados por `users`; otros enums se crean en la spec de su tabla.
- **Sí (3A):** `daycare_id` NOT NULL + `ON DELETE RESTRICT`. Modela "usuario pertenece a una guardería / guardería tiene muchos usuarios" y evita huérfanos.
- **Sí (4A):** RLS + sin grants/policies para cliente. La tabla contiene rol/perfil; no hay UI auth aún.
- **Sí:** seed SQL directo en `auth.users`/`auth.identities` (idempotente) porque no hay herramienta MCP de Auth Admin; la password se hashea con `pgcrypto` (`crypt`/`gen_salt('bf')`).
- **Sí:** UUID fijo y `full_name="Fernando"` para referencia estable en specs futuras (nombre no especificado por el usuario).
- **Sí:** migración adicional `index_users_daycare_id` para cubrir la FK `daycare_id` (evita el INFO `unindexed_foreign_keys` de `get_advisors` y sigue buenas prácticas de Postgres).
- **Sí:** migración adicional `fix_staff_user_auth_fields` para inicializar los campos de token/cadena que GoTrue espera no nulos (`confirmation_token = ''`, etc.); sin este ajuste el login real fallaba con `Database error querying schema` (`Scan error on column index 3, name "confirmation_token": converting NULL to string is unsupported`).

## Riesgos

| Riesgo                                                                                        | Mitigación                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Password de prueba queda en texto dentro del archivo de migración del repo                    | Aceptado por pedido explícito; es credencial de entorno de desarrollo/prueba. No reutilizar en producción; rotar/eliminar al salir de demo.                                                                                                          |
| Insertar en `auth.users`/`auth.identities` por SQL omite campos internos esperados por GoTrue | Usar columnas mínimas compatibles (instance_id, aud, role, encrypted_password, email_confirmed_at, raw_app/user_meta_data, timestamps) y verificar login/filas; si falla, ajustar a la estructura real del proyecto antes de dar por válida la spec. |
| Trigger asume `daycare_id`/`role` presentes en metadata                                       | Seed los incluye; documentar que signup real debe pasar metadata válida o la inserción fallará (deseado para evitar perfiles incompletos).                                                                                                           |
| `ON DELETE RESTRICT` en `daycare_id` bloquea borrar una guardería con usuarios                | Intencional; refleja pertenencia real.                                                                                                                                                                                                               |

## Qué **no** hay en esta spec

- Otras tablas/enums del esquema.
- Policies RLS por usuario autenticado ni acceso de cliente.
- Login/signup/UI Next.js, SSR Supabase, middleware de sesión.
- Gestión de usuarios, edición de perfil, Storage.
- Tests automatizados.

Cada uno de esos puntos, si se implementa, va en su propia spec.
