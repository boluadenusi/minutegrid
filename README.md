# Minute Grid

Which minutes of the match has a footballer scored in? Minute Grid shows every
current top-5 league player's goals on a 90-minute clock, so you can see which
players have scored in every minute and which minutes they have never scored in.

## What's on the site

- **Home (`/`):** players who have scored in all 90 minutes, players one to five
  minutes away, gaps closed this month, and a league and club explorer.
- **Player page (`/player/[id]`):** the minutes 1 to 90 drawn as chains of
  consecutive scored minutes. Gaps are dashed. Select a minute to see its goals
  and highlight its chain, and click anywhere else to deselect. Extra-time goals
  (after minute 90) are listed separately. **Share** copies a link to the
  player, or to the selected minute (`?minute=34`), and opens the share menu on
  phones. Link previews use the player's chain image (`/player/[id]/chain-image`).
- **Compare (`/compare?a=…&b=…`):** two players side by side, minute by minute.
- **Coverage (`/coverage`):** the competitions counted and where their data comes from.

Search for a player from the search box or with Cmd+K (Ctrl+K on Windows and
Linux). Searching on a player page switches the page to the chosen player.

### What counts

Goals from the last 10 years in:

- the Premier League, LaLiga, Serie A, Bundesliga and Ligue 1;
- their domestic cups and super cups: FA Cup, EFL/Carabao Cup, Community Shield,
  Copa del Rey, Supercopa, DFB-Pokal, DFL-Supercup, Coppa Italia, Supercoppa,
  Coupe de France, Coupe de la Ligue (until 2020) and Trophée des Champions;
- the Champions League, Europa League, Conference League and UEFA Super Cup,
  without qualifying rounds.

The list lives in `scripts/scope.py`. Minutes 45 and 90 include added time.

## Running it

Needs Node 22 or later.

```
npm install
npm run dev
```

Then open http://localhost:3000. The site reads the JSON already committed in
`data/`, so it runs without the Python pipeline.

## Data

- **History:** Transfermarkt up to its last day (2026-07-06), read from the
  snapshot in `data/base/`. For the cups and super cups, each season uses
  whichever of Transfermarkt and ESPN has more goals. The EFL Cup, Coupe de
  France and Coupe de la Ligue come from ESPN only, because Transfermarkt lacks
  them. Sources are never mixed within one competition-season.
- **Live:** ESPN's public feed, for everything after Transfermarkt's last day.
- **Players:** only players in a current ESPN squad of a top-5 league club.
  They are matched to Transfermarkt by date of birth and name, then by club and
  name, then by goals. Players Transfermarkt doesn't know get an ESPN-only page.
  Unmatched players are listed in `data/espn/review.csv` and not shown.
- **Photos and logos:** `data/images.json`, collected from PitchAPI. PitchAPI is
  retired (its scripts are in git history), so these no longer update.

### Automatic updates

`.github/workflows/update-data.yml` runs every 3 hours on GitHub. It fetches the
last few days of goals from ESPN (and the squads once a day), rebuilds `data/`,
runs the tests, and commits the changes only if they pass. A host connected to
the repository, such as Vercel, redeploys on that commit. To run it now, use
**Run workflow** in the Actions tab.

### Building the data from scratch

Only needed once, on your own computer, before the first push:

```
pip install -r scripts/requirements.txt
python scripts/make_tm_snapshot.py      # needs ../footy-pipeline; writes data/base/
python scripts/espn_sync.py --backfill  # 10 years of cups, recent league seasons, squads
python scripts/espn_sync.py --report    # coverage per competition and season
python scripts/prep.py
```

Commit `data/`, including `data/base/` and `data/espn/`. `data/espn_cache/` is
git-ignored. The backfill can be rerun safely: finished seasons are skipped.

`next.config.ts` keeps the pipeline's own files out of the deployed server
bundle. `next build` still warns that `data/` holds many files; that is expected.

## Tests

```
npm test                              # chains, compare, search, theme, …
python -m unittest discover -s tests  # data pipeline and boards
```

`tests/theme.test.mjs` checks colour contrast, simulated colour-vision
deficiencies and share-image font support.

`tests/player-chain-page.test.mjs` checks the server-rendered player page and is
skipped unless a server is running:

```
npm run build
npm run start -- -p 3011
TEST_BASE_URL=http://localhost:3011 npm test
```

## Theme

The theme is [Pixel Arcade](https://palletism.art/collections/pixel-arcade):
midnight, arcade red, coin blue and screen white, with Jersey 15 and Rubik. No
pack imagery is used. Colours, derived shades, Tailwind colour mappings, fonts
and share-image font names are in `app/theme.css`. Fonts are self-hosted with
`next/font/local`, with their SIL Open Font Licenses in `app/fonts/`.

To switch to [Halftone Press](https://palletism.art/collections/halftone-press)
or [Graphite Sketch](https://palletism.art/collections/graphite-sketch),
uncomment its `:root` block at the end of `app/theme.css`, leave the other one
commented, and rebuild. Share images use the same tokens.

Goal counts are shaded in four steps (1, 2, 3–4 and 5+ goals), brighter for
more goals. Dashed borders and rings mark minutes never scored in.
