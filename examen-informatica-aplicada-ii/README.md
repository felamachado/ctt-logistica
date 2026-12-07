# Examen de Informática Aplicada II (web)

Examen para el **CTT Logística**, Módulo 3 (DGETP-UTU, PET Salto, 2026).
Funciona en el navegador, sin instalar nada. Al terminar, el examen se envía al docente con el mismo script de Google que usa el examen de Alojamiento y Turísticas (no pasa por servicios de terceros).

- **Examen:** `index.html` (en el sitio: https://felamachado.github.io/ctt-logistica/examen-informatica-aplicada-ii/)
- **Corrector del docente:** `docente/verificar.html` (recorrige los exámenes recibidos y arma una planilla de notas)

## Cómo es el examen

| Parte | Qué se sortea | Puntos | Tiempo estimado |
|---|---|---|---|
| Teórica | 10 preguntas de opción múltiple, de un banco de 18 | 30 | ~15 min |
| Práctica | Las 7 prácticas, siempre en el mismo orden; cambian los casos y los datos | 70 (10 cada una) | ~45 min |
| Instrucciones y margen | | | ~30 min |

Duración: **90 minutos** con reloj; al llegar a cero el examen se entrega solo.
Cada estudiante recibe una **variante** distinta: cambian las preguntas sorteadas, el orden de las opciones, los casos de cada práctica y los datos de la planilla.

### Prácticas

Sólo incluyen lo que se dio en 2026 (Portafolio Docente, pestaña Desarrollo, y el parcial 1).

| Código | Herramienta | Qué evalúa |
|---|---|---|
| L01 | Clasificar | ¿WMS, TMS o ERP? para 6 situaciones de empresas (banco de 12) |
| L02 | Clasificar | Código de identificación para cada necesidad: EAN-13, Code 128 (GS1-128), QR o RFID (5 de 10) |
| L03 | Clasificar | Sistema web privativo o de código abierto instalado en la empresa (6 de 10, sin nombrar productos) |
| L04 | Planilla | Leer la respuesta de la API del dólar (venta) y valorizar el stock en USD y en pesos con referencias |
| L05 | Ordenar | Poner en orden los pasos de una aplicación Apps Script + Sheets + Telegram (5 escenarios) |
| L06 | Clasificar | Leer el código de Apps Script que armó una IA: en qué línea se recibe, se guarda, se decide y se avisa (3 códigos) |
| L07 | Clasificar | Diseñar la base de datos en Sheets: en qué hoja va cada dato (3 escenarios) |

No se pregunta por un WMS, TMS o ERP en particular (marcas o productos): solo conceptos generales de cada tipo de sistema. No se evalúa escribir código (en clase se hizo asistido por IA) ni fórmulas más allá de la multiplicación con referencias.
La planilla corrige el **resultado** y además verifica que la fórmula **se actualice** si cambian los datos, así que escribir el número a mano no alcanza para el puntaje completo.
En pantalla el estudiante ve qué filas acertó, pero no la respuesta correcta: esa sólo aparece en el PDF de corrección del docente.

## Nota de 1 a 12

`nota = 1 + 11 × (puntos / 100)`, redondeada (,5 sube). Se cambia en `js/motor.js` (`CONFIG.escala`); también está la opción `exigencia60`, donde el 6 corresponde al 60 %.
La nota de aprobación la define el docente (`CONFIG.notaAprobacion`); mientras sea `null`, la pantalla muestra la nota sin decir "aprobado".

## Para el día del examen

1. El envío ya está configurado: usa la misma URL de Apps Script que el examen de Alojamiento (`CONFIG.urlEnvio` en `js/motor.js`). Los correos llegan con el asunto "Examen Informática Aplicada, nombre" y el acta dice "Informática Aplicada II" y "CTT Logística".
2. Abrir `index.html` en cada computadora (desde GitHub Pages).
3. Cada estudiante completa nombre y grupo, y toca **Comenzar**.
4. Al terminar toca **Enviar examen** (si se acaba el tiempo, se envía solo). Ve su nota y la confirmación de envío; si no hay internet, la página avisa y deja reintentar.
5. Al docente le llega un correo por estudiante con el acta para bedelía, la corrección y el examen en .json; además queda una fila en su planilla de Google. Con `docente/verificar.html` se recorrigen los .json y se baja la planilla de notas.
6. Para usar la misma computadora con otro estudiante: botón **Nuevo examen (docente)** con la clave de `CONFIG.claveDocente`.

**Límites conocidos:** es una página sin servidor. Un estudiante con conocimientos técnicos podría leer el código o borrar los datos del navegador para empezar de nuevo, así que el examen tiene que ser presencial y supervisado.

## Preguntas teóricas

Están codificadas en `js/teoria.js` para que la clave no quede a la vista en el repositorio público. La versión legible está en `fuente/teoria.json` (sólo en la computadora del docente). Para cambiar una pregunta: editar ese archivo (la primera opción es la correcta) y correr `python3 fuente/codificar.py`. Es una protección contra la lectura casual, no un cifrado.

## Pruebas

En la carpeta `pruebas/` de la computadora del docente (no se publican).

- `node pruebas/auditoria.js`: corrige 300 variantes de cada práctica (vacía = 0, perfecta = 10, errores típicos con crédito parcial) y 50 exámenes completos (vacío = 1, perfecto = 12).

## Licencia

Felipe Machado, 2026. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es).
