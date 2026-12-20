# Prompt: lista de elementos a partir del guion

El generador de etiquetas (`tools/colab/detecciones-v<versión>.ipynb`, la versión más alta) recibe, junto a cada video o imagen, un archivo
`<nombre>.elementos.json`. Lo escribe el orquestador (Claude) a partir del guion con el prompt de abajo, sin mirar el video:
así nadie ajusta nada a mano y el nombre específico de cada etiqueta sale siempre del guion, nunca de un modelo.
Si falta el archivo, el generador trabaja en modo genérico (solo etiquetas genéricas, más estrictas).

---

Con el guion de abajo, escribe un JSON con las cosas **visibles** que un revisor podría señalar en cada escena.

Reglas:
1. Una entrada por escena del guion, con `start` y `end` en segundos (las escenas de un solo instante, como `00:10.5`, terminan donde empieza la siguiente).
2. En cada escena, lista los elementos que se ven: personas o personajes, objetos y productos, interfaces (pantallas de apps, chats, webs), gráficos (ilustraciones, diagramas, gráficas, medidores, stickers) y logos.
   Repite en cada escena lo que sigue a la vista desde escenas anteriores.
3. **No** listes textos sobrepuestos (se detectan solos), fondos, escenarios, sonidos, voces ni ideas abstractas ("la señal", "el antojo").
4. `label`: nombre corto en español, con las palabras del guion ("Pastelito de fresas", "Post-it «el del PIN»"). Es lo que verá el cliente.
5. `kind`: uno de `person`, `face`, `object`, `ui`, `graphic`, `logo`.
6. `en`: frase corta en inglés (2–6 palabras) que describa cómo se **ve**, para el detector ("pink sticky note", "glass of water").
   Si dos elementos de la misma escena se parecen, la frase debe distinguirlos (color, forma, material).
7. Solo JSON, sin comentarios.

Formato para un video:
```json
{ "media": "NOMBRE.mp4",
  "scenes": [
    { "start": 0, "end": 3.5, "elements": [
      { "label": "Cerebro de plastilina", "kind": "graphic", "en": "pink clay brain" } ] } ] }
```
Formato para una imagen: `{ "media": "NOMBRE.jpg", "elements": [ … ] }`.
