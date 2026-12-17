---
title: "Guía 03: aviso por Telegram"
---

# Guía 03: aviso por Telegram

**Duración:** 2 horas.

## Objetivo de la clase

Crear un bot de Telegram y enviar avisos cuando se agrega un producto. Si `Cantidad < Stock mínimo`, el sistema manda además una alerta de stock bajo.

El token queda guardado en **Propiedades del script** con `PropertiesService`. Nunca se escribe en la hoja ni se pega en el código que se comparte.

## Qué vas a aprender

- **Bot:** es una cuenta que maneja un programa en lugar de una persona. Es como un avisador automático del depósito: no decide qué pasó, pero comunica el evento apenas recibe la orden.
- **Token:** es la credencial que permite manejar el bot mediante su API. Es como la llave de una puerta: quien la tiene puede actuar en nombre del bot.
- **`chat_id`:** identifica la conversación que recibirá el mensaje. Es como la dirección interna a la que hay que llevar un aviso.
- **API de Telegram:** Apps Script le hace un pedido HTTP a Telegram con el método `sendMessage`. Telegram entrega el mensaje en el chat indicado.
- **POST:** es una forma de enviar datos a un servicio. Acá viajan el `chat_id` y el texto dentro de un JSON.
- **`PropertiesService`:** guarda configuración del script separada del código. La usamos para el token y el chat de avisos.
- **Condición de alerta:** `cantidad < stockMinimo` significa estrictamente menor. Si la cantidad es igual al mínimo, todavía no entra en la alerta definida para esta clase.

## Paso a paso

1. **Repasá el alta de productos (10 minutos).** Abrí el proyecto de las guías anteriores y hacé un alta de prueba. Vas a conservar el formulario y la escritura en Sheets.
2. **Creá el bot (15 minutos).** En Telegram, abrí la cuenta verificada **@BotFather**. Enviá `/newbot`, elegí un nombre y luego un nombre de usuario que termine en `bot`. BotFather te dará un token. Tratalo como una contraseña.
3. **Guardá el token de forma segura (10 minutos).** En Apps Script, abrí **Configuración del proyecto > Propiedades del script**. Agregá la propiedad `TELEGRAM_TOKEN`. En la documentación, su valor se representa como `TU_TOKEN_AQUI`; en tu práctica, pegá el token real **solamente en esa ventana**. No lo pongas en `Code.gs`, en la hoja ni en un prompt.
4. **Actualizá el backend (20 minutos).** Reemplazá todo `Code.gs` por la versión completa de esta guía. El archivo `Index.html` de la guía 01 queda igual. Guardá el proyecto.
5. **Iniciá una conversación con tu bot (10 minutos).** Buscá en Telegram el nombre de usuario que creaste, abrí el chat y presioná **Iniciar** o enviá `/start`. Un bot no puede escribirte primero si nunca iniciaste esa conversación.
6. **Obtené tu `chat_id` (10 minutos).** En el editor de Apps Script, ejecutá `mostrarChatId` y autorizá los permisos nuevos. Copiá el número que aparece en el registro. Creá otra propiedad del script llamada `TELEGRAM_CHAT_ID` y pegá ahí ese número.
7. **Probá el envío directo (10 minutos).** Ejecutá `probarTelegram`. Tiene que llegar un mensaje de prueba al chat. Después ejecutá `agregarProducto` solamente desde el formulario web, no desde el editor, porque necesita recibir un objeto con datos.
8. **Actualizá la aplicación web (10 minutos).** Andá a **Implementar > Administrar implementaciones**, editá la implementación activa y seleccioná **Nueva versión**. Implementá sin cambiar la URL. Probá un producto con stock suficiente y otro con cantidad menor que el mínimo.
9. **Explicá y cerrá (25 minutos).** Ubicá en el código dónde se guarda la fila, dónde se manda el alta y dónde se evalúa el stock bajo. Hacé la actividad corta y comentá por qué el aviso se prueba después de guardar.

## Pedíselo a la IA

No pegues tu token ni tu `chat_id` real en este prompt.

