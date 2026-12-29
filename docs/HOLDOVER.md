# Holdover in Games Web

Open **Archery → Holdover** or `/play/holdover` for the installed game. The Games repository owns the source, model, build and game tests. Games Web owns the launch route, account-scoped save bridge, landscape viewport, return navigation and home preview clip.

## Try the local build

1. Build and serve the catalogue following the Games repository's `docs/HOLDOVER.md`. Check `http://127.0.0.1:4405/catalogue.json`.
2. In Games Web run `npm run dev` and open [the Holdover preview](http://127.0.0.1:4406/play/holdover?localPreview=holdover&returnTo=%2Fgames%2Farchery). Only a development host on loopback accepts the matching preview parameter. Normal launches keep the installed catalogue.
3. In another terminal run the checks below with Chrome installed.

```powershell
node node_modules/tsx/dist/cli.mjs --test tests/holdover.test.ts tests/home-gameplay.test.ts
node tests/holdover.browser.mjs
```

The browser suite checks campaign play, Valley Circuit, pause, save persistence, return to Archery and touch controls in both phone orientations. Screenshots are in `test-results/holdover`. Software WebGL checks do not measure physical device frame rates.

Keep the eight-second capture in `public/assets/games/home/gameplay`, the JSON sidecar and its entry in `PROVENANCE.json` in sync.

Keep this game local unless a separate release request authorizes publication.
