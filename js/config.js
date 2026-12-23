/*
 * LTGL Records · contenido editable del sitio
 * Cambiá acá videos, links e Instagram sin tocar el resto del código.
 */
window.LTGL = {
  links: {
    whatsapp: 'https://wa.me/5491173632176',
    email: 'contactol.t.g.l@gmail.com',
    instagramArtista: 'https://www.instagram.com/ltgl___/',
    instagramSello: 'https://www.instagram.com/ltgl.records/',
    youtube: 'https://www.youtube.com/@LTGLrecords',
    spotify: 'https://open.spotify.com/artist/4pgM0EbrnHsp8hSyHTbA1T',
    soundcloud: 'https://soundcloud.com/laureano-gonzalez-lohmann',
    facebook: 'https://www.facebook.com/LTGLrecords/',
    maps: 'https://maps.app.goo.gl/fUDKB1h7j7ADDGUd9',
    // comunidades: el grupo de WhatsApp y el canal de difusión de Instagram (LTGL News); salen en Fechas («Avisame de las próximas fechas»), en Contacto y en el menú
    comunidadWhatsapp: 'https://chat.whatsapp.com/GGV87rS18H94y54q2Rtl48',
    comunidadInstagram: 'https://www.instagram.com/channel/Aba7q9nrSdHtI-0g/',
  },

  /*
   * Tienda de merch (sección 11). Para cada prenda:
   *  · mp: el link de pago de Mercado Pago (en la app: Cobrar › Link de pago, con el nombre y el precio).
   *        Mientras esté vacío, el botón «Comprar» ofrece consultarla por WhatsApp, mail o Instagram.
   *  · precio: opcional, por ejemplo '$35.000'. Si lo dejás vacío, el precio se ve recién en Mercado Pago.
   *  · ml: opcional, el link de la publicación en Mercado Libre. Si está, el cuadro de compra suma «Comprala en Mercado Libre».
   *  · talles: opcional, por ejemplo ['S', 'M', 'L', 'XL']. Si está vacío y la prenda tiene una ficha con tabla,
   *            se usan los talles de la tabla; si no, el talle se acuerda por mensaje.
   *  · ficha: la descripción y la tabla de talles que usa la prenda (están en «fichas», más abajo).
   */
  tienda: {
    'remera-over-summer': { mp: 'https://mpago.la/1fSLEqC', ml: 'https://www.mercadolibre.com.ar/up/MLAU6407733201', precio: '$38.000', talles: [], ficha: 'remera-over' },
    'remera-over-wash-summer': { mp: 'https://mpago.la/2dNXvFX', ml: 'https://www.mercadolibre.com.ar/up/MLAU6475848562', precio: '$42.000', talles: [], ficha: 'remera-over' },
    'musculosa-over-summer': { mp: 'https://mpago.la/2RxLMXf', ml: 'https://www.mercadolibre.com.ar/up/MLAU6408454231', precio: '$32.000', talles: [], ficha: 'musculosa-over' },
    'buzo-over-clasico': { mp: 'https://mpago.la/2Ss59LP', ml: 'https://www.mercadolibre.com.ar/up/MLAU6408546183', precio: '$65.000', talles: [], ficha: 'buzo-over' },
    'remera-over-clasica': { mp: 'https://mpago.la/2QRCmJN', ml: 'https://www.mercadolibre.com.ar/up/MLAU6476059624', precio: '$38.000', talles: [], ficha: 'remera-over' },
    'remera-over-clasica-blanca': { mp: 'https://mpago.la/2UzHDU6', ml: 'https://www.mercadolibre.com.ar/up/MLAU6408203405', precio: '$38.000', talles: [], ficha: 'remera-over' },
    'baby-tee': { mp: 'https://mpago.la/2GoZ1WY', ml: 'https://www.mercadolibre.com.ar/up/MLAU6476640548', precio: '$30.000', talles: [], ficha: 'baby-tee' },
    'gorra-clasica-negra': { mp: 'https://mpago.la/1JC2VtJ', ml: 'https://articulo.mercadolibre.com.ar/MLA-4365340776', precio: '$25.000', talles: ['Único'] },
    'gorra-clasica-gris': { mp: 'https://mpago.la/1kEAPto', ml: 'https://articulo.mercadolibre.com.ar/MLA-4365340778', precio: '$25.000', talles: ['Único'] },
  },

  /* Fichas de las prendas: la descripción y la tabla de talles (medidas en cm) que se ven en el cuadro de compra.
   * Varias prendas pueden usar la misma ficha, como las tres remeras over. */
  fichas: {
    'remera-over': {
      calce: 'Calce oversize, pensado para caer amplio y cómodo. Antes de elegir, mirá la tabla de talles.',
      intro: 'Diseñada y hecha en Argentina, con estética urbana: calce amplio, tela con cuerpo y terminaciones pensadas para durar. Del estudio a la pista.',
      secciones: [
        { titulo: 'La prenda', items: ['Oversize unisex, de calce amplio y moderno', 'Algodón peinado 100% · 20.1', 'Tela de mucho cuerpo y resistente', 'Cuello reforzado', 'Terminaciones pensadas para durar', 'Tacto suave y estampa bien definida'] },
        { titulo: 'Preparación y entrega', texto: 'Cada prenda se prepara especialmente para tu pedido, en hasta 5 días hábiles. Cuando está lista, coordinamos la entrega con vos por WhatsApp, mail o Instagram. Los días de preparación no incluyen los de la entrega.' },
        { titulo: 'Cuidados', texto: 'Para que la prenda y la estampa duren:', items: ['Mejor lavala del revés', 'Con agua fría o a baja temperatura', 'Sin lavandina ni productos abrasivos', 'Nada de secadora a alta temperatura', 'No planches directo sobre la estampa', 'No la retuerzas'] },
      ],
      pie: 'Hecha en Argentina junto a Darry.',
      tabla: {
        dibujo: 'remera',
        columnas: ['Largo', 'Ancho', 'Manga'],
        filas: { T1: [73, 55, 23], T2: [76, 57, 25], T3: [77, 58, 26], T4: [79, 60, 27], T5: [80, 62, 29] },
        nota: 'Medidas en cm. Pueden variar de 1 a 2 cm porque se toman en el corte de la prenda.',
      },
    },
    'musculosa-over': {
      calce: 'Algodón peinado, calce oversize. Antes de elegir, mirá la tabla de talles.',
      tabla: {
        dibujo: 'musculosa',
        columnas: ['Largo', 'Ancho'],
        filas: { S: [78, 57], M: [80, 59], L: [82, 62], XL: [84, 65] },
        nota: 'Medidas en cm. Pueden variar de 1 a 2 cm porque se toman en el corte de la prenda.',
      },
    },
    'buzo-over': {
      calce: 'Buzo frisado, calce oversize. Antes de elegir, mirá la tabla de talles.',
      tabla: {
        dibujo: 'buzo',
        columnas: ['Largo', 'Ancho'],
        filas: { S: [67, 62], M: [70, 64], L: [73, 66], XL: [76, 68] },
        nota: 'Medidas en cm. Pueden variar de 1 a 2 cm porque se toman en el corte de la prenda.',
      },
    },
    'baby-tee': {
      calce: 'Baby tee de calce ajustado y corto. Antes de elegir, mirá la tabla de talles.',
      tabla: {
        dibujo: 'babytee',
        columnas: ['Largo', 'Ancho'],
        filas: { S: [44, 40], M: [46, 42], L: [48, 44], XL: [50, 46] },
        nota: 'Medidas aproximadas en cm. Pueden variar de 1 a 2 cm porque se toman en el corte de la prenda.',
      },
    },
  },

  // Formspree: el mismo formulario que ya usaba la web
  /* Tarifas: la sección «10 / Tarifas» lee la hoja «Tarifas» de la planilla de precios, publicada en la web
   *  (Archivo › Compartir › Publicar en la Web, solo esa hoja). Al cambiar un precio en la planilla,
   *  la web lo muestra solo, en unos 5 minutos.
   *  · csv: el link de la hoja publicada en formato CSV.
   *  · respaldo: copia local que se muestra si Google no responde (se renueva al volver a publicar la web). */
  /* Fechas: la sección «Fechas», el aviso del inicio, el link «Fechas» del menú y las fechas de la sección del
   *  artista leen la hoja «Fechas web» de la misma planilla, publicada en la web junto con «Tarifas». Esa hoja se
   *  llena sola con las filas de «Fechas» que tienen «Publicar» tildado, sin la nota interna. Arriba van las próximas
   *  y abajo las realizadas de la temporada, tachadas, con el historial de los años anteriores. Sin ninguna fecha
   *  publicada, no aparece nada de esto. */
  fechas: {
    csv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS2f3nxrpYw_9RG166yiT1nvrMCYkARDwdLt_LdLDiPjhP7an1iqJhADAXQfSeYVDQt4P-KNQqN_ouO/pub?gid=2027004&single=true&output=csv',
  },
  tarifas: {
    csv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS2f3nxrpYw_9RG166yiT1nvrMCYkARDwdLt_LdLDiPjhP7an1iqJhADAXQfSeYVDQt4P-KNQqN_ouO/pub?gid=2027001&single=true&output=csv',
    respaldo: 'assets/data/tarifas.csv',
  },
  formspree: 'https://formspree.io/f/mdobbwnl',

  // Reproductores embebidos
  embeds: {
    spotifyArtista: 'https://open.spotify.com/embed/artist/4pgM0EbrnHsp8hSyHTbA1T?utm_source=generator&theme=0',
    spotifyPlaylist: 'https://open.spotify.com/embed/playlist/0ejznNLZ9ru8kdFgg6xsRY?utm_source=generator&theme=0',
    soundcloudPerfil: 'https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/laureano-gonzalez-lohmann&color=%23c6f432&auto_play=false&hide_related=false&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false',
    soundcloudKura: 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/686393515&color=%23c6f432&auto_play=false&hide_related=true&show_comments=false&visual=true',
    // Lista de subidas del canal @LTGLrecords (siempre muestra lo último)
    youtubeCanal: 'https://www.youtube-nocookie.com/embed/videoseries?list=UUCZU42aiU4tI50h55saQGDA',
  },

  /*
   * Instagram en vivo (opcional): creá un feed JSON gratis en behold.so
   * conectando cada cuenta (tiene que ser cuenta profesional: creador o empresa)
   * y pegá acá la URL del feed, por ejemplo 'https://feeds.behold.so/AbC123'.
   * Mientras esté vacío, la sección muestra fotos de la temporada con link al perfil.
   */
  instagramFeeds: {
    artista: '',
    sello: '',
  },

  /*
   * Universo LTGL: recorrido 3D opcional del estudio. Cada lugar de la maqueta lleva a una parte
   * de la web: lugar = dónde estás, titulo = qué encontrás, bajada = la frase de abajo,
   * seccion = adónde lleva «Ver sección completa».
   */
  estudio3d: {
    salas: {
      studio: { lugar: 'LTGL Records · Parque Chacabuco', titulo: 'El estudio', bajada: 'Así es el estudio de verdad. Tocá un objeto o usá las flechas para recorrerlo.' },
      living: { lugar: 'LTGL Records · Recepción', titulo: 'El living', bajada: 'Acá te recibimos antes y después de cada sesión. La puerta violeta lleva al estudio.' },
    },
    zonas: {
      cabina: { lugar: 'Cabina DJ', titulo: 'Sesiones', bajada: 'Xone:43 y dos XDJ-1000 MK2: acá se graban las Streaming Sessions.', seccion: '#sesiones' },
      aro: { lugar: 'Aro de luz', titulo: 'Instagram', bajada: 'Celular en el aro, Insta360 X5 y webcam: tres cámaras ubicadas estratégicamente en el estudio, el club o cada sesión.', seccion: '#instagram' },
      noisebox: { lugar: 'Noisebox', titulo: 'Mutación LTGL', bajada: 'LTGL es endorser de Lihuel Cases y usa sus productos en sus producciones y en vivo.', seccion: '#noisebox' },
      pantalla: { lugar: 'Pantalla', titulo: 'Escuchá', bajada: 'Spotify, SoundCloud y YouTube en un solo lugar.', seccion: '#sesiones' },
      escritorio: { lugar: 'Escritorio', titulo: 'Servicios', bajada: 'KRK, Apollo y sintes: grabación, mezcla, sello y producción audiovisual.', seccion: '#servicios' },
      silla: { lugar: 'Silla LTGL Studio', titulo: 'Merch', bajada: 'La colección 26/27 y la línea LTGL Studio.', seccion: '#merch' },
      estanteria: { lugar: 'Estantería', titulo: 'Paquetes y equipos', bajada: 'Marshall, sintes y vinilos: formatos para grabar tu set y todo en alquiler.', seccion: '#formatos' },
      guitarras: { lugar: 'Rincón de guitarras y bajos', titulo: 'LTGL', bajada: 'Multiinstrumentista, productor y DJ. Booking y formatos.', seccion: '#artista' },
      puerta: { lugar: 'Puerta', titulo: 'Ir al living', bajada: 'La recepción: donde arranca y termina cada sesión.', seccion: '#contacto' },
      recepcion: { lugar: 'Living · recepción', titulo: 'Contacto', bajada: 'Te recibimos en el sillón. Escribinos para reservar el estudio.', seccion: '#contacto' },
      barra: { lugar: 'La barra del after', titulo: 'Temporada', bajada: 'Después de cada sesión la charla sigue acá: fechas y ciclos 2026.', seccion: '#producciones' },
      tarifas: { lugar: 'Cartelera de la barra', titulo: 'Tarifas', bajada: 'Estudio, producción, clases, paquetes, alquiler y eventos: todos los precios.', seccion: '#tarifas' },
      demos: { lugar: 'Buzón de demos', titulo: 'Sello · Demos', bajada: '¿Producís? Dejá tu demo: escuchamos todas, sin importar el género.', seccion: '#demos' },
      puertaLiving: { lugar: 'Puerta del estudio', titulo: 'Entrar al estudio', bajada: 'Pasá: la cabina, el escritorio y las guitarras.', seccion: '#sesiones' },
    },
  },

  /*
   * Videos de YouTube. cat: house | breaks | techno | dnb | world | sesiones | lrs | streams | destacados
   * bpm: tempo aproximado, lo usa el selector de BPM de la portada.
   */
  videos: [
    // 2026: lo más nuevo primero (y: año del set, para el filtro)
    { id: '5H5c5XYKilM', t: 'Malandro Retro B2B LTGL & CH-Hanley | Live Raw Sessions Vol. I · Soho Arrecifes', cat: ['lrs', 'house', 'breaks'], bpm: 126, y: 2026 },
    { id: 'x4DVxxs6740', t: 'Lithium, MIG, Drumandavid B2B DMF | Live Raw Sessions Vol. III [Drum & Bass] at Niceto Bar', cat: ['lrs', 'dnb'], bpm: 174, y: 2026 },
    { id: '4Dm8C4Tm4dM', t: 'Michael Mahfouz AKA M:Pathy (UK) [Special Showcase] | Streaming Sessions', cat: ['dnb', 'showcase', 'streams', 'destacados'], bpm: 172, y: 2026 },
    { id: 'XZiqfXmpcg8', t: 'M:Pathy B2B LTGL & DMF [After Session] | Special Showcase', cat: ['dnb', 'showcase', 'streams'], bpm: 172, y: 2026 },
    { id: 'BYFHrVYwG_o', t: 'Golondrina (CL) [Special Showcase] | Streaming Sessions', cat: ['dnb', 'showcase', 'streams'], bpm: 174, y: 2026 },
    { id: 'fZ0tVXzh0lM', t: 'Golondrina B2B CCX & LTGL [After Session] | Special Showcase', cat: ['dnb', 'showcase', 'streams'], bpm: 174, y: 2026 },
    { id: 'ovGAazJNDzY', t: 'Dirty Da Silva (VE) [Special Showcase] | Streaming Sessions', cat: ['dnb', 'bass', 'showcase', 'streams'], bpm: 170, y: 2026 },
    { id: 'lJZ_QbosHeU', t: 'Dirty Da Silva + Hooch + LTGL [After Session] | Special Showcase', cat: ['dnb', 'bass', 'showcase', 'streams'], bpm: 170, y: 2026 },
    { id: 'C-lXB9DOyPw', t: 'Jotaeme (AR) [Special Showcase] | Streaming Sessions', cat: ['dnb', 'showcase', 'streams'], bpm: 174, y: 2026 },
    { id: '54BHyZQQFro', t: 'Omen League + LTGL [After Session] | Special Showcase', cat: ['dnb', 'showcase', 'streams'], bpm: 174, y: 2026 },
    { id: 'cPtWwZO5MV8', t: 'LTGL at Ekko Techno by LTGL Records | Casa Tomada [Salto]', cat: ['techno'], bpm: 138, y: 2026 },
    { id: 'PAB8O7YzqSQ', t: 'CH-Hanley at Ekko Techno by LTGL Records | Casa Tomada [Salto]', cat: ['techno'], bpm: 132, y: 2026 },
    { id: 'J7I2b8lrufk', t: 'RGB Collective & LTGL [Takeover + entrevista by Cultura Rav3r] | Streaming Sessions', cat: ['bass', 'breaks', 'streams', 'destacados'], bpm: 134, y: 2026 },
    { id: 'P98dDVMc0m0', t: 'Forero (CL) B2B LTGL + entrevista | Streaming Sessions', cat: ['bass', 'streams', 'destacados'], bpm: 135, y: 2026 },
    { id: 'WLx6t39B3vA', t: 'LTGL B2B DMF [Host Leroy G] | Otro Concepto Vol. II [Bass Music]', cat: ['bass', 'breaks', 'fiestas', 'destacados'], bpm: 135, y: 2026 },
    { id: 'UJh57lhV-KE', t: 'Bad Boy Orange feat. Forero | Otro Concepto Vol. II [Bass Music]', cat: ['bass', 'fiestas'], bpm: 132, y: 2026 },
    { id: 'DM7_iKoeYvk', t: 'RGB Collective | Otro Concepto Vol. II [Bass Music]', cat: ['bass', 'fiestas'], bpm: 134, y: 2026 },
    { id: '8Jk0dDjny_Q', t: 'Garash Club | Otro Concepto Vol. II [Bass Music]', cat: ['bass', 'fiestas'], bpm: 134, y: 2026 },
    { id: 'ugAcqaXGTlw', t: 'Swerv Crew | Otro Concepto Vol. II [Bass Music]', cat: ['bass', 'fiestas'], bpm: 135, y: 2026 },
    { id: 'u4AKcEUTOX4', t: 'Soulder | Streaming Sessions [Drum & Bass]', cat: ['dnb', 'streams'], bpm: 174, y: 2026 },
    { id: 'bNluzZdwY80', t: 'LTGL B2B CH-Hanley | Aniversario LTGL Records [House, Breaks & Techno]', cat: ['house', 'breaks', 'techno', 'fiestas', 'destacados'], bpm: 128, y: 2026 },
    { id: 'FvMri5Yc7-0', t: 'DMF B2B Malandro Retro | Aniversario LTGL Records', cat: ['house', 'breaks', 'fiestas'], bpm: 127, y: 2026 },
    { id: 'FCAMNNYPXdE', t: 'JD Selvagem B2B Favio Andrades | Aniversario LTGL Records', cat: ['house', 'techno', 'fiestas'], bpm: 126, y: 2026 },
    { id: 'la5yqOFgBeQ', t: 'Pires B2B Sampled Wax | Aniversario LTGL Records', cat: ['house', 'fiestas'], bpm: 125, y: 2026 },
    { id: '-fu6J4Uj7fg', t: 'Aka Mauro Aka B2B Nico Rademakers | Aniversario LTGL Records', cat: ['techno', 'fiestas'], bpm: 132, y: 2026 },
    { id: '-QfAfkKpAgw', t: 'doppel gangs B2B LTGL + entrevista | Streaming Sessions', cat: ['bass', 'dnb', 'streams', 'destacados'], bpm: 140, y: 2026 },
    { id: 'FWbH6hEwK_s', t: 'LTGL Records: LTGL, Vectril, Chummbeat, 7umina y Nic Lerner | Year-End [Drum & Bass]', cat: ['dnb', 'fiestas', 'destacados'], bpm: 174, y: 2026 },
    { id: '32hTUwv8-gQ', t: 'Atypical: Tango, Groover & K´ZUR | Year-End [Drum & Bass]', cat: ['dnb', 'fiestas'], bpm: 174, y: 2026 },
    { id: '74jR2Ganl4U', t: 'Liquidme: Drumandavid, DMF & Marian B | Year-End [Drum & Bass]', cat: ['dnb', 'fiestas'], bpm: 174, y: 2026 },
    { id: 'WviLpx9vGhs', t: 'Killerdrumz: Morphoaega B2B CYAN | Year-End [Drum & Bass]', cat: ['dnb', 'fiestas'], bpm: 174, y: 2026 },
    { id: 'YUlBNduQFpo', t: 'DNB4LIFE: Erco, Lithium & Burningheartx | Year-End [Drum & Bass]', cat: ['dnb', 'fiestas'], bpm: 174, y: 2026 },
    { id: 'My6qDHynMQQ', t: 'Wave: Soma B2B Banger | Year-End [Drum & Bass]', cat: ['dnb', 'fiestas'], bpm: 174, y: 2026 },
    { id: '5AbomJDP-ns', t: 'Deep House mix by LTGL | Cosme Rio, Rosario, Santa Fe', cat: ['house', 'destacados'], bpm: 120 },
    { id: 'fFZiFYzGoTc', t: 'LTGL - Bass & Electro Breaks Mix | Killerdrumz 18 años', cat: ['breaks', 'destacados'], bpm: 132 },
    { id: 'yXnz5Jw3ad4', t: 'Drum & Bass mix by LTGL | Liquidme 360° [Ache Paraje]', cat: ['dnb', 'destacados'], bpm: 174 },
    { id: 'ZthaCQFXhoo', t: 'LTGL | MTM Studio | Hybrid Hardtechno', cat: ['techno', 'destacados'], bpm: 155 },
    { id: '-ZjqQBn9OVs', t: 'Groove Techno & Hardgroove Mix by LTGL [Hybrid] | Ekko Techno', cat: ['techno'], bpm: 140 },
    { id: 'W4SoYXZlGko', t: 'House Mix by LTGL [Hybrid] | Chau Chau Domingo', cat: ['house'], bpm: 124 },
    { id: 'YW3hOZ86ZxU', t: 'LTGL B2B CCX | Live Raw Sessions Vol. III [Drum & Bass] at Niceto Bar', cat: ['lrs', 'dnb'], bpm: 172 },
    { id: '7Kdva-khcRA', t: 'World music mix by LTGL & Malandro Retro [Vinyl only]', cat: ['world', 'sesiones'], bpm: 95 },
    { id: 'FElfEpUdXp0', t: 'House & Breaks Mix by LTGL | Streaming Sessions', cat: ['house', 'breaks', 'streams'], bpm: 127 },
    { id: 'oRradv10hK0', t: 'Breakbeat mix by Nic Lerner B2B LTGL | Streaming Sessions', cat: ['breaks', 'streams'], bpm: 134 },
    { id: 'Zn3qO8sGj78', t: 'Breakbeat mix by KBTZ B2B LTGL | Streaming Sessions', cat: ['breaks', 'streams'], bpm: 135 },
    { id: 'fIg0fcTgyAs', t: 'Techno & Hard Techno Mix by Julea B2B LTGL | Streaming Sessions', cat: ['techno', 'streams'], bpm: 145 },
    { id: '9qwyhtB9gsM', t: 'STRÄY B2B LTGL | Streaming Sessions [Host by Ace]', cat: ['dnb', 'streams'], bpm: 174 },
    { id: 'UnkbFm38V8c', t: 'LTGL B2B DMF | Live Raw Sessions Vol. IV · House, Breaks & Techno at TCQ', cat: ['lrs', 'house', 'breaks'], bpm: 130 },
    { id: 'LQ8_kTUa0cI', t: 'Live Raw Sessions by LTGL Records | Soho Arrecifes', cat: ['lrs'], bpm: 128, start: 10913 },
    { id: '8yTQ19bNT78', t: 'DOWNTAPE | Stoner & Boom Bap [Tribute by LTGL]', cat: ['hiphop', 'destacados'], bpm: 88 },
    { id: 'nQAA9tZhIXs', t: 'Classic Detroit Electro Mix by DMF B2B Laureano Gonzalezz | Streaming Sessions', cat: ['breaks', 'streams'], bpm: 130 },
    { id: 'EZ0pvTA7clk', t: 'Progressive House Mix - Juan Martin Deramo | LTGL Sessions', cat: ['house', 'sesiones'], bpm: 122 },
    { id: '0d6Y8jdvgsE', t: 'Minimal Techno Mix by JD Selvagem B2B CH Hanley | LTGL Sessions 360°', cat: ['techno', 'sesiones'], bpm: 126 },
    { id: 'rz1NQfD2Z6Q', t: 'House, Micro House & Deep Mix by Yarzh | LTGL Sessions', cat: ['house', 'sesiones'], bpm: 122 },
    { id: '_LDE4Mk62GY', t: 'Minimal Techno Mix by JD Selvagem | LTGL Sessions', cat: ['techno', 'sesiones'], bpm: 126 },
    { id: 'mqhYXrEpeC4', t: 'House & Deep House Mix by DMF | LTGL Sessions', cat: ['house', 'sesiones'], bpm: 122 },
    { id: '8xxb08qOtLg', t: 'House & Tech-House Mix by Reiman | Streaming Sessions', cat: ['house', 'streams'], bpm: 125 },
    { id: 'nsT98d-qUmQ', t: 'Indie & Minimal-Techno Mix by Juan Ryan | Streaming Sessions', cat: ['techno', 'streams'], bpm: 124 },
    { id: 'DHvYklqasBo', t: 'Drum & Bass Mix by DMF | Streaming Sessions', cat: ['dnb', 'streams'], bpm: 174 },
    { id: 'eFYTSgcScPs', t: 'LTGL Live | Streaming Jam Sessions', cat: ['streams'] },
  ],
};
