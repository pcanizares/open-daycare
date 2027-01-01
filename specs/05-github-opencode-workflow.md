# SPEC 05 — Workflow de GitHub Actions para OpenCode

> **Estado:** Aprobado
> **Depende de:** Ninguna
> **Fecha:** 2026-12-28
> **Objetivo:** Configurar `.github/workflows/opencode.yml` para ejecutar OpenCode ante comentarios `/oc` o `/opencode` en issues y pull requests de GitHub, con `opencode/big-pickle` y el secreto `OPENCODE_API_KEY`.

## Alcance

**Entra:**

- Crear/restaurar `.github/workflows/opencode.yml` con `name: opencode`, reemplazando el archivo borrado del árbol de trabajo y la versión previa con `dceoy/opencode-action@@1.19.6` del commit `2a9d665`.
- Declarar los eventos `issue_comment` y `pull_request_review_comment`, ambos con `types: [created]`.
- Filtrar el job con una condición `if` sobre `github.event.comment.body` que detecte `/oc` o `/opencode`.
- Declarar `permissions` a nivel de workflow: `contents: write`, `pull-requests: write`, `issues: write` e `id-token: write`.
- Paso de checkout con `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1` y credenciales persistidas (`persist-credentials: true`, que permite `git push` en modo token).
- Paso «Checkout PR branch» con `gh pr checkout "$PR_NUMBER"` cuando el comentario pertenece a un pull request, para trabajar sobre la rama del PR y no sobre el commit de merge o la rama por defecto.
- Paso «Install OpenCode» con `npm install --global @opencode/cli` (documentación oficial de OpenCode para CI), sin verificación de digest del instalador.
- Paso «Run OpenCode» con `opencode run --standalone --model opencode/big-pickle --agent build "$prompt"`, donde `$prompt` es el cuerpo del comentario sin el prefijo `/oc` o `/opencode`; la salida se limpia de códigos ANSI y se publica como respuesta en el hilo (`gh api` para comentarios inline de review, `gh issue comment` para comentarios de issue/PR).
- Variables de entorno del job: `OPENCODE_API_KEY: ${{ secrets.OPENCODE_API_KEY }}` y `GH_TOKEN: ${{ github.token }}`.
- Dejar constancia de que `OPENCODE_API_KEY` debe crearse manualmente en GitHub en **Settings → Secrets and variables → Actions** antes de probar el workflow.
- No incluir ningún valor literal de clave, token ni secreto en el fichero.

**Fuera de alcance (para specs futuras):**

- Crear el secreto `OPENCODE_API_KEY` mediante API, CLI o `gh` desde este repositorio.
- Otros eventos de GitHub: `pull_request` (revisión automática), `workflow_dispatch`, `schedule`, `push` ni `issues` (apertura/edición).
- Cambiar el modelo, el proveedor o el nombre del secreto; configurar un agente distinto de `build`, `variant`, `review-only` ni `timeout-minutes`.
- Modificar `opencode.json`, `AGENTS.md`, `README.md`, `package.json`, `next.config.ts` ni archivos bajo `app/` o `components/`.
- Añadir workflows de CI (build, lint, tests), despliegue ni dependencias npm al proyecto.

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
    env:
      OPENCODE_API_KEY: ${{ secrets.OPENCODE_API_KEY }}
      GH_TOKEN: ${{ github.token }}
    steps:
      - name: Checkout repository
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: true
      - name: Checkout PR branch
        if: github.event.pull_request || github.event.issue.pull_request
        run: gh pr checkout "$PR_NUMBER"
      - name: Install OpenCode
        run: npm install --global @opencode/cli
      - name: Run OpenCode
        env:
          COMMENT_BODY: ${{ github.event.comment.body }}
          EVENT_NAME: ${{ github.event_name }}
          ISSUE_NUMBER: ${{ github.event.issue.number }}
          PR_NUMBER: ${{ github.event.pull_request.number }}
          COMMENT_ID: ${{ github.event.comment.id }}
          REPOSITORY: ${{ github.repository }}
        run: <quita /oc o /opencode, ejecuta opencode run y publica la respuesta>
