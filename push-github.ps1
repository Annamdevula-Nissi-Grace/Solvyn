$ErrorActionPreference = "Stop"

param(
  [string]$Branch = "main",
  [string]$CommitMessage = "Refactor Solvyn into scalable Vite + React architecture"
)

$repoUrl = "https://github.com/Annamdevula-Nissi-Grace/Solvyn.git"

if (-not (Test-Path ".git")) {
  git init
}

git add .
git commit -m $CommitMessage

$hasOrigin = git remote | Select-String -Pattern "^origin$" -Quiet
if (-not $hasOrigin) {
  git remote add origin $repoUrl
} else {
  git remote set-url origin $repoUrl
}

git branch -M $Branch
git push -u origin $Branch

