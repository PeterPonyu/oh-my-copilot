# Website of oh-my-copilot

The source of <https://peterponyu.github.io/oh-my-copilot/>: plain pages, written by one script. There is nothing to install.

```bash
npm run build   # writes out/
npm test        # builds, then compares the pages with the data and the plugin's files
```

To look at it, serve `out/` under the address it has on GitHub Pages, or open `out/index.html` in a browser.

| File | What it holds |
| --- | --- |
| `build.mjs` | the texts and the frame of all pages |
| `data.mjs` | reads the plugin's files (`packages/copilot-cli-plugin/`) and the recorded runs (`generated/`); short wordings for commands, agents, hooks, tools and checks |
| `static/` | styles, script, fonts (licence in `static/fonts/OFL.txt`), icon, preview picture |
| `generated/` | the recorded benchmark runs of oh-my-copilot and oh-my-cursor |
| `test/site.test.mjs` | the checks |

Pages: `/`, `/history/`, `/methodology/` and `404.html`. `history.html` and `methodology.html` forward the earlier addresses without a slash.

- Commands, agents, hooks and tools are read from the plugin at each build. A new command appears by itself, under "More" until
  `data.mjs` gives it a place. A changed description replaces the short wording for it.
- The runs are collected by hand with `node scripts/harvest-cross-host-benchmark-data.mjs`, which needs a copy of oh-my-cursor next to
  this repository, and checked by `node scripts/validate-cross-host-benchmark-data.mjs`.
- `.github/workflows/deploy-pages.yml` checks the data, builds, tests and publishes on every push to `main`.
