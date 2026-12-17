#!/usr/bin/env node
// Hook PostToolUse para las herramientas Edit y Write.
//
// Despues de que Claude edite o cree un archivo, este script le pasa ESLint con --fix
// (la configuracion es la del proyecto: eslint.config.mjs, con las reglas de Next.js).
//
//   - Arregla automaticamente lo que ESLint sabe corregir (por ejemplo var -> const).
//   - Si queda algun ERROR que no se puede arreglar solo, sale con codigo 2 y devuelve el
//     detalle por stderr: Claude lo recibe y puede corregirlo en el siguiente paso.
//   - Los avisos (warnings) no bloquean nada.
//   - Si algo no encaja (archivo de otro tipo, fuera del proyecto, ESLint no instalado...),
//     no hace nada y sale con codigo 0.
//   - Si falla el propio hook (entrada ilegible, ESLint roto), sale con codigo 1, que es un
//     error NO bloqueante: nunca debe dejar el trabajo atascado por culpa del formateador.
//
// No depende de jq, bash ni npx: solo Node, y ejecuta ESLint directamente (sin shell),
// asi que funciona igual en Windows.
//
// Registro (en .claude/settings.json):
//   PostToolUse -> matcher "Edit|Write" -> command "node", args [".../formatear.mjs"]

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Extensiones que ESLint sabe procesar con la configuracion de este proyecto.
const EXTENSIONES = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']);

// Carpetas que nunca se tocan (dependencias, compilados, resultados de pruebas...).
const CARPETAS_IGNORADAS = new Set([
  'node_modules',
  '.next',
  '.git',
  'out',
  'build',
  'dist',
  'coverage',
  'test-results',
  'playwright-report',
  'evidencias',
]);

const TIEMPO_MAXIMO_MS = 60_000; // ESLint con TypeScript puede tardar en la primera ejecucion

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------
async function leerEntrada() {
  const trozos = [];
  for await (const trozo of process.stdin) trozos.push(trozo);
  return Buffer.concat(trozos).toString('utf8');
}

function salirConError(mensaje) {
  console.error(`formatear.mjs: ${mensaje}`);
  process.exit(1); // error no bloqueante
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

// true si "hijo" esta dentro de "padre" (comparacion sin distinguir mayusculas: Windows).
function estaDentro(padre, hijo) {
  const relativa = path.relative(padre, hijo);
  return relativa !== '' && !relativa.startsWith('..') && !path.isAbsolute(relativa);
}

function enCarpetaIgnorada(raiz, archivo) {
  return path
    .relative(raiz, archivo)
    .split(path.sep)
    .slice(0, -1)
    .some((parte) => CARPETAS_IGNORADAS.has(parte));
}

function leer(archivo) {
  try {
    return fs.readFileSync(archivo, 'utf8');
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------
let entrada;
try {
  entrada = JSON.parse(await leerEntrada());
} catch (error) {
  salirConError(`no se pudo leer la entrada del hook (${error.message}). No se hace nada.`);
}

// Solo Edit y Write (el matcher ya filtra, pero asi tambien es seguro si se registra de otra forma).
if (!['Edit', 'Write'].includes(entrada?.tool_name)) process.exit(0);

const rutaOriginal = entrada?.tool_input?.file_path;
if (typeof rutaOriginal !== 'string' || !rutaOriginal.trim()) process.exit(0);

// Raiz del proyecto: la variable que define Claude Code, o el directorio de trabajo del evento.
const raiz = path.resolve(process.env.CLAUDE_PROJECT_DIR || entrada.cwd || process.cwd());
const archivo = path.resolve(entrada.cwd || raiz, rutaOriginal);

// Filtros: tipo de archivo, ubicacion y existencia.
if (!EXTENSIONES.has(path.extname(archivo).toLowerCase())) process.exit(0);
if (!estaDentro(raiz, archivo)) process.exit(0);
if (enCarpetaIgnorada(raiz, archivo)) process.exit(0);
if (!fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) process.exit(0);

// ESLint se ejecuta con el propio Node, apuntando a su script: no hace falta shell ni npx.
const eslint = path.join(raiz, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  salirConError('ESLint no esta instalado en node_modules (ejecuta "npm install"). No se formatea.');
}

const antes = leer(archivo);

const resultado = spawnSync(
  process.execPath,
  [eslint, '--fix', '--no-warn-ignored', '--format', 'stylish', archivo],
  { cwd: raiz, encoding: 'utf8', timeout: TIEMPO_MAXIMO_MS },
);

if (resultado.error) {
  salirConError(`no se pudo ejecutar ESLint (${resultado.error.message}). No se bloquea nada.`);
}

const huboCambios = leer(archivo) !== antes;
const nombre = path.relative(raiz, archivo);

// Codigos de salida de ESLint: 0 = limpio (o solo avisos), 1 = quedan errores, 2 = fallo de ESLint.
if (resultado.status === 0) {
  if (huboCambios) console.log(`formatear.mjs: ESLint --fix ha corregido ${nombre}.`);
  process.exit(0);
}

if (resultado.status === 1) {
  const detalle = (resultado.stdout || resultado.stderr || '').trim();
  console.error(
    [
      `ESLint ha encontrado errores en ${nombre} que NO se pueden arreglar automaticamente${
        huboCambios ? ' (lo que si se podia ya se ha corregido en el archivo)' : ''
      }:`,
      '',
      detalle,
      '',
      'Corrigelos editando el archivo. Puedes comprobarlo con:  npm run lint',
    ].join('\n'),
  );
  process.exit(2); // PostToolUse: el mensaje de stderr llega a Claude para que lo corrija
}

salirConError(
  `ESLint fallo (codigo ${resultado.status}): ${(resultado.stderr || resultado.stdout || '').trim().slice(0, 500)}`,
);
