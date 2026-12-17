#!/usr/bin/env node
// Hook de sonido para Stop y Notification.
//
// Uso (el argumento dice que sonido tocar):
//   node sonido.mjs fin     -> suena cuando Claude termina de responder (evento Stop).
//   node sonido.mjs aviso   -> suena cuando Claude necesita algo de ti, por ejemplo un
//                              permiso (evento Notification).
//
// Los sonidos son archivos .wav de C:\Windows\Media y se reproducen con la clase
// System.Media.SoundPlayer de Windows, llamada desde PowerShell (viene en todos los Windows).
//
// Reglas de seguridad:
//   - Nunca bloquea nada: si algo falla (argumento desconocido, no hay .wav, no es Windows,
//     PowerShell no responde...) avisa por stderr y sale con codigo 1, que es un error
//     NO bloqueante. Un sonido que no suena nunca debe dejar el trabajo atascado.
//   - No escribe nada por stdout: asi no interfiere con la respuesta de Claude.
//   - No usa shell: lanza PowerShell directamente con una lista de argumentos.
//
// Registro (en .claude/settings.json):
//   Stop         -> command "node", args [".../sonido.mjs", "fin"]
//   Notification -> command "node", args [".../sonido.mjs", "aviso"]

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CARPETA_SONIDOS = path.join(process.env.SystemRoot || 'C:\\Windows', 'Media');

// Para cambiar un sonido, basta con poner aqui otro .wav de C:\Windows\Media.
const SONIDOS = {
  fin: 'tada.wav',
  aviso: 'Windows Exclamation.wav',
};

const TIEMPO_MAXIMO_MS = 10_000;

function salirConError(mensaje) {
  console.error(`sonido.mjs: ${mensaje}`);
  process.exit(1); // error no bloqueante
}

const tipo = process.argv[2];
if (!Object.hasOwn(SONIDOS, tipo)) {
  salirConError(`argumento no valido "${tipo ?? ''}". Usa: ${Object.keys(SONIDOS).join(' | ')}.`);
}

if (process.platform !== 'win32') {
  salirConError('este hook solo funciona en Windows.');
}

const archivo = path.join(CARPETA_SONIDOS, SONIDOS[tipo]);
if (!fs.existsSync(archivo)) {
  salirConError(`no existe el sonido ${archivo}.`);
}

// La ruta viaja en una variable de entorno y no dentro del comando: asi los espacios o
// caracteres raros del nombre del archivo nunca pueden romper (ni inyectar nada en) el script.
// PlaySync() espera a que termine el sonido; si no, el proceso acabaria antes de que suene.
const resultado = spawnSync(
  'powershell.exe',
  [
    '-NoProfile',
    '-NonInteractive',
    '-WindowStyle',
    'Hidden',
    '-Command',
    '(New-Object System.Media.SoundPlayer $env:SONIDO_ARCHIVO).PlaySync()',
  ],
  {
    env: { ...process.env, SONIDO_ARCHIVO: archivo },
    stdio: ['ignore', 'ignore', 'pipe'],
    encoding: 'utf8',
    timeout: TIEMPO_MAXIMO_MS,
    windowsHide: true,
  },
);

if (resultado.error) {
  salirConError(`no se pudo ejecutar PowerShell (${resultado.error.message}).`);
}
if (resultado.status !== 0) {
  salirConError(`PowerShell fallo (codigo ${resultado.status}): ${(resultado.stderr || '').trim().slice(0, 300)}`);
}
