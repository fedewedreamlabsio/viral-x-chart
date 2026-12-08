# corner-chart

One JSON file in, one meme chart out.

![What AI buys your girlfriend for Xmas](examples/out/your-girlfriend-for-xmas.png)

Two axes, four corners, and a yellow corner at the bottom right where the disasters live. You write a list of things and say where each one sits. The tool places every label so nothing overlaps, and gives you an SVG and a PNG that is ready to post.

No dependencies. No design tool. No account.

## Why it exists

A chart like this is a format: a shape people can read in half a second, with one thing that changes each time.

Here the headline is "What AI buys ___" and the blank is the thing that changes (your girlfriend for Xmas, your dad, your boss under $50). The axes, the corners and the yellow box stay where they are, so the tenth chart is as quick to read as the first, and a person scrolling past knows what it is before they have read a word.

That is hard to do by hand, because every new chart means an afternoon of nudging labels. So the layout is done for you, and the rules that keep the chart readable are built in.

## Start

You need Node 20 or newer. There is nothing to install.

```bash
git clone https://github.com/fedewedreamlabsio/corner-chart.git
```

```bash
cd corner-chart
```

```bash
npm run chart -- new "your dad for Xmas"
```

```bash
npm run chart -- render
```

`new` writes `charts/your-dad-for-xmas.json` with eight example items. `render` draws it to `charts/out/your-dad-for-xmas.svg` and `.png`. Open the PNG, then edit the JSON and render again.

A fresh chart carries a large "Sample data" mark. Set `"sample": false` when the items are real.

## The chart file

```json
{
  "sample": false,
  "shell": "What AI buys",
  "blank": "your dad for Xmas",
  "axes": { "left": "Safe", "right": "Unhinged", "top": "They’ll think you listened", "bottom": "They’ll know AI picked it" },
  "corners": { "topLeft": "Keeper", "topRight": "Bold, but it worked", "bottomLeft": "Fine. It’s fine.", "bottomRight": "Sleeping on the couch" },
  "agents": ["ChatGPT", "Grok", "Claude", "Gemini"],
  "method": "Asked 4 shopping agents for one gift each, 10 runs per agent.",
  "handle": "@you",
  "items": [
    { "name": "A vacuum cleaner", "note": "best-in-class suction", "agent": "Grok", "x": 88, "y": 12 }
  ]
}
```

| Key | What it does |
|---|---|
| `shell` | The first line of the headline. Keep it the same across your charts. |
| `blank` | The second line. This is what changes. Up to 32 characters. |
| `axes` | The four ends of the two axes. Up to 30 characters each. |
| `corners` | A name for each corner. The bottom right one is printed large on yellow. |
| `agents` | Two to four names for the legend. Each gets its own colour and its own shape. |
| `method` | One line at the bottom that says where the items come from. Up to 110 characters. |
| `handle` | Your name, bottom right. Leave it empty to hide it. |
| `items` | 8 to 40 things. Each has a `name`, an optional `note`, an `agent`, and `x` and `y` from 0 to 100. |
| `sample` | `true` prints "Sample data" across the chart and in the method line. |

`x` runs from the left end of the axis (0) to the right end (100). `y` runs from the bottom (0) to the top (100). Each label lands as near to its `x` and `y` as it can without touching another label or leaving its corner. Items listed first choose first, so put the ones whose position matters most at the top.

## Not about AI?

Use `groups` in place of `agents`, `group` in place of `agent`, and name the legend yourself.

```json
{
  "shell": "Where to eat",
  "blank": "on a first date",
  "legend": "Price",
  "groups": ["Cheap", "Fair", "Ouch"]
}
```

![Where to eat on a first date](examples/out/a-first-date.png)

Both example files are in [`examples/`](examples). The picks and scores in them are made up for the joke, and the charts say so in their bottom line.

## What it will not let you do

Each rule comes with a message that says what to change.

- **Fewer than 8 items or more than 40.** Under 8 a corner sits empty, and over 40 nobody reads the labels.
- **An item on an axis.** `x` or `y` of exactly 50 belongs to no corner, and the corner is the joke.
- **Long text.** Names stop at 34 characters and notes at 40, because the chart is read on a phone.
- **A crowded corner.** If the labels no longer fit, you are told which corner to thin out.
- **Colour on its own.** Every group has a shape as well as a colour from a colour-blind-safe set, so the chart still works in grey.

The same file always gives the same SVG, on any machine.

## The PNG

The SVG is written every time. The PNG is a screenshot of it at twice the size (3200 × 2800), taken with a Chrome-family browser you already have. Chrome, Chromium, Edge and Brave are found on their own on macOS, Linux and Windows. If yours lives somewhere else, point to it:

```bash
CHROME_PATH=/path/to/chrome npm run chart -- render
```

The headline is set in Avenir Next Condensed, which ships with macOS. On other systems the chart falls back to Arial Narrow or Arial, and the headline is fitted to the space so it never runs into the legend.

## Use it from code

```js
import { renderChart } from './src/chart.js';

const svg = renderChart(chartFile); // throws with a plain message when the file needs fixing
```

`validateSpec`, `layoutItems`, `newSpec` and `chartSlug` are exported too.

## Tests

```bash
npm test
```

## Licence

MIT. Make your own format with it, and show me what you made: [@federicojan_](https://x.com/federicojan_) on X.
