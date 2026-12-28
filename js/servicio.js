/* Páginas de servicios: actualiza los precios con la planilla publicada. Si Google no responde, quedan los de la página. */
(async () => {
  const T = (window.LTGL || window.LTGL_CONFIG || {}).tarifas;
  if (!T || !T.csv) return;
  const csv = (t) => [...t.matchAll(/(?:^|\n)((?:"(?:[^"]|"")*"|[^\n"])*)/g)].map((m) => (m[1].match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g) || []).map((c) => c.replace(/,$/, '').trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim()));
  try {
    const r = await fetch(T.csv);
    if (!r.ok) return;
    const m = new Map(csv(await r.text()).filter((x) => x[3] && x[3] !== 'Precio').map((x) => [x[0], x]));
    if (m.size < 10) return;
    for (const n of document.querySelectorAll('.tf-row[data-n]')) {
      const x = m.get(n.dataset.n);
      if (!x) { n.hidden = true; continue; } // el servicio ya no está en la planilla
      n.querySelector('.tf-desc').textContent = x[1];
      n.querySelector('.tf-unit').textContent = x[2];
      n.querySelector('.tf-price').textContent = x[3];
    }
    document.body.dataset.precios = 'planilla';
  } catch (e) { /* quedan los precios de la página */ }
})();
