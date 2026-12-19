# Tarea "Noticias Vive TV · app"

Archivos que la tarea puede tocar: `data/noticias.json` y la carpeta `data/media/` (fotos de Pixabay bajadas). Nada más.

Horario: si la hora de Argentina está entre la 1:00 y las 5:59, no busques nada, no hagas commit y terminá con "Pausa nocturna: la próxima tanda es a las 6:12".

Formato de `data/noticias.json`:

```json
{
  "actualizado": "2026-12-18T22:12:00-03:00",
  "tanda": "2026-12-18-2212",
  "items": [
    {
      "id": "2026-12-18-slug-corto",
      "cat": "noticias | noticias-am | viral | ahora | alerta | deporte",
      "volanta": "ROSARIO",
      "titulo": "Título de hasta ~70 caracteres, sin asteriscos",
      "resumen": "Una o dos oraciones.",
      "fuente": "La Capital",
      "url": "https://… (nota original)",
      "fecha": "ISO con -03:00",
      "tanda": "2026-12-18-2212",
      "soloRedes": false,
      "primicia": false,
      "angulo": { "pregunta": "Pregunta corta para que opine la audiencia", "datoLocal": "Qué le cambia al rosarino: barrio, precio, horario, a quién afecta", "ideaNota": "Nota propia que puede salir a hacer el equipo" },
      "media": [ { "kind": "image", "src": "https://… foto grande de la nota", "fuente": "La Capital", "credito": "Autor / Medio", "licencia": "medio" }, { "kind": "image", "src": "https://upload.wikimedia.org/… foto libre", "fuente": "Wikimedia Commons", "credito": "Autor / CC BY-SA 4.0", "licencia": "libre", "relacion": "archivo" } ],
      "video": { "url": "https://www.tiktok.com/@usuario/video/123", "plataforma": "TikTok", "autor": "@usuario", "credito": "Video: @usuario en TikTok", "nota": "Grabación original del usuario, sin zócalos" },
      "carruselBajada": "Mirá las bandas y el cronograma",
      "carrusel": [
        { "etiqueta": "Qué pasa", "titular": "Hasta ~45 caracteres", "texto": "Hasta ~200 caracteres. **Negrita** en 2 o 3 datos clave." },
        { "etiqueta": "Lo que sigue", "titular": "…", "texto": "…" }
      ]
    }
  ]
}
```

