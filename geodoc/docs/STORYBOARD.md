# storyboard.json — guía de escritura

Tipos completos en `src/types.ts`. Tiempos en **segundos absolutos de la narración**; el mismo
storyboard sirve para 60 y 30 fps.

## Reglas
1. Escenas contiguas: `s[i].end == s[i+1].start`, la primera empieza en 0 y la última acaba en `meta.duration`.
2. Cada capa aparece en el **segundo de la palabra** que la menciona (`analysis.json → words/entities`), nunca antes.
3. La cámara llega al lugar ±0,5 s alrededor de la mención: empieza el vuelo 1-1,6 s antes (`camera.t0`).
4. Ninguna revelación antes de tiempo: la respuesta, la cifra o el lugar sorpresa solo cuando se dicen.
5. Todo dato en pantalla sale de la narración o de una fuente verificable listada en `sources`.
6. `confidence.factual/visual` (0-1) honesto; < 0,6 exige revisión o alternativa.
7. Para que una capa siga en las escenas siguientes ponle `out` (segundo en que desaparece) más allá del final de su escena;
   el motor la arrastra sin parpadeo. Repetirla al inicio de la escena siguiente también funciona: se fusiona con la anterior.
8. La cámara es continua por construcción (sin saltos entre escenas) y nunca se congela; los movimientos principales duran 1,6-2,5 s.

## Cámara (`camera.move`)

| Movimiento | Uso | Notas |
|---|---|---|
| `earthApproach` | apertura: del espacio a la región | `to` con `pitch` final 30-45 |
| `globalReveal` | de lo local al contexto mundial | alt final 8.000-24.000 |
| `flyTo` | país → país | arco de altitud automático según distancia |
| `orbit` | explicación sobre una región | `orbitDeg` 8-20 |
| `terrainFlyover` | cordilleras, desiertos, costas | `from`/`to` alt 200-600, pitch 55-62; rumbo coherente (mar a un lado fijo) |
| `focusZoom` | acercarse a ciudad/punto | alt 60-500 |
| `comparativePullback` | alejarse para meter un segundo país | encuadre con `geo_helpers.py fit` |
| `routeTracking` | seguir una ruta | `route` = lista de puntos (p. ej. `geo_helpers.py coast`) |
| `slowDrift` | explicación larga sobre el mismo encuadre | casi imperceptible |
| `perspectiveShift` | cenital ↔ inclinada | cambia `pitch`/`bearing` |
| `hold` | (evitar) | aun así se acerca un 4 % |

Altitudes de referencia: globo 20.000-26.000 km · continente 7.000-10.000 · país grande 2.500-4.500 · región 800-1.800 · ciudad 60-400.

## Capas en el terreno (lienzo proyectado sobre el globo)
`border` (trazado progresivo, brillo, pulso) · `fill` (barrido/fundido, conserva textura) · `flag` (dentro de la silueta, losa elevada) ·
`route` (curva, discontinua animada, flecha, etiqueta curvada) · `coast` (tramo de costa en neón) · `river` (por nombre Natural Earth) ·
`region` (desiertos/cordilleras por nombre Natural Earth o polígono) · `marker` (punto/pulso + nombre en el suelo) ·
`label` (texto en el suelo, `rotate`) · `frame` (rectángulo redondeado en perspectiva) · `heat` (densidad/calor) · `distance` (línea + km calculados).

## Capas de pantalla (HUD)
`stat` (contador) · `bars` (barras con banderas) · `compare` (siluetas a la MISMA escala, proyección de áreas iguales) ·
`timeline` · `chapter` (título de capítulo/pregunta) · `photo` (foto enmarcada unida a su punto) · `label` con `onMap:false` · `source`.

## Vídeo real
`type: "footage"` + `media` (lo rellena `tools/assets/fetch.py`). `caption` solo si el clip muestra ESE lugar
(`generic: true` en el manifiesto ⇒ sin rótulo de lugar). `media.framed: true` = tarjeta sobre el mapa.

## Transiciones (`transitionIn`)
`continuous` (la cámara hace de transición) · `cut` · `dissolve` · `zoomThrough` (mapa→vídeo) · `whip` · `blur` · `mask` · `clouds` · `timeWarp` (histórico).
0,25-0,8 s salvo grandes movimientos geográficos.

## Efectos de sonido (`sfx`)
`whoosh`, `whoosh_long`, `whoosh_short`, `swish_soft` (cámara) · `pop`, `tick` (marcadores/etiquetas) · `tick_count` (contadores) ·
`draw_line` (rutas/fronteras) · `map_reveal`, `shimmer` (revelaciones) · `riser` (antes de una pregunta/revelación) ·
`impact_soft`, `impact_deep`, `sub_drop` (cifra fuerte, cambio de capítulo) · `paper`, `camera_shutter` (fotos/documentos).
Ganancia 0,25-0,55; nunca tapar la voz.
