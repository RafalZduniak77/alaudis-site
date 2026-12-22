#!/bin/zsh -f
set -u
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd -- "${0:A:h}" || exit 1
print 'ALAUDIS • Przygotowanie lokalnych materiałów. Bez publikacji i zmian w Sanity.'
node scripts/prepare-media.mjs "$@"
wynik=$?
if [[ -t 0 && $# == 0 ]]; then
  read -r '?Naciśnij Enter, aby zamknąć okno.'
fi
exit "$wynik"
