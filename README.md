# ltglrecords.com

Sitio de **LTGL Records**: estudio de grabación, sello discográfico y productora audiovisual en Parque Chacabuco, Buenos Aires. Usa la identidad del Dossier 2027 (negro #0E0E10, lima #C6F432, hueso #ECE9E2; Unbounded, Inter y JetBrains Mono).

Se publica con GitHub Pages desde `main`; el dominio `ltglrecords.com` (archivo `CNAME`) se administra en Squarespace.

## Qué hay en la página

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

Los textos están en `index.html`, los estilos en `css/site.css` y las interacciones en `js/main.js`.

## Instagram en vivo (opcional)

1. Crear una cuenta gratis en [behold.so](https://behold.so) y conectar cada Instagram. Tiene que ser cuenta profesional (creador o empresa).
2. Crear un feed de tipo **JSON** por cuenta y copiar su URL (`https://feeds.behold.so/...`).
3. Pegarlas en `instagramFeeds.artista` y `instagramFeeds.sello` dentro de `js/config.js`.

Mientras estén vacías, la sección muestra fotos de la temporada que llevan a cada perfil.

## Imágenes

- `assets/img/`: fotos del Dossier y el Press Kit 2027 en WebP.
- `assets/brand/`: isotipo (SVG, también la base del logo 3D), logotipo, logo circular, logo 3D, estampas, favicon e imagen para compartir.

## Logo 3D

El código está en `src/logo3d.js` (three.js) y se compila a `js/logo3d.js`:

```bash
npm install
npm run build
```

Solo hace falta si se modifica `src/logo3d.js`.
