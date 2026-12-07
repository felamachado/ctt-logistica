/* Banco del examen de Informática Aplicada II (CTT Logística, DGETP-UTU, PET Salto).
   18 preguntas teóricas + 7 prácticas. Basado en lo dado en 2026 (Portafolio Docente, pestaña Desarrollo).
   Cada práctica: generar(rng) -> { consigna, herramienta, datos }  y  evaluar(datos, estado) -> [criterios]. */
(function (G) {
  'use strict';
  const U = G.U, P = G.Planilla, H = G.Herr, esc = U.esc;

  // ------------------------------------------------------------------ TEORÍA
  // Codificada en js/teoria.js (se genera desde fuente/teoria.json, que no se publica). La opción 0 es la correcta.
  const TEORIA = (function () {
    const cod = G.TEORIA_COD, clave = 'utu-logistica-inf-aplicada-ii';
    const bin = typeof atob === 'function' ? atob(cod) : Buffer.from(cod, 'base64').toString('binary');
    const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) ^ clave.charCodeAt(i % clave.length);
    return JSON.parse(new TextDecoder().decode(bytes));
  })();

  // ------------------------------------------------------------------ AYUDAS
  const vnum = (h, ref) => { const v = h.valor(ref); return typeof v === 'number' ? v : (v === null ? 0 : NaN); };
  const igual = (a, b) => typeof a === 'number' && isFinite(a) && Math.abs(a - b) <= Math.max(0.01, Math.abs(b) * 1e-6);
  function hojaDe(D, E) {
    const h = new P.Hoja(D.cols, D.filas); h.importar((E && E.celdas) || D.celdas);
    D.bloqueadas.forEach(r => { const c = h.celdas[r] || (h.celdas[r] = {}); c.raw = D.celdas[r] ? D.celdas[r].raw : ''; });
    h.recalcular(); return h;
  }
  function perturbar(h, D) { // cambia los números de los datos para ver si las fórmulas "se actualizan"
    const k = h.clonar();
    (D.variables || []).forEach((r, i) => { const o = P.interpretarEntrada(D.celdas[r].raw); if (typeof o === 'number') k.poner(r, String(U.redondear(o * (1.3 + 0.1 * (i % 4)) + (i % 3) + 1, 2))); });
    k.recalcular(); return k;
  }
  function crit(texto, max, frac) { const f = Math.max(0, Math.min(1, frac)); return { texto, max, pts: max * f }; }
  function celdasDe(t) { const c = {}; for (const k in t) c[k] = { raw: String(t[k]) }; return c; }

  // Práctica de clasificar: elige n casos del pool, cada uno vale 10/n.
  function clasificar(r, pool, n, opciones, extra) {
    const items = r.tomar(pool, n).map((x, i) => ({ k: 'c' + i, texto: x[0], ok: x[1] }));
    return Object.assign({ items: items.map(({ k, texto }) => ({ k, texto })), clave: items.map(x => x.ok), opciones }, extra || {});
  }
  function evaluarClasif(D, E, etiqueta) {
    const resp = (E && E.resp) || {}, n = D.items.length;
    // La respuesta correcta va en .sol: sólo aparece en el PDF de corrección del docente, no en la pantalla del estudiante.
    return D.items.map((it, i) => Object.assign(crit(`${etiqueta} ${i + 1}: ${it.texto.length > 70 ? it.texto.slice(0, 67) + '…' : it.texto}`, 10 / n, resp[it.k] === D.clave[i] ? 1 : 0), { sol: D.clave[i] }));
  }
  const pieClasif = '<p class="peq">Elegí una opción en cada fila. Cada fila bien respondida suma lo mismo; las incorrectas no restan.</p>';

  const PRACTICAS = [];

  // L01 — ¿WMS, TMS o ERP?
  const POOL_SIS = [
    ['Un depósito de repuestos no sabe en qué estantería está cada pieza y tarda mucho en preparar los pedidos.', 'WMS'],
    ['Una distribuidora quiere asignar ubicaciones en el depósito y hacer el picking de los pedidos con menos errores.', 'WMS'],
    ['Un supermercado mayorista necesita controlar en tiempo real las existencias de su almacén y los movimientos de entrada y salida.', 'WMS'],
    ['Una empresa de e-commerce quiere organizar el armado y embalaje de los paquetes dentro de su centro de distribución.', 'WMS'],
    ['Una empresa de reparto hace 40 entregas por día y los choferes eligen la ruta al azar, gastando de más en combustible.', 'TMS'],
    ['Un exportador quiere comparar transportistas y elegir el más conveniente para cada envío.', 'TMS'],
    ['Una transportadora necesita seguir en tiempo real dónde está cada camión y avisar al cliente si una entrega se atrasa.', 'TMS'],
    ['Una empresa quiere controlar el costo de cada viaje y aprovechar mejor la capacidad de su flota.', 'TMS'],
    ['Una empresa usa tres programas separados (stock, compras y facturación) y copia los datos a mano de uno a otro.', 'ERP'],
    ['La gerencia quiere ver en una sola plataforma las ventas, las compras, el stock y la situación financiera de la empresa.', 'ERP'],
    ['Una pyme quiere que al registrar una venta se descuente el stock, se emita la factura y quede asentada en la contabilidad.', 'ERP'],
    ['Un grupo de empresas necesita integrar recursos humanos, finanzas, compras y logística con la misma información para todos.', 'ERP']
  ];
  PRACTICAS.push({
    id: 'L01', grupo: 'conceptos', titulo: '¿WMS, TMS o ERP?', minutos: 6,
    generar(r) {
      const d = clasificar(r, POOL_SIS, 6, ['WMS', 'TMS', 'ERP'], { encabezado: ['Situación de la empresa', 'Sistema'] });
      return { herramienta: 'clasificar', datos: d, consigna: `<p>Trabajás en una consultora logística. Para cada situación, elegí qué tipo de sistema le recomendarías a la empresa: <b>WMS</b> (gestión de almacenes), <b>TMS</b> (gestión de transporte) o <b>ERP</b> (gestión integral de la empresa).</p>${pieClasif}` };
    },
    evaluar(D, E) { return evaluarClasif(D, E, 'Situación'); }
  });

  // L02 — Código de identificación para cada caso
  const POOL_COD = [
    ['Identificar un paquete de yerba que se vende en la góndola de un supermercado.', 'EAN-13'],
    ['Identificar una botella de aceite que se cobra en la caja de un almacén.', 'EAN-13'],
    ['Etiqueta de una caja de medicamentos que tiene que llevar el número de lote y la fecha de vencimiento.', 'Code 128 (GS1-128)'],
    ['Etiqueta logística de una caja de lácteos con lote, fecha de producción y destino, para poder rastrearla si hay un retiro del mercado.', 'Code 128 (GS1-128)'],
    ['El cliente escanea la etiqueta del paquete con su celular y ve el historial del envío y la entrega estimada.', 'Código QR'],
    ['Al escanear el embalaje con el celular se abre la ficha técnica y el manual de uso del producto.', 'Código QR'],
    ['Un solo escaneo con el celular da acceso a la factura y a los documentos de aduana del envío.', 'Código QR'],
    ['Un portal en el muelle registra un pallet completo al pasar, sin abrir las cajas ni apuntar un lector a cada etiqueta.', 'RFID'],
    ['Identificar automáticamente cada camión cuando entra al centro logístico, sin que el chofer se baje.', 'RFID'],
    ['Sensores en las estanterías actualizan el inventario solos cada vez que se saca un producto.', 'RFID']
  ];
  PRACTICAS.push({
    id: 'L02', grupo: 'conceptos', titulo: 'Código de identificación para cada caso', minutos: 6,
    generar(r) {
      const d = clasificar(r, POOL_COD, 5, ['EAN-13', 'Code 128 (GS1-128)', 'Código QR', 'RFID'], { encabezado: ['Necesidad', 'Código o tecnología'] });
      return { herramienta: 'clasificar', datos: d, consigna: `<p>Un centro de distribución está ordenando cómo identifica sus productos. Para cada necesidad, elegí el <b>código o la tecnología</b> más adecuada.</p>${pieClasif}` };
    },
    evaluar(D, E) { return evaluarClasif(D, E, 'Necesidad'); }
  });

  // L03 — Sistema web privativo o sistema local de código abierto
  const WEB = 'Web privativo (en la nube)', OSS = 'Código abierto instalado en la empresa';
  const POOL_LIC = [
    ['Se usa desde el navegador y se paga una suscripción mensual al proveedor.', WEB],
    ['Los datos de la empresa quedan guardados en los servidores del proveedor.', WEB],
    ['El proveedor se encarga de las actualizaciones y del mantenimiento del servidor.', WEB],
    ['Si la empresa deja de pagar, pierde el acceso al sistema.', WEB],
    ['Para usarlo alcanza con una computadora con internet y un usuario: no hay nada que instalar.', WEB],
    ['El precio depende del plan contratado y de la cantidad de usuarios.', WEB],
    ['La empresa lo instala en un servidor propio y los datos quedan en la empresa.', OSS],
    ['Se puede adaptar o modificar el programa sin pagar licencia, porque su código está disponible.', OSS],
    ['La empresa necesita a alguien que lo instale, lo actualice y haga las copias de seguridad.', OSS],
    ['Puede funcionar en la red interna de la empresa aunque se corte internet.', OSS]
  ];
  PRACTICAS.push({
    id: 'L03', grupo: 'conceptos', titulo: '¿Web privativo o código abierto local?', minutos: 5,
    generar(r) {
      const d = clasificar(r, POOL_LIC, 6, [WEB, OSS], { encabezado: ['Característica o ejemplo', 'Tipo de sistema'] });
      return { herramienta: 'clasificar', datos: d, consigna: `<p>Una pyme logística de Salto está decidiendo qué sistema de gestión usar. Para cada característica o ejemplo, indicá si corresponde a un <b>sistema web privativo</b> (en la nube, de un proveedor) o a un <b>sistema de código abierto instalado en la empresa</b>.</p>${pieClasif}` };
    },
    evaluar(D, E) { return evaluarClasif(D, E, 'Fila'); }
  });

  // L04 — Planilla: valorizar el stock con la cotización que devuelve la API
  const PRODUCTOS = ['Pallet de madera', 'Film stretch (rollo)', 'Caja de cartón 40x30', 'Cinta de embalar', 'Etiquetas térmicas (rollo)', 'Precinto plástico (bolsa)', 'Esquinero de cartón', 'Lector de código de barras', 'Zorra hidráulica (repuesto)', 'Guantes de trabajo (par)'];
  PRACTICAS.push({
    id: 'L04', grupo: 'planilla', titulo: 'Stock valorizado con la cotización del dólar', minutos: 9,
    generar(r) {
      const n = 5, compra = U.redondear(r.entero(3850, 4150) / 100, 2), venta = U.redondear(compra + r.entero(180, 260) / 100, 2);
      const t = { A1: 'Producto', B1: 'Cantidad en stock', C1: 'Costo unitario (USD)', D1: 'Valor en USD', E1: 'Valor en pesos', G1: 'Dólar (venta)' }, vars = [];
      r.tomar(PRODUCTOS, n).forEach((p, i) => { const f = i + 2; t['A' + f] = p; t['B' + f] = r.entero(4, 120); t['C' + f] = r.elegir([1.2, 2.5, 3.8, 4.5, 6, 7.25, 9.9, 12, 18.5, 35, 48]); vars.push('B' + f, 'C' + f); });
      const fecha = '2026-12-' + String(r.entero(1, 9)).padStart(2, '0') + 'T1' + r.entero(0, 7) + ':00:00.000Z';
      const json = `{\n  "moneda": "USD",\n  "nombre": "Dólar",\n  "compra": ${compra},\n  "venta": ${venta},\n  "fechaActualizacion": "${fecha}"\n}`;
      const bloq = Object.keys(t);
      return { herramienta: 'planilla', consigna: `<p>En clase la planilla trajo la cotización del dólar desde <b>dolarapi</b>. Hoy la API respondió esto:</p><pre class="codigo">${esc(json)}</pre>
        <ol><li>En <b>H1</b> escribí el valor del dólar de <b>venta</b> que devolvió la API (con punto o con coma decimal).</li>
        <li>En la columna <b>D</b> (de D2 a D${n + 1}) calculá el valor en dólares de cada producto: cantidad × costo unitario.</li>
        <li>En la columna <b>E</b> (de E2 a E${n + 1}) calculá el valor en pesos: el valor en dólares × la cotización de <b>H1</b>.</li></ol>
        <p class="peq">Escribí las fórmulas empezando con <code>=</code> y usá referencias a las celdas (por ejemplo <code>=B2*C2</code>), así el resultado cambia solo si cambian los datos. Podés escribir la fórmula en cada fila o copiarla. Las celdas grises tienen los datos y no se pueden cambiar.</p>`,
        datos: { nombre: 'Stock de insumos', cols: 8, filas: 9, celdas: celdasDe(t), bloqueadas: bloq, variables: vars, n, venta, anchos: { A: 190, B: 120, C: 140, D: 100, E: 110, F: 30, G: 100, H: 80 } } };
    },
    evaluar(D, E) {
      const h = hojaDe(D, E), hp = perturbar(h, D), n = D.n;
      const cot = h.valor('H1'), cotOk = igual(cot, D.venta);
      let dForm = 0, dOk = 0, dDin = 0, eOk = 0, eDin = 0, eRef = 0;
      for (let i = 0; i < n; i++) {
        const f = i + 2, dv = (x) => vnum(x, 'B' + f) * vnum(x, 'C' + f);
        if (h.esFormula('D' + f)) dForm++;
        if (igual(h.valor('D' + f), dv(h))) dOk++;
        if (h.esFormula('D' + f) && igual(hp.valor('D' + f), dv(hp))) dDin++;
        // E se compara con la cotización que escribió el estudiante en H1 (no se descuenta dos veces el mismo error)
        if (typeof cot === 'number' && cot > 0) {
          const ev = (x) => dv(x) * cot;
          if (igual(h.valor('E' + f), ev(h))) eOk++;
          if (h.esFormula('E' + f) && igual(hp.valor('E' + f), ev(hp))) eDin++;
          if (/\$?H\$?1(?!\d)/i.test(h.raw('E' + f))) eRef++;
        }
      }
      return [crit('Escribiste en H1 el dólar de venta que devolvió la API', 2, cotOk ? 1 : 0),
        crit('Valor en USD (columna D): resultados correctos', 2, dOk / n), crit('Valor en USD: fórmulas con referencias (se actualizan)', 1.5, Math.min(dForm, dDin) / n),
        crit('Valor en pesos (columna E): resultados correctos', 2, eOk / n), crit('Valor en pesos: fórmulas que se actualizan', 1.5, eDin / n), crit('Valor en pesos: usás la celda de la cotización (H1)', 1, eRef / n)];
    }
  });

  // L05 — Ordenar el flujo de la aplicación
  const FLUJOS = [
    { caso: 'Registro de un producto nuevo con aviso por Telegram', pasos: ['El encargado completa el formulario web con los datos del producto nuevo y toca Guardar.', 'El formulario le envía los datos a Apps Script.', 'Apps Script agrega una fila en la hoja Productos de la planilla.', 'Apps Script le pide al bot de Telegram que mande un aviso.', 'El gerente recibe en el celular el mensaje: “Se agregó un producto nuevo”.'] },
    { caso: 'Consulta de stock desde Telegram (con webhook)', pasos: ['El operario le escribe al bot: “STOCK” y el código del producto.', 'Telegram llama a la URL de Apps Script (webhook) con el mensaje.', 'Apps Script busca el código del producto en la hoja de la planilla.', 'Apps Script arma la respuesta con la cantidad disponible.', 'El bot le contesta al operario en el chat con el stock.'] },
    { caso: 'Confirmación de entregas con alerta por atraso', pasos: ['El chofer abre la aplicación web en el celular y marca la entrega como realizada.', 'La aplicación le envía a Apps Script el número de envío, la fecha y la hora.', 'Apps Script registra la entrega en la hoja Entregas de la planilla.', 'Apps Script compara la hora con la hora prometida y detecta que la entrega llegó tarde.', 'El supervisor recibe una alerta por Telegram con el envío atrasado.'] },
    { caso: 'Precios en pesos con la cotización del día', pasos: ['El encargado abre la planilla de precios y ejecuta la actualización.', 'Apps Script le pide la cotización del dólar a la API (dolarapi).', 'La API responde con los datos de la cotización (compra, venta y fecha).', 'Apps Script escribe el valor de venta en la celda de la cotización.', 'La planilla recalcula sola los precios en pesos de todos los productos.'] },
    { caso: 'Reserva de un muelle de carga', pasos: ['El transportista completa el formulario web con la fecha y la hora que quiere para descargar.', 'Apps Script recibe la solicitud desde el formulario.', 'Apps Script revisa en la hoja Reservas si ese muelle ya está ocupado en ese horario.', 'Como está libre, Apps Script anota la reserva en una fila nueva de la hoja Reservas.', 'El transportista ve en la pantalla la confirmación de su reserva.'] }
  ];
  PRACTICAS.push({
    id: 'L05', grupo: 'apps', titulo: 'Ordenar el flujo de la aplicación', minutos: 6,
    generar(r) {
      const F = r.elegir(FLUJOS), pasos = F.pasos.map((t, i) => ({ k: 'p' + (i + 1), texto: t }));
      let desorden; do { desorden = r.mezclar(pasos); } while (H.lcs(desorden.map(p => p.k), pasos.map(p => p.k)) > 2); // el orden inicial casi no suma
      return { herramienta: 'ordenar', datos: { caso: F.caso, pasos: desorden, correcto: pasos.map(p => p.k) },
        consigna: `<p>Una empresa armó con Apps Script y Google Sheets la siguiente aplicación: <b>${esc(F.caso)}</b>.</p><p>Los pasos están <b>desordenados</b>. Usá las flechas ▲ ▼ para ponerlos en el orden en que ocurren, del primero (arriba) al último (abajo).</p><p class="peq">Hay puntaje parcial: cuantos más pasos queden en el orden correcto entre sí, más puntos.</p>` };
    },
    evaluar(D, E) {
      if (!E || !E.orden) return [crit('Pasos en el orden correcto (no moviste ningún paso)', 10, 0)];
      const n = D.correcto.length, l = H.lcs(E.orden, D.correcto);
      return [Object.assign(crit(`Pasos en el orden correcto: ${l} de ${n} en secuencia`, 10, (l - 1) / (n - 1)), { sol: D.correcto.map(k => D.pasos.find(p => p.k === k).texto).map((t, i) => (i + 1) + ') ' + t).join(' ') })];
    }
  });

  // L06 — Leer el código que armó la IA
  const CODIGOS = [
    { caso: 'registra el ingreso de mercadería al depósito y avisa por Telegram cuando un producto queda por debajo del stock mínimo',
      lineas: ['const HOJA = SpreadsheetApp.getActive().getSheetByName("Movimientos");', 'const STOCK_MINIMO = 20;', '', 'function doPost(e) {', '  const datos = JSON.parse(e.postData.contents);', '  HOJA.appendRow([new Date(), datos.codigo, datos.cantidad, "INGRESO"]);', '  const stock = calcularStock(datos.codigo);', '  if (stock < STOCK_MINIMO) {', '    UrlFetchApp.fetch("https://api.telegram.org/bot" + TOKEN + "/sendMessage?chat_id=" + CHAT + "&text=Stock bajo: " + datos.codigo);', '  }', '  return ContentService.createTextOutput("ok");', '}'],
      preg: [['Recibe los datos que manda el formulario web', 4], ['Guarda una fila nueva en la planilla', 6], ['Revisa si hay que mandar una alerta', 8], ['Envía el mensaje por Telegram', 9], ['Fija el valor del stock mínimo', 2]] },
    { caso: 'registra las entregas que confirman los choferes y avisa al supervisor si una entrega llegó tarde',
      lineas: ['function doPost(e) {', '  const envio = JSON.parse(e.postData.contents);', '  const hoja = SpreadsheetApp.getActive().getSheetByName("Entregas");', '  const ahora = new Date();', '  hoja.appendRow([envio.numero, envio.chofer, ahora, "ENTREGADO"]);', '  if (ahora > new Date(envio.horaPrometida)) {', '    UrlFetchApp.fetch(URL_TELEGRAM + "&text=Entrega atrasada: " + envio.numero);', '  }', '  return ContentService.createTextOutput("Entrega registrada");', '}'],
      preg: [['Recibe los datos que manda la aplicación del chofer', 1], ['Guarda una fila nueva en la planilla', 5], ['Revisa si la entrega llegó tarde', 6], ['Envía el aviso por Telegram', 7], ['Le contesta a la aplicación que la entrega quedó registrada', 9]] },
    { caso: 'contesta por Telegram el stock de un producto cuando un operario le escribe al bot (webhook)',
      lineas: ['function doPost(e) {', '  const msg = JSON.parse(e.postData.contents).message;', '  const codigo = msg.text.replace("STOCK ", "");', '  const filas = SpreadsheetApp.getActive().getSheetByName("Productos").getDataRange().getValues();', '  const fila = filas.find(f => f[0] === codigo);', '  const texto = fila ? "Stock de " + codigo + ": " + fila[2] : "No encontré ese código";', '  UrlFetchApp.fetch(URL_TELEGRAM + "&chat_id=" + msg.chat.id + "&text=" + texto);', '}'],
      preg: [['Recibe el mensaje que Telegram le pasa al webhook', 1], ['Lee todos los datos de la hoja Productos', 4], ['Busca la fila del producto pedido', 5], ['Arma la respuesta, también para un código que no existe', 6], ['Envía la respuesta al chat de Telegram', 7]] }
  ];
  PRACTICAS.push({
    id: 'L06', grupo: 'apps', titulo: 'Leer el código que armó la IA', minutos: 8,
    generar(r) {
      const C = r.elegir(CODIGOS), lineasOp = C.lineas.map((l, i) => i + 1).filter(i => C.lineas[i - 1].trim() && C.lineas[i - 1].trim() !== '}').map(String);
      const preg = r.mezclar(C.preg).map((p, i) => ({ k: 'q' + i, texto: p[0], ok: String(p[1]) }));
      return { herramienta: 'clasificar', datos: { codigo: C.lineas, items: preg.map(({ k, texto }) => ({ k, texto })), clave: preg.map(p => p.ok), opciones: lineasOp, encabezado: ['¿En qué línea…?', 'Línea'] },
        consigna: `<p>Un compañero le pidió a una IA el código de Apps Script para una aplicación que <b>${esc(C.caso)}</b>. Antes de usarlo, revisalo: para cada acción, elegí el <b>número de la línea</b> que la hace.</p><p class="peq">No tenés que escribir código: solo reconocer qué hace cada parte. <code>appendRow</code> agrega una fila, <code>getValues</code> lee datos, <code>UrlFetchApp.fetch</code> llama a otro sistema por internet y <code>doPost</code> es la función que recibe lo que llega a la aplicación.</p>` };
    },
    evaluar(D, E) { return evaluarClasif(D, E, 'Acción'); }
  });

  // L07 — Diseñar la base de datos en la planilla
  const BASES = [
    { caso: 'controlar el stock de un depósito', hojas: ['Productos', 'Proveedores', 'Movimientos'],
      campos: [['Código del producto (SKU)', 'Productos'], ['Descripción del producto', 'Productos'], ['Stock mínimo del producto', 'Productos'], ['Teléfono del proveedor', 'Proveedores'], ['Razón social del proveedor', 'Proveedores'], ['Correo de contacto del proveedor', 'Proveedores'], ['Fecha del ingreso o la salida', 'Movimientos'], ['Cantidad que entró o salió', 'Movimientos'], ['Tipo de movimiento (INGRESO o SALIDA)', 'Movimientos']] },
    { caso: 'gestionar la flota de una empresa de reparto', hojas: ['Vehículos', 'Choferes', 'Viajes'],
      campos: [['Matrícula del camión', 'Vehículos'], ['Capacidad de carga en kilos', 'Vehículos'], ['Fecha del próximo service', 'Vehículos'], ['Número de libreta de conducir', 'Choferes'], ['Celular del chofer', 'Choferes'], ['Nombre del chofer', 'Choferes'], ['Fecha y hora de salida del viaje', 'Viajes'], ['Destino del viaje', 'Viajes'], ['Kilómetros recorridos en el viaje', 'Viajes']] },
    { caso: 'reservar los muelles de carga de un centro logístico', hojas: ['Muelles', 'Transportistas', 'Reservas'],
      campos: [['Número del muelle', 'Muelles'], ['Tipo de muelle (carga o descarga)', 'Muelles'], ['¿Tiene rampa niveladora?', 'Muelles'], ['Nombre de la empresa transportista', 'Transportistas'], ['RUT de la empresa transportista', 'Transportistas'], ['Teléfono de contacto del transportista', 'Transportistas'], ['Fecha y hora de la reserva', 'Reservas'], ['Duración prevista de la operación', 'Reservas'], ['Estado de la reserva (pendiente, confirmada, cancelada)', 'Reservas']] }
  ];
  PRACTICAS.push({
    id: 'L07', grupo: 'apps', titulo: 'Diseñar la base de datos en la planilla', minutos: 6,
    generar(r) {
      const B = r.elegir(BASES), d = clasificar(r, B.campos, 8, B.hojas, { encabezado: ['Dato a guardar', 'Hoja de la planilla'] });
      return { herramienta: 'clasificar', datos: d, consigna: `<p>Vas a armar una aplicación con Apps Script para <b>${esc(B.caso)}</b>, usando Google Sheets como base de datos. La planilla tiene tres hojas: <b>${B.hojas.map(esc).join('</b>, <b>')}</b>.</p><p>Para cada dato, elegí en qué hoja se tiene que guardar, para que cada hoja tenga solo la información que le corresponde.</p>${pieClasif}` };
    },
    evaluar(D, E) { return evaluarClasif(D, E, 'Dato'); }
  });

  G.Banco = { TEORIA, PRACTICAS, hojaDe };
})(typeof window !== 'undefined' ? window : globalThis);
