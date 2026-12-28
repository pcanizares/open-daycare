# SPEC 05 — Workflow de GitHub Actions para OpenCode

> **Estado:** Implementado
> **Depende de:** Ninguna
> **Fecha:** 2026-12-28
> **Objetivo:** Configurar `.github/workflows/opencode.yml` para ejecutar OpenCode ante comentarios `/oc` o `/opencode` en issues y pull requests de GitHub, usando `dceoy/opencode-action` con `opencode/big-pickle` y el secreto `OPENCODE_API_KEY`.

## Alcance

**Entra:**

- Crear/restaurar `.github/workflows/opencode.yml` con `name: opencode`, reemplazando el archivo borrado del árbol de trabajo y la versión previa con `dceoy/opencode-action@@1.19.6` del commit `2a9d665`.
- Declarar los eventos `issue_comment` y `pull_request_review_comment`, ambos con `types: [created]`.
- Filtrar el job con una condición `if` sobre `github.event.comment.body` que detecte `/oc` o `/opencode`.
- Declarar `permissions` a nivel de workflow: `contents: write`, `pull-requests: write`, `issues: write` e `id-token: write`.
- Paso de checkout con `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1` y credenciales persistidas (`persist-credentials: true`, que permite `git push` en modo token).
- Paso «Run OpenCode» con `dceoy/opencode-action@e48baab051be7eea31d8d031c3fe697e5e02d3b3 # v1.2.1`, `env` con `OPENCODE_API_KEY: ${{ secrets.OPENCODE_API_KEY }}` y `GITHUB_TOKEN: ${{ github.token }}`, y `with`: `model: opencode/big-pickle`, `use-github-token: true`, `mentions: /opencode,/oc` y `runtime: v2`.
- Dejar constancia en esta spec de que `OPENCODE_API_KEY` debe crearse manualmente en GitHub en **Settings → Secrets and variables → Actions** antes de probar el workflow.
- No incluir ningún valor literal de clave, token ni secreto en el fichero.

**Fuera de alcance (para specs futuras):**

- Crear el secreto `OPENCODE_API_KEY` mediante API, CLI o `gh` desde este repositorio.
- Otros eventos de GitHub: `pull_request` (revisión automática), `workflow_dispatch`, `schedule`, `push` ni `issues` (apertura/edición).
- Cambiar el modelo, el proveedor o el nombre del secreto; configurar `agent`, `prompt`, `variant`, `review-only` ni `timeout-minutes`.
- Modificar `opencode.json`, `AGENTS.md`, `README.md`, `package.json`, `next.config.ts` ni archivos bajo `app/` o `components/`.
- Añadir workflows de CI (build, lint, tests), despliegue ni dependencias npm.

## Modelo de datos

Esta feature no introduce estructuras de datos en la aplicación ni en la base de datos. El único artefacto es el fichero de configuración `.github/workflows/opencode.yml`, con esta forma:

```yaml
name: opencode
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
permissions:
  contents: write
  pull-requests: write
  issues: write
  id-token: write
jobs:
  opencode:
    if: <body contiene "/oc" o "/opencode">
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: true
      - name: Run OpenCode
        uses: dceoy/opencode-action@e48baab051be7eea31d8d031c3fe697e5e02d3b3 # v1.2.1
        env:
          OPENCODE_API_KEY: ${{ secrets.OPENCODE_API_KEY }}
          GITHUB_TOKEN: ${{ github.token }}
        with:
          model: opencode/big-pickle
          use-github-token: true
          mentions: /opencode,/oc
          runtime: v2
```

Convenciones:

- Los identificadores YAML y los nombres de action/inputs se conservan en inglés, según la documentación de `dceoy/opencode-action@v1.2.1` y `actions/checkout@v7.0.1`.
- Las referencias `uses` van fijadas a un SHA completo con comentario de versión, sin `@latest`.
- El secreto del proveedor solo se referencia con `${{ secrets.OPENCODE_API_KEY }}`; `GITHUB_TOKEN` se toma de `${{ github.token }}`.

## Plan de implementación

Nota previa al código: consultar la documentación vigente de `dceoy/opencode-action@v1.2.1` (`action.yml` y `README.md`), `actions/checkout@v7.0.1` y la guía de GitHub Actions antes de escribir el YAML.

1. **Verificar referencias y estado inicial.** Confirmar que el SHA `e48baab051be7eea31d8d031c3fe697e5e02d3b3` corresponde al tag `v1.2.1` de `dceoy/opencode-action`, que `3d3c42e5aac5ba805825da76410c181273ba90b1` corresponde a `actions/checkout@v7.0.1`, y comprobar el estado actual de `.github/workflows/opencode.yml`. Verificación manual: ambos SHAs y los inputs `model`, `use-github-token`, `mentions` y `runtime` aparecen en `action.yml` de la acción.
2. **Escribir eventos, condición y permisos.** Crear `.github/workflows/opencode.yml` con `name`, los dos eventos `types: [created]`, el `if` sobre `github.event.comment.body` para `/oc` y `/opencode`, `runs-on: ubuntu-latest` y el bloque `permissions`. Verificación manual: el YAML parsea sin errores y el `if` cubre ambos comandos en los dos eventos.
3. **Escribir los pasos del job.** Añadir el checkout con `persist-credentials: true` y el paso de `dceoy/opencode-action` con los `env` y `with` definidos en el modelo de datos. Verificación manual: no aparece el doble `@@`, no hay `@latest` ni claves literales, y `mentions` contiene `/opencode,/oc`.
4. **Comprobar el diff y documentar el paso manual.** Validar la sintaxis YAML, revisar `git status --short` para confirmar que el único cambio es `.github/workflows/opencode.yml`, y dejar registrado que `OPENCODE_API_KEY` se configura a mano en GitHub antes de ensayar `/oc` o `/opencode` en un issue o PR.

