---
name: geo-cinematic-documentary
description: Producir un documental de YouTube de geografía/historia/geopolítica (10-15 min, 1080p60, español) a partir SOLO de un audio de narración, con globo 3D, mapas satélite con relieve, cámara cinematográfica, vídeos reales con licencia y QA.
---

# Geo Cinematic Documentary

Jordi entrega un audio (MP3/WAV/M4A, 10-15 min) y recibe un vídeo listo para YouTube. Todo lo demás
(escenas, cámara, animaciones, búsqueda de clips, sonido, render, créditos) lo hace Claude con el motor
`gcd` (Remotion 4.0.547 + React 19 + Three.js 0.181 + D3-geo + faster-whisper). Idioma: español de España.

**Reglas que no se negocian**
- La voz de Jordi es intocable: no se reescribe, acelera, recorta ni sustituye. Solo se suma a efectos/música.
- Cada elemento aparece en el segundo exacto en que se menciona; nada se revela antes de tiempo.
- No inventar cifras, lugares ni recursos. Si algo no está disponible, decirlo y usar la alternativa.
- Nunca imágenes de un país presentadas como otro; material genérico sin rótulo de lugar.
- Solo licencias compatibles con un vídeo monetizado (ver `docs/LICENCIAS.md`). Nunca YouTube/películas/docs comerciales.
- Sin intro de logo, sin marcas de agua, sin fotogramas negros, sin textos provisionales.
- 16:9, 1920×1080 (opcional 3840×2160), 60 fps (alternativo 30), H.264 + AAC 48 kHz, Rec.709.

## 0. Preparar el motor

El motor está en el ordenador de Jordi: `Escritorio\Geo Documentales\_motor\gcd_motor.tar.gz` (≈ 60 MB, sin `node_modules`).
1. Si `/home/claude/gcd` no existe: `device_stage_files` del tar (o pedirlo como adjunto) y
   `mkdir -p /home/claude/gcd && tar xzf gcd_motor.tar.gz -C /home/claude/gcd && cd /home/claude/gcd && bash tools/setup.sh`.
   `setup.sh` instala dependencias fijadas, el modelo Whisper (desde npm, verificado por SHA-256), datos Natural Earth,
   textura global 8K, banderas y efectos. Es idempotente.
2. `. ./env.sh` (define `BR`, el chrome-headless-shell). Comprobar `df -h` y `free -g` (2 CPU / 7 GB típicos).
3. Leer `docs/ESTILO.md` (estética medida en las referencias) y `docs/STORYBOARD.md` (esquema, cámara, capas) antes de dirigir.

## 1. Análisis del audio (automático)

`bash tools/pipeline.sh /ruta/audio.mp3 <proyecto> "<Título>" 60`
→ `public/work/<proyecto>/`: `narration.wav`, `audio_info.json` (duración, LUFS, pico), `transcript.json` (palabras con tiempo),
`pauses.json`, `energy.json` (intensidad de la voz), `subtitles.srt`, `analysis.json` (frases con etiquetas pregunta/contraste/
revelación/cifra, lugares detectados con su instante, cifras, años, siglos, pistas de vídeo real, bloques temáticos) y
`storyboard.draft.json`.

Después, Claude:
- Lee la transcripción completa y corrige en `subtitles.srt` los nombres propios mal transcritos (p. ej. "Namidia" → Namibia,
  "Kunen" → Kunene). El audio NO se toca.
- Revisa entidades dudosas (`score < 0.95`, `alternatives`) y los homónimos (Georgia, Córdoba…) por contexto.
- Escribe `informe_factual.md` si detecta errores factuales importantes (qué dice el audio, en qué segundo, qué dicen las
  fuentes, con enlaces). Se entrega aparte; el vídeo no corrige la voz.
- Si la narración trata hechos posteriores a junio de 2026 o cifras actuales, verificarlas en la web antes de mostrarlas.

## 2. Storyboard (dirección creativa de Claude)