```text
Tengo una aplicación web de Apps Script V8 que guarda productos en una hoja de Google Sheets. Quiero agregar avisos por Telegram sin exponer credenciales.

Generame un Code.gs completo que mantenga doGet con HtmlService.createTemplateFromFile("Index") y el alta en la pestaña "Productos" con columnas Código, Producto, Cantidad, Stock mínimo y Fecha de alta. El formulario llama a agregarProducto(producto) con google.script.run.

Agregá estos requisitos:
- Leer el token desde PropertiesService.getScriptProperties() con la propiedad TELEGRAM_TOKEN. Nunca escribas un token real ni lo guardes en la hoja.
- Leer TELEGRAM_CHAT_ID también desde PropertiesService.
- Una función enviarMensajeTelegramA(chatId, texto) que use UrlFetchApp.fetch con POST, contentType application/json y el método sendMessage de la API de Telegram. Controlá la respuesta y mostrá un error claro sin revelar el token.
- Una función mostrarChatId que use getUpdates para encontrar el chat_id después de que el usuario inicia el bot.
- Después de appendRow, enviar un aviso de producto agregado. Si cantidad < stockMinimo, enviar además una alerta de stock bajo.
- Si Telegram falla pero la fila ya se guardó, informar que el producto quedó guardado y el aviso falló, en lugar de invitar a cargar dos veces el mismo producto.

Usá servicios reales de Apps Script, código completo, comentarios en español y ningún punto suspensivo para omitir partes. Explicame el flujo con una analogía de avisos internos de un depósito.
```

## Código de referencia

### `Code.gs` completo y acumulativo

Reemplazá el contenido anterior de `Code.gs` por esta versión. `Index.html` sigue siendo el de la guía 01.

```javascript
const NOMBRE_HOJA = 'Productos';

// Entrega el formulario cuando alguien abre la URL /exec.
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Ingreso de productos')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Guarda el producto y después intenta enviar los avisos.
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

  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(NOMBRE_HOJA);

  if (!hoja) {
    throw new Error('No existe la pestaña Productos. Revisá el nombre exacto.');
  }

  const codigo = String(producto.codigo).trim();
  const nombre = String(producto.producto).trim();

  // Primero dejamos constancia del alta en la hoja.
  hoja.appendRow([codigo, nombre, cantidad, stockMinimo, fechaAlta]);

  let resultado = 'Producto agregado: ' + nombre + '.';

  // La fila ya existe: si falla Telegram, no pedimos repetir el alta.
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

// El token se lee en tiempo de ejecución y nunca aparece escrito acá.
function obtenerTokenTelegram() {
  const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN');

  if (!token) {
    throw new Error('Falta la propiedad del script TELEGRAM_TOKEN.');
  }

  return token;
}

// Lee el chat donde se publican los avisos automáticos.
function obtenerChatIdGuardado() {
  const chatId = PropertiesService.getScriptProperties().getProperty('TELEGRAM_CHAT_ID');

  if (!chatId) {
    throw new Error('Falta la propiedad del script TELEGRAM_CHAT_ID.');
  }

  return chatId;
}

// Ejecutala una vez después de presionar Iniciar en el bot.
function mostrarChatId() {
  const token = obtenerTokenTelegram();
  const url = 'https://api.telegram.org/bot' + token + '/getUpdates';
  const respuesta = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });
  const datos = JSON.parse(respuesta.getContentText());

  if (respuesta.getResponseCode() !== 200 || !datos.ok) {
    throw new Error('No se pudieron obtener las actualizaciones del bot.');
  }

  // Buscamos de atrás hacia adelante una actualización que tenga mensaje.
  const actualizaciones = datos.result || [];
  for (let i = actualizaciones.length - 1; i >= 0; i--) {
    const mensaje = actualizaciones[i].message;
    if (mensaje && mensaje.chat) {
      Logger.log('Tu chat_id es: ' + mensaje.chat.id);
      return;
    }
  }

  throw new Error('Todavía no hay mensajes. Presioná Iniciar en tu bot y ejecutá otra vez.');
}

// Prueba mínima para separar un problema de Telegram de uno del formulario.
function probarTelegram() {
  enviarMensajeTelegram('Prueba del bot del depósito.');
  Logger.log('Prueba enviada.');
}

// Envía al chat guardado en las propiedades del script.
function enviarMensajeTelegram(texto) {
  enviarMensajeTelegramA(obtenerChatIdGuardado(), texto);
}

// Esta función genérica también servirá para responder al remitente en la guía 04.
function enviarMensajeTelegramA(chatId, texto) {
  const token = obtenerTokenTelegram();
  const url = 'https://api.telegram.org/bot' + token + '/sendMessage';
  const cuerpo = {
    chat_id: chatId,
    text: texto
  };

  const respuesta = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(cuerpo),
    muteHttpExceptions: true
  });

  const datos = JSON.parse(respuesta.getContentText());
  if (respuesta.getResponseCode() !== 200 || !datos.ok) {
    const detalle = datos.description || 'HTTP ' + respuesta.getResponseCode();
    throw new Error('Telegram no pudo enviar el mensaje: ' + detalle);
  }
}
```

