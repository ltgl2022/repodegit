/*
 * Arma las páginas de servicios (una por búsqueda de Google) y el sitemap.
 *   npm run paginas
 * Los precios salen de assets/data/tarifas.csv; al abrir la página, js/servicio.js los actualiza con la planilla.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SITE = 'https://ltglrecords.com';
const WA = 'https://wa.me/5491173632176';
const HOY = new Date().toISOString().slice(0, 10);

const csv = (t) => {
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f.trim()); f = ''; }
    else if (c === '\n') { r.push(f.trim()); rows.push(r); r = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || r.length) { r.push(f.trim()); rows.push(r); }
  return rows;
};
const TARIFA = new Map(csv(readFileSync('assets/data/tarifas.csv', 'utf8')).filter((r) => r[3] && r[3] !== 'Precio').map(([n, d, u, p]) => [n, { n, d, u, p }]));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (t) => `${WA}?text=${encodeURIComponent(t)}`;

const SENA = ['¿Cómo reservo?', 'Escribinos por WhatsApp o por Instagram con el día y el horario que buscás. La reserva se confirma con una seña del 50% y el saldo se paga el día del servicio.'];
const PAGO = ['¿Qué medios de pago aceptan?', 'Transferencia, Mercado Pago o efectivo.'];
const REPRO = ['¿Puedo reprogramar?', 'Sí, sin cargo, si avisás con 24 horas de anticipación.'];
const DONDE = ['¿Dónde queda el estudio?', 'En Francisco Bilbao 1397, Parque Chacabuco, Ciudad de Buenos Aires. El horario es de lunes a viernes de 9:30 a 20:00 y los sábados de 10:00 a 14:00.'];

const PAGINAS = [
  {
    url: 'alquiler-cabina-dj', corto: 'Alquiler de cabina DJ',
    title: 'Alquiler de cabina DJ por hora en CABA · LTGL Records',
    desc: 'Cabina DJ por hora en Parque Chacabuco, CABA: XDJ-1000 MK2, vinilos o set híbrido con Xone:43. Practicá o grabá tu set en audio y video 360°.',
    h1: 'Alquiler de cabina DJ por hora en Buenos Aires', tipo: 'Alquiler de cabina DJ por hora',
    lede: 'Practicá o grabá tu set en nuestro estudio de Parque Chacabuco, con reproductores Pioneer, bandejas o equipos en vivo.',
    img: ['vision-dj-azul', 1040, 2160, 'DJ con gorra de LTGL mezclando en la cabina'], pos: '50% 22%;aspect-ratio:4/5',
    msg: 'Hola LTGL Records! Quiero reservar la cabina DJ.',
    precios: [['Practicar', ['Cabina DJ (práctica)', 'Cabina para set híbrido (práctica)', 'Abono práctica DJ']], ['Grabar tu set', ['Grabación de set', 'Grabación de set con video 360°', 'Podcast / Live Set', 'Special Showcase', 'Collective Concept']]],
    bloques: [
      ['Elegí tu setup', ['<b>Digital:</b> 2× Pioneer XDJ-1000 MK2 o 2× CDJ-800 MK2.', '<b>Vinilo:</b> 2× tornamesas Audio-Technica AT-LP120.', '<b>Híbrido:</b> Ableton Live con Push 2, Roland TR-8S, Korg Minilogue XD, Arturia MiniFreak y Behringer Crave.', 'Todos con mixer Allen &amp; Heath Xone:43 y monitores KRK Rokit 6.']],
      ['Si querés grabar', ['El audio sale de la Xone:43 por una Universal Audio Apollo Twin X y lo entregamos en WAV de 24 bits.', 'Con video, lo filmamos con una Insta360 X5 en 8K.', 'En los paquetes, el set queda pensado para YouTube y Reels.']],
    ],
    faq: [['¿Se alquila por hora?', 'Sí. Si practicás seguido, el abono mensual incluye 10 horas de cabina en cualquiera de los setups y sale 20% menos que por hora.'], SENA, REPRO, PAGO, DONDE],
  },
  {
    url: 'estudio-de-grabacion', corto: 'Estudio de grabación',
    title: 'Estudio de grabación en Parque Chacabuco, CABA · LTGL Records',
    desc: 'Estudio de grabación en Parque Chacabuco, Buenos Aires: grabación de voces, mezcla, mastering y beats. Mirá los precios y reservá por WhatsApp.',
    h1: 'Estudio de grabación en Parque Chacabuco', tipo: 'Grabación, mezcla y mastering',
    lede: 'Grabamos voces, producimos, mezclamos y masterizamos, sin importar el género. El estudio está en la Ciudad de Buenos Aires.',
    img: ['servicio-estudio', 772, 480, 'Mesa de producción del estudio, con monitores, sintetizadores y bandeja'],
    msg: 'Hola LTGL Records! Quiero grabar en el estudio.',
    precios: [['Grabación', ['Grabación de voces', 'Voz Pro']], ['Mezcla y mastering', ['Mezcla', 'Mastering', 'Mezcla y mastering', 'EP: mezcla y mastering']], ['Beats', ['Beat con licencia', 'Beat exclusivo']]],
    bloques: [
      ['Con qué trabajamos', ['Placa Universal Audio Apollo Twin X y monitores KRK Rokit 6.', 'Ableton Live con Push 2 y Akai APC40.', 'Sintetizadores Korg Minilogue XD, Arturia MiniFreak y Behringer Crave, y caja de ritmos Roland TR-8S.', 'Guitarra Charvel DS2, bajo Jazz Bass y amplificador Marshall AVT2000.']],
      ['Qué podés hacer', ['Grabar voces, con edición y afinación incluidas.', 'Producir, componer y arreglar tu tema.', 'Mezclar y masterizar un tema o un EP de cuatro.', 'Si tu música va con nosotros, lanzarla por <a href="/#demos">el sello LTGL Records</a>.']],
    ],
    faq: [['¿La grabación de voz incluye afinación?', 'Sí. La hora de grabación de voces incluye edición y afinación con Auto-Tune o Melodyne.'], ['¿De qué depende el precio de la mezcla?', 'De la cantidad de stems del tema. El valor publicado es desde; contanos tu proyecto y te pasamos el precio final.'], SENA, REPRO, PAGO, DONDE],
  },
  {
    url: 'clases-de-dj-y-produccion', corto: 'Clases de DJ y producción',
    title: 'Clases de DJ y producción musical en CABA · LTGL Records',
    desc: 'Clases individuales de DJ, vinilos, Ableton Live y mezcla en Parque Chacabuco, Buenos Aires. Duran 1 h 30 min y practicás con equipos profesionales.',
    h1: 'Clases de DJ y producción musical en Buenos Aires', tipo: 'Clases de DJ y producción musical',
    lede: 'Clases individuales de 1 hora y media en el estudio: vos, los equipos y tu música.',
    img: ['formatos-estudio', 960, 1080, 'Dos personas en el estudio de LTGL Records, con luz rosa'],
    msg: 'Hola LTGL Records! Quiero consultar por las clases.',
    precios: [['Clases individuales de 1 h 30 min', ['DJ con USB o CD', 'DJ con vinilos', 'Producción musical', 'Mezcla de audio']], ['Abonos', ['Abono producción musical', 'Abono práctica DJ']]],
    bloques: [
      ['DJ', ['Técnica, oído y manejo de equipos Pioneer con USB o CD.', 'Calibración y beatmatching con vinilos.', 'Practicás en la misma cabina que después podés <a href="/alquiler-cabina-dj/">alquilar por hora</a>.']],
      ['Producción y mezcla', ['Ableton Live y un flujo de trabajo creativo.', 'Ecualización, compresión y efectos.', 'Con Push 2, sintetizadores y caja de ritmos para tocar en vivo.']],
    ],
    faq: [['¿Las clases son individuales?', 'Sí, son individuales y duran 1 hora y media.'], ['¿Qué incluye el abono de producción?', 'Cuatro clases de 1 hora y media y consultas por chat, con vigencia de 30 días. Sale 20% menos que pagando clase por clase.'], SENA, REPRO, PAGO, DONDE],
  },
  {
    url: 'alquiler-equipos-dj', corto: 'Alquiler de equipos DJ',
    title: 'Alquiler de equipos DJ en CABA: XDJ, vinilos, Xone:43 · LTGL Records',
    desc: 'Alquiler de equipos DJ por jornada en Buenos Aires: Pioneer XDJ-1000 MK2, tornamesas, mixer Xone:43 y sintetizadores, con envío, armado y guardia técnica.',
    h1: 'Alquiler de equipos DJ en Buenos Aires', tipo: 'Alquiler de equipos DJ',
    lede: 'Reproductores, tornamesas, mixer y sintetizadores por jornada, con envío, armado y guardia técnica si los necesitás.',
    img: ['lrs-vol3-mezcla', 400, 440, 'Dos DJs mezclando con reproductores Pioneer en una fecha de LTGL Records'],
    msg: 'Hola LTGL Records! Quiero alquilar equipos.',
    precios: [['Combos de cabina, con grabación del set', ['Digital Pro', 'Vinyl Session', 'Legacy CDJ', 'Full Content 360']], ['Equipos DJ sueltos', ['Pioneer XDJ-1000 MK2', 'Pioneer CDJ-800 MK2', 'Tornamesa Audio-Technica AT-LP120', 'Mixer Allen & Heath Xone:43']], ['Sintetizadores y controladores', ['Roland TR-8S', 'Korg Minilogue XD', 'Arturia MiniFreak', 'Behringer Crave', 'Ableton Push 2', 'Akai APC40', 'Akai MPK25']], ['Envío y asistencia', ['Envío y armado en CABA', 'Envío fuera de CABA', 'Guardia técnica', 'Guardia técnica nocturna']]],
    bloques: [
      ['Cómo funciona', ['Los equipos se alquilan por jornada.', 'Los precios no incluyen envío ni guardia técnica, salvo que se indique.', 'El envío en CABA incluye traslado de ida y vuelta, armado, cableado y prueba de sonido.']],
      ['Antes de reservar', ['Fuera del estudio, la Xone:43 y las tornamesas se alquilan con guardia técnica.', 'Los daños por mal uso o por derrame de líquidos corren por cuenta de quien contrata, al valor de reposición.', 'En jornadas de más de 4 horas, quien contrata provee refrigerio o cena para el personal técnico.', 'Si el retiro se demora por causas ajenas a LTGL, se cobra la hora extra de guardia.']],
    ],
    faq: [['¿Llevan los equipos al evento?', 'Sí, dentro y fuera de CABA. En CABA el envío tiene un valor fijo; afuera se cobra por kilómetro recorrido, ida y vuelta, más los peajes.'], SENA, REPRO, PAGO],
  },
  {
    url: 'streaming-y-video-para-eventos', corto: 'Streaming y video para eventos',
    title: 'Streaming y video para fiestas y eventos en CABA · LTGL Records',
    desc: 'Streaming multicámara, fotos, video y aftermovie para fiestas, clubes y DJs en Buenos Aires. Transmitimos y grabamos tu evento. Mirá los precios.',
    h1: 'Streaming y video para fiestas y eventos', tipo: 'Streaming y cobertura audiovisual de eventos',
    lede: 'Transmitimos en vivo, filmamos y grabamos el audio de tu evento en Buenos Aires, y te entregamos el material para redes.',
    img: ['servicio-eventos', 772, 480, 'Público alrededor de la cabina en una fecha de LTGL Records'],
    msg: 'Hola LTGL Records! Quiero cubrir un evento.',
    precios: [['Paquetes', ['Social Media Boost', 'YouTube Live Set', 'Full Artist Experience']], ['Servicios sueltos', ['Streaming básico', 'Fotografía', 'Filmmaker', 'Filmmaker por jornada', 'Grabación multitrack', 'Edición de reel', 'Edición de set completo']]],
    bloques: [
      ['Qué hacemos', ['Streaming multicámara a YouTube u otra plataforma.', 'Foto y video con Canon EOS T7, y video 360° con Insta360 X5.', 'Audio del evento en canales separados, para mezclarlo después.', 'Clips cortos, reels y aftermovie.']],
      ['Trabajo real', ['Producimos nuestros propios ciclos en clubes y bares de Buenos Aires y Rosario.', 'Podés ver <a href="/#sesiones">los sets completos</a> y <a href="/#producciones">los ciclos</a> en la web.', 'También <a href="/alquiler-equipos-dj/">alquilamos los equipos</a>.']],
    ],
    faq: [['¿Qué incluye el streaming básico?', 'La transmisión a una plataforma con 2 cámaras, hasta 3 horas.'], ['¿Pueden usar el material para difusión?', 'Sí. El material lleva el crédito «Producido en LTGL Records» y las dos partes pueden usarlo para promocionar su trabajo, citando a la otra.'], SENA, REPRO, PAGO],
  },
  {
    url: 'sello-discografico', corto: 'Sello discográfico: mandá tu demo',
    title: 'Sello discográfico en Buenos Aires: mandá tu demo · LTGL Records',
    desc: 'LTGL Records es un sello independiente de Buenos Aires, sin límites de género. Mandá gratis tu demo, hasta 3 temas inéditos: te respondemos por mail.',
    h1: 'Sello discográfico independiente en Buenos Aires', tipo: 'Sello discográfico y recepción de demos',
    lede: 'Firmamos ideas, no géneros. Si producís y tu música tiene identidad, queremos escucharla.',
    img: ['servicio-sello', 772, 480, 'Guitarras y bajo colgados en la pared del estudio de LTGL Records'],
    cta: ['Mandá tu demo', '/#demos', 'Mandar demo'], cta2: ['Cómo funciona', '#pasos'],
    pasos: ['Cómo mandar tu demo', 'Es gratis y llega directo al equipo del sello.', [
      ['Prepará tu demo', 'Hasta 3 temas propios e inéditos, terminados. Si todavía no están masterizados, avisanos.'],
      ['Mandá un link privado', 'SoundCloud privado, Google Drive, Dropbox o WeTransfer, con la descarga habilitada. No adjuntes archivos.'],
      ['Te escuchamos', 'Escuchamos todas las demos y te respondemos por mail en hasta 4 semanas.'],
      ['Lanzamos juntos', 'Si tu música va con el sello, armamos el lanzamiento con vos.'],
    ]],
    bloques: [
      ['Qué hacemos por tu música', ['Contrato claro y planificación del lanzamiento.', 'Master, arte de tapa y diseño gráfico.', 'Distribución digital en las plataformas.', 'Promoción, marketing y pauta en redes.', 'Con <a href="/estudio-de-grabacion/">estudio</a> y productora propios, tu tema también puede tener su sesión filmada y sonar en nuestras fiestas.']],
      ['Qué música buscamos', ['Todos los géneros: house, breaks, drum &amp; bass, UKG, dubstep, techno, hip hop, ambient o eso que todavía no tiene nombre.', 'Música original e inédita, que no esté firmada con otro sello.', 'Escuchá <a href="https://open.spotify.com/artist/4pgM0EbrnHsp8hSyHTbA1T" target="_blank" rel="noopener">a LTGL en Spotify</a> y <a href="/#sesiones">las sesiones del estudio</a> para conocernos.']],
    ],
    faq: [['¿Enviar una demo tiene costo?', 'No. Mandar tu demo es gratis.'], ['¿Puedo mandar temas ya publicados?', 'Para firmar buscamos música inédita, que no esté publicada ni firmada con otro sello. Lo que ya publicaste podés sumarlo en tus redes, como referencia.'], ['¿Y si uso samples o IA?', 'Los samples tienen que ser libres o estar licenciados. Si usaste IA generativa, marcalo en el formulario y contanos en qué parte del tema.'], ['¿Cuánto tardan en responder?', 'Hasta 4 semanas, por mail. Mientras esperás, no hace falta mandar el mismo tema otra vez.'], ['¿Puedo mandar más de una demo?', 'Sí, siempre con temas nuevos.']],
  },
];

const boton = (cls, [t, u], ext) => `<a class="btn ${cls}" href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
const precio = (n) => {
  const t = TARIFA.get(n);
  if (!t) throw new Error(`Falta en tarifas.csv: ${n}`);
  return `<a class="tf-row" data-n="${esc(n)}" href="${wa(`Hola LTGL Records! Quiero consultar por «${n}».`)}" target="_blank" rel="noopener"><span class="tf-main"><span class="tf-name">${esc(n)}</span><span class="tf-desc">${esc(t.d)}</span></span><span class="tf-unit">${esc(t.u)}</span><span class="tf-price">${esc(t.p)}</span><span class="tf-go" aria-hidden="true">↗</span><span class="sr-only">. Consultar por WhatsApp</span></a>`;
};

const precios = (xs) => `<section class="sec line-top" id="precios"><div class="wrap">
  <h2 class="h2">Precios</h2>
  <p class="lead">En pesos argentinos. Tocá un servicio para consultarlo por WhatsApp.</p>
${xs.map(([t, ns]) => `  <h3 class="tf-sub">${esc(t)}</h3>\n  ${ns.map(precio).join('\n  ')}`).join('\n')}
</div></section>`;
const pasos = ([t, l, xs]) => `<section class="sec line-top" id="pasos"><div class="wrap">
  <h2 class="h2">${esc(t)}</h2>
  <p class="lead">${esc(l)}</p>
  <ol class="sp-pasos">${xs.map(([h, d]) => `<li><h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  <div class="actions">${boton('btn-acid', ['Mandá tu demo', '/#demos'])}</div>
</div></section>`;

const pagina = (p) => {
  const u = `${SITE}/${p.url}/`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', '@id': `${u}#servicio`, name: p.h1, serviceType: p.tipo, description: p.desc, url: u, image: `${SITE}/assets/img/${p.img[0]}.webp`, areaServed: { '@type': 'City', name: 'Buenos Aires' }, provider: { '@type': 'LocalBusiness', '@id': `${SITE}/#negocio`, name: 'LTGL Records', url: `${SITE}/`, image: `${SITE}/assets/brand/og-image.jpg`, telephone: '+54 11 7363-2176', address: { '@type': 'PostalAddress', streetAddress: 'Francisco Bilbao 1397', addressLocality: 'Ciudad Autónoma de Buenos Aires', addressRegion: 'CABA', addressCountry: 'AR' } } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'LTGL Records', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: p.corto, item: u }] },
  ] };
  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="theme-color" content="#0E0E10">
<link rel="canonical" href="${u}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="LTGL Records">
<meta property="og:title" content="${esc(p.h1)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${SITE}/assets/brand/og-image.jpg">
<meta property="og:url" content="${u}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/assets/brand/favicon-96.png" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/unbounded-latin-wght-normal.woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="sp">
<!-- generada con «npm run paginas» desde tools/paginas.mjs: no editar a mano -->
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="sp-nav"><div class="wrap">
  <a class="brand" href="/" aria-label="LTGL Records, ir al inicio"><img src="/assets/brand/isotipo-128.webp" alt="" width="30" height="31"><img src="/assets/brand/wordmark.png" alt="" width="88" height="24"></a>
  ${p.cta ? boton('btn-acid btn-sm', [p.cta[2], p.cta[1]]) : boton('btn-acid btn-sm', ['Reservar', wa(p.msg)], true)}
</div></header>
<main id="contenido">
<section class="sp-hero" id="portada"><div class="wrap sp-hero-in">
  <div>
    <nav class="sp-migas" aria-label="Ruta"><a href="/">LTGL Records</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(p.corto)}</span></nav>
    <h1 class="h2-xl">${esc(p.h1)}</h1>
    <p class="lede">${esc(p.lede)}</p>
    <div class="actions">${p.cta ? boton('btn-acid', p.cta) : boton('btn-acid', ['Reservá por WhatsApp', wa(p.msg)], true)}${boton('btn-line', p.cta2 || ['Ver precios', '#precios'])}</div>
    <p class="sp-g"><a href="/#servicios">Google · 5,0 ★ · 85 reseñas</a></p>
  </div>
  <img class="sp-foto" src="/assets/img/${p.img[0]}.webp" alt="${esc(p.img[3])}" width="${p.img[1]}" height="${p.img[2]}"${p.pos ? ` style="object-position:${p.pos}"` : ''} fetchpriority="high">
</div></section>
${p.pasos ? pasos(p.pasos) : precios(p.precios)}
<section class="sec light" id="detalle"><div class="wrap sp-cols">
${p.bloques.map(([t, xs]) => `  <div><h2 class="h2-sm">${esc(t)}</h2><ul class="sp-list">${xs.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('\n')}
</div></section>
<section class="sec" id="preguntas"><div class="wrap">
  <h2 class="h2">Preguntas frecuentes</h2>
  <div class="sp-faq">
${p.faq.map(([q, a]) => `    <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
  </div>
</div></section>
<section class="sec line-top" id="mas"><div class="wrap">
  <h2 class="h2-sm">También hacemos</h2>
  <ul class="sp-mas">${PAGINAS.filter((x) => x !== p).map((x) => `<li><a href="/${x.url}/">${esc(x.corto)} <span aria-hidden="true">→</span></a></li>`).join('')}<li><a href="/">Toda la web de LTGL Records <span aria-hidden="true">→</span></a></li></ul>
</div></section>
</main>
<footer class="footer"><div class="wrap footer-inner">
  <p>LTGL Records · Francisco Bilbao 1397, Parque Chacabuco, CABA · <a href="tel:+5491173632176">+54 11 7363-2176</a></p>
  <ul class="footer-links"><li><a href="https://www.instagram.com/ltgl.records/" target="_blank" rel="noopener">@ltgl.records</a></li><li><a href="https://www.youtube.com/@LTGLrecords" target="_blank" rel="noopener">YouTube</a></li></ul>
</div></footer>
<script src="/js/contador.js" defer></script>
<script src="/js/config.js" defer></script>
<script src="/js/servicio.js" defer></script>
</body>
</html>
`;
};

for (const p of PAGINAS) { mkdirSync(p.url, { recursive: true }); writeFileSync(`${p.url}/index.html`, pagina(p)); }
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...PAGINAS.map((p) => `${p.url}/`)].map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>${HOY}</lastmod></url>`).join('\n')}
</urlset>
`);
for (const p of PAGINAS) console.log(p.url, 'título', p.title.length, 'descripción', p.desc.length);