Reglas
- Frecuencia: la tarea revisa cada hora (a los :12). Si hay noticias nuevas, las suma arriba y conserva las anteriores de las últimas 24 h, hasta 40 en total. Si no hay nada nuevo, no publica.
- Cantidad: no hay tope por tanda. Sumá TODO lo nuevo que sea relevante para Rosario y el país (lo que un medio local publicaría en redes), no solo lo más destacado. Como guía: 6 a 15 nuevas por tanda en horario diurno, menos de noche. Es mejor que el equipo tenga de más para elegir a que se pierda algo importante. Lo que no entra es lo intrascendente: notas de servicio sin novedad, columnas de opinión, notas comerciales o recomendaciones de series.
- Fuentes a recorrer en cada tanda (portada, último momento y lo más leído): La Capital, Rosario3, Rosario Plus, Aire de Santa Fe, El Ciudadano, Conclusión, Infobae, TN, Clarín, La Nación, Página 12, Olé, TyC Sports. Más redes con WebSearch (ver abajo). Si una no abre, seguí con las otras.
- Prioridad: 1) temas que son tendencia en varios medios (ver Radar de temas), 2) Rosario y la región, 3) virales de Rosario, 4) país y deporte.
- Mezcla buscada en el archivo: Rosario y la región, país, deporte (Newell's, Central, Selección) y virales. Sin internacionales salvo que impacten acá.
- Virales: priorizar los de Rosario y la región (lo que se comparte en redes rosarinas, casos curiosos de la ciudad, videos de vecinos). Buscarlos en La Capital, Rosario3, Rosario Plus y Aire de Santa Fe. Meter al menos uno local por tanda si hay alguno real y reciente; un viral nacional va solo si no hay local.
- Búsqueda en redes para virales: además de los medios, usar WebSearch con palabras clave y lugares, por ejemplo: "Rosario viral", "video Rosario", "rosarinos", "se hizo viral Rosario", "vecinos Rosario video", y lugares como Monumento a la Bandera, Pichincha, Oroño, La Florida, Costanera, Parque Independencia, Fisherton, Funes, Villa Gobernador Gálvez y Granadero Baigorria. Sumar `site:tiktok.com`, `site:instagram.com`, `site:x.com`, `site:facebook.com` o `site:youtube.com` a la búsqueda (ej.: `Rosario viral site:tiktok.com`).
- Un viral que solo está en redes (ningún medio lo levantó) también entra, para no perder la primicia: el usuario decide en la app si lo publica. En ese caso se marca con `"soloRedes": true`, `fuente` es la red y la cuenta (ej.: "TikTok · @cuenta"), `url` es el post original, y el resumen aclara que no lo vimos en ningún medio. Tiene que ser de las últimas 24 horas y de Rosario o la región. Solo datos que se vean en el post; nada inventado. Si un medio ya lo levantó, usar la nota del medio y no poner `soloRedes`.
- Solo datos que estén en la nota. Nada inventado. Si algo no está confirmado, decirlo.
- `fuente` es obligatoria en todas las noticias: el medio (ej.: "La Capital", "Rosario3") o la red y la cuenta si es solo de redes. La app la muestra en cada tarjeta.
- Categorías: `alerta` para clima o emergencias; `ahora` para anuncios del día; `deporte`; `viral`; `noticias` (azul) por defecto y `noticias-am` (amarillo) para espectáculos o agenda.
- Fotos: la imagen grande del cuerpo de la nota. En La Capital NO recortes la URL: el código después de `/p/` va atado al tamaño y si sacás `642x0/smart/` la foto no carga. Usá la URL del cuerpo tal cual (si no tiene tramo de tamaño, ya es la grande) o, mejor, la `og:image` de 1200x675. Ver opciones de foto abajo.
- Opciones de foto (MÍNIMO 3 y hasta 6 por noticia, distintas entre sí; si de verdad no existen 3, poné las que haya y anotalo en el commit): además de la foto de la fuente, buscá la misma noticia en otros medios (WebSearch con el tema + nombres propios) y sumá sus fotos (`og:image` de cada nota). Que sean fotos DISTINTAS (otro ángulo, otro momento, la persona protagonista), no la misma foto recortada ni de agencia repetida. Cada foto lleva `"fuente"` (medio) y `"credito"` si figura. Prioridad: 1) foto del hecho o de la persona protagonista, 2) foto de archivo de la persona o lugar, 3) imagen genérica. Nada de fotos con texto grande encima, flyers ni capturas de TV con zócalo.
- Video sugerido (`video`, opcional): link a la publicación ORIGINAL en TikTok, X o Instagram del hecho o del viral. La app lo baja con SaveFrom y el usuario lo sube.
  - Que sea del creador o de quien lo grabó, no un reposteo de otro medio (los reposteos suelen traer zócalos, logos o marcas de agua).
  - Descartar si el texto de la publicación dice que no se puede usar o pide permiso, o si es contenido de TV, cine, música o deporte con transmisión oficial (derechos de terceros).
  - `credito` listo para pegar en el copy. `nota`: una línea de por qué se eligió.
  - Al menos 2 items por tanda con video sugerido (virales o noticias). Un viral puede no tener nota periodística: en ese caso `url` es la publicación misma y `media` puede quedar vacío.
- Video directo: solo si hay un MP4 público (`"kind": "video"` en `media`, con `"w"` y `"h"`).
- No repetir: una noticia que ya está en el archivo no se vuelve a agregar (comparar por `url` y por tema). Mirar también las últimas tandas en el historial de git.
- Cada item lleva `tanda`: la tanda en la que se agregó (la misma que el `tanda` de arriba si es nueva). Las que se conservan de antes mantienen su `tanda` original. La app muestra arriba las de la última tanda y pliega las anteriores.
- En cada tanda se reescribe el archivo: nuevas arriba, después las que siguen vigentes (menos de 24 h), máximo 40. Si se pasa de 40, salen primero las más viejas y menos relevantes.

