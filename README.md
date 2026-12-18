# ltglrecords.com

Sitio de **LTGL Records**: estudio de grabación, sello discográfico y productora audiovisual en Parque Chacabuco, Buenos Aires. Usa la identidad del Dossier 2027 (negro #0E0E10, lima #C6F432, hueso #ECE9E2; Unbounded, Inter y JetBrains Mono).

Se publica con GitHub Pages desde `main`; el dominio `ltglrecords.com` (archivo `CNAME`) se administra en Squarespace.

## Qué hay en la página

- **Recorrido 3D del estudio** como portada: una maqueta del estudio real de Francisco Bilbao 1397 y del living de recepción, armada a partir de las fotos de Google Maps. Cada objeto lleva a una parte de la web (cabina → sesiones, pantalla → escuchá, escritorio → servicios, estantería → paquetes y equipos, guitarras → el artista, silla → merch, aro de luz → Instagram, sillón → contacto, barra → temporada). Se recorre arrastrando, con las flechas y Enter, o con los marcadores; las paredes se cortan solas según desde dónde se mira, y hay luz violeta o cálida. Sin WebGL, con ahorro de datos o si falla, la portada vuelve a ser la clásica.
- **Logo 3D interactivo** en la portada: el isotipo extruido en metal, con glitch RGB como el video original. Se arrastra para girarlo, al tocarlo hace un "drop" y late al tempo elegido.
- **Selector de BPM** (70→180): muestra el género y reproduce un set de ese tempo.
- **Escuchá**: Spotify (artista y playlist), SoundCloud (perfil y KURA) y YouTube (últimas subidas del canal).
- **Sesiones**: grilla de videos con filtros por género y ciclo. El reproductor queda abajo y sigue sonando mientras se navega.
- Galerías arrastrables con visor de fotos, merch en un carrusel 3D, tarjetas con relieve al pasar el mouse.
- **Instagram**: las dos cuentas (@ltgl___ y @ltgl.records) y un feed en vivo opcional.
- Formulario (Formspree), envío por WhatsApp y mapa del estudio.
- Si el navegador no tiene WebGL se muestra el video original del logo (`assets/intro-ltgl.mp4`). Con "reducir movimiento" activado, nada se anima solo.

## Editar contenido

Casi todo lo que cambia seguido está en **`js/config.js`**:

- `videos`: id de YouTube, título, categorías (`house`, `breaks`, `techno`, `dnb`, `lrs`, `sesiones`, `streams`, `destacados`, `world`, `hiphop`) y BPM aproximado. Los primeros 8 son los que se ven antes de "Ver todos".
- `embeds`: links de Spotify, SoundCloud y YouTube.
- `links` y `formspree`.
- `estudio3d`: los textos del recorrido 3D (nombre de cada lugar, título, frase y a qué sección lleva «Ver sección completa»). El contenido de cada panel sale de las secciones de la web, así que se actualiza solo.

Los textos están en `index.html`, los estilos en `css/site.css` y las interacciones en `js/main.js`.

## Instagram en vivo (opcional)

1. Crear una cuenta gratis en [behold.so](https://behold.so) y conectar cada Instagram. Tiene que ser cuenta profesional (creador o empresa).
2. Crear un feed de tipo **JSON** por cuenta y copiar su URL (`https://feeds.behold.so/...`).
3. Pegarlas en `instagramFeeds.artista` y `instagramFeeds.sello` dentro de `js/config.js`.

Mientras estén vacías, la sección muestra fotos de la temporada que llevan a cada perfil.

## Imágenes

- `assets/img/`: fotos del Dossier y el Press Kit 2027 en WebP.
- `assets/brand/`: isotipo (SVG, también la base del logo 3D), logotipo, logo circular, logo 3D, estampas, favicon e imagen para compartir.

## Logo 3D y recorrido 3D

El código está en `src/` (three.js) y se compila a `js/`:

- `src/logo3d.js` → `js/logo3d.js` (logo de la portada clásica).
- `src/studio3d.js` → `js/studio3d.js` (recorrido del estudio). Adentro de `src/studio/`: `world.js` arma la maqueta con las medidas, `props.js` los muebles y equipos, `textures.js` las texturas dibujadas (alfombra, piso, pantallas, afiches), `app.js` la cámara y la navegación, y `ui.js` la barra, los marcadores y los paneles.
- three.js queda en un archivo compartido en `js/chunks/`.

```bash
npm install
npm run build
```

Solo hace falta si se modifica algo en `src/`. Para ver el recorrido con herramientas de prueba, abrir la página con `?debug` (queda `window.__studio` en la consola).
