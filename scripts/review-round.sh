#!/usr/bin/env bash
# Sends the current rendered /privacy text to the clinic-reader Codex agent and prints its verdict.
S=/tmp/claude-1000/-home-arch-Desktop-code-ophi/0ef1ea3b-0875-4ded-a0ad-43adbe97e95a/scratchpad
python3 -I "$(dirname "$0")/privacy-text.py" > "$S/page.txt"
PROMPT="The startup revised its privacy policy. Read it as a careful, legally literate person advising a dental clinic. Question: would you tell a person that they can trust this startup with their clinic's patient information? Answer yes or no first, then list exactly what is missing from the page itself. Answer only from the page below, no files or commands.

--- PAGE START ---
$(cat "$S/page.txt")
--- PAGE END ---"
herdr agent prompt clinic-reader "$PROMPT" --wait --timeout 240000 >/dev/null 2>&1
herdr agent read clinic-reader --source recent-unwrapped --lines 40 | grep -v -E "Hook failed|plugin contents|PAGE (START|END)" | sed -n '/^• [A-Z]/,$p'