## Comprobá que funciona

- `probarTelegram` hace llegar un mensaje sin agregar filas a la hoja.
- Un producto con cantidad `10` y mínimo `5` genera una fila y un aviso de alta.
- Un producto con cantidad `2` y mínimo `5` genera una fila, un aviso de alta y una alerta adicional.
- Un producto con cantidad `5` y mínimo `5` no genera alerta de stock bajo, porque la condición es `<`.
- En `Code.gs` y en la hoja no aparece ningún token.
- Si borrás provisoriamente `TELEGRAM_CHAT_ID`, el producto se guarda y el formulario informa que falló solamente el aviso. Restaurá la propiedad después de la prueba.
- Podés explicar el flujo: **formulario > Apps Script guarda > Apps Script hace POST a Telegram > Telegram entrega el mensaje**.

## Errores frecuentes y cómo resolverlos

| Error o señal | Causa probable | Cómo resolverlo |
|---|---|---|
| `Falta la propiedad...` | El nombre de la propiedad no coincide o todavía no fue creada | Usá exactamente `TELEGRAM_TOKEN` y `TELEGRAM_CHAT_ID`, sin espacios. Guardá los cambios en Propiedades del script. |
| Telegram responde `401 Unauthorized` | El token está mal copiado o fue revocado | Copialo de nuevo desde @BotFather en la propiedad del script. No agregues comillas ni espacios. |
| Telegram responde `403 Forbidden` | El usuario bloqueó el bot o nunca lo inició | Abrí el chat, desbloqueá el bot y presioná **Iniciar**. Después repetí la prueba. |
| `chat not found` | El `chat_id` no corresponde a una conversación iniciada | Presioná **Iniciar**, ejecutá otra vez `mostrarChatId` y actualizá la propiedad. |
| `mostrarChatId` dice que no hay mensajes | El bot todavía no recibió ninguno | Enviá `/start` al bot y esperá unos segundos antes de ejecutar de nuevo. |
| Aparece una nueva solicitud de permisos | Se agregó `UrlFetchApp` | Autorizá la conexión externa desde la cuenta de práctica. No ingreses el token del bot en la pantalla de autorización de Google. |
| El formulario no manda avisos, pero el editor sí | La aplicación web quedó en una versión anterior | En **Administrar implementaciones**, editá la activa, elegí **Nueva versión** y probá la URL `/exec`. |
| `No existe la pestaña Productos` | La pestaña fue renombrada o el proyecto pertenece a otra planilla | Corregí el nombre exacto y abrí el script desde la hoja correcta. |
| Se cargó dos veces un producto | Se repitió el alta después de una falla de Telegram | Revisá primero la hoja. El código informa por separado el guardado y el aviso para evitar esta duplicación. |
| El token quedó expuesto | Se pegó en código, una captura o un chat | Revocá el token desde @BotFather, generá uno nuevo y actualizá la propiedad. Borrá el material compartido cuando la plataforma lo permita. |

## Actividad corta para la clase (no evaluada)

En parejas, carguen tres productos ficticios: uno por encima del mínimo, uno igual al mínimo y uno por debajo. Antes de enviarlos, cada integrante tiene que predecir cuántos mensajes va a recibir. Después comparen la predicción con Telegram y expliquen por qué el caso de igualdad no genera alerta.

## Para el trabajo final

Elegí una alerta que tenga sentido para tu problema logístico y definí con palabras la condición exacta que la dispara.