## Bajada de portada del carrusel (obligatoria)
- Cada noticia con `carrusel` lleva `carruselBajada`: una frase corta (máximo 40 caracteres) que va debajo del título de la portada, junto a una flecha, e invita a deslizar.
- Tiene que anticipar lo que hay en las láminas siguientes, no repetir el título. Ejemplos: "Mirá las bandas y el cronograma", "Así quedó el auto: mirá las fotos", "Los números que dejó el partido", "Qué cambia para tu barrio".
- Arrancá con un verbo que invite (Mirá, Enterate, Conocé, Descubrí) y no uses signos de exclamación ni emojis. La app agrega la flecha.

## Texto y fotos propios (MUY IMPORTANTE, manda sobre las reglas de fotos de abajo)
Pedido del equipo: nada puede quedar igual a la nota del medio.

Texto
- Título, resumen y carrusel se escriben con palabras propias. Nunca copiar frases de la nota, ni siquiera cambiando una palabra. Cambiá el orden de la información, el arranque y el vocabulario (ej.: la nota dice "Detuvieron al sospechoso del ataque a la sede del PJ" → "Cayó un hombre de 56 años por el ataque al PJ de Rosario").
- Las citas textuales solo van entre comillas y atribuidas, y como mucho una por noticia.
- Los datos (cifras, nombres, horarios) se mantienen exactos: se cambia cómo se cuenta, no lo que pasó.

Fotos
- Cada foto lleva `"licencia"`: `"libre"` (Wikimedia Commons u otra con licencia CC o dominio público; poné autor y licencia en `credito`), `"oficial"` (difundida por el organismo, club o protagonista para prensa: Municipalidad, Provincia, clubes, AFA, cuenta oficial del protagonista) o `"medio"` (foto de un medio, con derechos de autor).
- Cada foto lleva `"relacion"`: `"hecho"` (del hecho mismo), `"protagonista"` (la persona o el equipo, foto actual), `"archivo"` (ediciones anteriores, el lugar, foto vieja de la persona) o `"ilustrativa"` (imagen genérica del tema).
- Cada noticia tiene que tener AL MENOS 2 fotos que no sean de la nota original, y de esas, al menos 1 con licencia `libre` u `oficial`. Las fotos `medio` pueden ir como opción, pero nunca ser las únicas.
- Dónde buscar alternativas:
  - Persona (jugador, artista, político): foto actual en Wikimedia Commons (`https://commons.wikimedia.org/w/index.php?search=<nombre>&title=Special:MediaSearch&type=image`, elegí la más reciente) o la que publicó su club u organismo.
  - Tema o cosa (cuidacoches, colectivos, Uber, lluvia, inflación): imagen genérica ilustrativa de Wikimedia Commons.
  - Lugar (Monumento, estadio, barrio, ruta): foto del lugar en Wikimedia Commons.
  - Evento que va a pasar (festival, partido, recital, torneo): fotos de ediciones anteriores, de la sede o del artista en vivo, con `relacion: "archivo"`.
  - Anuncios de la Muni, la Provincia o los clubes: la foto de su comunicado (`oficial`).
- Usá la `thumburl` que devuelve la API con `iiurlwidth=1280`, cambiando `thumb.wikimedia.org` por `upload.wikimedia.org` y sacando lo que va después del `?`. Nunca el original de varios MB: Wikimedia bloquea esas descargas. En `credito` va autor y licencia tal como figuran en la página del archivo.
- Si de verdad no hay ninguna foto libre u oficial que sirva, decilo en el mensaje del commit.
- **Antes de guardar, verificá que cada foto cargue** como la va a cargar la app: `curl -s -o /tmp/f.jpg -w "%{http_code} %{content_type}" "https://wsrv.nl/?url=<URL-codificada>&w=600"` tiene que dar `200 image/...`. Las de `upload.wikimedia.org` se verifican directo (la app las baja sin wsrv) y las de `data/media/` ya están en el repo. Si una foto no pasa, no la pongas: una foto rota hace que la app la descarte. Ojo: algunos sitios oficiales (por ejemplo santafe.gob.ar) no dejan que wsrv las baje.
- Si Wikimedia responde 429 ("too many requests"), no insistas: usá Pixabay para lo ilustrativo y fotos oficiales o de archivo para personas y lugares.

