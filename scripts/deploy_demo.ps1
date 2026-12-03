# Deploy demo ke Vercel. Jalankan dari mana saja; sudah harus `vercel login`.
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

function Assert-Ok { if ($LASTEXITCODE -ne 0) { throw "Perintah Vercel gagal (exit $LASTEXITCODE)." } }

cmd /c "npx vercel project add lolosptn-demo 2>&1" | Out-Null  # gagal bila sudah ada
npx vercel link --yes --project lolosptn-demo; Assert-Ok

$vars = @{}
foreach ($line in Get-Content .env.local) {
  if ($line -match '^\s*([A-Z_]+)\s*=\s*(.*?)\s*$') { $vars[$Matches[1]] = $Matches[2].Trim('"', "'") }
}
foreach ($name in "ACCESS_CODES", "ACCESS_CODE_MAX_USES", "IP_HASH_SALT") {
  if (-not $vars[$name]) { throw "$name kosong di .env.local" }
  npx vercel env add $name --environment production --value $vars[$name] --sensitive --force --yes; Assert-Ok
}

$envList = (cmd /c "npx vercel env ls -e production 2>&1") -join "`n"
if ($envList -notmatch "KV_REST_API_URL|UPSTASH_REDIS_REST_URL") {
  # Interaktif: pilih paket Free dan setujui syarat Upstash.
  npx vercel integration add upstash/upstash-kv --environment production --no-env-pull; Assert-Ok
  $envList = (cmd /c "npx vercel env ls -e production 2>&1") -join "`n"
  if ($envList -notmatch "KV_REST_API_URL|UPSTASH_REDIS_REST_URL") { throw "Env Upstash belum ada. Selesaikan pembuatan database lalu jalankan lagi." }
}

npx vercel deploy --prod; Assert-Ok
