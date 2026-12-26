import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, basename, dirname } from 'node:path';

/**
 * Agente Verificador de Acceptance Criteria
 * Nivel de proyecto (no global).
 *
 * Uso:
 *   node .agents/acceptance-verifier/verify-spec.mjs specs/01-home-feed.md
 */

const PROJECT_ROOT = resolve(process.cwd());
const SPECS_DIR = resolve(PROJECT_ROOT, 'specs');
const REPORTS_DIR = resolve(PROJECT_ROOT, '.agents', 'acceptance-verifier', 'reports');

// Asegurar directorio de reportes
mkdirSync(REPORTS_DIR, { recursive: true });

/**
 * Lee un archivo de spec y devuelve su contenido.
 */
function readSpec(specPath) {
  const fullPath = resolve(PROJECT_ROOT, specPath);
  if (!existsSync(fullPath)) {
    throw new Error(`Spec no encontrado: ${fullPath}`);
  }
  return readFileSync(fullPath, 'utf-8');
}

/**
 * Extrae los checks de la sección "Criterios de aceptación".
 * Busca líneas con patrón: - [ ] texto  o  - [x] texto
 * Devuelve array de { index, text, checked: boolean }
 */
function extractAcceptanceCriteria(content) {
  const lines = content.split('\n');
  const checks = [];
  let inCriteriaSection = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Detectar inicio de la sección
    if (/^## Criterios de aceptación/i.test(trimmed)) {
      inCriteriaSection = true;
      continue;
    }

    // Detectar fin de sección (otro encabezado ##)
    if (inCriteriaSection && /^## /.test(trimmed) && !/^## Criterios de aceptación/i.test(trimmed)) {
      break;
    }

    if (!inCriteriaSection) continue;

    // Match: - [ ] texto  o  - [x] texto
    const match = trimmed.match(/^-\s*\[([ x])\]\s*(.+)$/i);
    if (match) {
      checks.push({
        index: checks.length + 1,
        text: match[2].trim(),
        checked: match[1] === 'x',
      });
    }
  }

  return checks;
}

/**
 * Ejecuta un comando de shell y devuelve su salida (stdout + stderr).
 * Lanza si el comando falla (exit code != 0), a menos que allowFail=true.
 */
function runCommand(cmd, { allowFail = false, cwd = PROJECT_ROOT } = {}) {
  try {
    const stdout = execSync(cmd, { cwd, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });
    return { success: true, output: stdout };
  } catch (err) {
    const output = err.stdout ? err.stdout.toString() : '';
    const stderr = err.stderr ? err.stderr.toString() : '';
    if (allowFail) {
      return { success: false, output: output + stderr };
    }
    throw new Error(`Comando falló: ${cmd}\n${stderr || output}`);
  }
}

/**
 * Verificaciones estáticas de código.
 */
function runStaticChecks() {
  const results = {};

  // 1) TypeScript
  try {
    runCommand('npx tsc --noEmit');
    results.tsc = { pass: true, output: 'tsc --noEmit pasó sin errores.' };
  } catch (err) {
    results.tsc = { pass: false, output: err.message };
  }

  // 2) ESLint
  try {
    runCommand('npm run lint');
    results.lint = { pass: true, output: 'npm run lint pasó sin errores.' };
  } catch (err) {
    results.lint = { pass: false, output: err.message };
  }

  return results;
}

/**
 * Busca texto en un archivo. Devuelve true si lo encuentra.
 */
function fileContains(relPath, pattern) {
  const fullPath = resolve(PROJECT_ROOT, relPath);
  if (!existsSync(fullPath)) return false;
  const content = readFileSync(fullPath, 'utf-8');
  return pattern.test(content);
}

/**
 * Busca texto en cualquier archivo bajo un directorio (recursivo).
 */
