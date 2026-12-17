---
title: "Guía 04: webhook para recibir mensajes"
---

# Guía 04: webhook para recibir mensajes

**Duración:** 2 horas.

## Objetivo de la clase

Hacer que el bot reciba un código de producto por Telegram y responda con su nombre, cantidad y stock mínimo. Para eso vas a publicar un `doPost(e)`, leer el JSON de Telegram y conectar la URL `/exec` mediante `setWebhook`.

## Qué vas a aprender

- **Webhook:** es una URL que queda esperando un aviso de otro sistema. Es como una ventanilla del depósito abierto para recibir remitos: cuando Telegram recibe un mensaje para el bot, entrega los datos en esa ventanilla.
- **`doPost(e)`:** es la función reservada que Apps Script ejecuta cuando llega un pedido POST a la aplicación web. El parámetro `e` contiene la información recibida.
- **JSON de Telegram:** dentro de `e.postData.contents` viaja el mensaje. De ahí obtenemos el texto y el `chat.id` para saber qué preguntó y a quién responder.
- **Consulta a la base de datos:** en lugar de agregar una fila, recorremos `Productos` hasta encontrar el código.
- **Respuesta al remitente:** el bot usa el `chat_id` de la actualización. No hace falta que todas las respuestas vayan al chat guardado para los avisos.
- **`setWebhook`:** es el método de la API de Telegram que registra nuestra URL. Se ejecuta una vez y queda configurado hasta que lo cambiemos.

El recorrido cambia respecto de la guía anterior. Ya no es solamente **Apps Script > Telegram**, sino:

**Persona > Telegram > webhook > `doPost` > Sheets > `sendMessage` > Telegram > persona.**

## Paso a paso

1. **Dibujá el nuevo recorrido (10 minutos).** Antes de tocar el código, marcá qué sistema inicia la consulta y dónde están el texto del mensaje y el identificador del chat.
2. **Revisá la aplicación web (10 minutos).** Abrí el proyecto de la guía 03. Confirmá que la implementación se ejecuta como vos y que el acceso es **Cualquier usuario**. Telegram no puede iniciar sesión con tu cuenta de Google.
3. **Guardá la URL pública (10 minutos).** Copiá la URL `/exec` de la implementación activa. En **Propiedades del script**, creá `WEB_APP_URL` y pegá esa dirección. No uses la URL del editor ni la que termina en `/dev`.
4. **Actualizá el código (20 minutos).** Reemplazá `Code.gs` por la versión completa de esta guía. Conservá `Index.html` y las propiedades `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID` y `WEB_APP_URL`.
5. **Publicá la nueva versión (15 minutos).** Guardá. Andá a **Implementar > Administrar implementaciones**, editá la implementación activa, elegí **Nueva versión** y volvé a implementar. Así se incorpora `doPost` sin cambiar la URL.
6. **Conectá Telegram con el webhook (10 minutos).** En el editor, ejecutá `configurarWebhook` y autorizá si hace falta. Después ejecutá `consultarWebhook`: el campo `url` del registro tiene que coincidir con tu `/exec`.
7. **Probá desde Telegram (20 minutos).** Enviá `/start`. Después mandá solamente un código existente, por ejemplo `CAJA-01`. Probá otro código con stock bajo y uno inexistente. No ejecutes `doPost` con el botón **Ejecutar**: la prueba real tiene que venir de Telegram.
8. **Explicá el JSON (10 minutos).** En el código, señalá el recorrido `JSON.parse` > `actualizacion.message` > `mensaje.text` y `mensaje.chat.id`. Explicá por qué la respuesta usa ese identificador.
9. **Hacé la actividad y el cierre (15 minutos).** Probá los casos de la actividad y verbalizá el flujo completo sin mirar el diagrama.

