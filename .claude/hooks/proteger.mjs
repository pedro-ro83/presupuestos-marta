#!/usr/bin/env node
// Hook PreToolUse para la herramienta Bash.
//
// Lee por la entrada estandar el JSON del evento ({ tool_name, tool_input: { command }, cwd, ... })
// y bloquea (codigo de salida 2 + mensaje por stderr) estas cuatro cosas:
//   1. taskkill sobre procesos node por nombre de imagen (/IM node.exe), en lugar de por PID.
//   2. git push a master o main.
//   3. git push --force (y variantes: -f, --force-with-lease, +refspec).
//   4. rm -rf y cualquier borrado recursivo.
//
// No depende de jq ni de bash: solo Node. Si algo falla al leer la entrada, NO bloquea
// (sale con codigo 1, que es un error no bloqueante) para no dejar el proyecto atascado.
//
// Limites conocidos: es una red de seguridad contra accidentes, no una barrera contra alguien
// que intente esquivarla a proposito (variables, base64, scripts externos, etc.).

import { execFileSync } from 'node:child_process';
import path from 'node:path';

const RAMAS_PROTEGIDAS = ['master', 'main'];
const MAX_PROFUNDIDAD = 3; // limite al analizar bash -c "...", $(...) y similares

// ---------------------------------------------------------------------------
// Mensajes: que se ha bloqueado y que hacer en su lugar
// ---------------------------------------------------------------------------
const MENSAJES = {
  taskkill: [
    'BLOQUEADO: taskkill sobre todos los procesos de node por nombre de imagen.',
    'Motivo: en este equipo corren otros proyectos y procesos independientes que tambien usan node.exe; matarlos por nombre los tumbaria.',
    'Que hacer en su lugar: mata solo el proceso levantado por este proyecto, por su numero (PID):',
    '  1. Averigua el PID del puerto del proyecto (ej. 3000):  netstat -ano | findstr :3000',
    '     (en PowerShell: Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess)',
    '  2. Comprueba que es el tuyo y mata ese PID:  taskkill /PID <numero> /F',
    '  Si arrancaste el servidor tu mismo en segundo plano, usa el PID que te devolvio al lanzarlo.',
  ],
  pushProtegida: [
    'BLOQUEADO: git push a master o main.',
    'Motivo: en este proyecto no se trabaja ni se publica en master/main. Cada tarea va en su rama feature-X desde develop, y a master solo se llega con una Pull Request que el usuario apruebe de forma explicita.',
    'Que hacer en su lugar:',
    '  - Sube tu rama de trabajo:  git push -u origin <rama-feature>   (o develop, si toca)',
    '  - Para llegar a master, abre una Pull Request y espera la aprobacion explicita del usuario.',
    '  - Si ahora mismo estas en master/main, cambia antes de rama:  git switch develop',
  ],
  pushForce: [
    'BLOQUEADO: git push con force (--force, -f, --force-with-lease o refspec con "+").',
    'Motivo: un push forzado reescribe la historia remota y puede perder commits de otras ramas o de otras personas sin posibilidad de recuperarlos facilmente.',
    'Que hacer en su lugar:',
    '  - Haz un push normal:  git push origin <rama>',
    '  - Si el push es rechazado porque la rama remota ha avanzado, integra primero sus cambios:  git pull --rebase origin <rama>   y vuelve a hacer push normal.',
    '  - Si de verdad hace falta reescribir la historia, explicaselo al usuario y que lo ejecute el o lo autorice de forma explicita.',
  ],
  borradoRecursivo: [
    'BLOQUEADO: borrado recursivo (rm -rf / rm -r / rmdir /s / del /s / Remove-Item -Recurse / rimraf / find -delete ...).',
    'Motivo: borra carpetas enteras sin papelera y sin posibilidad de deshacer; las reglas del proyecto piden autorizacion explicita antes de borrar.',
    'Que hacer en su lugar:',
    '  - Pide autorizacion al usuario indicando exactamente que ruta quieres borrar y por que.',
    '  - Borra solo archivos concretos, uno a uno y por su ruta exacta:  rm ruta/al/archivo.txt',
    '  - Para limpiar artefactos regenerables (.next, dist, node_modules) deja que lo haga el propio proyecto (ej. un script de npm) o que lo autorice el usuario.',
    '  - Para ver que se borraria sin borrar nada:  git clean -n',
  ],
};

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------
async function leerEntrada() {
  const trozos = [];
  for await (const trozo of process.stdin) trozos.push(trozo);
  return Buffer.concat(trozos).toString('utf8');
}

