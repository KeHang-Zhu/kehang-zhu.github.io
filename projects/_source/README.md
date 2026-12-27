# Project pages

Each page is a folder in `projects/`: `index.html`, `video.mp4`, and `poster.jpg`. All three are generated from the files here, so edit these and rebuild.

| File | What it holds |
|---|---|
| `pages.py` | The text, links, and result tables of every page, and the page template |
| `scenes/<name>.js` | The video of one paper: a list of chapters, each drawn as SVG at a given second |
| `engine.js`, `stage.html` | Shapes, text, easing, and colors shared by the videos |
| `render.mjs` | Draws every frame in headless Chrome and encodes the MP4 |
| `durations.json` | Video lengths and chapter times, written by `build.sh` and read by `pages.py` |
| `serve.mjs` | A local server that supports seeking in the videos |
| `../assets/` | Styles and the video player used by every page |

## Build

Needs Google Chrome, ffmpeg, node 22 or later, and python 3.

```bash
./build.sh                  # pages only
./build.sh llm-bidders      # one video, then the pages
./build.sh all              # every video, then the pages
```

Look at single frames before rendering a video, at 1.5 and 4 seconds here:

```bash
node render.mjs llm-bidders --stills 1.5,4 --out /tmp/stills
```

Preview from the root of the site, then open http://localhost:8807/projects/llm-bidders/:

```bash
node projects/_source/serve.mjs . 8807
```

## Add a paper

1. Copy a file in `scenes/` to `scenes/<name>.js` and draw the chapters.
2. Add an entry to `PAGES` in `pages.py`, with a function for its result tables.
3. Run `./build.sh <name>`.
4. Add a Project Page button to the paper's entry in `_pages/about.md`. The BibTeX on the page is read from that entry.

## Style

- 1920 × 1080, 30 frames per second, no sound, white background, 38 to 52 seconds, four chapters.
- One claim per scene, stated in the title and shown by one figure.
- People are orange `#c8641f`, language models blue `#2f7fb8`, the Bayesian agent green `#2c8a68`. In Choose Your Agent, the Advisor is blue, the Coach orange, and the Delegate green.
- Headings in Newsreader, everything else in Inter.

## Where the numbers come from

| Page | Source |
|---|---|
| `automated-social-science` | arXiv 2404.11794: fitted models in Figures 2 to 5, prediction errors and auction prices in Figure 6 and its section. 83% is the drop from 8,628 to 1,505; 263 is 343 auctions minus the 80 that reached the statement limit. |
| `strategic-tradeoffs` | arXiv 2509.09071: surplus paths in Figure 2, final surplus and trade terms in Tables 3 and 5. 72 groups is 216 participants in groups of three. |
| `reading-between-the-pixels` | CHI 2024 paper: barriers in Figure 1, example readers in Figures 4 to 7, accuracy by chart in Figure 9. |
| `engineering-simplicity` | arXiv 2609.36365: clock bids in Figure 1, prompts in Figures 2 and 3, plans and bids in Table 1. |
| `choose-your-agent` | arXiv 2602.12089: group surplus in Table 1, preferences in Table 2, surplus per trade in Table 3, use of the AI in Table 5 and the text on adoption. |
| `llm-bidders` | arXiv 2507.09083: deviations in Table 1, agreement of orderings in Table 2, closing rules in Figure 3, directions in Table 8. |
