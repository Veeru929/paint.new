#!/bin/bash
cd "$(dirname "$0")/.."
npx tsc -b --pretty "$@"
echo "tsc exit: $?"