```

Convenciones:

- Los identificadores YAML y los nombres de comandos se conservan en inglés.
- Las referencias `uses` van fijadas a un SHA completo con comentario de versión, sin `@latest`.
- El texto del comentario se pasa siempre por variable de entorno (`COMMENT_BODY`), nunca interpolado en el script de shell.
- El secreto del proveedor solo se referencia con `${{ secrets.OPENCODE_API_KEY }}`; `GH_TOKEN` se toma de `${{ github.token }}`.

## Plan de implementación

Nota previa al código: revisar las guías de GitHub Actions y OpenCode V2 (`opencode run --standalone` en CI) antes de escribir el YAML.

1. **Verificar referencias y estado inicial.** Confirmar que `3d3c42e5aac5ba805825da76410c181273ba90b1` corresponde a `actions/checkout@v7.0.1` y comprobar el estado de `.github/workflows/opencode.yml` en `main` y en el árbol de trabajo. Verificación manual: el SHA y los eventos coinciden con la documentación vigente.
2. **Escribir eventos, condición y permisos.** Crear `.github/workflows/opencode.yml` con `name`, los dos eventos `types: [created]`, el `if` sobre `github.event.comment.body` para `/oc` y `/opencode`, `runs-on: ubuntu-latest`, `env` del job y el bloque `permissions`. Verificación manual: el YAML parsea sin errores y el `if` cubre ambos comandos en los dos eventos.
3. **Escribir los pasos del job.** Añadir checkout con credenciales persistidas, checkout de la rama del PR cuando aplique, instalación global de `@opencode/cli` y ejecución de `opencode run --standalone --model opencode/big-pickle --agent build` con el prompt limpio y publicación de la respuesta en el hilo. Verificación manual: no aparece el doble `@@`, no hay `@latest`, ni claves literales ni interpolación del comentario en el shell.
4. **Comprobar el diff y documentar el paso manual.** Validar la sintaxis YAML, revisar `git status --short` para confirmar que el único cambio del proyecto es `.github/workflows/opencode.yml`, y dejar registrado que `OPENCODE_API_KEY` se configura a mano en GitHub antes de ensayar `/oc` o `/opencode`.

## Criterios de aceptación

- [ ] Existe `.github/workflows/opencode.yml` y no queda `dceoy/opencode-action@@1.19.6`, `dceoy/opencode-action` ni `anomalyco/opencode/github`.
- [ ] El workflow declara `on.issue_comment` y `on.pull_request_review_comment`, ambos con `types: [created]`.
- [ ] El job `opencode` tiene una condición `if` que activa el workflow cuando `github.event.comment.body` contiene `/oc` o `/opencode`.
- [ ] El workflow declara `permissions` con `contents: write`, `pull-requests: write`, `issues: write` e `id-token: write`.
- [ ] El paso de checkout usa `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1` y mantiene credenciales persistidas (`persist-credentials: true`).
- [ ] El paso «Checkout PR branch» usa `gh pr checkout` con el número de PR de `github.event.pull_request.number` o `github.event.issue.number`.
- [ ] El paso «Install OpenCode» instala `@opencode/cli` con `npm install --global`, sin pin de digest del instalador.
- [ ] El paso «Run OpenCode» ejecuta `opencode run --standalone --model opencode/big-pickle` con el comentario pasado en `COMMENT_BODY`, quita el prefijo `/oc` o `/opencode` y publica la respuesta con `gh api` (review comment) o `gh issue comment` (issue/PR).
- [ ] El job define `OPENCODE_API_KEY: ${{ secrets.OPENCODE_API_KEY }}` y `GH_TOKEN: ${{ github.token }}`, sin ningún secreto literal en el fichero.
- [ ] El fichero parsea como YAML válido y no declara `workflow_dispatch`, `pull_request`, `push` ni `schedule`.
- [ ] `git status --short` muestra únicamente cambios en `.github/workflows/opencode.yml` y `specs/05-github-opencode-workflow.md`; no se modifican `opencode.json`, `AGENTS.md`, `README.md`, `package.json`, `next.config.ts`, `app/` ni `components/`.
- [ ] La spec registra que `OPENCODE_API_KEY` debe crearse manualmente en GitHub (Settings → Secrets and variables → Actions) antes de probar el workflow con `/oc` o `/opencode`.

## Decisiones

- **Sí:** instalar `@opencode/cli` con `npm install --global` y ejecutar `opencode run --standalone`. Es el patrón oficial de OpenCode V2 para CI y evita la verificación de digest que bloqueaba a `dceoy/opencode-action` (revisado el 2027-01-01).
- **No:** `dceoy/opencode-action@e48baab051be7eea31d8d031c3fe697e5e02d3b3` (v1.2.1) ni `@latest`. Tras el run `#17` (2026-12-28), la acción fallaba con `OpenCode installer changed; update and verify the pinned installer digest.`: fijaba `bbc4584f...` mientras `https://opencode.ai/v2/install` servía `46db1938...`. El pin tampoco estaba actualizado en `main` de la acción y no existe input para desactivar la comprobación.
- **No:** `anomalyco/opencode/github@v1.19.6`. Aunque no verifica digest, obliga a volver al runtime v1 y al comando `opencode github run`, contradiciendo la decisión de usar OpenCode V2.
- **No:** `anomalyco/opencode/github@latest` ni `dceoy/opencode-action@@1.19.6`. Sin pin / doble `@` inválido; eran los estados rotos del historial.
- **Sí:** `issue_comment` + `pull_request_review_comment`. Cubre menciones en issues/PRs y comentarios inline del diff, conservando los eventos del historial del proyecto.
- **Sí:** permisos de escritura y `persist-credentials: true` con `GH_TOKEN` del job. Permite que OpenCode lea contexto, responda en el hilo y haga push de cambios a la rama del PR.
- **Sí:** `id-token: write` incluido en `permissions`. Se conserva del historial aunque no se usa en modo token; por sí solo no otorga permisos de escritura al repo.
- **Sí:** `model: opencode/big-pickle` y `OPENCODE_API_KEY`. Mantiene el modelo y el nombre de secreto ya presentes en el historial de este proyecto.
- **Sí:** `gh pr checkout` antes de ejecutar OpenCode. En `issue_comment` sobre un PR el checkout por defecto apunta a `main`, y en `pull_request_review_comment` apunta al merge commit; la rama del PR es el destino correcto para leer diff y hacer push.
- **No:** `workflow_dispatch`, revisión automática en `pull_request` ni ejecuciones programadas. Quedan fuera del alcance acordado.
- **No:** crear el secreto por API/CLI ni documentarlo en `README.md`. El usuario acotó el alcance a un único fichero en el repositorio.

