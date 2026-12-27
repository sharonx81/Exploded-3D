#!/bin/bash
# run once after cloning: installs the build tools and fills page/ from the site files at the root of the repository.
# running it again replaces what is in page/ (except index.html) with the site's files, so publish your changes first.
set -e; cd "$(dirname "$0")"
npm install --no-fund --no-audit
for f in app.js viewer.js care.js laser.js meshopt.js style.css printers.json preview.jpg data fonts thumbs; do rm -rf "./page/$f"; cp -r "../$f" "./page/$f"; done
mkdir -p out/shots; echo "ready: node engine/build.mjs a1mini --qa"
