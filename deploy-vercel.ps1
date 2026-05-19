$ErrorActionPreference = "Stop"

if (-not $env:VERCEL_TOKEN) {
  throw "Set VERCEL_TOKEN first. Example: `$env:VERCEL_TOKEN='your_new_vercel_token'"
}

npx vercel --prod --yes --token $env:VERCEL_TOKEN