El borrador cubre todo el audio sin huecos y sincroniza lugares y cifras, pero es genérico. Claude lo reescribe como
director: `public/work/<proyecto>/storyboard.json` (esquema en `src/types.ts`, guía en `docs/STORYBOARD.md`).
- Escenas de 5-12 s; un cambio visual cada 3-6 s; variar escala, inclinación y tipo de plano; capítulos con `chapter`.
- Ritmo ágil: los movimientos principales duran 1,6-2,5 s (`t0` ≈ 1,4 s antes de la mención, `t1` ≈ 0,4 s después);
  `orbit` 18-25°, `slowDrift` y la deriva automática mantienen la imagen siempre en movimiento. Nunca planos congelados.
- Capas que deben seguir visibles en las escenas siguientes: `out` mayor que el final de la escena (el motor las arrastra
  sin parpadeo; repetirlas al inicio de la escena siguiente también se fusiona). Nunca dejar que una capa se apague y vuelva a encenderse.
- El motor garantiza continuidad: cada movimiento sale de donde está la cámara y toda la pista se suaviza
  (sin saltos entre escenas) y añade desenfoque de movimiento en los vuelos rápidos. Los cambios de bloque pueden
  llevar `transitionIn` `blur`/`whip` (0,4-0,5 s) además del movimiento de cámara.
- Primeros 30 s: `earthApproach` al tema, lugar reconocible, primera cifra fuerte, la pregunta central en pantalla al pronunciarse.
- Usar datos reales, nunca a ojo: `python3 -I tools/geo_helpers.py coast|find|country|fit|area|dist ...`
  (costas reales para `coast`/`routeTracking`, encuadres, superficies geodésicas para comparaciones honestas).
- Fronteras históricas: no usar las actuales para otra época; si no hay datos fiables, usar `region` con polígono documentado o un gráfico.
- Banderas: las de la época correcta (`flag` admite un SVG propio en `public/flags/`).
- Cada escena con `sources`, `confidence` y, si pide vídeo real, `mediaQueries` en inglés (3-5 alternativas:
  "Namib desert aerial drone", "Skeleton Coast shipwreck", "Swakopmund aerial"…).
- Reparto orientativo 65 % mapa / 25 % vídeo / 10 % gráficos-fotos, adaptado al tema.

## 3. Texturas de alta resolución

`python3 -I tools/06_patches.py public/work/<proyecto>` calcula el área que ve la cámara en cada escena cercana y genera
`public/patches/*.jpg` (color NASA + relieve y batimetría reales). Con internet abierto (`GIBS=1`) usa NASA GIBS 500 m;
en el contenedor (sin acceso a la NASA) usa Blue Marble local + relieve: se ve bien hasta ~300 km de altitud.

## 4. Vídeos reales (AssetDiscoveryEngine)

El contenedor no llega a las APIs de Pexels/Pixabay/Wikimedia/NASA. Se ejecuta donde haya red:
- **GitHub Actions** (preferido): repo `alexazoo07/claude-render`, carpeta `geodoc/`, flujo `geodoc.yml`. Subir el proyecto a la
  rama `gcd-<proyecto>`; lanzar `mode=discover`; descargar las hojas `public/work/<p>/assets/candidates/<escena>/sheet.jpg`.
  Secretos del repo: `PEXELS_API_KEY`, `PIXABAY_API_KEY` (si faltan, pedir a Jordi que los añada; nunca escribir claves en archivos).
- **Ordenador de Jordi** (si tiene Python+FFmpeg): mismos scripts con `.env`.
Claude **mira cada hoja de contacto** y aprueba solo lo que muestra el lugar/concepto narrado:
`mode=fetch`, `args="s007=pexels:123456 s012=wikimedia:File:Xxx.webm@4.5"` → descarga, recorta el tramo estable, 16:9,
fps del proyecto, sin audio, color suave, `assets_manifest.json` y `credits.txt`, y actualiza la escena.
Si no hay clip adecuado: foto con licencia → imagen satelital → material histórico autorizado → animación geográfica →
gráfico original. Nunca detener la producción por un clip; nunca fingir una descarga.

