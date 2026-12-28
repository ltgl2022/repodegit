# ltglrecords.com

Sitio de **LTGL Records**: estudio de grabación, sello discográfico y productora audiovisual en Parque Chacabuco, Buenos Aires. Usa la identidad del Dossier 2027 (negro #0E0E10, lima #C6F432, hueso #ECE9E2; Unbounded, Inter y JetBrains Mono).

Se publica con GitHub Pages desde `main`; el dominio `ltglrecords.com` (archivo `CNAME`) se administra en Squarespace.

## Qué hay en la página

Orden de la página: portada → Fechas → 01 Quiénes somos → 02 Estudio (servicios, reseñas y comunidad) → 03 Paquetes y equipos → 04 Tarifas → Universo LTGL → 05 Sesiones → 06 Formatos y ciclos → 07 Sello · Demos → 08 El artista → Mutación LTGL → hitos y destacados → 09 Merch → 10 Instagram → 11 Equipo → 12 Contacto. El menú tiene 7 entradas (Fechas, Estudio, Sesiones, Sello, Artista, Merch, Contacto) más «Universo 3D» y Booking; cada una se marca mientras se recorre su grupo de secciones (`data-spy`). En el celular, el menú suma Tarifas y Ciclos. Las anclas viejas (`#escucha`, `#temporada`) siguen funcionando.

- **Universo LTGL**: una experiencia opcional para recorrer en 3D el estudio real de Francisco Bilbao 1397 y el living de recepción, armados a partir de las fotos de Google Maps. La web sigue igual; se entra desde la sección «Entrá al estudio» (después de Quiénes somos), desde «Universo 3D» en el menú o con el enlace directo `ltglrecords.com/#universo`. Se abre a pantalla completa y cada objeto lleva a una parte de la web (cabina y pantalla → sesiones, escritorio → servicios, estantería → paquetes y equipos, guitarras y bajos → el artista, silla → merch, aro de luz → Instagram, sillón → contacto, barra → formatos y ciclos (con las fechas y sets de cada uno, y el line-up del cierre de temporada), cartelera de la barra → tarifas, buzón de demos → la invitación del sello y el formulario para mandar la demo desde el 3D: es el mismo formulario de la web, que se muda al panel y vuelve a su lugar al salir). Se recorre arrastrando, con las flechas y Enter, o con los marcadores; las paredes se cortan solas según desde dónde se mira, y hay luz violeta o cálida. En la cabina, a la derecha del XDJ, está la noisebox «Mutación LTGL» (réplica a escala de la real, `src/studio/noisebox.js`), con su panel y el crédito a Lihuel Cases; en el aro de luz, las tres cámaras (celular, Insta360 X5 y webcam). Se sale con «Salir», con Esc o con el botón «atrás» del navegador, y se vuelve al mismo lugar de la web; «Ver sección completa» sale y baja a esa sección. El 3D se descarga recién cuando alguien entra. Sin WebGL, la sección y el enlace del menú no aparecen.
- **Mutación LTGL** (Partner / Sponsor · Lihuel Cases): sección después de El artista con fotos de la noisebox y, debajo, las de los dos micrófonos de Lihuel Cases con su nombre (Sinestesia, el micrófono de luz, y EMF, el de campos electromagnéticos; las siete fotos se recorren juntas en el visor y también aparecen en el panel 3D de la noisebox), el subtítulo «Micrófono de luz y micrófono de campos electromagnéticos», el crédito a Lihuel Cases (LTGL es endorser de la marca), enlaces a lihuelcases.com y a su Instagram de noiseboxes, y «Mirala en el universo 3D», que abre el 3D directo en la noisebox (`data-universe-zone`).
- **Logo 3D interactivo** en la portada: el isotipo extruido en metal, con glitch RGB como el video original. Se arrastra para girarlo, al tocarlo hace un "drop" y late al tempo elegido.
- **Selector de BPM** (70→180): muestra el género y reproduce un set de ese tempo; «o mirá todos los sets a este tempo» lleva al explorador de Sesiones con ese tempo elegido.
- **Sesiones** (05): todos los sets de `videos` en un explorador: buscador (artista, ciclo o lugar; «niceto o soho» busca una cosa o la otra), chips de estilo (House, Breaks, Techno, Drum & Bass, Bass Music, World Music, Hip Hop) y de formato (Destacados, Live Raw Sessions, Fiestas, Special Showcase, Streaming Sessions, LTGL Sessions) con su cantidad, el control de tempo (los sets a ±8 BPM, del más cercano al más lejano, con la escala de cada estilo y la explicación del BPM), «Con LTGL en cabina», «Sorprendeme» (un set al azar entre los que se ven) y «Limpiar filtros». Cada tarjeta muestra su BPM y si LTGL está en cabina. Se ven 8 (6 en el celular) y el resto con «Ver los N sets». El reproductor queda abajo y sigue sonando mientras se navega. Abajo, Spotify, SoundCloud y YouTube: cerrados de entrada, cada uno carga sus reproductores recién al tocarlo.
- **Formatos y ciclos** (06): una tarjeta por formato o ciclo (Live Raw Sessions, Otro Concepto, Aniversario y Year-End, Streaming Sessions, Special Showcase, LTGL Sessions) con sus fotos, el texto, los volúmenes o el line-up en «+», y cuántas fechas y sets tiene. «Ver sus sets» filtra el explorador de Sesiones y «Ver sus fechas» filtra la agenda (de todas las temporadas) con un chip para quitar el filtro. Las fechas se cuentan por la columna **Formato** de la hoja Fechas (ver abajo). En el celular, las tarjetas se deslizan de costado.
- **Estudio** (02): las cuatro áreas de servicios, tres reseñas reales de Google (citadas textuales, con el nombre abreviado y el enlace a Google Maps) y las tarjetas de YouTube, Instagram y Google.
- Galerías arrastrables con visor de fotos, merch en un carrusel 3D, tarjetas con relieve al pasar el mouse.
- En el celular, lo que ocupaba mucho alto va más compacto: las áreas con la foto al costado, las fotos de a dos, las reseñas y los ciclos que se deslizan y las prendas en tres columnas. El formulario de demos se ve siempre, en el celular y en la compu.
- **Fechas** (arriba de todo, sin número): la agenda de LTGL Records (fiestas, sesiones, streams, LTGL Sessions y colabs) y de LTGL como artista. En la compu van lado a lado las próximas y las realizadas de la temporada (en el celular, una abajo de la otra), tachadas y marcadas «Finalizada», con su link al set; las de años anteriores quedan en el historial, con un botón por año. Cada 1 de enero la temporada arranca de cero. La sección aparece si hay alguna fecha publicada; con las próximas aparecen además el aviso «Próxima fecha» en el inicio (con la etiqueta LTGL o LTGL Records, según de quién sea) y las próximas con LTGL en cabina en la sección del artista. Para que la sección sea corta, se ven 3 próximas y las 2 últimas realizadas; «Ver más» abre el resto de la temporada (agrupado por mes) y «Ver menos» la vuelve a achicar. Con una búsqueda o un ciclo elegido se ven hasta 6 de entrada; se filtra entre LTGL Records y LTGL, y el buscador encuentra un artista, un lugar o un ciclo en todas las temporadas. «Avisame de las próximas fechas» lleva a la comunidad de WhatsApp y al canal de Instagram. Las próximas tienen su botón (entradas, info o el stream) y «+ Agendar» para Google Calendar. Ver «Fechas» más abajo.
- **Sello · Demos** (sección 08): la sección del sello LTGL Records para que los productores manden su demo. Dice que el sello no se encasilla en géneros, explica en cuatro pasos cómo mandarla (hasta 3 temas propios e inéditos, por link privado de SoundCloud, Drive, Dropbox o WeTransfer, sin adjuntos), qué pasa después y responde las preguntas frecuentes. El formulario pide nombre artístico, mail, ciudad, redes, el link, los temas, si están masterizados, cómo describe su sonido, un mensaje, si usó IA generativa y que confirme que tiene los derechos. Llega por Formspree, como el de contacto, con el asunto «Demo para LTGL Records · nombre»; «Mandarla por mail» arma el mismo mensaje en el programa de correo. En el formulario de contacto, al elegir «Lanzar con el sello» aparece el enlace a esta sección. En el Universo 3D, el buzón de demos junto a la puerta del living lleva acá.
- **Tarifas** (sección 04): los precios de estudio, producción, clases, paquetes, alquiler de equipos, eventos y logística, por categoría, con las condiciones al final. Salen de la hoja «Tarifas» de la planilla de precios (ver «Tarifas» más abajo). Cada servicio abre WhatsApp con el mensaje listo para consultarlo, y «Ver la planilla» abre la hoja publicada. En el menú del celular está «Tarifas», y desde Servicios y Paquetes se llega con un enlace. En el Universo 3D, la cartelera de la barra del living muestra la misma lista, con sus categorías.
- **Merch y tienda online** (sección 09): primero la tienda con las 9 prendas a la vista (5 columnas en la compu, 3 en el celular) y chips para filtrar por tipo (remeras, musculosa, buzo, baby tee, gorras), y después el carrusel 3D con los mockups y fotos de gente usando el merch. Cada prenda tiene su botón «Comprar». El botón abre un cuadro con el pago por Mercado Pago (se abre en otra pestaña) o la compra en Mercado Libre y, después, los accesos para mandar el comprobante y coordinar la entrega por WhatsApp, mail o Instagram; el mensaje ya lleva la prenda y el talle. Las remeras over, la musculosa, el buzo y la baby tee (por ahora con una tabla de referencia) muestran su tabla de talles con el dibujo de dónde se mide (al elegir un talle se marcan sus medidas), y las remeras, además, su descripción. En el Universo 3D, la silla muestra todos los mockups y tiene «Comprar merch».
- **Instagram**: las dos cuentas (@ltgl___ y @ltgl.records) y un feed en vivo opcional.
- Formulario (Formspree), envío por WhatsApp y mapa del estudio.
- Si el navegador no tiene WebGL se muestra el video original del logo (`assets/intro-ltgl.mp4`). Con "reducir movimiento" activado, nada se anima solo.

## Editar contenido

Casi todo lo que cambia seguido está en **`js/config.js`**:

- `videos`: id de YouTube, título (`t`), categorías (`cat`: estilos `house`, `breaks`, `techno`, `dnb`, `bass`, `world`, `hiphop`; formatos `lrs`, `fiestas`, `showcase`, `streams`, `sesiones`; y `destacados`), BPM aproximado (`bpm`) y año (`y`). El orden es el del explorador: lo más nuevo primero. Si el título nombra a LTGL (no «LTGL Records»), la tarjeta lleva «LTGL en cabina». Los ciclos cuentan sus sets por categoría o por el nombre en el título (Otro Concepto, Aniversario, Year-End).
- `links.comunidadWhatsapp` y `links.comunidadInstagram`: el grupo de WhatsApp y el canal de difusión de Instagram (LTGL News). Salen en Fechas («Avisame de las próximas fechas»), en Contacto, en el menú del celular y en el pie. Si uno se deja vacío (`''`), sus botones no aparecen.
- `embeds`: links de Spotify, SoundCloud y YouTube.
- `links` y `formspree` (lo usan el formulario de contacto y el de demos).
- `tienda`: para cada prenda, `mp` (el link de pago de Mercado Pago: en la app, Cobrar › Link de pago, con el nombre y el precio), `ml` (opcional, el link de la publicación en Mercado Libre: suma «Comprala en Mercado Libre» al cuadro de compra), `precio` (opcional, se muestra en la tarjeta) y `talles` (opcional, por ejemplo `['S', 'M', 'L', 'XL']`). Mientras una prenda no tenga link, su botón ofrece consultarla por mensaje. Si cambia el precio, se crea un link nuevo en Mercado Pago y se pega acá. Con `ficha` la prenda usa una de las `fichas`: la descripción (por secciones), la frase de calce y la tabla de talles en cm, con su dibujo (`remera`, `musculosa`, `babytee` o `buzo`). Si cambia el precio, hay que cambiarlo también en la publicación de Mercado Libre. Si la prenda tiene tabla y `talles` está vacío, los talles salen de la tabla.
- `fechas`: de dónde salen las fechas (ver abajo).
- `tarifas`: de dónde salen los precios de la sección Tarifas (ver abajo).
- `estudio3d`: los textos del Universo LTGL (nombre de cada lugar, título, frase y a qué sección lleva «Ver sección completa»). El contenido de cada panel sale de las secciones de la web, así que se actualiza solo.

Los textos están en `index.html`, los estilos en `css/site.css` y las interacciones en `js/main.js`.

## Tarifas

Los precios se cambian en la planilla «Equipamiento, Prestaciones & Servicios | LTGL Records 2026», hoja **Tarifas**, no en el código. Esa hoja (solo esa) está publicada en la web (Archivo › Compartir › Publicar en la Web, con «Volver a publicar automáticamente» activado), y la sección la lee de ahí: un cambio en la planilla se ve en la web en unos 5 minutos. La hoja «Referencias de mercado» es interna y no se publica.

Para que la web la entienda, la hoja sigue estas reglas:

- Cada categoría empieza con una fila «NN · Nombre: detalle» (por ejemplo «05 · Alquiler: equipos por jornada»). El botón de la categoría muestra lo que va antes de los dos puntos y el título, la frase completa.
- Debajo va la fila «Servicio | Qué incluye | Unidad | Precio» y un servicio por fila. Una fila con texto solo en la primera columna es un subtítulo (como «Equipos sueltos»).
- La última categoría es «Condiciones»: una condición por fila, en la primera columna.
- La primera frase de la nota de arriba («Precios en pesos argentinos, …») se muestra bajo el título de la sección.

Si Google no responde, la web muestra la copia `assets/data/tarifas.csv`. Conviene renovarla cada tanto: en la planilla, con la hoja Tarifas abierta, Archivo › Descargar › Valores separados por comas (.csv), y reemplazar ese archivo. Si se deja de publicar la hoja, la web sigue mostrando esa copia.

## Fechas

Las fechas se cargan en la planilla «Equipamiento, Prestaciones & Servicios | LTGL Records 2026», hoja **Fechas**, una por fila. La web no lee esa hoja sino **Fechas web**, que se llena sola con las filas tildadas en «Publicar» y sin la nota interna: es la que está publicada en la web junto con Tarifas (Archivo › Compartir › Publicar en la Web › Contenido publicado y configuración: «Tarifas» y «Fechas web»). Así, las fechas sin tildar y la nota interna no quedan en el archivo público. «Fechas web» no se edita.

- **Fecha** (dd/mm/aaaa) y **Evento** son obligatorios; **Publicar** tiene que estar tildado para que la fecha se vea. Sin tildar, se puede cargar una fecha antes de anunciarla o mientras falta confirmarla.
- **De**: «LTGL Records» para la productora (fiestas, sesiones, streams, LTGL Sessions, colabs) o «LTGL» para las fechas como artista, solo o de invitado.
- **Con**: line-up o colab. Si LTGL toca en una fecha del sello (por ejemplo «LTGL B2B DMF»), la fecha también entra en el filtro LTGL y, si es próxima, en la sección del artista.
- **Formato**, **Hora**, **Lugar**, **Ciudad**, **Link** (entradas, lista, stream, set o posteo), **Botón** (el texto del botón) y **Nota** (Gratis, Agotado…) son opcionales. En **Formato**, estos nombres suman la fecha a su tarjeta de «Formatos y ciclos»: «Live Raw Sessions», «Otro Concepto», «Aniversario», «Year-End», «Streaming Session» y «Special Showcase». **Nota interna** es solo para la planilla: la web no la lee.
- A las 6 de la mañana del día siguiente la fecha pasa sola a «Realizadas»: queda tachada, sin «+ Agendar», y si su botón era de entradas o lista se cambia por «Ver más» (o «Ver el set» si el link es de YouTube). No hace falta borrarla: es el historial.
- Cada 1 de enero la web arranca la temporada nueva; las fechas de los años anteriores siguen en el historial, con un botón por año. En la planilla, las fechas pasadas quedan tachadas y las que no están tildadas, en gris.

La web toma los cambios en unos 5 minutos. Si no hay ninguna fecha publicada, o si Google no responde, la sección no aparece.

## Demos del sello

Las demos llegan al mail de la cuenta de Formspree (`formspree` en `js/config.js`), igual que el formulario de contacto, con el asunto «Demo para LTGL Records · nombre artístico» y el campo «formulario: Demo para el sello» para filtrarlas. Si cambia el plazo de respuesta (hoy «hasta 4 semanas»), hay que cambiarlo en el paso 03 de la sección (`index.html`) y en el mensaje de gracias (`js/main.js`, «demos del sello»).

## Instagram en vivo (opcional)

1. Crear una cuenta gratis en [behold.so](https://behold.so) y conectar cada Instagram. Tiene que ser cuenta profesional (creador o empresa).
2. Crear un feed de tipo **JSON** por cuenta y copiar su URL (`https://feeds.behold.so/...`).
3. Pegarlas en `instagramFeeds.artista` y `instagramFeeds.sello` dentro de `js/config.js`.

Mientras estén vacías, la sección muestra fotos de la temporada que llevan a cada perfil.

## Imágenes

- `assets/img/`: fotos del Dossier y el Press Kit 2027 en WebP.
- `assets/brand/`: isotipo (SVG, también la base del logo 3D), logotipo, logo circular, logo 3D, estampas, íconos e imagen para compartir.
- Íconos (pestaña, favoritos, Google y celular): el logo circular «LTGL Records» en blanco sobre un disco oscuro (#0E0E10). `favicon.ico` (16, 32 y 48 px, en la raíz) y `assets/brand/favicon-32/48/96/192.png`; `apple-touch-icon.png` (180, cuadrado) para el celular y `icon-512.png` como logo en los datos para Google. En los tamaños chicos los trazos van apenas más gruesos para que no se pierdan.
- Versiones livianas: cuando una foto se muestra chica, la página usa una copia achicada con el ancho en el nombre (por ejemplo `dune-park-160-w970.webp`), y el original queda para el visor a pantalla completa. Al cambiar una foto, conviene actualizar las dos.
- `assets/fonts/`: las tipografías (Inter, Unbounded y JetBrains Mono) van en el propio sitio, sin Google Fonts.

## Velocidad y buscadores

- El logo 3D se arma cuando la página ya cargó, para no demorar lo primero que se ve. En celulares usa menos resolución. Con el «ahorro de datos» del teléfono activado se muestra la imagen fija del logo.
- La foto del mapa y las imágenes de más abajo se bajan recién cuando se acercan a la pantalla.
- Los reproductores de Spotify, SoundCloud y YouTube (abajo de Sesiones) se cargan recién cuando alguien abre esa plataforma; las miniaturas de los sets, al acercarse a la pantalla.
- `robots.txt` y `sitemap.xml` ayudan a Google a encontrar la página; `404.html` es la página para direcciones que no existen.

## Logo 3D y recorrido 3D

El código está en `src/` (three.js) y se compila a `js/`:

- `src/logo3d.js` → `js/logo3d.js` (logo de la portada clásica).
- `src/studio3d.js` → `js/studio3d.js` (recorrido del estudio). Adentro de `src/studio/`: `world.js` arma la maqueta con las medidas, `props.js` los muebles y equipos, `textures.js` las texturas dibujadas (alfombra, piso, pantallas, afiches), `app.js` la cámara y la navegación, y `ui.js` la barra, los marcadores y los paneles.
- three.js queda en un archivo compartido en `js/chunks/`.

```bash
npm install
npm run build
```

Solo hace falta si se modifica algo en `src/`. Para ver el recorrido con herramientas de prueba, abrir `index.html?debug#universo` (queda `window.__studio` en la consola). La imagen de la sección (`assets/img/universo-estudio.webp` y `-sm.webp`) es un render del mismo modelo 3D.

## Páginas de servicios y SEO

Las páginas `/alquiler-cabina-dj/`, `/estudio-de-grabacion/`, `/clases-de-dj-y-produccion/`, `/alquiler-equipos-dj/`, `/streaming-y-video-para-eventos/` y `/sello-discografico/`, junto con `sitemap.xml`, se generan con `npm run paginas`. Los textos están en `tools/paginas.mjs`. Los precios salen de `assets/data/tarifas.csv` y se actualizan con la planilla al abrir la página.

El contador de visitas está en `js/contador.js` (GoatCounter).
