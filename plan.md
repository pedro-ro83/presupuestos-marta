# Plan - Presupuestos de Marta

## Fase 1 — Crear un presupuesto y verlo en la lista

- **Historias y criterios cubiertos:** Historia 1 "Crear" completa (los cuatro criterios: pocos datos, prefijo `053-` con el siguiente número, estado inicial "pendiente", total calculado con impuestos según la ley española del autónomo) y el primer criterio de la Historia 2 "Encontrar" (cada presupuesto aparece en la lista con su número, su cliente, su fecha y su estado).
- **Cómo lo compruebo al terminarla:** Marta abre la aplicación, pulsa "Nuevo", escribe el cliente, un par de conceptos con sus precios y una fecha de caducidad, guarda, y al volver a la lista ve un presupuesto con número `053-1` (o el siguiente que tocara), su cliente, la fecha de hoy y la etiqueta "pendiente"; crea otro seguido y aparece como `053-2` sin saltos.

## Fase 2 — Encontrar: buscador por cliente y cambio de estado

- **Historias y criterios cubiertos:** segundo y tercer criterio de la Historia 2 "Encontrar" (buscar por nombre de cliente y cambiar el estado a aceptado o rechazado de forma que se mantenga al volver a entrar otro día).
- **Cómo lo compruebo al terminarla:** Marta escribe el nombre de un cliente en el buscador y la lista deja solo los presupuestos de ese cliente; marca uno como "aceptado" y otro como "rechazado", cierra la aplicación, la vuelve a abrir y los dos siguen con el mismo estado; un presupuesto que lleva más de 30 días pendiente aparece en rojo en la lista (tarea 2.4, añadida durante el desarrollo).

## Fase 3 — Exportar PDF y duplicar un presupuesto anterior

- **Historias y criterios cubiertos:** Historia 3 "Enviar" completa (PDF con logo, datos personales de Marta, número con prefijo `053-`, conceptos con precios, impuestos aplicados, total y fecha de caducidad; PDF en español; mismo contenido si se vuelve a sacar sin tocar nada) e Historia 4 "Duplicar" completa (el duplicado toma el siguiente número `053-`, conserva cliente y conceptos, trae la fecha de hoy, nace "pendiente", y el original no cambia).
- **Cómo lo compruebo al terminarla:** Marta abre un presupuesto existente, pulsa "PDF" y se descarga un archivo con el logo arriba, sus datos, el número `053-`, los conceptos, impuestos, total y caducidad, todo en español; vuelve a la lista, pulsa "Duplicar" sobre el `053-14` y aparece un `053-15` "pendiente" con los mismos conceptos y cliente, fecha de hoy, mientras el `053-14` sigue con su número, su fecha y su estado anteriores.

## Fase 4 — Ajustes de logo, datos personales de Marta e idioma del PDF

- **Historias y criterios cubiertos:** los tres puntos de "Pendiente para el plan" de la especificación (cambiar el logo que aparece en los PDF, cambiar los datos personales que aparecen arriba del presupuesto, emitir un presupuesto en un idioma distinto al español cuando un cliente concreto lo pida).
- **Cómo lo compruebo al terminarla:** Marta entra en "Ajustes", sustituye el logo por otro archivo y cambia sus datos personales, saca un PDF nuevo y el archivo lleva el logo nuevo y los datos nuevos arriba; vuelve a Ajustes, elige inglés para un presupuesto concreto y ese PDF sale en inglés mientras el resto siguen apareciendo en español por defecto.
