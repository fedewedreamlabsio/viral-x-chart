# For agents

You are here to make a corner chart for someone. This file and the README are all you need.

The chart file (one JSON file) is the only thing you write. Do not change `src/` to make a chart. Every setting a chart needs is in the chart file.

## The loop

You need Node 20 or newer. There is nothing to install.

1. Start a chart file. The words in quotes become `blank`, the second line of the headline, and the file name. This writes `charts/<slug>.json` with eight example items.

   ```bash
   npm run chart -- new "your dad for Xmas"
   ```

2. Edit that file (see below). Replace everything in it that belongs to the example, `shell` included.
3. Draw it.

   ```bash
   npm run chart -- render charts/your-dad-for-xmas.json
   ```

4. If the file has a problem, `render` prints one line that says what to change and exits with code 1. Fix the file and draw it again.
5. Open `charts/out/<slug>.png` and look at it before you say you are done. The `out` folder is always next to the chart file. If no Chrome-family browser is found, only the SVG is written, and the output says so.

## Ask the person first

You cannot know these. Ask, do not guess.

- **The headline.** `shell` is the line that stays the same across their charts ("What AI buys"). `blank` is the line that changes ("your dad for Xmas"). If they give you one sentence, split it where the part they would reuse ends, and tell them how you split it.
- **What the two axes measure.** Four short labels: left, right, top, bottom.
- **The four corner names**, or their OK on the ones you propose. The bottom-right one is the punchline.
- **Their handle**, for the bottom right. An empty `handle` hides it.
- **Where the items come from.** Real results, or made up for the joke.

## How the chart reads

- `x` goes from the left end (0) to the right end (100). `y` goes from the bottom (0) to the top (100). Never use exactly 50: an item on an axis belongs to no corner.
- The bottom-right corner (`x` above 50, `y` below 50) is the coloured one. It is where the joke lands. So the right end and the bottom end of the axes must be the bad ends, and `corners.bottomRight` is the punchline ("Sleeping on the couch").
- Put something in every corner. Put the funniest items in the bottom right.
- Use 8 to 40 items. The two examples use 12 and 26.
- Items listed first get the spot nearest to their `x` and `y`. List the ones whose position matters most first.
- `agents` is a list of 2 to 4 names for the legend, and every item names one of them in `agent`. When the chart is not about AI agents, remove `agents` and write `groups` in its place, with `group` on every item. Use `legend` to change the legend title ("Price").
- An item can carry `image`, the path of a picture, written from the folder of the chart file. The chart then shows the picture on a white tile in place of the dot. A picture takes the room of two plain labels: with pictures, stay near 20 items and keep notes to about 25 characters.

Length limits, in characters: `blank` 32, axis and corner labels 30, item `name` 34, item `note` 40, group names 14, `legend` 20, `method` 110.

## Say where the data comes from

- `"sample": true` prints "Sample data" across the chart. It marks the example items of a fresh file. Set it to `false` once the items are the ones the person wants to publish, made up or not.
- `method` is one line at the bottom that says where the items come from. If the scores are made up, say so there ("Made-up scores, for the joke."). Never write a method line that describes a test nobody ran.

## Handle and colours

```json
{
  "handle": "@you",
  "colors": {
    "background": "#FFFFFF",
    "corner": "#FFDD00",
    "groups": ["#0072B2", "#D55E00", "#009E73", "#CC79A7"]
  }
}
```

- `background` is the page. `ink` is the main text and the axes. `quiet` is the small text. `corner` is the bottom-right box. `groups` are the legend colours, in the order of `agents` or `groups`.
- Every colour is optional and is written as hex. A colour name like `orange` is refused, so pick the hex yourself and tell the person which one you used. Leave a colour out and it keeps its default.
- A fresh file has no `ink` and no `quiet`, on purpose. Text colours you leave out follow the background, so for a dark chart change `background` to `#000000` and nothing else. Add `ink` or `quiet` only when the person asks for a text colour.
- Text inside the corner turns black or white to stay readable on the corner colour.
- If the corner colour is close to one of the group colours, change that group colour too. Its marker would be hard to see in the corner.
- Each group has its own shape as well as its own colour. The default group colours are a colour-blind-safe set, so keep them unless the person asks for theirs.

## Before you say it is done

- `render` ended without a problem line.
- You looked at the PNG: no corner is empty, no label is cut off, and the headline reads in half a second.
- `sample` and `method` tell the truth about the items.
- Run `npm test` only if you changed code in `src/`.
