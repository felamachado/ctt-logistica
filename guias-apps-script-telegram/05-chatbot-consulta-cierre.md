---
title: "Guía 05: chatbot de consulta y cierre"
---

# Guía 05: chatbot de consulta y cierre

**Duración:** 2 horas.

## Objetivo de la clase

Convertir el webhook en un chatbot con dos comandos: `/stock CODIGO`, para consultar un producto, y `/bajo`, para listar todos los productos cuya cantidad sea menor que su stock mínimo.

Al cerrar, vas a poder explicar el flujo completo y usarlo como modelo para un trabajo final con una escritura, una consulta y una alerta sobre un problema logístico propio.

## Qué vas a aprender

- **Comando:** es una instrucción con una forma acordada. `/stock CAJA-01` se parece a una orden de trabajo: primero dice qué operación hay que hacer y después indica sobre qué código.
- **Interpretación del mensaje:** el backend separa la primera palabra del resto. Así distingue `/stock`, `/bajo` y `/ayuda`.
- **Consulta puntual y consulta de lista:** `/stock` busca una fila; `/bajo` recorre todas y selecciona las que cumplen una condición. Son como buscar un bulto puntual o preparar una lista de pendientes.
- **Condición estricta:** un producto entra en `/bajo` cuando `cantidad < stockMinimo`. Si ambos valores son iguales, no aparece.
- **Flujo completo:** Telegram recibe el comando, el webhook lo entrega a Apps Script, el backend consulta Sheets y `sendMessage` devuelve la respuesta.
- **Transferencia:** copiar una idea no es copiar el ejemplo. En el trabajo final conservás la arquitectura, pero cambiás el problema, los datos y las reglas para que respondan a una necesidad propia.

El flujo completo queda así:

1. **Telegram:** una persona envía `/stock CAJA-01` o `/bajo`.
2. **Webhook:** Telegram hace un POST a la URL `/exec`.
3. **Apps Script:** `doPost(e)` interpreta el JSON y reconoce el comando.
4. **Sheets:** el backend busca una fila o recorre los productos bajo mínimo.
5. **Respuesta:** Apps Script llama a `sendMessage` con el `chat_id` de quien consultó.
6. **Telegram:** entrega el texto al chat.

## Paso a paso

1. **Repasá el flujo (10 minutos).** Sin mirar el código, explicale a un compañero qué ocurre desde que enviás un código hasta que llega la respuesta. Después abrí el proyecto de la guía 04 y compará.
2. **Prepará casos de prueba (10 minutos).** En `Productos`, dejá al menos un producto con cantidad mayor que el mínimo, uno igual y uno menor. Anotá cuáles debería listar `/bajo`.
3. **Actualizá el backend (20 minutos).** Reemplazá `Code.gs` por la versión completa de esta guía. Conservá `Index.html` y las propiedades del script. Identificá el `if` de `/stock`, el de `/bajo` y la función `obtenerProductosBajoMinimo`.
4. **Publicá una nueva versión (15 minutos).** Guardá y andá a **Implementar > Administrar implementaciones**. Editá la activa, elegí **Nueva versión** e implementá. Como la URL no cambia, el webhook sigue apuntando al mismo lugar. Ejecutá `consultarWebhook` para confirmarlo.
5. **Registrá los comandos visibles (10 minutos).** En @BotFather, elegí `/setcommands`, seleccioná tu bot y pegá la lista indicada debajo de estos pasos. Esto mejora la ayuda de Telegram, pero el funcionamiento real está en `doPost`.
6. **Probá los comandos (25 minutos).** Enviá `/ayuda`, `/stock` con un código existente, `/stock` sin código, `/stock` con un código inexistente y `/bajo`. Compará `/bajo` con tu predicción.
7. **Seguí una ejecución (15 minutos).** Para `/bajo`, señalá en orden el JSON recibido, el comando interpretado, el recorrido de filas, la condición y el envío de respuesta.
8. **Hacé la actividad corta (10 minutos).** Completá la prueba en parejas descripta al final. No hace falta agregar más comandos.
9. **Cerrá con tu propuesta (5 minutos).** Escribí tres líneas para tu trabajo final: qué se va a escribir, qué se va a consultar y qué evento va a generar una alerta.

Para `/setcommands`, pegá este texto en BotFather:

```text
stock - Consultar stock con /stock CODIGO
bajo - Listar productos bajo el mínimo
ayuda - Ver los comandos disponibles
```

## Pedíselo a la IA

