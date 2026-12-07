/* Herramientas de las prácticas de Logística: "clasificar" (elegir una opción para cada caso)
   y "ordenar" (poner los pasos de un proceso en orden). Cada una recibe { datos, estado, guardar }
   y modifica "estado" (objeto JSON). Sin dependencias. */
(function (G) {
  'use strict';
  const U = G.U, esc = U.esc;

  // Código con números de línea (para leer el código que armó la IA).
  function codigoHTML(lineas) {
    return `<pre class="codigo" aria-label="Código de Apps Script">${lineas.map((l, i) => `<span class="ln">${String(i + 1).padStart(2, ' ')}</span>  ${esc(l)}`).join('\n')}</pre>`;
  }

  // datos: { items: [{k, texto}], opciones: [texto] | items[i].opciones, codigo?: [lineas], encabezado?: [col1, col2] }
  // estado.resp = { k: 'opción elegida' }
  function montarClasificar(cont, ctx) {
    const D = ctx.datos, E = ctx.estado; E.resp = E.resp || {};
    const enc = D.encabezado || ['Caso', 'Tu respuesta'];
    cont.innerHTML = (D.codigo ? codigoHTML(D.codigo) : '') + `<table class="clasif"><thead><tr><th>${esc(enc[0])}</th><th>${esc(enc[1])}</th></tr></thead><tbody>` +
      D.items.map((it, n) => {
        const ops = it.opciones || D.opciones, v = E.resp[it.k];
        return `<tr><td>${n + 1}. ${esc(it.texto)}</td><td><select data-k="${esc(it.k)}" aria-label="Respuesta del caso ${n + 1}"><option value="">Elegí…</option>${ops.map(o => `<option ${v === String(o) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></td></tr>`;
      }).join('') + '</tbody></table>';
    cont.querySelectorAll('select').forEach(s => s.addEventListener('change', () => { if (s.value) E.resp[s.dataset.k] = s.value; else delete E.resp[s.dataset.k]; ctx.guardar(); }));
  }

  // datos: { pasos: [{k, texto}] (en el orden en que se muestran al principio) }
  // estado.orden = [k, k, ...] (se guarda recién cuando el estudiante mueve algo)
  function montarOrdenar(cont, ctx) {
    const D = ctx.datos, E = ctx.estado;
    const txt = (k) => D.pasos.find(p => p.k === k).texto;
    function pintar() {
      const orden = E.orden || D.pasos.map(p => p.k);
      cont.innerHTML = `<ol class="ordenar">${orden.map((k, i) => `<li><span class="paso">${esc(txt(k))}</span><span class="mover"><button type="button" data-sube="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Subir">▲</button><button type="button" data-baja="${i}" ${i === orden.length - 1 ? 'disabled' : ''} aria-label="Bajar">▼</button></span></li>`).join('')}</ol>` +
        `<p class="peq">${E.orden ? 'Orden guardado.' : 'Todavía no moviste ningún paso: el orden de arriba es el inicial, no tu respuesta.'}</p>`;
    }
    cont.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const o = (E.orden || D.pasos.map(p => p.k)).slice();
      const i = +(b.dataset.sube ?? b.dataset.baja), j = b.dataset.sube !== undefined ? i - 1 : i + 1;
      if (j < 0 || j >= o.length) return;
      [o[i], o[j]] = [o[j], o[i]]; E.orden = o; ctx.guardar(); pintar();
      const foco = cont.querySelector(`[data-${b.dataset.sube !== undefined ? 'sube' : 'baja'}="${j}"]`); if (foco && !foco.disabled) foco.focus();
    });
    pintar();
  }

  // Puntaje de un orden: largo de la subsecuencia común más larga con el orden correcto (crédito parcial).
  function lcs(a, b) {
    const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
    return m[a.length][b.length];
  }

  G.Herr = { montarClasificar, montarOrdenar, codigoHTML, lcs };
})(typeof window !== 'undefined' ? window : globalThis);
