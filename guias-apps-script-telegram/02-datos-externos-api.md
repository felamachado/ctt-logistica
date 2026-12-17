---
title: "Guía 02: datos de afuera con una API"
---

# Guía 02: datos de afuera con una API

**Duración:** 2 horas.

## Objetivo de la clase

Pedir la cotización del dólar oficial a una API pública, interpretar su respuesta JSON y registrar los valores en una pestaña `Cotizaciones`. Después, agregar imágenes a los productos con la fórmula `=IMAGE()` de Google Sheets.

La API usada informa la cotización del dólar en **Uruguay** (servicio gratuito `uy.dolarapi.com`). Sirve para aprender el mecanismo; para un uso oficial, la referencia es el Banco Central del Uruguay.

## Qué vas a aprender

- **API:** es una puerta de entrada para que un programa le pida datos o servicios a otro. Es como una ventanilla de documentación: hacés un pedido con un formato conocido y recibís una respuesta.
- **URL del endpoint:** es la dirección de esa ventanilla. En esta clase usamos `https://uy.dolarapi.com/v1/cotizaciones/usd`.
- **JSON:** es una forma de ordenar datos con pares de nombre y valor. Se parece a una etiqueta de bulto: `producto: "Caja"` dice qué dato es y cuál es su contenido.
- **`UrlFetchApp`:** permite que el backend de Apps Script salga a buscar información en Internet. El pedido lo hace Google, no el navegador.
- **`JSON.parse`:** convierte el texto recibido en un objeto que JavaScript puede leer, por ejemplo `datos.compra`.
- **La hoja como registro:** cada consulta queda en una fila nueva, con la fecha y la fuente. Así podés reconstruir qué valor se obtuvo y cuándo.

Una respuesta de esta API tiene campos como estos. Los importes son solo ilustrativos:

```json
{
  "moneda": "USD",
  "casa": "oficial",
  "nombre": "Oficial",
  "compra": 1234.56,
  "venta": 1256.78,
  "fechaActualizacion": "2026-01-01T12:00:00.000Z"
}
```

La estructura real fue comprobada al preparar esta guía: incluye `compra`, `venta` y `fechaActualizacion`. Los valores cambian y una API puede modificar su formato, por eso el código valida los datos antes de guardarlos.

## Paso a paso

1. **Repasá el recorrido anterior (10 minutos).** Abrí la planilla y el proyecto de Apps Script de la guía 01. No borres `doGet` ni `agregarProducto`.
2. **Creá la pestaña de registro (10 minutos).** Agregá una pestaña llamada exactamente `Cotizaciones`. En la primera fila escribí `Fecha de consulta`, `Compra`, `Venta`, `Fecha de actualización` y `Fuente`.
3. **Observá la respuesta de la API (10 minutos).** Abrí `https://uy.dolarapi.com/v1/cotizaciones/usd` en el navegador. Identificá `compra`, `venta` y `fechaActualizacion`. Comparalo con la cotización que publica un banco uruguayo ese día.
4. **Agregá el código (15 minutos).** Pegá al final de `Code.gs` el bloque completo de referencia. Conservá lo que ya estaba.
5. **Autorizá y ejecutá (15 minutos).** En el editor, elegí la función `guardarCotizacionDolar` y presioná **Ejecutar**. Autorizá el acceso a servicios externos si Google lo solicita. Revisá el registro de ejecución.
6. **Comprobá la fila (10 minutos).** Volvé a `Cotizaciones`: tiene que haber una fila con compra, venta, fecha y URL. Ejecutá una segunda vez y observá que se crea otro registro, no se pisa el anterior.
7. **Agregá imágenes (15 minutos).** En `Productos`, escribí `Imagen` en la celda `F1`. En `F2`, pegá `=IMAGE("https://placehold.co/200x200")`. Agrandá el alto de la fila si hace falta. Para un producto real de práctica, reemplazá esa URL por la dirección pública de una imagen.
8. **Explicá el JSON en lenguaje llano (10 minutos).** En parejas, señalen cada llave de la respuesta y digan qué dato representa. Expliquen la diferencia entre la dirección de la API y la respuesta que devuelve.
9. **Probá un caso de error (10 minutos).** Cambiá provisoriamente el nombre de la pestaña a `Cotizacion`, ejecutá y leé el error. Restaurá el nombre `Cotizaciones`.
10. **Hacé la actividad y el cierre (15 minutos).** Registrá una cotización, incorporá una imagen a otro producto y completá la explicación del flujo con tus palabras.

Si algún día cambiás de fuente, no alcanza con cambiar la URL: también hay que revisar los nombres y el significado de los campos del nuevo JSON.

## Pedíselo a la IA

```text
Estoy aprendiendo Apps Script V8 y necesito agregar una consulta a una API a mi proyecto vinculado a Google Sheets.

Usá UrlFetchApp.fetch para hacer un GET a https://uy.dolarapi.com/v1/cotizaciones/usd. La respuesta JSON tiene campos "compra", "venta" y "fechaActualizacion". Es la cotización del dólar en Uruguay.

Generame un bloque completo para agregar a Code.gs, sin borrar mis funciones anteriores. Debe incluir:
- una función obtenerCotizacionDolar que controle el código HTTP, convierta el texto con JSON.parse y valide que compra y venta sean números;
- una función guardarCotizacionDolar que agregue una fila a la pestaña "Cotizaciones" con fecha de consulta, compra, venta, fechaActualizacion y la URL de la fuente;
- un error claro si la pestaña no existe o la respuesta no tiene los campos esperados.

Usá solamente servicios reales de Apps Script, sin bibliotecas y sin puntos suspensivos. Comentá el código en español y explicame qué es una API y qué es JSON con una analogía logística. Aparte, mostrame cómo usar =IMAGE("URL_PUBLICA") en una celda de Sheets.
```