```text
Tengo una aplicación web de Apps Script V8 con formulario HTML, alta de productos en Google Sheets, avisos por Telegram y un webhook doPost(e). La pestaña "Productos" tiene Código, Producto, Cantidad, Stock mínimo y Fecha de alta.

Generame un Code.gs completo y acumulativo, sin puntos suspensivos, que conserve doGet, agregarProducto con appendRow, los avisos de alta y stock bajo, y la configuración del webhook.

Modificá doPost para aceptar exactamente estos comandos:
- /stock CODIGO: busca el código sin distinguir mayúsculas de minúsculas y responde nombre, cantidad y stock mínimo. Si falta el código o no existe, explica cómo corregirlo.
- /bajo: recorre todas las filas y lista solamente las que cumplen cantidad < stockMinimo. Si no hay ninguna, lo informa.
- /ayuda y /start: explican los dos comandos.

La respuesta tiene que ir al chat_id del mensaje entrante mediante sendMessage y UrlFetchApp POST. El token se lee de TELEGRAM_TOKEN en PropertiesService y nunca se escribe en el código. Conservá el manejo de errores y la respuesta ContentService.createTextOutput("OK") del webhook.

Comentá el código en español y explicame el flujo Telegram > webhook > Apps Script > Sheets > respuesta. Al final, dame criterios para adaptar esta arquitectura a un trabajo final con una escritura, una consulta y una alerta, sin copiar el inventario de clase.
```

## Código de referencia

### `Code.gs` completo y acumulativo

Esta es la versión final del recorrido de clase. `Index.html` sigue siendo el de la guía 01.

