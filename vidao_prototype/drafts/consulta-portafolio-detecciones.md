# Consulta para la revisión de portafolio: ¿incluyo una función que no se ofreció al cliente y que estaría simulada?

*(Texto para pegar en un chat nuevo. No incluye nombres ni material del cliente.)*

Soy diseñador y estoy armando mi portafolio. Quiero tu opinión honesta, desde fuera, sobre si incluir una función concreta de un proyecto
puede hacerme más daño que bien ante clientes potenciales. Abajo va el contexto; al final, las preguntas.

## El proyecto

- **Qué es:** un prototipo funcional de una app web, "Revisión de reels". La diseñé para un cliente que produce videos cortos (reels de menos
  de 1 minuto, unos 4 por semana) con servicios de IA. La app es donde quien recibe esos reels los revisa cada semana: un calendario por semanas,
  un reproductor, aprobar o "pedir cambios" por aspecto (personaje, música, voz, guion), marcar un punto exacto en un fotograma del video o en una
  pieza de diseño (un "pin" con comentario), y enviar el lote al final. Funciona en escritorio, teléfono y iPad, con muchos detalles de interacción
  resueltos para dispositivos reales.
- **Cómo se hizo:** yo diseño, decido y pruebo; el código lo escribe un asistente de IA bajo mi dirección. Es un prototipo navegable con datos de
  ejemplo, no un producto en producción.
- **Relación con el cliente:** el flujo de revisión, los pines y el resto de la app responden a lo que el cliente necesita.

## La función en duda: detección de elementos

- **La idea:** en lugar de poner un pin libre, quien revisa toca directamente un elemento del video o del diseño (por ejemplo "Pastelito de fresas",
  "Logo", "Texto") y su comentario queda ligado a ese elemento. Cada video o diseño tendría un archivo con las cajas y nombres de sus elementos,
  momento a momento.
- **No la pidió el cliente ni se la ofrecí.** Fue iniciativa mía, pensada para proponérsela más adelante.
- **Estado en el prototipo:** el formato de datos está definido y hay etiquetas escritas **a mano** para el material de ejemplo. La interfaz para
  elegir un elemento todavía no está construida (hoy solo hay una vista de depuración que dibuja las cajas). Si la muestro, sería con etiquetas
  hechas a mano, es decir, **simulada**: en la app real no hay detección automática.
- **El experimento de detección automática:** probé generar esas etiquetas automáticamente con modelos de visión abiertos (en Google Colab), guiados
  por el guion de cada video. Lo medí con revisiones a ojo en cuatro corridas:
  - En los dos videos con los que afiné llegó a la meta (89–100 % de nombres correctos, 0 cajas de escenas anteriores).
  - En un video nuevo, los nombres específicos bajaron a 67 %, y con un criterio estricto faltaban unas 10 cosas claras sin marcar por video.
  - Lo **detuve** con una regla de parada acordada de antemano: no era lo bastante sólido para un producto. La alternativa que propuse es que el
    sistema que compone los videos guarde la posición de cada capa al armarlos (exacto, sin modelos de IA).

## Lo que planeo para la versión del portafolio

- **Contenido de una marca ficticia:** en lugar del material del cliente, crearía una empresa ficticia, generaría yo sus reels y diseños
  con servicios de IA y publicaría el prototipo con ese contenido. La interfaz sería la misma que diseñé para el cliente.
- **La detección como concepto descartado:** la mostraría como una exploración que se probó y se descartó. Mis dudas:
  - ¿En el prototipo muestro la detección **perfecta** (etiquetas hechas a mano, 100 % precisas) para enseñar la idea de interacción?
  - ¿O muestro los **fallos reales** del experimento? Y si los muestro, ¿dentro del prototipo (errores puestos a propósito) o en una
    documentación aparte (capturas, números, la decisión de parar)?
  - Las capturas de los fallos reales tienen material del cliente. Podría volver a correr el generador con los reels de la marca ficticia
    para tener fallos reales con material propio.

## Lo que me preocupa

- Que mostrar una función que no se entregó ni se ofreció parezca exagerar mi trabajo o lo que vive el cliente con la app.
- Que, al estar simulada, alguien piense que la detección automática funciona.
- Que distraiga del caso principal (el flujo de revisión y los pines, que sí están resueltos).
- A la vez, creo que puede atraer a clientes potenciales: muestra pensamiento de producto, trabajo con IA y criterio para medir y saber parar.

## Preguntas

1. ¿Incluirla me suma o me resta? ¿Bajo qué condiciones sí y bajo cuáles no?
2. Si la incluyo, ¿cómo la presento con honestidad (por ejemplo "concepto" o "exploración") sin que se lea como relleno ni como exageración?
3. ¿Muestro la interacción simulada, el experimento con sus números y la decisión de parar, o solo una de esas partes?
4. ¿Cuánto espacio le doy frente al caso principal? ¿Va dentro del mismo caso o aparte?
5. ¿Usar una marca ficticia con reels generados por mí es un acierto o un error? ¿Qué cuidados pide (avisar que es ficticia, que no se parezca
   a una marca real, licencias de los servicios de IA, música y voces)?
6. Aunque el contenido sea ficticio, la interfaz la diseñé para el cliente: ¿debo pedirle permiso o avisarle antes de publicarla? ¿Qué otros cuidados
   de confidencialidad me recomiendas?
7. Para la detección: ¿simulación perfecta como concepto, fallos reales, o las dos cosas? ¿Dentro del prototipo o en documentación aparte?
   ¿Cómo cuento los fallos y la decisión de descartarla para que sume en lugar de restar?
   Y el concepto en sí: ¿interactivo dentro del prototipo principal, en un prototipo aparte dedicado solo a esto, o de otra forma (video corto, maqueta)?
8. ¿Conviene mencionar que el código lo escribió un asistente de IA bajo mi dirección? ¿Cómo lo presentarías?
