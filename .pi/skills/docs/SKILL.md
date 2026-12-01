---
name: docs
description: Merge, split, convert, or extract text from PDFs and Office docs.
---

# Document Recipes

- **Read PDF safely:** `pdftotext "file.pdf" - | head -n 150`
- **Merge PDFs:** `pdfunite a.pdf b.pdf merged.pdf` (fallback: `gs -dBATCH -dNOPAUSE -q -sDEVICE=pdfwrite -sOutputFile=merged.pdf a.pdf b.pdf`)
- **Extract pages 1–3:** `pdftk "in.pdf" cat 1-3 output "out.pdf"` (fallback: `qpdf "in.pdf" --pages . 1-3 -- "out.pdf"`)
- **Convert Markdown/DOCX to PDF:** `pandoc "in.md" -o "out.pdf"`
