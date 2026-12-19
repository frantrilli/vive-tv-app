# Tarea "Noticias Vive TV · app"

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
      "media": [ { "kind": "image", "src": "https://… foto grande de la nota", "credito": "Autor / Medio" } ],
      "carrusel": [
        { "etiqueta": "Qué pasa", "titular": "Hasta ~45 caracteres", "texto": "Hasta ~200 caracteres. **Negrita** en 2 o 3 datos clave." },
        { "etiqueta": "Lo que sigue", "titular": "…", "texto": "…" }
      ]
    }
  ]
}
```

Reglas
- 8 noticias por tanda: Rosario y la región, país, deporte (Newell's, Central, Selección) y virales. Sin internacionales salvo que impacten acá.
- Solo datos que estén en la nota. Nada inventado. Si algo no está confirmado, decirlo.
- Categorías: `alerta` para clima o emergencias; `ahora` para anuncios del día; `deporte`; `viral`; `noticias` (azul) por defecto y `noticias-am` (amarillo) para espectáculos o agenda.
- Fotos: la imagen grande del cuerpo de la nota (sacar el tramo `314x176/smart/` o `642x0/smart/` de las URLs de La Capital). Hasta 3 por noticia.
- Video: solo si hay un MP4 directo y público (`"kind": "video"`, con `"w"` y `"h"`). Si no, ninguno.
- No repetir noticias de las últimas 2 tandas (mirar el historial de git del archivo).
- Se reemplaza el archivo entero en cada tanda.
