# Agente Verificador de Acceptance Criteria

Ubicación: `.agents/acceptance-verifier/` (nivel de proyecto, no global).

## Archivos
- `SKILL.md` — Instrucciones de comportamiento (prompt del sistema).
- `verify-spec.mjs` — Script ejecutable que recorre un spec y marca checks.
- `checklist-template.md` — Plantilla de reporte de verificación.
- `reports/` — Reportes generados por spec (ej. `spec-01-verification.md`).

## Uso
```bash
node .agents/acceptance-verifier/verify-spec.mjs specs/01-home-feed.md
```

## Dependencias del entorno
- Node.js (para ejecutar `verify-spec.mjs`).
- `npm run dev` disponible para levantar la app en verificaciones visuales.
- Playwright MCP configurado en `opencode.json` (servidor `playwright`).
- Context7 disponible para consultas de documentación de Next.js.
- Modelo con visión (Qwen3.6 Plus o similar) para comparación de screenshots.

## Directorio de artifacts
- Screenshots de Playwright: `.playwright-mcp/` (gitignorado, según AGENTS.md del proyecto).
- Reportes: `.agents/acceptance-verifier/reports/`.