```javascript
const NOMBRE_HOJA = 'Productos';

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Ingreso de productos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Escritura: agrega un producto y manda los avisos correspondientes.
function agregarProducto(producto) {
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

  const fechaAlta = new Date(producto.fechaAlta + 'T00:00:00');
  if (Number.isNaN(fechaAlta.getTime())) {
    throw new Error('La fecha de alta no es válida.');
  }

  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    throw new Error('No existe la pestaña Productos. Revisá el nombre exacto.');
  }

  const codigo = String(producto.codigo).trim();
  const nombre = String(producto.producto).trim();
  hoja.appendRow([codigo, nombre, cantidad, stockMinimo, fechaAlta]);

  let resultado = 'Producto agregado: ' + nombre + '.';

  try {
    enviarMensajeTelegram(
      'Producto agregado: ' + codigo + ' - ' + nombre +
      '. Cantidad: ' + cantidad + '. Stock mínimo: ' + stockMinimo + '.'
    );

    if (cantidad < stockMinimo) {
      enviarMensajeTelegram(
        'Alerta de stock bajo: ' + codigo + ' - ' + nombre +
        '. Cantidad: ' + cantidad + '; mínimo: ' + stockMinimo + '.'
      );
    }

    resultado += ' Aviso enviado por Telegram.';
  } catch (error) {
    console.error('El producto se guardó, pero Telegram falló: ' + error.message);
    resultado += ' Quedó guardado, pero no se pudo enviar el aviso de Telegram.';
  }

  return resultado;
}

// Entrada del webhook: reconoce el comando y prepara una única respuesta.
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput('OK');
    }

    const actualizacion = JSON.parse(e.postData.contents);

    // Apps Script contesta a Telegram con una redirección y Telegram puede reenviar
    // el mismo mensaje varias veces. Recordamos cada update_id 10 minutos y
    // salteamos los repetidos para no responder dos veces.
    const cache = CacheService.getScriptCache();
    const clave = 'upd_' + actualizacion.update_id;
    if (cache.get(clave)) {
      return ContentService.createTextOutput('OK');
    }
    cache.put(clave, '1', 600);

    const mensaje = actualizacion.message;

    if (mensaje && mensaje.text && mensaje.chat) {
      const chatId = mensaje.chat.id;
      const partes = mensaje.text.trim().split(/\s+/);

      // En grupos puede llegar /stock@NombreDelBot; nos quedamos con /stock.
      const comando = partes[0].toLowerCase().split('@')[0];
      let respuesta;

      if (comando === '/start' || comando === '/ayuda') {
        respuesta = 'Comandos disponibles:\n' +
          '/stock CODIGO - Consulta un producto.\n' +
          '/bajo - Lista los productos bajo el mínimo.';
      } else if (comando === '/stock') {
        if (partes.length < 2 || !partes.slice(1).join(' ').trim()) {
          respuesta = 'Escribí el comando con un código. Ejemplo: /stock CAJA-01';
        } else {
          const codigo = partes.slice(1).join(' ').trim();
          const producto = buscarProductoPorCodigo(codigo);
          respuesta = producto
            ? formatearProducto(producto)
            : 'No encontré el código ' + codigo + '. Revisá el dato e intentá otra vez.';
        }
      } else if (comando === '/bajo') {
        respuesta = obtenerProductosBajoMinimo();
      } else {
        respuesta = 'No reconozco ese comando. Usá /stock CODIGO, /bajo o /ayuda.';
      }

      enviarMensajeTelegramA(chatId, respuesta);
    }
  } catch (error) {
    console.error('Error al procesar el webhook: ' + error.message);
  }

  return ContentService.createTextOutput('OK');
}

// Consulta puntual: devuelve un objeto o null si no encuentra el código.
function buscarProductoPorCodigo(codigoBuscado) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    throw new Error('No existe la pestaña Productos. Revisá el nombre exacto.');
  }

  const datos = hoja.getDataRange().getValues();
  const codigoNormalizado = String(codigoBuscado).trim().toUpperCase();

  for (let i = 1; i < datos.length; i++) {
    const codigoFila = String(datos[i][0]).trim().toUpperCase();
    if (codigoFila === codigoNormalizado) {
      return {
        codigo: String(datos[i][0]).trim(),
        producto: String(datos[i][1]).trim(),
        cantidad: Number(datos[i][2]),
        stockMinimo: Number(datos[i][3])
      };
    }
  }

  return null;
}

// Consulta de lista: selecciona todas las filas que cumplen la condición.
function obtenerProductosBajoMinimo() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    throw new Error('No existe la pestaña Productos. Revisá el nombre exacto.');
  }

  const datos = hoja.getDataRange().getValues();
  const productosBajos = [];

  for (let i = 1; i < datos.length; i++) {
    const codigo = String(datos[i][0]).trim();
    const nombre = String(datos[i][1]).trim();

    // Saltamos filas incompletas para no convertir celdas vacías en cero.
    if (!codigo || datos[i][2] === '' || datos[i][3] === '') {
      continue;
    }

    const cantidad = Number(datos[i][2]);
    const stockMinimo = Number(datos[i][3]);

    if (Number.isFinite(cantidad) && Number.isFinite(stockMinimo) && cantidad < stockMinimo) {
      productosBajos.push(
        codigo + ' - ' + nombre + ': ' + cantidad + ' (mínimo ' + stockMinimo + ')'
      );
    }
  }

  if (productosBajos.length === 0) {
    return 'No hay productos por debajo del stock mínimo.';
  }

  // Para el depósito chico de esta práctica, la lista entra en un solo mensaje.
  return 'Productos bajo el mínimo:\n' + productosBajos.join('\n');
}

function formatearProducto(producto) {
  let texto = producto.codigo + ' - ' + producto.producto +
    '\nCantidad: ' + producto.cantidad +
    '\nStock mínimo: ' + producto.stockMinimo;

  if (producto.cantidad < producto.stockMinimo) {
    texto += '\nAtención: está por debajo del stock mínimo.';
  }

  return texto;
}

function obtenerTokenTelegram() {
  const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN');
  if (!token) {
    throw new Error('Falta la propiedad del script TELEGRAM_TOKEN.');
  }
  return token;
}

function obtenerChatIdGuardado() {
  const chatId = PropertiesService.getScriptProperties().getProperty('TELEGRAM_CHAT_ID');
  if (!chatId) {
    throw new Error('Falta la propiedad del script TELEGRAM_CHAT_ID.');
  }
  return chatId;
}

// Avisos iniciados por la aplicación, no por una consulta.
function enviarMensajeTelegram(texto) {
  enviarMensajeTelegramA(obtenerChatIdGuardado(), texto);
}

// Envío común para avisos y respuestas del chatbot.
function enviarMensajeTelegramA(chatId, texto) {
  const token = obtenerTokenTelegram();
  const url = 'https://api.telegram.org/bot' + token + '/sendMessage';
  const respuesta = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ chat_id: chatId, text: texto }),
    muteHttpExceptions: true
  });

  const datos = JSON.parse(respuesta.getContentText());
  if (respuesta.getResponseCode() !== 200 || !datos.ok) {
    const detalle = datos.description || 'HTTP ' + respuesta.getResponseCode();
    throw new Error('Telegram no pudo enviar el mensaje: ' + detalle);
  }
}

// Se usa si cambia la URL /exec o si hay que registrar el webhook otra vez.
function configurarWebhook() {
  const token = obtenerTokenTelegram();
  const urlWebApp = PropertiesService.getScriptProperties().getProperty('WEB_APP_URL');

  if (!urlWebApp) {
    throw new Error('Falta la propiedad del script WEB_APP_URL.');
  }

  const url = 'https://api.telegram.org/bot' + token + '/setWebhook';
  const respuesta = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ url: urlWebApp }),
    muteHttpExceptions: true
  });
  const datos = JSON.parse(respuesta.getContentText());

  if (respuesta.getResponseCode() !== 200 || !datos.ok) {
    const detalle = datos.description || 'HTTP ' + respuesta.getResponseCode();
    throw new Error('No se pudo configurar el webhook: ' + detalle);
  }

  Logger.log('Webhook configurado para: ' + urlWebApp);
}

function consultarWebhook() {
  const token = obtenerTokenTelegram();
  const url = 'https://api.telegram.org/bot' + token + '/getWebhookInfo';
  const respuesta = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });
  const datos = JSON.parse(respuesta.getContentText());

  if (respuesta.getResponseCode() !== 200 || !datos.ok) {
    throw new Error('No se pudo consultar el estado del webhook.');
  }

  Logger.log('URL registrada: ' + (datos.result.url || 'sin URL'));
  Logger.log('Actualizaciones pendientes: ' + datos.result.pending_update_count);
  Logger.log('Último error: ' + (datos.result.last_error_message || 'ninguno'));
}
```