// ---------------------------------------------------------------------------
// Preparacion del comando: quitar heredocs y trocear en segmentos y tokens
// ---------------------------------------------------------------------------

// Elimina el cuerpo de los heredocs (<<'EOF' ... EOF): es texto, no comandos
// (por ejemplo, el mensaje de un commit que menciona "rm -rf").
function quitarHeredocs(cmd) {
  return cmd.replace(
    /<<-?\s*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2(?=\s|\)|$)/g,
    '$3',
  );
}

// Devuelve una lista de segmentos; cada segmento es una lista de tokens { texto, comillas }.
// Los separadores (; & | salto de linea y parentesis) solo cuentan fuera de comillas.
// El contenido entre comillas es UN solo token y se trata como dato, salvo que luego
// se vuelva a analizar de forma explicita (bash -c "...", $(...)).
function trocear(cmd) {
  const segmentos = [];
  let tokens = [];
  let actual = '';
  let hayToken = false;
  let comillas = null; // null | "'" | '"'
  let huboComillas = false;

  const cerrarToken = () => {
    if (hayToken) tokens.push({ texto: actual, comillas: huboComillas });
    actual = '';
    hayToken = false;
    huboComillas = false;
  };
  const cerrarSegmento = () => {
    cerrarToken();
    if (tokens.length) segmentos.push(tokens);
    tokens = [];
  };

  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i];
    if (comillas) {
      if (c === comillas) {
        comillas = null;
      } else if (comillas === '"' && c === '\\' && cmd[i + 1] === '"') {
        actual += '"';
        i++;
      } else {
        actual += c;
      }
      continue;
    }
    if (c === "'" || c === '"') {
      comillas = c;
      hayToken = true;
      huboComillas = true;
    } else if (/\s/.test(c) && c !== '\n') {
      cerrarToken();
    } else if (c === '\n' || c === ';' || c === '&' || c === '|' || c === '(' || c === ')') {
      cerrarSegmento();
    } else {
      actual += c;
      hayToken = true;
    }
  }
  cerrarSegmento();
  return segmentos;
}

// "C:\Windows\System32\taskkill.exe" -> "taskkill"
function nombreComando(texto) {
  const base = texto.replace(/\\/g, '/').split('/').pop().toLowerCase();
  return base.replace(/\.(exe|cmd|bat|ps1)$/, '');
}