## Riesgos

| Riesgo                                                                                 | Mitigación                                                                                                                          |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `OPENCODE_API_KEY` no existe en GitHub o no tiene crédito y el job falla                | Configurar manualmente el secreto en **Settings → Secrets and variables → Actions** antes de probar `/oc` o `/opencode`.           |
| `npm install --global @opencode/cli` instala la última versión V2 y puede variar entre runs | Instalación fiel a la documentación oficial de CI; fijar versión exacta en una spec futura si se requiere reproducibilidad estricta. |
| El token de GitHub queda accesible para el modelo (`persist-credentials: true`)          | Aceptado para permitir `git push` y la publicación de respuestas; acotar permisos a los cuatro declarados y no exponer secretos extra en `env`. |
| Un comentario que menciona `/oc` o `/opencode` dentro de texto dispara el workflow      | Comportamiento deliberado de `contains` heredado del historial; endurecer a `startsWith` en una spec futura si se requiere.      |
| Comentarios de PRs desde forks tienen `GITHUB_TOKEN` de solo lectura                    | `gh pr checkout` y el push pueden fallar en forks; habilitar permisos de escritura para PRs de forks en una spec futura si se necesita. |

## Qué **no** hay en esta spec

- Creación automática del secreto `OPENCODE_API_KEY` ni cambios en secretos/variables de GitHub desde el repo.
- Eventos adicionales (`pull_request`, `workflow_dispatch`, `schedule`, `push`) ni ejecución automática sin comentario de activación.
- Cambio de modelo, proveedor, agente ni tiempo de espera.
- Modificaciones en `opencode.json`, `AGENTS.md`, `README.md`, dependencias, configuración de Next.js ni código de la aplicación.
- Workflows de CI, tests o despliegue.

Cada uno de esos puntos, si se implementa, va en su propia spec.