## Comprobá que funciona

- `/ayuda` muestra los comandos y `/stock` sin código explica cómo usarlo.
- `/stock CAJA-01` devuelve los datos de ese código; `/stock caja-01` encuentra el mismo producto.
- `/stock` con un código inexistente no cambia la hoja.
- `/bajo` lista todos los productos con cantidad estrictamente menor que el mínimo y solamente esos.
- Un producto con cantidad igual al mínimo no aparece en `/bajo`.
- Si ningún producto está bajo mínimo, el bot lo informa en lugar de quedar en silencio.
- El formulario sigue realizando la **escritura**, `/stock` y `/bajo` realizan **consultas**, y el alta con stock bajo produce una **alerta**.
- Podés explicar las seis etapas del flujo sin leer el código línea por línea.

## Errores frecuentes y cómo resolverlos

| Error o señal | Causa probable | Cómo resolverlo |
|---|---|---|
| El bot contesta como en la guía anterior | La implementación no tiene la nueva versión | Editá la implementación activa, creá una **Nueva versión** y probá otra vez la URL existente. No hace falta cambiar el webhook si la URL no cambió. |
| `/stock` pide siempre un código | Hay un espacio o comando mal escrito | Usá `/stock CODIGO`, con un espacio entre ambos. Revisá que `partes[0]` sea `/stock` y que el código esté en las partes siguientes. |
| `/bajo` incluye un producto igual al mínimo | La condición se cambió a `<=` | Para el criterio de esta clase, conservá `cantidad < stockMinimo`. Si tu trabajo final usa otra regla, documentala y probala. |
| `/bajo` deja afuera una fila incompleta | El código evita convertir vacíos en cero | Completá cantidad y stock mínimo con números válidos. No saques el salto de filas incompletas. |
| `No existe la pestaña Productos` | El nombre no coincide exactamente | Revisá mayúsculas y espacios. Las dos consultas usan la constante `NOMBRE_HOJA`. |
| Telegram dejó de responder después de crear otra implementación | El webhook apunta a la URL vieja | Actualizá `WEB_APP_URL`, ejecutá `configurarWebhook` y comprobá con `consultarWebhook`. |
| La aplicación pide login a Telegram | El acceso no es público | Configurá **Ejecutar como: yo** y **Quién tiene acceso: Cualquier usuario** en una hoja de práctica sin datos sensibles. |
| Aparece una autorización pendiente | El proyecto necesita permisos para Sheets o servicios externos | Autorizá desde la cuenta dueña de la práctica y revisá el registro de ejecución. Nunca compartas tu contraseña. |
| El mensaje de `/bajo` es demasiado largo | Hay muchos productos para un solo mensaje de Telegram | Para esta clase usá pocos productos. En un proyecto mayor, pedile a la IA que divida la lista en varios mensajes y probá ese cambio por separado. |
| Los comandos aparecen en BotFather pero no funcionan | `/setcommands` solo publica ayuda | La lógica está en `doPost`. Revisá la versión implementada y el registro del webhook. |
| El bot contesta dos o tres veces lo mismo, y `getWebhookInfo` muestra `Wrong response from the webhook: 302` | Apps Script siempre responde con una redirección y Telegram lo toma como falla y reintenta | Es una limitación conocida de Apps Script. El código de referencia ignora los `update_id` repetidos con `CacheService`. Si se lo sacaste, volvé a ponerlo. El error 302 en `getWebhookInfo` se puede ignorar si el bot responde una sola vez. |

## Actividad corta para la clase (no evaluada)

En parejas, usen tres productos: uno sobre el mínimo, uno igual y uno debajo. Una persona formula una predicción para `/stock` y `/bajo`; la otra ejecuta las pruebas. Después completen oralmente esta secuencia para una de ellas: **Telegram > webhook > `doPost` > función de consulta > Sheets > `sendMessage` > Telegram**. Cierren comparando qué etapa escribe datos y cuáles solamente leen.

## Para el trabajo final

Planteá un problema logístico propio con una escritura, una consulta y una alerta: reutilizá el flujo, pero no copies el inventario de clase ni sus reglas sin adaptarlas.
