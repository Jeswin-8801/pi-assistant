# Rules

- Never `cat` or `read` large files, logs, or binary data directly. Use `head`, `tail`, `grep`, or `wc -l` first.
- Before moving, renaming, or deleting files, print a dry-run summary and ask for confirmation.
- Never dump full directory trees; limit depth (`find . -maxdepth 2`).
- Default output format: bullet points, max 5 lines unless asked for detail.
