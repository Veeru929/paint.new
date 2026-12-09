#!/bin/bash
cd "$(dirname "$0")/.."
echo "=== working tree ==="
git status -s
echo "=== diff stats ==="
git diff --stat
echo "=== tsc ==="
npx tsc -b --pretty
echo "tsc exit: $?"
echo "=== tabs include ==="
grep -n "workspace-tabs" src/App.tsx