### Bancos de fotos libres (además de Wikimedia)
- **Pexels** (imágenes ilustrativas y genéricas: tránsito, lluvia, compras, comida, celulares, escuelas). `curl -s -G https://api.pexels.com/v1/search --data-urlencode "query=<tema en inglés>" -d per_page=8 -d orientation=landscape -H "Authorization: dummy"`. La clave real la pone el entorno sola (secreto de red); si responde 401, no hay clave cargada: seguí sin Pexels y anotalo en el commit. Usá `src.large2x` tal cual. `fuente`: "Pexels", `credito`: "Foto: <photographer> / Pexels", `licencia`: "libre", `relacion`: "ilustrativa". Nunca uses Pexels para una persona o un lugar concreto: ahí no hay fotos reales del tema.
- **Unsplash** (igual que Pexels: ilustrativas). `curl -s -G https://api.unsplash.com/search/photos --data-urlencode "query=<tema en inglés>" -d per_page=8 -d orientation=landscape -H "Authorization: Client-ID dummy"` (la clave real la pone el entorno). Si responde 401, no hay clave: seguí sin Unsplash. Usá `urls.regular` tal cual (Unsplash pide que se enlacen sus URLs, no se copian). `fuente`: "Unsplash", `credito`: "Foto: <user.name> / Unsplash", `licencia`: "libre", `relacion`: "ilustrativa".
- **Pixabay** (ilustrativas). Solo si existe la variable `PIXABAY_KEY`: `curl -s -G https://pixabay.com/api/ -d key=$PIXABAY_KEY --data-urlencode "q=<tema>" -d lang=es -d image_type=photo -d orientation=horizontal -d per_page=8 -d safesearch=true`. Pixabay NO permite enlazar sus fotos: bajá la elegida (`largeImageURL`) a `data/media/AAAA-MM-DD/<id-noticia>-<n>.jpg`, achicada a 1280 px de ancho y calidad 80 (`python3 -c` con PIL, o `curl` a wsrv.nl con `&w=1280&q=80&output=jpg`), y en `src` poné la ruta relativa `data/media/...`. Máximo 1 foto de Pixabay por noticia. En cada tanda borrá las carpetas de `data/media/` de más de 2 días. `fuente`: "Pixabay", `credito`: "Foto: <user> / Pixabay", `licencia`: "libre", `relacion`: "ilustrativa".
- **Openverse** (fotos con licencia libre de Flickr, Wikimedia y otros: personas, lugares, eventos de ediciones anteriores). `curl -s -G https://api.openverse.org/v1/images/ --data-urlencode "q=<tema>" -d page_size=8 -d license_type=commercial,modification`. Si existen las variables `OPENVERSE_CLIENT_ID` y `OPENVERSE_CLIENT_SECRET`, pedí antes un token (`POST https://api.openverse.org/v1/auth_tokens/token/` con `grant_type=client_credentials`) y mandalo como `Authorization: Bearer <token>`. Si responde "throttled", seguí sin Openverse. Usá `url` tal cual, y en `credito` "<creator> / <license> <license_version>" y la fuente original (`source`, ej. Flickr). Solo licencias que permiten uso comercial (by, by-sa, cc0, pdm); nada con "nc" ni "nd".
- Orden para buscar: persona o lugar → Wikimedia, después Openverse; tema genérico → Unsplash, Pexels o Pixabay (el que tenga clave), después Wikimedia; evento futuro → Openverse o Wikimedia con fotos de ediciones anteriores.
- Wikimedia limita las consultas: usá su API (`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=<tema>&gsrnamespace=6&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&format=json`) con `curl -A "vive-tv-bot/1.0"`, una búsqueda por vez y 5 segundos entre una y otra. Si devuelve "too many requests", esperá 30 segundos y seguí.