function dirContains(dirRelPath, pattern, include = '**/*.{ts,tsx,js,jsx,json,md}') {
  const fullDir = resolve(PROJECT_ROOT, dirRelPath);
  if (!existsSync(fullDir)) return false;
  try {
    const files = readdirSync(fullDir, { recursive: true });
    for (const f of files) {
      if (!f.match(include.replace('**/', '').replace(/\.\*/g, ''))) continue;
      const fullPath = resolve(fullDir, f);
      if (!existsSync(fullPath)) continue;
      try {
        const content = readFileSync(fullPath, 'utf-8');
        if (pattern.test(content)) return true;
      } catch { /* ignore binary/unreadable */ }
    }
  } catch { return false; }
  return false;
}

/**
 * Clasifica un criterio en un método de verificación: 'static', 'nextjs', 'visual', 'manual'.
 */
function classifyCriterion(text) {
  const t = text.toLowerCase();

  // Visual / pantallas
  if (
    t.includes('estilo visual') ||
    t.includes('mockup') ||
    t.includes('viewport') ||
    t.includes('hamburguesa') ||
    t.includes('drawer') ||
    t.includes('overlay') ||
    t.includes('barra superior') ||
    t.includes('sidebar')
  ) {
    return 'visual';
  }

  // Next.js / convenciones del framework
  if (
    t.includes('layout.tsx') ||
    t.includes('next/font') ||
    t.includes('fredoka') ||
    t.includes('nunito') ||
    t.includes('lang=') ||
    t.includes('metadata') ||
    t.includes('next.js') ||
    t.includes('app router') ||
    t.includes('globals.css') ||
    t.includes('tailwind')
  ) {
    return 'nextjs';
  }

  // Estático / código
  if (
    t.includes('lint') ||
    t.includes('tsc') ||
    t.includes('data_mock') ||
    t.includes('hardcode') ||
    t.includes('.dc.html') ||
    t.includes('autenticación') ||
    t.includes('autenticacion') ||
    t.includes('base de datos') ||
    t.includes('páginas destino') ||
    t.includes('paginas destino') ||
    t.includes('enlaces') ||
    t.includes('rutas placeholder') ||
    t.includes('links')
  ) {
    return 'static';
  }

  return 'manual';
}

/**
 * Verifica un criterio usando el método estático.
 */
