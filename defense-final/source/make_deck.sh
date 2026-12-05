#!/usr/bin/env bash
# Build the deck, add Morph to slides 5, 10, 12, validate, export PDF.
set -euo pipefail
cd "$(dirname "$0")"
: "${PPTX_SKILL:?set PPTX_SKILL to the pptx skill directory}"
OUT=../out
mkdir -p $OUT
node build.js $OUT/stage.pptx
python3 add_morph.py $OUT/stage.pptx $OUT/ECommerce_Automation_Defense_Final_AR.pptx 5 10 12
rm -f $OUT/stage.pptx
python3 "$PPTX_SKILL/scripts/office/validate.py" $OUT/ECommerce_Automation_Defense_Final_AR.pptx
(cd $OUT && timeout 180 python3 "$PPTX_SKILL/scripts/office/soffice.py" --headless --convert-to pdf ECommerce_Automation_Defense_Final_AR.pptx >/dev/null)
