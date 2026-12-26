# Comando: verify-spec

## Descripción
Ejecuta el agente `spec-verifier` sobre un archivo de spec para revisar, corregir y marcar los checks del "Acceptance criteria".

## Uso
```
/verify-spec <ruta-del-spec>
```

Ejemplo:
```
/verify-spec specs/01-home-feed.md
```

## Qué hace el comando
1. Invoca al agente `spec-verifier`.
2. El agente lee el spec, parsea los criterios de aceptación y verifica cada uno.
3. Usa Context7 para validar recomendaciones de Next.js.
4. Usa Playwright MCP para verificar pantallas (arranca `npm run dev` en background si es necesario).
5. Fixa automáticamente problemas de código (lint, TypeScript, mismatch visuales).
6. Marca los checks como `[x]`, `[ ]` o `[~]`.
7. Escribe el spec actualizado y entrega un informe final con evidencias.

## Salida esperada
- El archivo del spec con los checks marcados.
- Un informe en consola con: criterios aprobados, fallidos, en revisión, y fixes aplicados.
- Screenshots y logs guardados en `.playwright-mcp/` (si aplica).
