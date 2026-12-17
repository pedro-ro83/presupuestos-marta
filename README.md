# Presupuestos de Marta

Aplicación para que Marta (fotógrafa autónoma) cree presupuestos en segundos, los vea en una lista y controle su estado, sin reescribir Words antiguos.

Metodología seguida: SDD (contexto → especificación → plan → desarrollo por fases). Ver [contexto.md](contexto.md), [especificacion.md](especificacion.md) y [plan.md](plan.md).

## Estado actual

**Fase 1 — Crear y listar** implementada como app Next.js (App Router + TypeScript + Tailwind CSS), en [src/app/page.tsx](src/app/page.tsx) y [src/lib/presupuestos.ts](src/lib/presupuestos.ts):

- Modelo de datos del presupuesto (cliente, conceptos, caducidad, número, estado, fecha de emisión).
- Numeración automática con prefijo `053-`, correlativa sin saltos.
- Formulario "Nuevo presupuesto" (solo pide cliente, conceptos y caducidad).
- Cálculo automático del total con IVA (21%) e IRPF (15%) de autónomo.
- Lista básica de presupuestos (número, cliente, fecha, estado).

Pendiente: Fases 2 (buscador y cambio de estado), 3 (PDF y duplicar) y 4 (ajustes de logo, datos e idioma).

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Dónde se guardan los datos

En `localStorage` del navegador (clave `presupuestos`). Los datos persisten al cerrar y reabrir la página, pero son locales a ese navegador y ese ordenador — no hay servidor ni base de datos.

## Pruebas realizadas

- Revisión manual del código (flujo de creación, numeración, cálculo de totales, render de la lista) tras migrar de HTML autocontenido a Next.js + TypeScript + Tailwind.
- Prueba en navegador **pendiente de confirmar por el usuario**: ejecutar `npm run dev` y comprobar manualmente crear un presupuesto y verlo en la lista.

### Nota de seguridad

El nombre de cliente se muestra en la lista mediante JSX (`{p.cliente}`), que React escapa automáticamente, por lo que ya no hay riesgo de HTML sin escapar como en la versión anterior en HTML plano.

## Hooks de Claude Code

En `.claude/hooks/` hay tres scripts de Node (sin jq ni bash, válidos en Windows), registrados en `.claude/settings.json`:

- `proteger.mjs` (antes de ejecutar un comando Bash): bloquea `taskkill` por nombre de imagen de node, `git push` a master/main, `git push --force` y los borrados recursivos (`rm -rf`...). Al bloquear, explica qué hacer en su lugar.
- `formatear.mjs` (después de editar o crear un archivo con Edit/Write): ejecuta `eslint --fix` sobre archivos `.ts`, `.tsx`, `.js`, `.mjs`... Arregla lo que ESLint puede corregir solo y, si queda un error que no se puede arreglar, lo devuelve para corregirlo. Los avisos (warnings) no bloquean. Requiere haber hecho `npm install`.
- `sonido.mjs` (eventos Stop y Notification): reproduce un sonido de `C:\Windows\Media`. Con el argumento `fin` suena `tada.wav` cuando Claude termina; con `aviso` suena `Windows Exclamation.wav` cuando Claude necesita que hagas algo (por ejemplo, darle permiso). Para cambiar un sonido, edita la tabla `SONIDOS` del script. Nunca bloquea: si falla, solo avisa.

## Variables de ejemplo

No aplica: no hay variables de entorno ni credenciales en este proyecto.
