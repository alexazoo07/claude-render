#!/usr/bin/env bash
# Descarga (si faltan) los datos de dominio público: Natural Earth (GitHub) y Blue Marble (NASA, copia en GitHub).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p data/ne data/tex
B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
for f in ne_10m_admin_0_countries ne_50m_admin_0_countries ne_10m_populated_places ne_10m_rivers_lake_centerlines \
         ne_10m_geography_regions_polys ne_10m_geography_regions_points ne_10m_geography_marine_polys ne_10m_lakes \
         ne_50m_land ne_10m_land; do
  [ -s data/ne/$f.geojson ] || curl -sSfL -o data/ne/$f.geojson $B/$f.geojson
done
[ -s data/tex/bluemarble_src.jpg ] || curl -sSfL -o data/tex/bluemarble_src.jpg https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-blue-marble.jpg
echo "datos OK"
