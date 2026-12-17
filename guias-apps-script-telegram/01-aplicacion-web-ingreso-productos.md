---
title: "Guía 01: aplicación web para ingresar productos"
---

# Guía 01: aplicación web para ingresar productos

**Duración:** 2 horas.

## Objetivo de la clase

Crear una aplicación web con un formulario para ingresar productos y guardar cada alta en la pestaña `Productos` de Google Sheets.

Al terminar, vas a abrir una URL, completar un formulario y comprobar que Apps Script agrega una fila con `appendRow`.

## Qué vas a aprender

- **Frontend:** es la parte que ves y usás. En esta clase es el formulario HTML. Es como el mostrador del depósito: ahí recibís los datos de quien llega.
- **Backend:** es la parte que trabaja detrás de escena. Recibe el pedido del formulario, revisa que esté completo y guarda el producto. Es como la persona que controla el remito y ubica la mercadería.
- **La hoja como base de datos:** cada fila representa un producto y cada columna, un dato. Sheets alcanza para esta práctica chica; no hace falta instalar una base de datos.
- **`doGet`:** es la función de Apps Script que responde cuando alguien abre la URL de la aplicación. Acá entrega el HTML del formulario.
- **`google.script.run`:** permite que el JavaScript del formulario llame a una función del backend. Es el puente entre mostrador y depósito.
- **`appendRow`:** agrega una fila al final de la hoja, como registrar una nueva línea en la planilla de existencias.

## Paso a paso

1. **Prepará la hoja (10 minutos).** Creá una hoja de cálculo de prueba. Nombrá una pestaña `Productos`, respetando mayúscula y minúscula. En la primera fila escribí: `Código`, `Producto`, `Cantidad`, `Stock mínimo`, `Fecha de alta`.
2. **Abrí Apps Script (5 minutos).** Desde esa hoja, andá a **Extensiones > Apps Script**. Así el script queda vinculado a esa planilla.
3. **Creá el backend (15 minutos).** En el archivo `Code.gs`, pegá el código de referencia de esta guía. Guardá el proyecto.
4. **Creá el frontend (15 minutos).** Junto a `Code.gs`, creá un archivo de tipo HTML llamado exactamente `Index`. Apps Script lo mostrará como `Index.html`. Borrá el contenido de ejemplo y pegá el HTML de referencia.
5. **Revisá el recorrido de los datos (10 minutos).** Encontrá en el código estas cinco etapas: el formulario arma un objeto, `google.script.run` llama a `agregarProducto`, la función valida, busca la pestaña y ejecuta `appendRow`.
6. **Implementá la aplicación (15 minutos).** Elegí **Implementar > Nueva implementación > Aplicación web**. Configurá **Ejecutar como: yo**. Para poder usarla también con Telegram en las próximas clases, elegí **Quién tiene acceso: Cualquier usuario**. Autorizá los permisos con tu cuenta y copiá la URL que termina en `/exec`.
7. **Probá el alta (20 minutos).** Abrí la URL `/exec` en otra pestaña. Cargá primero `CAJA-01`, `Caja chica`, cantidad `12`, stock mínimo `5` y una fecha. Después cargá un producto con cantidad menor que su mínimo. Revisá la hoja.
8. **Explicá el código en parejas (15 minutos).** Cada estudiante elige una parte del frontend y una del backend y explica qué hace, sin leer solamente los nombres de las funciones.
9. **Hacé la actividad corta y el cierre (15 minutos).** Usá el criterio de la actividad de abajo y dejá anotado qué dato viaja en cada etapa.

Si modificás el código después de implementar, andá a **Implementar > Administrar implementaciones**, editá la implementación activa y creá una **nueva versión**. Así conservás la misma URL.

## Pedíselo a la IA

Copiá este prompt. Si la respuesta llega incompleta, pedile que entregue los dos archivos enteros, sin puntos suspensivos.

