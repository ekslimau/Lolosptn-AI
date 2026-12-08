#!/usr/bin/env bash
# Membangun demo statis GitHub Pages dari salinan file yang dilacak git.
# Pakai: LOLO_URL=https://lolo-chat.<akun>.workers.dev bash scripts/build-pages.sh <folder-kerja-kosong>
# Hasil ada di <folder-kerja>/out. Repo asli tidak diubah.
set -euo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd)
dest=${1:?"beri folder kerja di luar repo"}
mkdir -p "$dest"
dest=$(cd "$dest" && pwd)
case "$dest/" in "$repo"/*) echo "folder kerja harus di luar repo" >&2; exit 1 ;; esac

cd "$repo"
git ls-files -z --cached --others --exclude-standard | tar --null -T - -cf - | tar -xf - -C "$dest"
cd "$dest"
rm -rf .next out
[ -d node_modules ] || npm ci
node scripts/pages-patch.mjs
npm run build

# Build di Windows tidak menulis nama prefetch ini, sehingga browser mendapat 404
find out -path '*/__next.*/*' -name '*.txt' | while read -r f; do
  base=${f%%/__next.*}
  rest=${f#"$base"/}
  cp "$f" "$base/${rest//\//.}"
done
touch out/.nojekyll

if grep -rqE 'AIza[0-9A-Za-z_-]{20,}' out; then echo "ADA API KEY DI HASIL BUILD" >&2; exit 1; fi
echo "selesai: $dest/out"
