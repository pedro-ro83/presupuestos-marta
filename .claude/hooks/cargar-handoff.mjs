#!/usr/bin/env node
// Hook SessionStart: carga el handoff de la sesion anterior como contexto.
//
// Que hace:
//   Si existe .quality/handoff.md (en la raiz del proyecto), escribe su contenido por la
//   salida estandar. En el evento SessionStart, Claude Code anade lo que el hook escribe por
//   stdout al contexto de la sesion, asi que Claude "recuerda" las decisiones y datos
//   importantes de la sesion anterior nada mas empezar.
//
// Que NO hace:
//   - Si el archivo no existe, esta vacio o no se puede leer, no escribe nada y sale con
//     codigo 0: empezar una sesion sin handoff es normal, no es un error.
//   - No modifica ni borra el archivo; solo lo lee.
//   - No usa shell ni ejecuta nada del contenido: es texto que se pasa tal cual.
//
// Registro (en .claude/settings.json):
//   SessionStart -> command "node", args [".../cargar-handoff.mjs"]

import fs from 'node:fs';
import path from 'node:path';

// CLAUDE_PROJECT_DIR lo define Claude Code al lanzar el hook; si no esta, usamos la carpeta
// actual (asi tambien se puede probar a mano desde la raiz del proyecto).
const raiz = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const archivo = path.join(raiz, '.quality', 'handoff.md');

let contenido = '';
try {
  contenido = fs.readFileSync(archivo, 'utf8');
} catch {
  // No existe (ENOENT) o no se puede leer: no hacemos nada.
  process.exit(0);
}

if (contenido.trim() !== '') {
  process.stdout.write(contenido);
}
