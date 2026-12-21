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
  },

  /*
   * Tienda de merch (sección 09). Para cada prenda:
   *  · mp: el link de pago de Mercado Pago (en la app: Cobrar › Link de pago, con el nombre y el precio).
   *        Mientras esté vacío, el botón «Comprar» ofrece consultarla por WhatsApp, mail o Instagram.
   *  · precio: opcional, por ejemplo '$35.000'. Si lo dejás vacío, el precio se ve recién en Mercado Pago.
   *  · talles: opcional, por ejemplo ['S', 'M', 'L', 'XL']. Si está vacío, el talle se acuerda por mensaje.
   */
  tienda: {
    'remera-over-summer': { mp: '', precio: '', talles: [] },
    'remera-over-wash-summer': { mp: '', precio: '', talles: [] },
    'musculosa-over-summer': { mp: '', precio: '', talles: [] },
    'buzo-over-clasico': { mp: '', precio: '', talles: [] },
    'remera-over-clasica': { mp: '', precio: '', talles: [] },
    'gorra-clasica-negra': { mp: '', precio: '', talles: [] },
    'gorra-clasica-gris': { mp: '', precio: '', talles: [] },
  },

  // Formspree: el mismo formulario que ya usaba la web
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
      pantalla: { lugar: 'Pantalla', titulo: 'Escuchá', bajada: 'Spotify, SoundCloud y YouTube en un solo lugar.', seccion: '#escucha' },
      escritorio: { lugar: 'Escritorio', titulo: 'Servicios', bajada: 'KRK, Apollo y sintes: grabación, mezcla, sello y producción audiovisual.', seccion: '#servicios' },
      silla: { lugar: 'Silla LTGL Studio', titulo: 'Merch', bajada: 'La colección 26/27 y la línea LTGL Studio.', seccion: '#merch' },
      estanteria: { lugar: 'Estantería', titulo: 'Paquetes y equipos', bajada: 'Marshall, sintes y vinilos: formatos para grabar tu set y todo en alquiler.', seccion: '#formatos' },
      guitarras: { lugar: 'Rincón de guitarras y bajos', titulo: 'LTGL', bajada: 'Multiinstrumentista, productor y DJ. Booking y formatos.', seccion: '#artista' },
      puerta: { lugar: 'Puerta', titulo: 'Ir al living', bajada: 'La recepción: donde arranca y termina cada sesión.', seccion: '#contacto' },
      recepcion: { lugar: 'Living · recepción', titulo: 'Contacto', bajada: 'Te recibimos en el sillón. Escribinos para reservar el estudio.', seccion: '#contacto' },
      barra: { lugar: 'La barra del after', titulo: 'Temporada', bajada: 'Después de cada sesión la charla sigue acá: fechas y ciclos 2026.', seccion: '#temporada' },
      puertaLiving: { lugar: 'Puerta del estudio', titulo: 'Entrar al estudio', bajada: 'Pasá: la cabina, el escritorio y las guitarras.', seccion: '#sesiones' },
    },
  },

  /*
   * Videos de YouTube. cat: house | breaks | techno | dnb | world | sesiones | lrs | streams | destacados
   * bpm: tempo aproximado, lo usa el selector de BPM de la portada.
   */
  videos: [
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
