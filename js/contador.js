/*
 * Contador de visitas (GoatCounter): gratis, sin cookies y sin datos personales.
 * El panel está en https://ltglrecords.goatcounter.com. Si la cuenta se crea con otro nombre, cambialo acá.
 *
 * Para saber de dónde llega la gente, usá links como estos:
 *   https://ltglrecords.com/?utm_source=instagram&utm_campaign=reel-estreno
 *   https://ltglrecords.com/?utm_source=instagram&utm_campaign=historia-cabina#tarifas
 */
(() => {
  const CUENTA = 'ltglrecords';
  if (!CUENTA || !/(^|\.)ltglrecords\.com$/.test(location.hostname)) return; // en las pruebas no cuenta

  // Metricool: mide las visitas de la web en el mismo panel que las redes
  const m = document.createElement('script');
  m.async = true;
  m.src = 'https://tracker.metricool.com/resources/be.js';
  m.onload = () => window.beTracker && window.beTracker.t({ hash: 'a58804cd54a3a15a20dc5b4391a773e0' });
  document.head.appendChild(m);

  const cola = [];
  const enviar = (path, title) => {
    const g = window.goatcounter;
    if (g && g.count) g.count({ path, title, event: true });
    else if (cola.length < 30) cola.push([path, title]);
  };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CUENTA}.goatcounter.com/count`;
  s.onload = () => { for (const e of cola.splice(0)) enviar(...e); };
  document.head.appendChild(s);

  // lo que importa: consultas, compras, demos y qué secciones se miran
  const TIPOS = [
    [/^https:\/\/wa\.me\//, 'whatsapp', 'Consulta por WhatsApp'],
    [/^https:\/\/ig\.me\//, 'dm-instagram', 'Consulta por Instagram'],
    [/^mailto:/, 'mail', 'Consulta por mail'],
    [/^https:\/\/chat\.whatsapp\.com\//, 'comunidad-whatsapp', 'Comunidad de WhatsApp'],
    [/^https:\/\/www\.instagram\.com\/channel\//, 'canal-instagram', 'Canal de Instagram'],
    [/^https:\/\/(mpago\.la|[\w.]*mercadopago\.[\w.]+)\//, 'comprar', 'Pago por Mercado Pago'],
  ];
  const donde = (n) => {
    const p = location.pathname.replace(/\/(index\.html)?$/, '').replace(/^\//, '');
    if (p) return p;
    const b = n.closest('section[id], dialog[id], [role="dialog"][id], header[id], footer');
    return b ? b.id || 'pie' : 'inicio';
  };
  document.addEventListener('click', (e) => {
    const n = e.target.closest && e.target.closest('a[href], button, [data-universe]');
    if (!n) return;
    if (n.matches('[data-universe]')) return enviar('universo-3d', 'Entró al Universo 3D');
    if (n.closest('#video-grid')) return enviar('set', 'Abrió un set');
    const t = TIPOS.find(([re]) => re.test(n.href || ''));
    if (t) enviar(`${t[1]}: ${donde(n)}`, `${t[2]} (${donde(n)})`);
  }, true);
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.id && f.checkValidity()) enviar(`formulario: ${f.id}`, 'Envió un formulario');
  }, true);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((xs) => {
      for (const x of xs) if (x.isIntersecting) { io.unobserve(x.target); enviar(`sección: ${x.target.id}`, 'Llegó a la sección'); }
    }, { rootMargin: '-45% 0px -45% 0px' });
    for (const n of document.querySelectorAll('main > section[id]')) io.observe(n);
  }
})();