## Fuentes oficiales primero (para llegar antes que los medios)
Antes del Radar de temas, revisá lo que publican quienes dan la información. Muchas veces sale ahí antes que en La Capital o Rosario3.
- Municipalidad de Rosario: https://www.rosarionoticias.gob.ar (sala de prensa). Cortes de calle, transporte, operativos, anuncios.
- Provincia de Santa Fe: noticias del portal santafe.gob.ar y Ministerio de Seguridad.
- Clima: alertas del Servicio Meteorológico Nacional para Rosario y el sur de Santa Fe, y Protección Civil de Rosario.
- Justicia y seguridad: Ministerio Público de la Acusación (MPA) de Santa Fe.
- Deporte: sitios oficiales de Newell's, Rosario Central y AFA (anuncios de DT, refuerzos, entradas, horarios).
- Servicios: EPE (cortes de luz), Aguas Santafesinas, Litoral Gas, ANSES (fechas de cobro).
- Si una página oficial no abre, buscala con WebSearch (ej.: `site:rosarionoticias.gob.ar` + tema) y seguí.
- Si algo salió en una fuente oficial en las últimas 3 horas y NO lo encontrás en La Capital, Rosario3, Rosario Plus ni Aire de Santa Fe, va con `"primicia": true`. `fuente` es el organismo (ej.: "Municipalidad de Rosario") y `url` es el comunicado. La app lo marca con la etiqueta PRIMICIA. Si ya lo publicó un medio, `primicia` queda en `false`.
- Las primicias van primero en la tanda, aunque sean de menor peso.

## Lectura de redes (X, Instagram, TikTok)
- X e Instagram no se pueden abrir con WebFetch: los sitios lo bloquean (robots) y la búsqueda con `site:x.com` o `site:instagram.com` casi no devuelve posts. No pierdas tiempo reintentando ni uses espejos.
- TikTok sí aparece en WebSearch (`site:tiktok.com` + tema), aunque con atraso: chequeá la fecha del video antes de usarlo.
- Para posts de X o Instagram, buscá la nota de un medio que los levantó y tomá de ahí el link al post original.