**Advertencia de implementación:** si elegís **Nueva implementación**, Apps Script crea otra URL y tendrás que actualizar `WEB_APP_URL` y ejecutar otra vez `configurarWebhook`. Si editás la implementación existente y creás una nueva versión, la URL se mantiene y no hace falta volver a registrar el webhook.

## Pedíselo a la IA

No incluyas tokens, identificadores reales de chat ni la URL de una planilla con datos sensibles.

```text
Tengo una aplicación web de Apps Script V8 con un formulario que agrega productos y manda avisos por Telegram. La pestaña "Productos" tiene Código, Producto, Cantidad, Stock mínimo y Fecha de alta.

Quiero agregar un webhook para que el bot reciba un código por Telegram y responda el stock. Generame un Code.gs completo, sin puntos suspensivos, que conserve el formulario, appendRow y los avisos de alta y stock bajo.

Requisitos nuevos:
- doPost(e) debe leer JSON.parse(e.postData.contents), obtener message.text y message.chat.id y responder siempre con ContentService.createTextOutput("OK"), incluso si registra un error, para evitar reintentos innecesarios.
- Si el texto es /start, explicar que hay que enviar un código. Si es un código, buscarlo desde la segunda fila de Productos y responder nombre, cantidad y stock mínimo. Avisar también si la cantidad es menor que el mínimo o si el código no existe.
- Responder al chat_id del mensaje entrante con sendMessage y UrlFetchApp POST.
- El token debe leerse de TELEGRAM_TOKEN en PropertiesService, nunca quedar escrito en el código.
- Agregar configurarWebhook, que lea WEB_APP_URL de PropertiesService y llame a setWebhook con esa URL /exec, y consultarWebhook para revisar getWebhookInfo.
- Incluir manejo de respuesta HTTP y errores sin revelar el token.

Explicame con palabras simples qué hace Telegram, qué hace doPost y por qué la aplicación debe tener acceso "Cualquier usuario". Aclará la diferencia entre crear una nueva versión de la implementación y crear una URL nueva.
```

## Código de referencia

### `Code.gs` completo y acumulativo

Esta versión conserva el formulario, el alta y los avisos de la guía 03. `Index.html` sigue siendo el de la guía 01.