## Criterios de aceptación

- [ ] Existe `.github/workflows/opencode.yml` y no queda `dceoy/opencode-action@@1.19.6` ni `anomalyco/opencode/github`.
- [ ] El workflow declara `on.issue_comment` y `on.pull_request_review_comment`, ambos con `types: [created]`.
- [ ] El job `opencode` tiene una condición `if` que activa el workflow cuando `github.event.comment.body` contiene `/oc` o `/opencode`.
- [ ] El workflow declara `permissions` con `contents: write`, `pull-requests: write`, `issues: write` e `id-token: write`.
- [ ] El paso de checkout usa `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` y mantiene credenciales persistidas (`persist-credentials: true` o ausencia del input, cuyo default es `true`).
- [ ] El paso de OpenCode usa `dceoy/opencode-action@e48baab051be7eea31d8d031c3fe697e5e02d3b3` con `model: opencode/big-pickle`, `use-github-token: true`, `mentions` igual a `/opencode,/oc` y `runtime: v2`.
- [ ] El paso de OpenCode define `OPENCODE_API_KEY: ${{ secrets.OPENCODE_API_KEY }}` y `GITHUB_TOKEN: ${{ github.token }}` en `env`, sin ningún secreto literal en el fichero.
- [ ] El fichero parsea como YAML válido y no declara `workflow_dispatch`, `pull_request`, `push` ni `schedule`.
- [ ] `git status --short` muestra únicamente cambios en `.github/workflows/opencode.yml`; no se modifican `opencode.json`, `AGENTS.md`, `README.md`, `package.json`, `next.config.ts`, `app/` ni `components/`.
- [ ] La spec registra que `OPENCODE_API_KEY` debe crearse manualmente en GitHub (Settings → Secrets and variables → Actions) antes de probar el workflow con `/oc` o `/opencode`.

## Decisiones

- **Sí:** `dceoy/opencode-action` fijado al SHA de `v1.2.1`. Soporta runtime v2, `mentions` configurables y `use-github-token`, y es la acción elegida por el usuario.
- **No:** `anomalyco/opencode/github@latest` ni `@v1.19.6`. `@latest` no fija versión y la acción oficial v1 ya no está en la rama `dev` de `anomalyco/opencode`.
- **No:** `dceoy/opencode-action@@1.19.6`. Doble `@` inválido y tag inexistente en ese repositorio; era el estado roto del commit `2a9d665`.
- **Sí:** `issue_comment` + `pull_request_review_comment`. Cubre menciones en issues/PRs y comentarios inline del diff, conservando los eventos del historial del proyecto.
- **Sí:** `use-github-token: true` con permisos de escritura y `persist-credentials: true`. Permite que OpenCode responda y haga push de cambios a la rama del PR, que es el modo elegido por el usuario.
- **No:** modo OIDC de solo lectura. No permitiría al agente escribir código en el repositorio.
- **Sí:** `id-token: write` incluido en `permissions`. Se conserva del historial aunque el modo token no lo usa; por sí solo no otorga permisos de escritura al repo.
- **Sí:** `model: opencode/big-pickle` y `OPENCODE_API_KEY`. Mantiene el modelo y el nombre de secreto ya presentes en el historial de este proyecto.
- **Sí:** `runtime: v2` explícito. Alinea el workflow con OpenCode V2 y con el valor por defecto de la acción.
- **No:** `workflow_dispatch`, revisión automática en `pull_request` ni ejecuciones programadas. Quedan fuera del alcance acordado.
- **No:** crear el secreto por API/CLI ni documentarlo en `README.md`. El usuario acotó el alcance a un único fichero en el repositorio.

## Riesgos

| Riesgo                                                                                     | Mitigación                                                                                                                  |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `OPENCODE_API_KEY` no existe en GitHub o no tiene crédito y el job falla                   | Configurar manualmente el secreto en **Settings → Secrets and variables → Actions** antes de probar `/oc` o `/opencode`.    |
| `use-github-token: true` con `persist-credentials: true` deja el token accesible al modelo | Aceptado para permitir `git push`; acotar permisos a los cuatro declarados y no exponer secretos adicionales en `env`.      |
| Un comentario que menciona `/oc` o `/opencode` dentro de texto dispara el workflow         | Comportamiento deliberado de `contains` heredado del historial; endurecer a `startsWith` en una spec futura si se requiere. |
| El pin SHA queda desactualizado respecto a futuras versiones de la acción                  | SHA verificado contra el tag `v1.2.1` el 2026-12-28; actualizar en una spec específica cuando se publique un release nuevo. |

## Qué **no** hay en esta spec

- Creación automática del secreto `OPENCODE_API_KEY` ni cambios en secretos/variables de GitHub desde el repo.
- Eventos adicionales (`pull_request`, `workflow_dispatch`, `schedule`, `push`) ni ejecución automática sin comentario de activación.
- Cambio de modelo, proveedor, agente, prompt, variante o tiempo de espera.
- Modificaciones en `opencode.json`, `AGENTS.md`, `README.md`, dependencias, configuración de Next.js ni código de la aplicación.
- Workflows de CI, tests o despliegue.

Cada uno de esos puntos, si se implementa, va en su propia spec.