## Código de referencia

### Bloque para agregar a `Code.gs`

Este bloque es completo y convive con el código de la guía 01. No reemplaza las funciones anteriores.

```javascript
const NOMBRE_HOJA_COTIZACIONES = 'Cotizaciones';
const URL_DOLAR = 'https://uy.dolarapi.com/v1/cotizaciones/usd';

// Pide la cotización y devuelve el JSON ya convertido en objeto.
function obtenerCotizacionDolar() {
  const respuesta = UrlFetchApp.fetch(URL_DOLAR, {
    method: 'get',
    muteHttpExceptions: true
  });

  const codigoHttp = respuesta.getResponseCode();
  if (codigoHttp !== 200) {
    throw new Error('La API respondió con HTTP ' + codigoHttp + '. Probá más tarde.');
  }

  const datos = JSON.parse(respuesta.getContentText());

  // No guardamos valores si la API cambió el formato esperado.
  if (typeof datos.compra !== 'number' || typeof datos.venta !== 'number') {
    throw new Error('El JSON no tiene valores numéricos de compra y venta.');
  }

  return datos;
}

// Agrega un registro histórico; no modifica las filas anteriores.
function guardarCotizacionDolar() {
  const datos = obtenerCotizacionDolar();
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(NOMBRE_HOJA_COTIZACIONES);

  if (!hoja) {
    throw new Error('No existe la pestaña Cotizaciones. Revisá el nombre exacto.');
  }

  hoja.appendRow([
    new Date(),
    datos.compra,
    datos.venta,
    datos.fechaActualizacion || '',
    URL_DOLAR
  ]);

  const mensaje = 'Cotización guardada. Compra: ' + datos.compra + '; venta: ' + datos.venta;
  Logger.log(mensaje);
  return mensaje;
}
```

### Fórmula para la celda `F2` de `Productos`

```text
=IMAGE("https://placehold.co/200x200")
```

`IMAGE` es una fórmula de Sheets, no una función de Apps Script. La URL tiene que apuntar a una imagen pública. Si usás una imagen propia, asegurate de tener permiso para publicarla y de que el enlace no exija iniciar sesión.

## Comprobá que funciona

- Después de ejecutar `guardarCotizacionDolar`, aparece una fila completa en `Cotizaciones`.
- Los números guardados coinciden con los campos `compra` y `venta` de la respuesta actual de la API.
- La segunda ejecución agrega otra fila y conserva la anterior.
- La columna fuente permite saber de dónde salieron los valores.
- La fórmula `=IMAGE()` muestra una imagen dentro de la celda, sin agregar archivos al proyecto.
- Podés explicar el recorrido: **Apps Script pide por HTTP > la API responde JSON > `JSON.parse` lo transforma > `appendRow` registra los datos**.

## Errores frecuentes y cómo resolverlos

| Error o señal | Causa probable | Cómo resolverlo |
|---|---|---|
| Google pide autorización para conectarse a un servicio externo | Es la primera ejecución de `UrlFetchApp` | Autorizá desde tu cuenta de práctica y ejecutá otra vez. No autorices una app desconocida ni compartas tu contraseña. |
| `No existe la pestaña Cotizaciones` | El nombre está mal escrito o falta la pestaña | Crea la pestaña con ese nombre exacto, sin espacio final. |
| `La API respondió con HTTP...` | La API no está disponible, rechazó el pedido o cambió la dirección | Probá abrir el endpoint en el navegador y revisá que la URL sea exactamente la indicada. Si es una falla temporal, reintentá más tarde. |
| `El JSON no tiene valores numéricos...` | La API cambió su formato | Observá la respuesta y adaptá `datos.compra` y `datos.venta` a los campos reales. No borres la validación. |
| La imagen no se ve | El enlace no es público, no apunta a una imagen o la celda es muy chica | Abrí la URL en una ventana privada. Si pide login, no sirve para esta práctica; usá otra imagen pública y agrandá la fila. |
| Cambiaste el código pero una aplicación web sigue haciendo lo anterior | La implementación usa una versión vieja | Editá la implementación activa y creá una nueva versión. Para ejecutar `guardarCotizacionDolar` desde el editor no hace falta implementar. |
| El valor no coincide con el de tu banco | Cada banco y casa de cambio publica su propia cotización | Es esperable. Para el ejercicio alcanza con este dato; para algo oficial, usá la cotización del BCU. |

## Actividad corta para la clase (no evaluada)

En grupos de dos o tres, comparen el JSON con una etiqueta de bulto: elijan tres campos y expliquen qué nombre y qué valor tiene cada uno. Después agreguen una segunda cotización y una imagen a un producto ficticio. Un integrante tiene que explicar por qué la fecha de consulta no es necesariamente igual a `fechaActualizacion`.

## Para el trabajo final

Incorporá una consulta externa solo si aporta a tu problema logístico y documentá la fuente, los campos usados y el significado local de los datos.
