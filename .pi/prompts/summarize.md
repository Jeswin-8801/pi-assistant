Extract the first 150 lines of text from `$1` in one bash call (use `pdftotext "$1" - 2>/dev/null || pandoc "$1" -t plain 2>/dev/null || cat "$1"` piped to `head -n 150`).
Summarize in 4 concise bullets plus any key dates or action items.
