#!/bin/sh
# Build a clean dist/ with versioned asset URLs (so browsers never mix old and new files), then deploy.
set -e
cd "$(dirname "$0")"
V=$(date +%Y%m%d%H%M%S)
find . -name '._*' -delete
rm -rf dist && mkdir dist && cp -R index.html _headers css js assets vendor dist/
find dist -name '._*' -delete
sed -i '' "s|css/style.css\"|css/style.css?v=$V\"|; s|js/main.js\"|js/main.js?v=$V\"|; s|vendor/lenis.min.js\"|vendor/lenis.min.js?v=$V\"|" dist/index.html
for f in dist/js/*.js; do sed -i '' -E "s#from '\./([a-z]+)\.js'#from './\1.js?v=$V'#g" "$f"; done
npx -y wrangler@4 pages deploy dist --project-name fayaazwedsmahreen --branch main --commit-dirty=true
echo "version $V"
