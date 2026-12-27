#!/bin/sh
set -eu
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)"
git fetch origin main gh-pages
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
npm run check
tree=$(
  for file in index.html site.css site.js mark.svg tenra.js tenra.mjs tenra.d.mts LICENSE .nojekyll; do
    printf '100644 blob %s\t%s\n' "$(git hash-object -w "_site/$file")" "$file"
  done | git mktree
)
if test "$tree" = "$(git rev-parse 'origin/gh-pages^{tree}')"; then
  echo "Documentation already matches gh-pages"
  exit 0
fi
deploy=$(git commit-tree "$tree" -p origin/gh-pages -m "Publish documentation for $(git rev-parse --short HEAD)" -m "npm run check passed before deployment.")
git push origin "${deploy}:refs/heads/gh-pages"
test "$(git ls-remote origin refs/heads/gh-pages | cut -f1)" = "$deploy"
