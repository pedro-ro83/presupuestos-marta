# Handoff de sesión

- Proyecto: Presupuestos de Marta (VA360 Academy)
- Branch actual: develop (las ramas `feature-*` de la Fase 2 ya están fusionadas en develop; master todavía no contiene el trabajo de develop)
- Último commit: 49b6727 "Hook de proteccion para comandos Bash peligrosos y ajuste de reglas del proyecto"
- Cambios sin commitear: `.claude/settings.json`, `CLAUDE.md`, `README.md`, hooks nuevos (`cargar-handoff.mjs`, `formatear.mjs`, `sonido.mjs`) y `.vscode/`; esta actualización del handoff también queda sin commitear (los commits requieren permiso del usuario)
- Backend de tracking: Notion (base de datos "CURSO CLAUDE CODE PRESUPUESTOS")
- Tarea activa: ninguna — Fase 1 y Fase 2 completas; la siguiente es la Fase 3 (3.1 a 3.5, PDF y duplicar)

## Qué se hizo en esta sesión

- El usuario confirmó que las tareas de la Fase 2 están probadas y pidió pasarlas a hechas.
- En Notion, 2.1 y 2.2 ya estaban en "Terminado"; se movieron de "En pruebas" a "Terminado" la 2.3, la 2.4, la 2.5 y la fila de la Fase 2.
- Comprobado con una consulta al tablero: 1.1–1.5 y 2.1–2.5 en "Terminado"; 3.1–3.5 y 4.1–4.3 en "Por hacer".
- Comprobado en Git: `feature-2.1` a `feature-2.5`, `feature-2.2-e2e`, `feature-1.2-e2e` y `feature-e2e-crear` están fusionadas en develop.
- Comprobado en disco: `evidencias/e2e/` tiene capturas de ordenador y de móvil (iPhone) de 2.1 a 2.5, además de las de la tarea 1.2.

## Decisiones tomadas

- Stack: Next.js + TypeScript + Tailwind CSS (App Router), elegido por escalabilidad y rapidez para poder venderlo.
- Persistencia: sigue en `localStorage`; la migración a base de datos (Prisma) no está decidida.
- Proceso (`CLAUDE.md`): una tarea no pasa a "En pruebas" sin su prueba e2e en verde en ordenador y en móvil, con capturas subidas a la tarjeta de Notion; el usuario confirma antes de "Terminado"; ni commits ni documentación mencionan Claude.
- Flujo Git: cada tarea sale de `develop` en su rama `feature-N.M` y se fusiona de vuelta en `develop` al quedar en pruebas.
- Se cerró la fila de la Fase 2 junto con sus cinco tareas, porque el usuario dio por probada la fase completa.

## Preguntas abiertas / pendiente de decidir

- Fusionar `develop` en `master` (cierre de la Fase 2): sin hacer, falta decisión y permiso del usuario.
- Hay cambios sin commitear en `.claude/`, `CLAUDE.md`, `README.md` y `.vscode/`: falta decidir qué entra en un commit y cuándo.
- Sigue sin decidirse la migración de `localStorage` a base de datos real; la Fase 3 (PDF y duplicar) puede condicionarla.
- La numeración correlativa tiene pendiente el caso de duplicar (anotado en el commit de la prueba e2e de 1.2); se resuelve en la Fase 3.

## Próximo paso concreto

Empezar la **Fase 3**: crear la rama `feature-3.1` desde `develop`, mover la tarjeta 3.1 a "En desarrollo" en Notion antes de tocar código, implementarla, hacer la prueba e2e en ordenador y móvil, subir las capturas a la tarjeta, documentar lo hecho y pasarla a "En pruebas" para que el usuario la confirme.