```text
Estoy aprendiendo Apps Script en un curso terciario inicial y no sé programar. Necesito una aplicación web vinculada a una hoja de Google Sheets.

La hoja tiene una pestaña llamada exactamente "Productos" con las columnas, en este orden: Código, Producto, Cantidad, Stock mínimo y Fecha de alta.

Generame dos archivos completos y separados:
1. Code.gs, con doGet usando HtmlService.createTemplateFromFile("Index") y una función agregarProducto(producto) que valide los datos y use appendRow.
2. Index.html, con un formulario HTML simple y accesible para esos cinco campos. Al enviarlo, tiene que llamar a agregarProducto mediante google.script.run, mostrar el resultado y avisar si hay un error.

Usá Apps Script V8 y servicios reales de Google. No uses una base de datos externa ni bibliotecas. Comentá el código en español rioplatense y explicame después, con palabras simples, qué es el frontend, qué es el backend y cómo viajan los datos desde el formulario hasta una fila nueva. No inventes funciones ni uses puntos suspensivos para omitir código.
```

## Código de referencia

### `Code.gs`

```javascript
// Nombre exacto de la pestaña donde se guardan los productos.
const NOMBRE_HOJA = 'Productos';

// Se ejecuta cuando alguien abre la URL de la aplicación web.
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Ingreso de productos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Recibe el objeto que arma el formulario y devuelve un mensaje.
function agregarProducto(producto) {
  // Validamos en el backend aunque el formulario ya tenga campos obligatorios.
  if (!producto || !String(producto.codigo || '').trim() || !String(producto.producto || '').trim()) {
    throw new Error('Completá el código y el nombre del producto.');
  }

  const cantidad = Number(producto.cantidad);
  const stockMinimo = Number(producto.stockMinimo);

  if (!Number.isFinite(cantidad) || cantidad < 0) {
    throw new Error('La cantidad tiene que ser un número mayor o igual que cero.');
  }

  if (!Number.isFinite(stockMinimo) || stockMinimo < 0) {
    throw new Error('El stock mínimo tiene que ser un número mayor o igual que cero.');
  }

  if (!producto.fechaAlta) {
    throw new Error('Completá la fecha de alta.');
  }

  // La hora 00:00 evita que la fecha se interprete como el día anterior.
  const fechaAlta = new Date(producto.fechaAlta + 'T00:00:00');
  if (Number.isNaN(fechaAlta.getTime())) {
    throw new Error('La fecha de alta no es válida.');
  }

  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(NOMBRE_HOJA);

  if (!hoja) {
    throw new Error('No existe la pestaña Productos. Revisá el nombre exacto.');
  }

  // El orden de este arreglo tiene que coincidir con el de las columnas.
  hoja.appendRow([
    String(producto.codigo).trim(),
    String(producto.producto).trim(),
    cantidad,
    stockMinimo,
    fechaAlta
  ]);

  return 'Producto agregado: ' + String(producto.producto).trim();
}
```

