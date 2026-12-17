---
title: "Guías de Apps Script y Telegram para CTT Logística"
---

# Guías de Apps Script y Telegram para CTT Logística

Cinco clases de 2 horas para estudiantes de nivel terciario inicial, sin experiencia previa en programación. El hilo conductor es un depósito chico que registra su inventario en Google Sheets.

El trabajo es **asistido por IA**: no hace falta memorizar código. La meta es poder pedir una solución, pegarla en Apps Script, probarla, detectar errores y explicar qué hace cada parte.

## Índice

1. [Aplicación web para ingresar productos](01-aplicacion-web-ingreso-productos.md): formulario web y escritura en la hoja.
2. [Datos de afuera con una API](02-datos-externos-api.md): cotización, JSON e imágenes de productos.
3. [Aviso por Telegram](03-avisos-telegram.md): bot, altas de productos y alertas de stock bajo.
4. [Webhook](04-webhook-telegram.md): el bot recibe un código y responde con su stock.
5. [Chatbot de consulta y cierre](05-chatbot-consulta-cierre.md): comandos `/stock` y `/bajo`, y conexión con el trabajo final.

## Requisitos

- Una cuenta de Google con acceso a Google Sheets y Apps Script.
- Permiso para implementar una aplicación web. Para Telegram, el acceso tiene que ser **Cualquier usuario**, porque Telegram entra sin iniciar sesión en Google. Si la cuenta institucional no lo permite, hay que usar la alternativa que indique el docente.
- Una cuenta de Telegram y un bot creado con [@BotFather](https://telegram.me/BotFather), desde la guía 03.
- Un navegador y acceso a una herramienta de IA para pedir y revisar código.
- No hace falta saber programar. Sí hace falta poder crear una hoja, escribir encabezados y copiar y pegar texto.

Antes de empezar, creá una hoja de cálculo de prueba con una pestaña llamada exactamente `Productos` y estos encabezados, en este orden:

| A | B | C | D | E |
|---|---|---|---|---|
| Código | Producto | Cantidad | Stock mínimo | Fecha de alta |

Conviene dar formato de **Texto sin formato** a la columna `Código`, especialmente si vas a usar códigos con ceros a la izquierda. En la guía 02 se agrega otra pestaña, `Cotizaciones`.

## Cómo trabajar en cada clase

1. Leé el objetivo y los conceptos antes de abrir el editor.
2. Seguí el paso a paso y usá el prompt de **Pedíselo a la IA** si necesitás generar o revisar el código.
3. Compará la respuesta de la IA con el código de referencia. No pegues código que no puedas explicar ni tokens en el chat de la IA.
4. Probá con los casos de **Comprobá que funciona** antes de dar la clase por terminada.
5. Si algo falla, revisá primero permisos, versión implementada y nombres exactos de hojas y archivos.

Cada guía propone 120 minutos: explicación breve, preparación, práctica asistida, pruebas y actividad de cierre. El código de `Code.gs` es acumulativo desde la guía 03; el archivo `Index.html` creado en la guía 01 se conserva.

## Conceptos de cada guía

| Guía | Frontend | Backend | Base de datos | API | Bot | Webhook |
|---|---|---|---|---|---|---|
| 01. Aplicación web | Formulario HTML | `doGet`, función que guarda | Sheets y `appendRow` | — | — | — |
| 02. Datos de afuera | — | `UrlFetchApp` | Nueva pestaña de cotizaciones | HTTP y JSON | — | — |
| 03. Aviso por Telegram | Repaso del formulario | Envío de avisos | Lectura de cantidades para alertar | API de Telegram | Envío de mensajes | — |
| 04. Webhook | — | `doPost(e)` | Consulta por código | `setWebhook` y `sendMessage` | Recibe y responde | Entrada de mensajes |
| 05. Chatbot y cierre | Repaso de la aplicación | Flujo completo | Consultas de stock | API de Telegram | Comandos | Repaso e integración |

## Cuidados

- Usá productos ficticios y una hoja de práctica. No publiques datos de estudiantes, clientes o proveedores reales.
- El token del bot es una contraseña. Va en **Propiedades del script**, nunca en la hoja, en `Code.gs`, en una captura ni en un repositorio. Los ejemplos usan `TU_TOKEN_AQUI` cuando hace falta indicar su lugar.
- No pegues un token real en una conversación con IA. Si se expone, revocá el token desde @BotFather y generá uno nuevo.
- La cotización de la guía 02 sale de `uy.dolarapi.com` (dólar en Uruguay). Sirve para aprender a consumir una API; la referencia oficial es el BCU.
- Las direcciones `/exec` de las aplicaciones web no son un sistema de usuarios. Cualquiera que tenga un enlace público podría intentar usarlo: publicá solamente prácticas sin información sensible.

Licencia: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Felipe Machado, DGETP - UTU.