function rama(cwd) {
  try {
    return execFileSync('git', ['branch', '--show-current'], {
      cwd: cwd || process.cwd(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000,
    }).trim();
  } catch {
    return '';
  }
}

// ---------------------------------------------------------------------------
// Reglas
// ---------------------------------------------------------------------------

// 1) taskkill por nombre de imagen de node ---------------------------------

// Un valor de /IM "casa" con node.exe si es node, node.exe o un comodin que lo abarca (node*, *).
function imagenEsNode(valor) {
  const v = valor.trim().toLowerCase();
  if (v === 'node' || v === 'node.exe') return true;
  if (v.includes('*')) {
    const er = new RegExp('^' + v.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
    return er.test('node.exe');
  }
  return false;
}

function reglaTaskkill(tokens, i) {
  // taskkill /IM node.exe   |   taskkill /F /FI "IMAGENAME eq node.exe"
  for (let j = i + 1; j < tokens.length; j++) {
    const t = tokens[j].texto;
    const siguiente = tokens[j + 1]?.texto ?? '';
    if (/^[/-]im$/i.test(t) && imagenEsNode(siguiente)) return true;
    if (/^[/-]fi$/i.test(t) && /imagename\s+eq\s+(node(\.exe)?|\S*\*\S*)\s*$/i.test(siguiente)) {
      const valor = siguiente.replace(/^.*\beq\s+/i, '');
      if (imagenEsNode(valor)) return true;
    }
  }
  return false;
}

// Equivalentes que cumplen el mismo proposito: pkill node, killall node, Stop-Process -Name node
function reglaMatarNodePorNombre(tokens, i, nombre) {
  const resto = tokens.slice(i + 1).map((t) => t.texto);
  if (nombre === 'pkill' || nombre === 'killall') {
    return resto.filter((a) => !a.startsWith('-')).some((a) => imagenEsNode(a));
  }
  if (nombre === 'stop-process') {
    const k = resto.findIndex((a) => /^-n(a(m(e)?)?)?$/i.test(a));
    return k >= 0 && (resto[k + 1] ?? '').split(',').some((a) => imagenEsNode(a));
  }
  return false;
}

// 2) y 3) git push ----------------------------------------------------------

function reglaGitPush(tokens, i, ctx) {
  const violaciones = [];
  // Saltar opciones globales de git hasta el subcomando: git -C dir -c x=y push ...
  let j = i + 1;
  let dir = null;
  while (j < tokens.length) {
    const t = tokens[j].texto;
    if (t === '-C') {
      dir = tokens[j + 1]?.texto ?? null;
      j += 2;
    } else if (t === '-c' || t === '--git-dir' || t === '--work-tree' || t === '--namespace' || t === '--exec-path') {
      j += 2;
    } else if (t.startsWith('-')) {
      j += 1;
    } else break;
  }
  if (tokens[j]?.texto !== 'push') return violaciones;

  const args = tokens.slice(j + 1).map((t) => t.texto);
  const posicionales = [];
  let force = false;
  let todas = false;

  for (let k = 0; k < args.length; k++) {
    const a = args[k];
    if (a === '--') {
      posicionales.push(...args.slice(k + 1));
      break;
    }
    if (a.startsWith('--')) {
      const nombre = a.split('=')[0];
      if (nombre.startsWith('--force')) force = true; // --force, --force-with-lease, --force-if-includes
      if (nombre === '--all' || nombre === '--mirror') todas = true;
      if (['--repo', '--push-option', '--receive-pack', '--exec'].includes(nombre) && !a.includes('=')) k++;
      continue;
    }
    if (/^-[A-Za-z0-9]+$/.test(a)) {
      const letras = a.slice(1);
      if (letras.includes('f')) force = true; // -f, -fu, -uf ...
      if (letras.endsWith('o')) k++; // -o <opcion> consume el siguiente argumento
      continue;
    }
    posicionales.push(a);
  }

  const cwd = dir ? path.resolve(ctx.cwd || process.cwd(), dir) : ctx.cwd;
  const [, ...refspecs] = posicionales; // el primero es el remoto
  let toca = todas;

  if (refspecs.length === 0) {
    // "git push" o "git push origin": empuja la rama actual
    if (RAMAS_PROTEGIDAS.includes(rama(cwd))) toca = true;
  }
  for (const original of refspecs) {
    let r = original;
    if (r.startsWith('+')) {
      force = true;
      r = r.slice(1);
    }
    let destino = r.includes(':') ? r.split(':')[1] || r.split(':')[0] : r;
    destino = destino.replace(/^refs\/heads\//, '');
    if (destino === 'HEAD') destino = rama(cwd);
    if (RAMAS_PROTEGIDAS.includes(destino)) toca = true;
  }

  if (toca) violaciones.push('pushProtegida');
  if (force) violaciones.push('pushForce');
  return violaciones;
}

// 4) borrado recursivo -------------------------------------------------------

const BORRADO_CMD = new Set(['rm', 'ri', 'remove-item', 'rmdir', 'rd', 'del', 'erase']);

function esFlagRecursivo(flag, nombre) {
  if (flag === '--recursive') return true;
  if (/^-r(e(c(u(r(s(e)?)?)?)?)?)?$/i.test(flag)) return true; // PowerShell: -r ... -Recurse
  // Estilo Unix: -r, -R, -rf, -fr, -rfv ... (solo grupos cortos para no confundir con -Force, -Filter...)
  if (/^-[A-Za-z]{1,4}$/.test(flag) && /[rR]/.test(flag) && !/^-(for|forc)$/i.test(flag)) return true;
  // cmd.exe: rmdir /s, rd /s, del /s
  if (nombre !== 'rm' && /^\/s$/i.test(flag)) return true;
  return false;
}

function reglaBorradoRecursivo(tokens, i, nombre) {
  if (nombre === 'rimraf') return true;
  if (nombre === 'find') return tokens.slice(i + 1).some((t) => t.texto === '-delete');
  if (!BORRADO_CMD.has(nombre)) return false;
  // "git rm -r" quita archivos versionados (recuperables desde git): no se trata como borrado destructivo.
  if (i > 0 && nombreComando(tokens[i - 1].texto) === 'git') return false;
  return tokens.slice(i + 1).some((t) => !t.comillas && esFlagRecursivo(t.texto, nombre));
}

// Borrado recursivo escondido en codigo inline: node -e "fs.rmSync(p,{recursive:true})", python -c "shutil.rmtree(p)"
function reglaBorradoInline(texto) {
  return /rmtree|\b(rm|rmdir)(Sync)?\s*\([^)]*recursive/i.test(texto);
}

// ---------------------------------------------------------------------------
// Analisis completo
// ---------------------------------------------------------------------------
const FLAGS_SHELL = new Set(['-c', '-lc', '-command', '/c', '/k']);

function analizar(comando, ctx, profundidad = 0) {
  const encontradas = new Set();
  if (profundidad > MAX_PROFUNDIDAD) return encontradas;

  const segmentos = trocear(quitarHeredocs(comando));
  let hayGetProcessNode = false;
  let hayStopProcess = false;

  for (const tokens of segmentos) {
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const nombre = nombreComando(t.texto);

      // Contenido entre comillas que es otro comando: bash -c "...", powershell -Command "..."
      if (t.comillas) {
        const previo = (tokens[i - 1]?.texto ?? '').toLowerCase();
        if (FLAGS_SHELL.has(previo)) {
          for (const v of analizar(t.texto, ctx, profundidad + 1)) encontradas.add(v);
        }
        for (const m of t.texto.matchAll(/\$\(([^()]*)\)|`([^`]*)`/g)) {
          for (const v of analizar(m[1] ?? m[2], ctx, profundidad + 1)) encontradas.add(v);
        }
        if (reglaBorradoInline(t.texto)) encontradas.add('borradoRecursivo');
        continue;
      }

      if (nombre === 'taskkill' && reglaTaskkill(tokens, i)) encontradas.add('taskkill');
      if (['pkill', 'killall', 'stop-process'].includes(nombre) && reglaMatarNodePorNombre(tokens, i, nombre)) {
        encontradas.add('taskkill');
      }
      if (nombre === 'stop-process') hayStopProcess = true;
      if (nombre === 'get-process' && tokens.slice(i + 1).some((a) => imagenEsNode(a.texto.replace(/^-name$/i, '')))) {
        hayGetProcessNode = true;
      }
      if (nombre === 'git') for (const v of reglaGitPush(tokens, i, ctx)) encontradas.add(v);
      if (reglaBorradoRecursivo(tokens, i, nombre)) encontradas.add('borradoRecursivo');
    }
  }
  // Get-Process node | Stop-Process
  if (hayGetProcessNode && hayStopProcess) encontradas.add('taskkill');
  return encontradas;
}

// ---------------------------------------------------------------------------
// Programa principal
// ---------------------------------------------------------------------------
let entrada;
try {
  entrada = JSON.parse(await leerEntrada());
} catch (error) {
  console.error(`proteger.mjs: no se pudo leer la entrada del hook (${error.message}). No se bloquea nada.`);
  process.exit(1); // error no bloqueante
}

const comando = entrada?.tool_input?.command;
if (entrada?.tool_name !== 'Bash' || typeof comando !== 'string' || !comando.trim()) process.exit(0);

const violaciones = analizar(comando, { cwd: entrada.cwd });
if (violaciones.size === 0) process.exit(0);

const resumen = comando.length > 300 ? comando.slice(0, 300) + '...' : comando;
const texto = [
  `Comando: ${resumen}`,
  '',
  [...violaciones].map((v) => MENSAJES[v].join('\n')).join('\n\n'),
  '',
  'Reformula el comando siguiendo lo anterior. Si crees que esta bloqueado por error, explicaselo al usuario en lugar de intentar esquivar la proteccion.',
].join('\n');

console.error(texto);
process.exit(2);
