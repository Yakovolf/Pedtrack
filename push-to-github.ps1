$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/Yakovolf/Pedtrack.git"

Write-Host "Preparing to upload Pediatric Oncology Case Tracker to: $RepoUrl"

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host "Git is not installed. Install Git first: https://git-scm.com/downloads"
  exit 1
}

if (-not (Test-Path ".git")) {
  git init
}

git branch -M main

$hasOrigin = $false
try {
  git remote get-url origin | Out-Null
  $hasOrigin = $true
} catch {
  $hasOrigin = $false
}

if ($hasOrigin) {
  git remote set-url origin $RepoUrl
} else {
  git remote add origin $RepoUrl
}

git add .

$diff = git diff --cached --name-only
if ($diff) {
  git commit -m "Initial Pediatric Oncology Case Tracker MVP"
} else {
  Write-Host "No changes to commit."
}

Write-Host "Pushing to GitHub. Your browser or terminal may ask you to sign in to GitHub."
git push -u origin main

Write-Host "Done. Open: https://github.com/Yakovolf/Pedtrack"
