# Bookmark Facebook Pages

Search and bookmark Facebook Pages using the Graph API. No server-side code; uses JSONP fallback and `localStorage` to store bookmarked places. Originally built as a job interview assignment.

## Live demo (GitHub Pages)

Demo URL after Pages is enabled: https://ashokrao1.github.io/bookmark/

A `gh-pages` branch is already prepared. To switch Pages on (one-time, repo owner):
Settings -> Pages -> Deploy from a branch -> `gh-pages` / `/ (root)` -> Save.
Settings link: https://github.com/ashokrao1/bookmark/settings/pages

## Run / test

No build step. Open `index.html` (redirects to the app), or serve the folder:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Setup: your own Facebook token required

Search will not work until you set your own Facebook Graph API access token.
In `bookmarkfb/WebContent/js/app.js`, replace the placeholder:

```js
YOUR_FACEBOOK_ACCESS_TOKEN
```

with a token you generate yourself. Never commit a real token to this repo.

## Security fixes (Dec 2026)

- **Removed a hardcoded Facebook access token** that was committed in the original code; replaced with the placeholder above.
- **Action for the owner:** the old token still exists in git history — revoke/rotate it in Facebook's developer settings. Removing it from the latest code does not invalidate it.
- Facebook API data is escaped before rendering (XSS fix).
- URLs are validated to `http:`/`https:` only, search query/id are `encodeURIComponent`-encoded, external links use `rel="noopener"`.

## Limitations

- Very old assignment code; the Graph API, JSONP approach and token flow have changed since — expect to adapt it before real use.
- Bookmarks live only in the browser's `localStorage`.
