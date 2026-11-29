# Dirección artística — Geo Cinematic Documentary

Estilo propio inspirado en técnicas de documentales geográficos largos y en shorts de geografía.
No se copian escenas, logotipos, tipografías de marca ni identidades de otros canales.

## Lo que se midió en las referencias (noviembre 2026)

| Referencia | Medición |
|---|---|
| Documental largo (17:14, 1080p60) | 171 cortes duros → plano medio de 6,0 s, **mediana 2,9 s**; los planos de mapa con cámara en movimiento duran 8-20 s sin corte porque la cámara nunca se detiene. |
| | Mapa satélite real con **océano muy oscuro** (casi negro azulado), tierra con color natural, cámara casi siempre **inclinada 30-55°** y con el horizonte curvo visible en planos amplios. |
| | Recursos: costas resaltadas con **neón amarillo/verde** muy brillante, corrientes marinas con **línea discontinua cian luminosa** y texto curvado sobre la ruta, territorios rellenos con **degradado verde-amarillo**, **rectángulos blancos redondeados en perspectiva** que encuadran una zona, **banderas que rellenan la silueta** del país con borde blanco o neón y efecto de losa elevada, **chinchetas rojas** con nombres de ciudad en mayúsculas apoyados en el suelo, **fotos con marco** (blanco/naranja) flotando sobre el mapa con línea a su punto. |
| | Vídeo real a pantalla completa o en **tarjeta enmarcada sobre fondo de cuadrícula**; diagramas explicativos planos (aire frío/cálido) para conceptos físicos. |
| Short Argentina (1:00, vertical 25 fps) | Cambio visual **cada 2 s**; país relleno de **rojo oscuro con brillo interior**, chips de dato (población, densidad) en etiquetas pequeñas, comparación con otros países sobre fondo de cuadrícula de color, iconos (sol, lluvia, personas) apareciendo sobre el mapa, mapa físico con relieve suave y océano turquesa. |
| Vídeo de YouTube indicado (MHa9tipdgok) | **No se pudo analizar**: el entorno no tiene acceso a YouTube. Se trabajó solo con los dos archivos adjuntos. |

## Traducción a nuestro estilo

- **Globo 3D real** (Three.js): del espacio al país sin cortes; atmósfera azulada, estrellas, sombreado solar suave a escala global.
- **Océano azul oscuro/petróleo por profundidad** (batimetría real) + plataforma continental algo más clara.
- **Relieve real** (sombreado multidireccional + oclusión simulada) sobre color satelital NASA.
- Inclinación por defecto 30-50°; vistas cenitales solo para comparar formas/superficies.
- Semántica cromática fija (`src/engine/palette.ts`): amarillo = dato clave/costa/zona; verde luminoso = rutas/territorio destacado; rojo = conflicto/contraste/zona muerta; cian = agua fría/corrientes; azul = ríos; blanco = fronteras y texto.
- Texto en el suelo (Montserrat 800, mayúsculas, espaciado amplio, sombra) para lugares; cifras grandes en Barlow Condensed 800 amarillo; texto secundario en Inter.
- Nada de párrafos: como máximo 2-3 rótulos a la vez.

## Ritmo

- Cambio visual significativo cada **3-6 s** (cámara, capa nueva, cifra, foto, cambio de perspectiva).
- Escenas de 5-12 s; planos de cámara largos permitidos si el movimiento cuenta algo.
- Primeros 30 s: acercamiento desde el espacio, lugares reconocibles, primera cifra fuerte, la pregunta central en pantalla cuando se pronuncia. Sin intro de logo.
- Variar: global ↔ regional ↔ primer plano, cenital ↔ inclinado, mapa ↔ vídeo real ↔ gráfico.
- Transiciones 0,25-0,8 s; los grandes viajes de cámara son la transición.

## Reparto orientativo

65 % mapas y animaciones, 25 % vídeo real, 10 % fotos/gráficos/documentos — adaptable al tema.
