---
name: cerrar-tarea
description: Cierra una tarea del plan: pruebas e2e en ordenador y móvil, evidencias en Notion, estado "En pruebas", commit y handoff.
disable-model-invocation: true
argument-hint: <número de tarea, p. ej. 2.4>
---

# Cerrar tarea $ARGUMENTS

Sigue los pasos **en orden**. Si uno falla, para y dímelo; no pases al siguiente. Si no hay argumento, pídeme el número de tarea.

Reglas del `CLAUDE.md` que aplican: ninguna tarea pasa a "En pruebas" sin e2e en verde (ordenador y móvil); ni commits ni Notion mencionan a Claude.

## 1. Pruebas e2e

1. Comprueba que estás en la rama `feature-$ARGUMENTS` (o `feature-$ARGUMENTS-e2e`). Si no, avísame y para.
2. Busca en `e2e/` el spec de la tarea: primero por el comentario `// Tarea $ARGUMENTS`; si no lo tiene, por el código en el nombre del archivo o en el texto de la prueba. Si no encuentras ninguno (o hay duda entre varios), para y pregúntame: no inventes ni escribas la prueba por tu cuenta.
3. Ejecútalo con `npx playwright test e2e/<spec>`. Corre los dos proyectos de `playwright.config.ts`: `ordenador` y `movil-iphone`.
4. Si falla alguno, **para**: dime qué prueba, en qué proyecto y el error. No reintentes en bucle ni toques el spec para que pase.
5. Comprueba que en `evidencias/e2e/` hay una captura de ordenador y otra de móvil de la tarea (`ordenador-$ARGUMENTS-*.png`, `movil-iphone-$ARGUMENTS-*.png`).

## 2. Notion

Tarjeta de la tarea en el tablero "CURSO CLAUDE CODE PRESUPUESTOS" (búscala por su código `$ARGUMENTS`).

1. Sube las dos capturas a la tarjeta con las herramientas de archivos de Notion (`notion-create-file-upload` y después adjúntalas en el cuerpo de la página). Si la subida falla, para y dímelo: no cierres la tarea sin capturas en la tarjeta.
2. Escribe en ella el "Desarrollo realizado": qué se hizo, qué se probó (criterio del spec) y resultado en ordenador y móvil. En español y sin mencionar a Claude.

## 3. Estado

Mueve la tarjeta a **En pruebas**. No la pases a "Terminado": eso lo confirmo yo.

## 4. Commit

1. `git status` y `git diff`: revisa que solo entra lo de esta tarea.
2. Añade los archivos por nombre (nunca `git add .`) y nunca `.env`, claves ni credenciales.
3. Mensaje: `Tarea $ARGUMENTS: <qué se hizo, en una línea>`. **Sin** "Co-Authored-By", ni "Claude", ni "Generated with". Autor: Pedro Ramos.
4. Commit en la rama de la tarea. Sin push.

## 5. Fusión en develop

Según el `CLAUDE.md`, con la tarea en pruebas su rama se fusiona en `develop`:
`git checkout develop`, `git merge --no-ff feature-$ARGUMENTS` y deja ahí la rama (no la borres). Si hay conflictos o cambios sin commitear que estorben, para y dímelo. Nunca toques `master` ni hagas push.

## 6. Handoff

Actualiza `.quality/handoff.md` con: rama y último commit, tarea cerrada, qué se hizo, decisiones tomadas, preguntas abiertas y próximo paso concreto. Sin secretos. Queda sin commitear (se incluirá en el commit de la siguiente tarea).

## Final

Responde con un resumen corto: pruebas (pasaron / no), tarjeta en "En pruebas", commit (hash), fusión en `develop` y lo que queda pendiente de ti (probar y pasar la tarjeta a "Terminado").