## 5. Control de calidad previo

`python3 -I tools/05_validate.py public/work/<proyecto>` — 0 errores obligatorio (huecos, capas antes de su mención,
recursos o licencias no aprobados, textos provisionales). Resolver también los avisos de ritmo (>6 s sin cambio) y confianza.
Luego bundle y hojas de contacto de prueba:
`rm -rf build && npx remotion bundle src/index.ts --out-dir build --public-dir public`
y un pase rápido a 4 fps y media escala (props con `meta.fps=4`, `--scale=0.5`), unir fotogramas con ffmpeg `tile` y
mirarlos: textos que se pisan, etiquetas ilegibles, mapas al revés (rumbo absurdo), parches desalineados, banderas erróneas.

## 6. Sonido

`python3 -I tools/07_mix.py public/work/<proyecto> [--music ruta.mp3 --music-db -24]` — voz intacta + efectos sintetizados
originales (`public/sfx`, ver lista en `docs/STORYBOARD.md`) + música opcional con licencia, con ducking bajo la voz.
Los efectos solo bajan si hay riesgo de saturar; la voz nunca se procesa.

## 7. Prueba y render

1. Primero un tramo de ~60 s para que Jordi lo apruebe: `python3 -I tools/08_render.py public/work/<p> --only s001,s002,...`
   y montar ese tramo (o renderizar el proyecto con `meta.duration` recortado en una copia).
2. Aprobado: render completo. Velocidad medida: ~0,7 s/fotograma a 1080p60 con 2 CPU (un vídeo de 12 min ≈ 8 h) →
   usar **GitHub Actions** `mode=render machines=16` (rama `gcd-out-<p>` con el MP4 en trozos de 90 MB + md5;
   `cat part_* > final.mp4` y comprobar md5) o render local por escenas en segundo plano (`run_in_background`,
   reanudable: los trozos ya hechos se conservan).
3. El render es por escenas con caché: si se cambia una escena, solo se vuelve a renderizar esa (y la vecina si cambia su transición).
4. Verificar con ffprobe: 1920×1080, 60 fps, nº de fotogramas = duración × fps, H.264 + AAC 48 kHz, Rec.709; mirar
   fotogramas del inicio, medio y final.

## 8. Entrega

En `Escritorio\Geo Documentales\NN - <título>\` (vía `device_commit_files`; ficheros grandes troceados y verificados con md5):
`<título>.mp4`, `subtitulos.srt` (corregidos; quemarlos en el vídeo solo si Jordi lo pide: `meta.burnSubtitles`),
`creditos.txt` (para la descripción), `assets_manifest.json`, `storyboard.json`, `informe_factual.md` (si lo hay).
Guardar de nuevo el motor actualizado como `_motor\gcd_motor.tar.gz` (sin `node_modules`, `build*`, `out`, `cache`, `models`).
Mensaje final breve en español: dónde está, duración/formato, qué incluye y cualquier limitación real (p. ej. escenas sin clip).

## Estructura del motor

- `src/engine/camera.ts` cámara determinista (10 movimientos, vuelo con arco de altitud, proyección a pantalla)
- `src/engine/Earth.tsx` globo Three.js: textura 8K, parches, capas, atmósfera, estrellas, sol, render síncrono por fotograma
- `src/engine/overlay.ts` capas en el terreno · `src/components/Hud.tsx` capas en pantalla · `Transitions.ts`
- `src/Documentary.tsx` composición `GeoDoc` (props `{storyboard}` o `{storyboardPath}`)
- `tools/00…08` pipeline · `tools/assets/` AssetDiscoveryEngine · `tools/geo_helpers.py` · `tools/sfx_synth.py`
- `.github/workflows/geodoc.yml` descubrimiento/descarga/render en la nube · `docs/` estilo, storyboard, licencias