function verifyStatic(text) {
  const t = text.toLowerCase();
  const evidence = [];

  // lint y tsc
  if (t.includes('lint') || t.includes('tsc')) {
    const staticResults = runStaticChecks();
    const tscOk = staticResults.tsc.pass;
    const lintOk = staticResults.lint.pass;
    if (tscOk && lintOk) {
      return { pass: true, evidence: 'tsc --noEmit y npm run lint pasaron sin errores.' };
    }
    const problems = [];
    if (!tscOk) problems.push('tsc --noEmit falló');
    if (!lintOk) problems.push('npm run lint falló');
    return { pass: false, evidence: problems.join('; ') };
  }

  // layout.tsx usa Fredoka/Nunito, no Geist, lang="es", metadata
  if (t.includes('layout.tsx') || t.includes('fredoka') || t.includes('nunito') || t.includes('lang=') || t.includes('metadata')) {
    const layoutPath = 'app/layout.tsx';
    const layoutContent = existsSync(resolve(PROJECT_ROOT, layoutPath)) ? readFileSync(layoutPath, 'utf-8') : '';
    const hasFredoka = /Fredoka/i.test(layoutContent);
    const hasNunito = /Nunito/i.test(layoutContent);
    const hasGeist = /Geist/i.test(layoutContent);
    const hasLangEs = /lang=["']es["']/i.test(layoutContent);
    const hasMetadata = /metadata/i.test(layoutContent);

    const ok = hasFredoka && hasNunito && !hasGeist && hasLangEs && hasMetadata;
    const parts = [];
    if (hasFredoka) parts.push('Fredoka presente');
    else parts.push('FALTA Fredoka');
    if (hasNunito) parts.push('Nunito presente');
    else parts.push('FALTA Nunito');
    if (!hasGeist) parts.push('sin Geist');
    else parts.push('GEIST PRESENTE (debe removerse)');
    if (hasLangEs) parts.push('lang="es"');
    else parts.push('FALTA lang="es"');
    if (hasMetadata) parts.push('metadata presente');
    else parts.push('FALTA metadata');

    return { pass: ok, evidence: parts.join(', ') };
  }

  // No hay links .dc.html
  if (t.includes('.dc.html')) {
    const appDir = resolve(PROJECT_ROOT, 'app');
    const componentsDir = resolve(PROJECT_ROOT, 'components');
    let foundDcHtml = false;
    for (const dir of [appDir, componentsDir]) {
      if (!existsSync(dir)) continue;
      const files = readdirSync(dir, { recursive: true });
      for (const f of files) {
        if (!f.endsWith('.tsx') && !f.endsWith('.ts') && !f.endsWith('.js') && !f.endsWith('.jsx')) continue;
        try {
          const content = readFileSync(resolve(dir, f), 'utf-8');
          if (/\.dc\.html/i.test(content)) {
            foundDcHtml = true;
            break;
          }
        } catch { /* ignore */ }
      }
      if (foundDcHtml) break;
    }
    return { pass: !foundDcHtml, evidence: foundDcHtml ? 'Se encontraron referencias a .dc.html en el código.' : 'No hay referencias a .dc.html en app/ ni components/.' };
  }

  // Enlaces a rutas placeholder
  if (t.includes('enlaces') || t.includes('rutas placeholder') || t.includes('links')) {
    const expectedRoutes = ['/', '/publicaciones/nueva', '/ninos', '/avisos', '/mi-cuenta', '/login', '/publicaciones/1', '/publicaciones/1/foto'];
    const pagePath = 'app/page.tsx';
    const pageContent = existsSync(resolve(PROJECT_ROOT, pagePath)) ? readFileSync(pagePath, 'utf-8') : '';
    const missing = [];
    for (const route of expectedRoutes) {
      if (!pageContent.includes(route)) missing.push(route);
    }
    return { pass: missing.length === 0, evidence: missing.length === 0 ? 'Todas las rutas placeholder están presentes en app/page.tsx.' : `Faltan rutas: ${missing.join(', ')}.` };
  }

  // Data desde _data_mock.ts
  if (t.includes('data_mock') || t.includes('hardcode')) {
    const pagePath = 'app/page.tsx';
    const pageContent = existsSync(resolve(PROJECT_ROOT, pagePath)) ? readFileSync(pagePath, 'utf-8') : '';
    const dataMockPath = 'app/_data_mock.ts';
    const dataMockExists = existsSync(resolve(PROJECT_ROOT, dataMockPath));
    const importsMock = /from ['"]\.\/_data_mock['"]/i.test(pageContent) || /from ['"]@\/_data_mock['"]/i.test(pageContent);
    return { pass: dataMockExists && importsMock, evidence: dataMockExists && importsMock ? 'app/_data_mock.ts existe y es importado en app/page.tsx.' : `dataMockExists=${dataMockExists}, importsMock=${importsMock}.` };
  }

  // Sin auth, DB, páginas destino nuevas
  if (t.includes('autenticación') || t.includes('autenticacion') || t.includes('base de datos') || t.includes('páginas destino') || t.includes('paginas destino')) {
    const deps = ['next-auth', 'auth', 'prisma', 'mongoose', 'sqlite', 'pg ', 'mysql'];
    const pkg = existsSync(resolve(PROJECT_ROOT, 'package.json')) ? readFileSync(resolve(PROJECT_ROOT, 'package.json'), 'utf-8') : '';
    const hasNewDeps = deps.some(d => pkg.includes(d));
    const hasAuthDbCode = dirContains('app', /auth|login|session|database|prisma|mongoose/i);
    return { pass: !hasNewDeps && !hasAuthDbCode, evidence: !hasNewDeps && !hasAuthDbCode ? 'No hay dependencias de auth/DB ni código relacionado en app/.' : 'Se detectaron posibles dependencias o código de auth/DB.' };
  }

  return { pass: null, evidence: 'No se pudo verificar estáticamente; requiere revisión manual.' };
}

/**
 * Genera el reporte markdown.
 */
function generateReport(specPath, checks, staticResults) {
  const specName = basename(specPath);
  const date = new Date().toISOString().split('T')[0];

  let md = `# Verificación — Spec ${specName}\n\n`;
  md += `**Spec:** \`${specPath}\`\n`;
  md += `**Fecha:** ${date}\n`;
  md += `**Verificador:** Agente Verificador de Acceptance Criteria (nivel de proyecto)\n\n`;

  md += `| # | Criterio de aceptación | Estado | Evidencia |\n`;
  md += `|---|------------------------|--------|-----------|\n`;

  let countPass = 0;
  let countFail = 0;
  let countWarn = 0;

  const detailBlocks = [];

  for (const check of checks) {
    const method = classifyCriterion(check.text);
    let statusIcon = '⚠️';
    let statusText = 'Revisar manualmente';
    let evidence = 'Requiere verificación manual (Playwright + modelo con visión o revisión de Next.js vía Context7).';

    if (method === 'static') {
      const result = verifyStatic(check.text);
      if (result.pass === true) {
        statusIcon = '✅';
        statusText = 'Cumplido';
        countPass++;
      } else if (result.pass === false) {
        statusIcon = '❌';
        statusText = 'No cumplido';
        countFail++;
      } else {
        statusIcon = '⚠️';
        statusText = 'Revisar manualmente';
        countWarn++;
      }
      evidence = result.evidence || 'Sin evidencia disponible.';
    } else if (method === 'nextjs') {
      statusIcon = '⚠️';
      statusText = 'Revisar con Context7';
      evidence = 'Validar contra documentación oficial de Next.js vía Context7 antes de marcar.';
      countWarn++;
    } else if (method === 'visual') {
      statusIcon = '⚠️';
      statusText = 'Revisar visualmente';
      evidence = 'Requiere Playwright MCP + modelo con visión para comparar screenshots contra references/screenshots/.';
      countWarn++;
    } else {
      countWarn++;
    }

    md += `| ${check.index} | ${check.text} | ${statusIcon} ${statusText} | ${evidence} |\n`;

    detailBlocks.push(`
### Criterio ${check.index}
**Texto:** \`${check.text}\`  
**Estado:** ${statusIcon} ${statusText}  
**Método:** ${method}  
**Evidencia:** ${evidence}
`);
  }

  md += `
## Resumen

- ✅ Cumplidos: ${countPass}
- ❌ No cumplidos: ${countFail}
- ⚠️ Revisar manualmente: ${countWarn}

## Detalle por criterio
${detailBlocks.join('\n')}

## Notas

- Los checks de tipo **visual** requieren Playwright MCP + modelo con visión para comparar screenshots contra \`references/screenshots/\`.
- Los checks de tipo **nextjs** se validan contra la documentación oficial de Next.js vía Context7.
- Los checks de tipo **static** se verifican con \`npm run lint\`, \`npx tsc --noEmit\$ y búsqueda de texto en el código del proyecto.
`;

  return md;
}

/**
 * Punto de entrada.
 */
function main() {
  const specPath = process.argv[2];
  if (!specPath) {
    console.error('Uso: node verify-spec.mjs <ruta-al-spec>');
    console.error('Ejemplo: node verify-spec.mjs specs/01-home-feed.md');
    process.exit(1);
  }

  const content = readSpec(specPath);
  const checks = extractAcceptanceCriteria(content);

  if (checks.length === 0) {
    console.warn('No se encontraron checks en la sección "Criterios de aceptación" del spec.');
  }

  // Ejecutar verificaciones estáticas una sola vez
  let staticResults;
  try {
    staticResults = runStaticChecks();
  } catch (err) {
    console.warn(`No se pudieron ejecutar verificaciones estáticas: ${err.message}`);
    staticResults = { tsc: { pass: false, output: err.message }, lint: { pass: false, output: err.message } };
  }

  const report = generateReport(specPath, checks, staticResults);

  // Asegurar directorio de reportes
  mkdirSync(REPORTS_DIR, { recursive: true });

  const specSlug = basename(specPath, '.md').replace(/\s+/g, '-').toLowerCase();
  const reportPath = resolve(REPORTS_DIR, `${specSlug}-verification.md`);
  writeFileSync(reportPath, report, 'utf-8');

  console.log(`\n✅ Reporte generado: ${reportPath}\n`);
  console.log(report);
}

main();
