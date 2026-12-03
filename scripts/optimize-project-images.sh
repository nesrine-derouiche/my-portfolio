#!/bin/sh
# WebP derivatives of the owner's project images (public/projects/<project>/<file>), written to
# public/projects/<project>/opt/<name>-<width>.webp. The originals are never modified.
# Needs cwebp (libwebp, BSD licence): brew install webp. Re-run after replacing an image.
set -e
cd "$(dirname "$0")/../public/projects"
q=78
make() { # project file width...
  p=$1; f=$2; shift 2
  mkdir -p "$(dirname "$p/opt/$f")"
  for w in "$@"; do cwebp -quiet -q $q -resize "$w" 0 "$p/$f" -o "$p/opt/${f%.*}-$w.webp"; done
}
# Featured (landscape frames: 720 and 1440 wide; Fight Zone originals are 800 wide)
make fight-zone home.jpg 800
make fight-zone dashboard.jpg 800
make fight-zone admin.jpg 800
make farmy pres.jpeg 720 1440
make farmy preview.png 400 800
make farmy dashboard-login.png 720 1440
make anops home.png 720 1440
make anops apps.png 720 1440
make anops finance.png 720 1440
# More work previews (card box 360x260, inline thumbnails smaller)
make tachelik home.png 160 320
make econet home.png 360 720
make hireup home.png 360 720
make star-internship app-acceuil.png 160 320
make steg-internship screenshots/app/home-screen.png 160 320
make tunisie-telecom-eshop admin.png 360 720
