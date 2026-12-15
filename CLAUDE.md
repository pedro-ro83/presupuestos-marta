@AGENTS.md

  # Important
  
    1 . Usar taskkill si es necesario, pero SOLO sobre el proceso o los procesos levantados por es te proyecto. En este mismo equipo, pueden correr otros proyectos u otros procesos independientes.
  
  # PROJECT DEVELOPMENT PROCEDURE 
  
  1.-  A task or subtask is not considered complete unless we have evidence to show that it has been carried out, such as tests and screenshots-> Los pantallazos, deben subirse a Notion  para verse en la descripcion del trabajo realizado. Si hay una tarea que no se puede probar porque depende de una funcionalidad que se va ha desarrollar mas adelante, la dejamos en estado "Bloqueado" . 

  2.- Before starting a task, move it to the "In Progress" status.

  3.-  Once the task or subtask is awaiting user testing, we will move it to the “In Testing” status.
  
  4.- All documentation, tasks and planning must be in Notion -> https://app.notion.com/p/436fbbddaf158139827af1b06d2fd9d2?v=436fbbddaf1581759d12000cbf94e24a .

  5.- For each task or subtask, we need you to document what has been done.
  
  6.- No incluyas que estamos trabajando con Claude ni claude code en Git, comentarios, commit ni cualquier documentacion.Este trabajo lo esta haciendo Pedro Ramos como ejercicio de VA360 Academy.

  7.- After marking each task as done. And before closing any session, we must do a handoff with the information from the current session, summarized with the most important decisions made during it and any data that may be relevant in the future development of the project.

  # GIT DEVELOPMENT BRANCHING

  1. We do not work in master/main, under any circumstances.

  2. All tasks are worked on as features or bug fixes, and each one must have its own independent branch.

  3. A Pull Request is not made if a task is not completed.
  
  4. No se margea a master/main si no hay autorizacion explicita del usuario.

  5. Existe una rama "develop" creada a partir de master. Cada tarea sale de "develop" en su propia rama `feature-numero-de-tarea` (p.ej. feature-2.2) y, cuando la tarea esta en pruebas, se fusiona de vuelta en "develop".

  6. A master solo se llega mediante una Pull Request que el usuario apruebe explicitamente. Nunca se fusiona directamente de una rama feature o de develop a master.
