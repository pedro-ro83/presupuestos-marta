# Handoff de sesión

- Proyecto: Presupuestos de Marta (VA360 Academy)
- Branch: master
- Último commit: ninguno todavía — repositorio inicializado, sin commits
- Cambios sin commitear: toda la migración a Next.js, `CLAUDE.md`/`AGENTS.md`, `evidencias/` y este mismo `handoff.md` — primer commit pendiente de autorización del usuario
- Backend de tracking: Notion (base de datos "CURSO CLAUDE CODE PRESUPUESTOS")
- Tarea activa: ninguna en curso — Fase 1 (1.1 a 1.5) cerrada; 2.1 Buscador por cliente es la siguiente candidata

## Qué se hizo en esta sesión

- Se detectó un repositorio Git abierto por error en la carpeta de usuario (`C:\Users\pedro`) que arrastraba archivos personales; se eliminó y se inicializó uno propio dentro del proyecto.
- Se migró la aplicación de un único `index.html` autocontenido a Next.js 16 (App Router, TypeScript) + Tailwind CSS v4, con `postcss.config.mjs` (igual que el proyecto del curso).
- Modelo de datos, numeración `053-` y cálculo de IVA/IRPF trasladados a `src/lib/presupuestos.ts`; formulario y lista reconstruidos como componente React en `src/app/page.tsx`.
- Resuelto de paso un riesgo de seguridad que arrastraba la versión anterior (nombre de cliente sin escapar), ya que JSX escapa el texto automáticamente.
- Probado: build y lint sin errores; prueba manual en navegador creando varios presupuestos (`053-1`, `053-2`...) sin huecos ni repeticiones, con cálculo de IVA/IRPF correcto.
- Añadido `CLAUDE.md` con referencia a `AGENTS.md` y las reglas de proceso del curso (evidencia obligatoria, estados Por hacer/En desarrollo/En pruebas/Terminado, Notion como backend de seguimiento, no mencionar IA en git ni documentación).
- Tablero de Notion ajustado al formato del curso: propiedad `Status` en español, propiedad `Código`, títulos con prefijo de código (`1.1`–`1.5`, `2.1`–`2.3`, `3.1`–`3.5`, `4.1`–`4.3`).
- Fase 1 completa (`1.1`–`1.5`) marcada como "Terminado" en Notion, confirmada por el usuario tras probarla en su propio entorno.
- Creada la carpeta `evidencias/` (capturas por fase, nombradas por código de tarea) y esta carpeta `.quality/` con el handoff.

## Decisiones tomadas

- Stack: Next.js + TypeScript + Tailwind CSS (App Router), elegido porque el usuario pidió "algo escalable, rápido y que permita venderlo rápidamente" sin tener conocimientos técnicos para decidir el stack él mismo.
- Persistencia: se mantiene `localStorage` por ahora; el usuario decidió no migrar todavía a una base de datos real (Prisma).
- Convención de proceso (`CLAUDE.md`): ninguna tarea se da por "Terminado" sin evidencia (capturas); los commits y la documentación no deben mencionar Claude ni Claude Code (regla 6); handoff obligatorio antes de cerrar sesión (regla 7, añadida en esta sesión).

## Preguntas abiertas / pendiente de decidir

- El primer commit de Git sigue sin hacerse: falta autorización explícita del usuario.
- No está decidido si en próximas fases se migra `localStorage` a una base de datos real (Prisma), para dar soporte a varios usuarios o vender la app.
- Falta definir cómo debe comportarse el buscador por cliente (tarea 2.1): ¿coincidencia exacta o parcial, sensible a mayúsculas y acentos?

## Próximo paso concreto

Empezar la tarea **2.1 Buscador por cliente**: mover la tarjeta a "En desarrollo" en Notion antes de tocar código, implementar el campo de búsqueda que filtra la lista por nombre de cliente, probarlo manualmente, capturar evidencia en `evidencias/fase-2-encontrar-y-estado/2.1-*.png`, documentar el "Desarrollo realizado" en la tarjeta de Notion y mover a "En pruebas" para que el usuario lo confirme.
