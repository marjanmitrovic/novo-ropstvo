#!/usr/bin/env bash
# Pokreni iz korena projekta pomoću ImageMagick 7 sa podrškom za WebP.
set -euo pipefail

mkdir -p images/webp/{galerija,plankova-suza}

webp() {
  local source="$1" destination="$2" quality="$3"
  shift 3
  magick "$source" -auto-orient "$@" -strip -define webp:method=5 \
    -quality "$quality" "$destination.webp"
}

# Korice u zaglavlju, na karticama i na ekranima veće gustine.
for cover in images/Cover.png images/cover-{en,cz}.png images/cover-*.jpg; do
  name=$(basename "${cover%.*}")
  for width in 320 480 640; do
    webp "$cover" "images/webp/$name-$width" 84 -resize "${width}x>"
  done
  case "$name" in
    Cover|cover-en|cover-cz)
      webp "$cover" "images/webp/$name-96" 84 -resize '96x>' ;;
    cover-plankova-suza|cover-lidice-cz)
      webp "$cover" "images/webp/$name-960" 84 -resize '960x>' ;;
  esac
done
magick images/Cover.png -thumbnail 32x32 -background none -gravity center \
  -extent 32x32 -strip images/favicon.png
webp images/autor.jpg images/webp/autor 86

# Uvećani prikazi zadržavaju rezoluciju izvornika. Sličice služe samo za mrežu.
for image in images/skica*.png images/plankova-suza/*.png; do
  folder=galerija
  width=400
  if [[ "$image" == images/plankova-suza/* ]]; then
    folder=plankova-suza
    width=544
  fi
  dest="images/webp/$folder/$(basename "${image%.*}")"
  webp "$image" "$dest-thumb" 76 -resize "${width}x>"
  webp "$image" "$dest" 86
done
