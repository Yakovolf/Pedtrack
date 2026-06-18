#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/Yakovolf/Pedtrack.git"

echo "Preparing to upload Pediatric Oncology Case Tracker to: $REPO_URL"

if ! command -v git >/dev/null 2>&1; then
  echo "Git is not installed. Install Git first: https://git-scm.com/downloads"
  exit 1
fi

if [ ! -d ".git" ]; then
  git init
fi

git branch -M main

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

git add .

if git diff --cached --quiet; then
  echo "No changes to commit."
else
  git commit -m "Initial Pediatric Oncology Case Tracker MVP"
fi

echo "Pushing to GitHub. Your browser or terminal may ask you to sign in to GitHub."
git push -u origin main

echo "Done. Open: https://github.com/Yakovolf/Pedtrack"
