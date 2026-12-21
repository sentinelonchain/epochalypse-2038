# Epochalypse ($2038)

> Y2K was the trailer.

A one-page scroll story about the Year 2038 problem: signed 32-bit Unix time tops out at
`2147483647` (2038-01-19T03:14:07Z). One second later an affected system can wrap to
`-2147483648`, which reads as 1901-12-13T20:45:52Z.

A meme project. Not financial advice. There is no token, wallet, contract or buy button here.

Live: https://sentinelonchain.github.io/epochalypse-2038/

## What's in it

| Path | What it is |
| --- | --- |
| `index.html` | The whole page. Readable with JavaScript off. |
| `assets/style.css` | Styles, including the CSS-built beige computer. |
| `assets/app.js` | Countdown, simulator, chapter index, boot loader, optional sound. No tracking, cookies or storage. |
| `assets/fonts/` | Self-hosted JetBrains Mono and Crimson Pro Italic, both SIL Open Font License (licence files included). |
| `assets/og.png`, `favicon.svg`, `apple-touch-icon.png` | Social preview and icons. |
| `experiments/` | The three "Will it survive?" tests: scripts and raw output. |

## Run locally

Any static file server works. With Python 3:

```bash
python3 -m http.server 8038
```

Then open http://localhost:8038/.

Test hook: `?now=2038-01-19T03:14:05Z` shifts the page's idea of "now" so you can watch the
countdown reach zero. It only changes what the page displays.

## Re-run the experiments

Run these only on a machine you own. Never on production.

```bash
./experiments/c-int32/run.sh
```

```bash
MYSQL_HOME_DIR=/path/to/unpacked/mysql-8.4.x ./experiments/mysql-timestamp/run.sh
```

The MySQL script starts a throwaway server with no TCP port, runs `boundary.sql`, writes
`output.txt`, then shuts the server down and deletes its data directory.

For the JavaScript test, serve the repo and open `experiments/js-int32/run.html`, or run
`node experiments/js-int32/int32.js`.

Each `output.txt` is the raw capture from the recorded run, with the run date, tool version and
host at the top. If you re-run, your output replaces it.

## Deploy (GitHub Pages)

1. Push this folder to a public GitHub repository.
2. Settings → Pages → Build and deployment → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Wait for the Pages build, then open `https://<user>.github.io/<repo>/`.

With the GitHub CLI the same thing is:

```bash
gh repo create <repo> --public --source . --push
```

```bash
gh api -X POST repos/<user>/<repo>/pages -f "source[branch]=main" -f "source[path]=/"
```

If you fork or rename, update the absolute URLs in `index.html` (`og:image`, `og:url`, `canonical`)
and the GitHub link in the footer.

## Licences

Code: MIT. Fonts: SIL Open Font License 1.1, see `assets/fonts/*-OFL.txt`.
