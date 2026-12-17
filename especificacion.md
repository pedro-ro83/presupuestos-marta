# Especificación - Presupuestos de Marta

## Historias de usuario

### 1. Crear

Como fotógrafa autónoma, quiero crear un presupuesto rellenando pocos datos, para dejar de perder media hora reescribiendo un Word antiguo.

**Criterios de aceptación:**
- Al crear un presupuesto nuevo solo tengo que escribir los datos del cliente, los conceptos con sus precios y la fecha de caducidad; los datos de Marta, el logo, los impuestos y el número aparecen solos.
- El presupuesto recién creado tiene un número que empieza por `053-` y es el siguiente del último presupuesto emitido.
- El presupuesto recién creado aparece en la lista marcado como "pendiente".
- El total del presupuesto se calcula a partir de los conceptos y de los impuestos que marca la ley del estado español para el autónomo, sin que yo tenga que teclear el total.

### 2. Encontrar

Como fotógrafa autónoma, quiero ver todos los presupuestos en una lista y buscarlos por cliente, para saber en qué quedó cada uno sin abrir sesenta archivos.

**Criterios de aceptación:**
- En la lista veo cada presupuesto con su número, su cliente, su fecha y su estado (pendiente, aceptado o rechazado).
- Si escribo el nombre de un cliente en el buscador, la lista me muestra solo los presupuestos de ese cliente.
- Puedo cambiar el estado de un presupuesto a aceptado o rechazado, y ese cambio se mantiene al volver a entrar en la lista otro día.
- Un presupuesto que sigue "pendiente" y lleva más de 30 días desde su fecha de emisión se muestra en rojo en la lista; con 30 días o menos, o si está aceptado o rechazado, no se marca. *(Añadido durante el desarrollo, tarea 2.4.)*

### 3. Enviar

Como fotógrafa autónoma, quiero sacar cada presupuesto en PDF, para adjuntarlo en el email al cliente sin tener que montar un Word.

**Criterios de aceptación:**
- Al pedir el PDF de un presupuesto obtengo un archivo que lleva arriba el logo y los datos personales de Marta, el número con prefijo `053-`, los conceptos con sus precios, los impuestos aplicados, el total y la fecha de caducidad.
- El PDF está escrito en español.
- Si saco el PDF del mismo presupuesto hoy y vuelvo a sacarlo dentro de un mes sin tocar nada, el contenido del archivo es idéntico.

### 4. Duplicar

Como fotógrafa autónoma, quiero duplicar un presupuesto anterior, para no reescribir los conceptos que casi siempre son los mismos.

**Criterios de aceptación:**
- Si duplico el presupuesto `053-14`, el nuevo se llama `053-15`, conserva los conceptos y el cliente del original y trae la fecha de hoy.
- El presupuesto duplicado nace con estado "pendiente", aunque el original estuviera aceptado o rechazado.
- El presupuesto original no cambia al duplicarlo: sigue con su número, su fecha y su estado anteriores.

## Terminado

- Las cuatro historias (crear, encontrar, enviar, duplicar) tienen todos sus criterios comprobados por Marta en su ordenador.
- La numeración `053-` avanza sin saltos ni repeticiones cuando se crea o se duplica un presupuesto.
- Un presupuesto exportado en PDF trae logo, datos de Marta, número, conceptos, impuestos según la ley, total, caducidad y texto en español.
- La lista muestra todos los presupuestos existentes con su estado y responde al buscador por cliente.
- Marta puede, en un mismo rato delante del ordenador, crear un presupuesto, encontrarlo después, sacarlo en PDF y duplicar uno anterior sin salir de la aplicación.

## Pendiente para el plan

- Cambiar el logo que aparece en los PDF (solo cuando Marta lo pida expresamente).
- Cambiar los datos personales de Marta que aparecen arriba del presupuesto.
- Emitir un presupuesto en un idioma distinto al español cuando un cliente concreto lo pida.