### `Index.html`

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <base target="_top">
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      body { font-family: Arial, sans-serif; max-width: 520px; margin: 2rem auto; padding: 0 1rem; }
      label { display: block; margin-top: 1rem; font-weight: bold; }
      input { width: 100%; padding: 0.6rem; box-sizing: border-box; }
      button { margin-top: 1.5rem; padding: 0.7rem 1rem; }
      #estado { margin-top: 1rem; }
    </style>
  </head>
  <body>
    <h1>Ingreso de productos</h1>
    <p>Completá los datos para registrar un producto en el depósito.</p>

    <form id="formulario">
      <label for="codigo">Código</label>
      <input id="codigo" type="text" required>

      <label for="producto">Producto</label>
      <input id="producto" type="text" required>

      <label for="cantidad">Cantidad</label>
      <input id="cantidad" type="number" min="0" step="1" required>

      <label for="stockMinimo">Stock mínimo</label>
      <input id="stockMinimo" type="number" min="0" step="1" required>

      <label for="fechaAlta">Fecha de alta</label>
      <input id="fechaAlta" type="date" required>

      <button id="boton" type="submit">Guardar producto</button>
    </form>

    <!-- role="status" ayuda a que un lector de pantalla anuncie el resultado. -->
    <p id="estado" role="status"></p>

    <script>
      const formulario = document.getElementById('formulario');
      const boton = document.getElementById('boton');
      const estado = document.getElementById('estado');

      formulario.addEventListener('submit', function(evento) {
        // Evitamos que el navegador recargue la página.
        evento.preventDefault();
        boton.disabled = true;
        estado.textContent = 'Guardando...';

        // Este objeto viaja desde el frontend hasta agregarProducto.
        const producto = {
          codigo: document.getElementById('codigo').value,
          producto: document.getElementById('producto').value,
          cantidad: document.getElementById('cantidad').value,
          stockMinimo: document.getElementById('stockMinimo').value,
          fechaAlta: document.getElementById('fechaAlta').value
        };

        google.script.run
          .withSuccessHandler(function(mensaje) {
            estado.textContent = mensaje;
            formulario.reset();
            boton.disabled = false;
          })
          .withFailureHandler(function(error) {
            estado.textContent = 'No se pudo guardar: ' + error.message;
            boton.disabled = false;
          })
          .agregarProducto(producto);
      });
    </script>
  </body>
</html>
```

## Comprobá que funciona

- Al abrir la URL `/exec`, se ve el formulario con sus cinco campos.
- Si intentás enviar un campo vacío, el navegador te lo señala.
- Al cargar un producto válido, aparece el mensaje `Producto agregado` y se agrega **una sola fila** en `Productos`.
- El orden de los datos coincide con los encabezados y la fecha es la que elegiste.
- Si cambiás momentáneamente el nombre de la pestaña y probás otra vez, el formulario muestra el error de hoja inexistente. Después volvé a dejar `Productos`.
- Podés explicar el recorrido: **navegador > `google.script.run` > `agregarProducto` > `appendRow` > hoja**.

## Errores frecuentes y cómo resolverlos

| Error o señal | Causa probable | Cómo resolverlo |
|---|---|---|
| Aparece una solicitud de autorización | Es la primera vez que el script usa Sheets | Revisá que estés usando tu hoja de práctica, autorizá y volvé a implementar. El docente puede acompañarte en la pantalla de permisos de Google. |
| `No existe la pestaña Productos` | El nombre no coincide exactamente o el script no está vinculado a esa hoja | Revisá mayúsculas, espacios y tildes. Abrí Apps Script desde **Extensiones** en la planilla correcta. |
| El formulario guarda en columnas equivocadas | Cambiaron los encabezados o el orden del arreglo de `appendRow` | Dejá ambos en este orden: código, producto, cantidad, stock mínimo y fecha. |
| Los cambios de código no aparecen en la URL | La implementación sigue usando una versión vieja | En **Administrar implementaciones**, editá la activa, elegí **Nueva versión** y volvé a implementar. No uses la URL `/dev` para la prueba final. |
| `google.script.run` no existe | Abrís el HTML como archivo suelto | El formulario funciona dentro de la aplicación web de Apps Script. Abrí la URL `/exec`. |
| No se ve el formulario | El archivo no se llama `Index` o `doGet` tiene otro nombre | Creá el HTML como `Index` y conservá `doGet` con esa escritura exacta. |

## Actividad corta para la clase (no evaluada)

En parejas, agreguen un producto ficticio con cantidad igual al stock mínimo. Dibujen en una hoja el mostrador, el puente y la planilla, y ubiquen en ese dibujo el frontend, `google.script.run`, el backend y la base de datos. Después expliquen por qué `appendRow` no se ejecuta en el navegador.

## Para el trabajo final

Usá este mismo patrón de formulario y escritura, pero con un problema logístico propio y con columnas distintas si tu problema las necesita.