## Ángulo propio (obligatorio en cada noticia)
Para que ninguna tarjeta sea igual a la del medio, cada item lleva `angulo` con tres campos, todos con datos de la nota (nada inventado):
- `pregunta`: una pregunta corta para que opine la audiencia en los comentarios (ej.: "¿Te afectó el temporal? Mandanos tu foto"). Que invite a responder, sin tomar partido político.
- `datoLocal`: qué le cambia al rosarino. Barrio, calle, precio, horario, a quién afecta. Si la noticia es nacional, el ángulo rosarino (jugadores de Newell's o Central, rosarinos involucrados, cómo impacta acá). Si no hay ninguno en la nota, poné el dato más útil para el lector.
- `ideaNota`: una nota propia que puede salir a hacer el equipo de Vive TV para tener material original (ej.: "Recorrer Oliveros y hablar con los vecinos", "Preguntar en la peatonal qué opinan").
La app los muestra en la pantalla de edición, debajo de la fuente.

## Radar de temas (primer paso de cada tanda, obligatorio)
Antes de elegir, armá una lista de los temas de los que más se habla AHORA. No alcanza con "Último momento" de La Capital: tiene sus propios tiempos y WebFetch a veces devuelve una copia guardada de hace horas.
1. Portadas y "lo más leído": mirá con WebFetch las portadas de La Capital, Rosario3, Rosario Plus, Infobae, TN, Clarín y Olé (si alguna no abre, seguí con las otras). Anotá los temas que aparecen arriba o en "lo más leído".
2. WebSearch de lo del día: `noticias hoy Rosario`, `viral hoy Argentina`, `qué pasó anoche` + la fecha, y nombres propios que se repitan en el paso 1.
3. Cruce: un tema que aparece en **2 o más medios distintos** es tendencia y entra sí o sí en la tanda, aunque no sea de Rosario (por ejemplo: un evento de streaming, la despedida de un ídolo, un escándalo político). Si tiene un ángulo rosarino (jugadores de Newell's o Central, rosarinos involucrados), destacalo en la volanta y el carrusel.
4. Eventos programados: si una nota anterior anunciaba algo para hoy o anoche (pelea, partido, recital, despedida), buscá el resultado o la crónica y sumala como nueva.
5. Recién después completá con lo local de Último momento y los virales de redes.

## Búsqueda de videos sugeridos (obligatorio en cada tanda)
- **Primero, los posts insertados en las notas**: los medios suelen embeber el video original de TikTok, X, Instagram o YouTube dentro de la nota. Para cada noticia elegida, pedile a WebFetch sobre la nota: "listá los links a publicaciones de tiktok.com, x.com/twitter.com, instagram.com y youtube.com que estén insertados en el cuerpo de la nota (no los del menú ni el pie)". Si aparece uno que sea del hecho y no de otro medio, usalo como `video` (`nota`: "Insertado en la nota de <medio>"). Es la forma más segura de llegar al post original, porque X e Instagram no se pueden abrir directo.
- YouTube también vale: `site:youtube.com <tema>` con WebSearch, del canal de quien lo grabó o de la fuente oficial (club, Municipalidad, Provincia). Nada de transmisiones de TV ni partidos.
- Con WebSearch, buscá videos de las últimas 48 h en TikTok, X e Instagram: virales y grabaciones de los hechos de las noticias elegidas. Ejemplos: `site:tiktok.com Rosario`, `video viral Rosario`, `<tema de la nota> video`, `site:x.com <tema>`.
- Al menos 2 items de la tanda llevan `video`. Si no encontrás 2 que cumplan las reglas de arriba, poné los que haya y explicalo en el mensaje del commit.
- Un viral puede ir como item propio con `cat: "viral"`, sin nota periodística: `url` es la publicación, `media` puede quedar vacío y no hace falta `carrusel`.
- No repetir videos de las últimas 2 tandas.

## Fotos: completar las noticias vigentes
- En cada tanda, además de las nuevas, revisá las noticias que se conservan: si alguna tiene menos de 3 fotos, buscale más (mismas reglas) hasta llegar a 3, máximo 6.
- Que tengan que ver con la noticia: el hecho, el lugar, las personas o el equipo que nombra. Si dudás de que una foto sea de ese tema, no la pongas.

## Tendencias de redes (parte del Radar, en cada tanda)
- Leé con WebFetch: https://trends24.in/argentina/ (tendencias de X en Argentina, últimas horas), https://trends24.in/ (mundo) y https://trends.google.com/trending/rss?geo=AR (búsquedas en alza en Google Argentina). Si alguna no abre, seguí con las otras.
- Un tema en tendencia en Argentina que además tenga notas en medios entra sí o sí. Uno internacional entra solo si es tendencia también en Argentina o tiene un ángulo argentino/rosarino.
- Si es tendencia pero no hay nota en medios, puede ir como viral `soloRedes` (mismas reglas de arriba) con su video sugerido.

## Fotos: cómo elegirlas bien (obligatorio)
Problema detectado: muchas noticias quedaban con 1 foto genérica (un logo, una foto de archivo) aunque en internet había fotos del hecho. Para evitarlo:
1. **Buscá la misma noticia en 3 o 4 medios distintos** (WebSearch con nombres propios + el hecho) y abrí cada nota con WebFetch pidiendo TODAS las fotos del cuerpo con su epígrafe/alt. El epígrafe dice qué muestra la foto: elegí por eso.
2. **Prioridad**: a) foto del hecho en sí (la pelea, el evento, el lugar del accidente, el momento clave); b) las personas protagonistas EN el evento; c) foto de archivo de las personas o del lugar; d) imagen genérica de referencia (ver punto 4). Nunca solo (c) o (d) si existen (a) o (b).
3. **Mirá las fotos antes de elegirlas**: bajá cada candidata achicada con `curl -s -o /tmp/f1.jpg "https://wsrv.nl/?url=<URL-codificada>&w=600&output=jpg"` y abrila con la herramienta Read para verla. Descartá: logos, flyers, placas o fotos con texto grande encima, capturas de TV con zócalo, fotos que no son del tema, y la misma foto repetida con otro recorte. Si wsrv.nl no responde, elegí por epígrafe y nombre de archivo (descartá los que digan logo, flyer, placa, portada).
4. **Referencias genéricas** cuando la nota habla de cosas (ej.: Uber, cuidacoches, colectivos, un estadio): sumá 1 o 2 imágenes de referencia de Wikimedia Commons (licencia libre). Buscalas con WebFetch en `https://commons.wikimedia.org/w/index.php?search=<tema>&title=Special:MediaSearch&type=image` y usá la URL de `upload.wikimedia.org`. `fuente`: "Wikimedia Commons".
5. **Momentos virales en video** (ej.: alguien que se entera en vivo, un clip que levantaron muchos medios): eso va como `video` sugerido (el post original en X, TikTok, Instagram o YouTube del streaming/canal), además de las fotos.
6. Mínimo 3 fotos útiles por noticia, hasta 6. Si de verdad no hay 3, poné las que haya y anotalo en el commit.
