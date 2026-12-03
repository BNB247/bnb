#!/usr/bin/env bash
# পড়ার উপযোগী সোর্স (_src/) থেকে ছোট (minified) ফাইল assets/ এ তৈরি করে — পেজস্পিড ও লোডিং দ্রুত করতে।
# CSS/JS বদলাতে হলে _src/ এর ফাইল এডিট করুন, তারপর চালান:   bash _tools/build_assets.sh
# (দরকার: Node.js — esbuild নিজে নিজে npx দিয়ে নামে)
set -euo pipefail
cd "$(dirname "$0")/.."
ES="npx --yes esbuild"
for f in app bnb-core i18n early install-bar; do
  $ES "_src/js/$f.js" --minify --charset=utf8 --legal-comments=none --outfile="assets/js/$f.js" --log-level=warning
done
$ES "_src/css/style.css" --minify --charset=utf8 --legal-comments=none --outfile="assets/css/style.css" --log-level=warning
echo "done"