```javascript
const NOMBRE_HOJA = 'Productos';

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Ingreso de productos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Alta de productos: escribe en Sheets y luego avisa por Telegram.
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

// Telegram llama a esta función cada vez que el bot recibe una actualización.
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

    // Ignoramos actualizaciones que no sean mensajes con texto.
    if (mensaje && mensaje.text && mensaje.chat) {
      const chatId = mensaje.chat.id;
      const texto = mensaje.text.trim();
      let respuesta;

      if (texto === '/start' || texto === '/ayuda') {
        respuesta = 'Enviame un código de producto y te respondo su stock.';
      } else {
        const producto = buscarProductoPorCodigo(texto);
        respuesta = producto
          ? formatearProducto(producto)
          : 'No encontré el código ' + texto + '. Revisá que esté escrito igual que en la hoja.';
      }

      // Respondemos a quien consultó, no necesariamente al chat de avisos.
      enviarMensajeTelegramA(chatId, respuesta);
    }
  } catch (error) {
    // Queda registro para diagnosticar sin devolver un error HTTP a Telegram.
    console.error('Error al procesar el webhook: ' + error.message);
  }

  return ContentService.createTextOutput('OK');
}

// Busca por código sin distinguir mayúsculas de minúsculas.
function buscarProductoPorCodigo(codigoBuscado) {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    throw new Error('No existe la pestaña Productos. Revisá el nombre exacto.');
  }

  const datos = hoja.getDataRange().getValues();
  const codigoNormalizado = String(codigoBuscado).trim().toUpperCase();

  // Empezamos en 1 porque la fila 0 del arreglo contiene los encabezados.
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

// Arma un mismo formato para todos los resultados de stock.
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

// Los avisos automáticos van al chat elegido en la guía anterior.
function enviarMensajeTelegram(texto) {
  enviarMensajeTelegramA(obtenerChatIdGuardado(), texto);
}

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

// Ejecutala después de publicar una versión que contenga doPost.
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

// Muestra el estado actual sin exponer el token.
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

- `configurarWebhook` termina sin error y `consultarWebhook` muestra tu URL `/exec`.
- Al enviar `/start`, el bot explica cómo consultar.
- Al enviar un código existente, el bot responde en el mismo chat con los datos correctos de la hoja.
- Si el producto está bajo mínimo, la respuesta incluye la advertencia.
- Un código inexistente produce un mensaje claro y no agrega ninguna fila.
- El formulario web sigue guardando productos y enviando avisos.
- Podés explicar qué representan `e.postData.contents`, `mensaje.text` y `mensaje.chat.id`.

## Errores frecuentes y cómo resolverlos

| Error o señal | Causa probable | Cómo resolverlo |
|---|---|---|
| El bot no responde nada | La implementación no tiene la versión con `doPost` | Editá la implementación activa, creá una nueva versión y probá de nuevo. Ejecutar `setWebhook` no actualiza el código de la aplicación. |
| `getWebhookInfo` muestra otra URL | Se creó una implementación nueva o se registró un proyecto distinto | Actualizá `WEB_APP_URL` con el `/exec` correcto y ejecutá `configurarWebhook` otra vez. |
| `getWebhookInfo` informa un error de acceso o redirección a login | La aplicación exige cuenta de Google | Configurá **Ejecutar como: yo** y **Quién tiene acceso: Cualquier usuario**. Telegram tiene que poder hacer POST sin iniciar sesión. |
| `Falta la propiedad WEB_APP_URL` | La propiedad no existe o está mal nombrada | Creala con ese nombre exacto y pegá la URL `/exec`, sin espacios. |
| `No existe la pestaña Productos` | La hoja cambió de nombre o el script pertenece a otra planilla | Corregí el nombre y verificá que el proyecto esté vinculado a la planilla de práctica. |
| `doPost` no aparece para ejecutar en el editor o falla al ejecutarlo a mano | Es una función de entrada web y necesita el evento `e` | No la pruebes con **Ejecutar**. Publicá la versión y mandá un mensaje real al bot. |
| Google vuelve a pedir autorización | Cambiaron los servicios o permisos del proyecto | Autorizá con la cuenta dueña de la hoja de práctica y revisá el registro de ejecución. |
| Telegram repite pedidos o no recibe confirmación | El webhook devolvió un error o tardó demasiado | Revisá el registro de Apps Script. El `doPost` de referencia captura el error y responde `OK` para evitar reintentos por errores de código. |
| Un código con ceros iniciales no coincide | Sheets transformó el código en número | Dá formato **Texto sin formato** a la columna y volvé a ingresar ese código. |
| Después de configurar el webhook, `getUpdates` queda vacío | Telegram ahora entrega las novedades al webhook | Es el comportamiento esperado. Para esta etapa usá Telegram y `getWebhookInfo`, no `getUpdates`. |
| El bot contesta dos o tres veces lo mismo, y `getWebhookInfo` muestra `Wrong response from the webhook: 302` | Apps Script siempre responde con una redirección y Telegram lo toma como falla y reintenta | Es una limitación conocida de Apps Script. El código de referencia ignora los `update_id` repetidos con `CacheService`. Si se lo sacaste, volvé a ponerlo. El error 302 en `getWebhookInfo` se puede ignorar si el bot responde una sola vez. |

## Actividad corta para la clase (no evaluada)

En parejas, preparen tres mensajes: un código con stock suficiente, uno bajo mínimo y uno inexistente. Antes de enviarlos, escriban la respuesta esperada. Después intercambien roles: una persona envía y la otra señala en el código qué función está interviniendo en cada momento.

## Para el trabajo final

Usá un webhook si tu solución necesita recibir consultas externas y definí qué dato va a buscar en la hoja antes de escribir el código.
