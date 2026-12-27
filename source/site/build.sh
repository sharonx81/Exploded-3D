#!/bin/bash
# static copy of page/ for ordinary hosting. usage: build.sh <base url ending in /> <out dir (new)>
set -e
B=$1; O=$2; H=$(cd "$(dirname "$0")/.." && pwd)
[ -n "$B" ] && [ -n "$O" ] && [ ! -e "$O" ] || { echo "need a base url and a new out dir"; exit 1; }
mkdir -p "$O"; cp -r "$H/page/." "$O/"; touch "$O/.nojekyll"
B="$B" O="$O" node -e '
const fs=require("fs"),{B,O}=process.env,f=O+"/index.html";let h=fs.readFileSync(f,"utf8");
const d="33 מדפסות תלת-ממד של Bambu Lab ו-Prusa, מתפרקות עד הבורג האחרון, נבנות מחדש ונחתכות בלייזר.";
const t=`<meta name="description" content="${d}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Exploded 3D">
<meta property="og:title" content="Exploded 3D">
<meta property="og:description" content="${d}">
<meta property="og:locale" content="he_IL">
<meta property="og:url" content="${B}">
<meta property="og:image" content="${B}preview.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="הלוגו של Exploded 3D">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="icon.png">
<link rel="apple-touch-icon" href="icon.png">`;
const n=h.replace(/<link rel="artifact-thumbnail"[^>]*>\n<meta name="claude:search"[^>]*>/,()=>t);
if(n===h||/claude|artifact/i.test(n))throw"head not replaced";fs.writeFileSync(f,n)'
cp "$H/brand/icon.png" "$O/icon.png"
