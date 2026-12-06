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
# Same, cropped first (x y w h, in original pixels): drops the browser toolbar from a capture.
makecrop() { # project file "x y w h" width...
  p=$1; f=$2; c=$3; shift 3
  mkdir -p "$(dirname "$p/opt/$f")"
  for w in "$@"; do cwebp -quiet -q $q -crop $c -resize "$w" 0 "$p/$f" -o "$p/opt/${f%.*}-$w.webp"; done
}
# Featured (landscape frames: 720 and 1440 wide). Fight Zone captures (2026-12-04) include the
# browser's address bar and extensions: the top 94 px are cropped off.
makecrop fight-zone home.png "0 94 3005 1602" 720 1440
makecrop fight-zone dashboard.png "0 94 3009 1607" 720 1440
makecrop fight-zone ai-quotes.png "0 94 3010 1609" 720 1440
make farmy pres.jpeg 720 1440
make farmy preview.png 400 800 1240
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
# Certificates (public/assets/certifications/opt/<name>-<width>.webp): 640 for cards, 1280 for
# the detail dialog. The originals stay untouched and are what "View certificate" opens.
cd ../assets/certifications
for f in *.png *.jpeg; do
  mkdir -p opt
  for w in 640 1280; do cwebp -quiet -q $q -resize "$w" 0 "$f" -o "opt/${f%.*}-$w.webp"; done
done
# Hero phone portrait (public/assets/nesrine-pro.jpeg): a 4:5 head-and-shoulders crop for Overview
# (160/320 wide, 1x/2x) and a square face crop for the compact header avatar (40/80).
cd ../assets && mkdir -p opt
cwebp -quiet -q 82 -crop 193 150 700 875 -resize 160 0 nesrine-pro.jpeg -o opt/nesrine-pro-160.webp
cwebp -quiet -q 82 -crop 193 150 700 875 -resize 320 0 nesrine-pro.jpeg -o opt/nesrine-pro-320.webp
cwebp -quiet -q 82 -crop 180 130 720 720 -resize 40 0 nesrine-pro.jpeg -o opt/nesrine-avatar-40.webp
cwebp -quiet -q 82 -crop 180 130 720 720 -resize 80 0 nesrine-pro.jpeg -o opt/nesrine-avatar-80.webp
