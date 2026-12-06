#!/bin/sh
# Downloads the USDA SR28 nutrient table (public domain) from npm into tools/recipe-pool/.cache.
# npm is used because the USDA site is often unreachable from sandboxes.
set -e
cd "$(dirname "$0")"
mkdir -p .cache && cd .cache
npm pack fda-nutrient-database@1.0.2 >/dev/null
tar xzf fda-nutrient-database-1.0.2.tgz
echo "USDA data ready: tools/recipe-pool/.cache/package/data/ABBREV.txt"
