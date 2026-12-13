# Notes for Claude

- After committing changes, always push them directly to `master` as well (this deploys the site). No need to ask first.
- The server only serves the files listed in `files` in `server.js` (plus `404.html` for unknown paths), so keep pages self-contained (inline CSS/JS) or add new files to that list.
