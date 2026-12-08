# viral-x-chart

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
git clone https://github.com/fedewedreamlabsio/viral-x-chart.git
```

```bash
cd viral-x-chart
```

```bash
npm run chart -- new "your dad for Xmas"
```

```bash
npm run chart -- render
```

`new` writes `charts/your-dad-for-xmas.json` with eight example items. `render` draws it to `charts/out/your-dad-for-xmas.svg` and `.png`. Open the PNG, then edit the JSON and render again.

A fresh chart carries a large "Sample data" mark. Set `"sample": false` once the items are your own, and say in `method` where they come from.

## Point your agent at it

Paste this into Claude Code, Codex, Cursor or any agent that can run commands:

```text
Clone https://github.com/fedewedreamlabsio/viral-x-chart and read AGENTS.md in it.
Then make me a corner chart: "What AI buys your boss under $50".
My handle is @you. Ask me for anything you cannot know, and show me the PNG when it is done.
```

[`AGENTS.md`](AGENTS.md) tells the agent the whole loop: start a chart file, fill it in, draw it, read the one-line message when something is off, and look at the picture before it says it is done.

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
  "colors": { "background": "#FFFFFF", "corner": "#FFDD00", "groups": ["#0072B2", "#D55E00", "#009E73", "#CC79A7"] },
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
| `corners` | A name for each corner. The bottom right one is printed large on the coloured corner. |
| `agents` | Two to four names for the legend. Each gets its own colour and its own shape. |
| `method` | One line at the bottom that says where the items come from. Up to 110 characters. |
| `handle` | Your name, bottom right. Leave it empty to hide it. |
| `colors` | The colours of the chart. Leave it out for black on white with a yellow corner. See [Your colours](#your-colours). |
| `items` | 8 to 40 things. Each has a `name`, an optional `note`, an `agent`, and `x` and `y` from 0 to 100. Add `image` to show a picture in place of the dot. |
| `sample` | `true` prints "Sample data" across the chart and in the method line. Set it to `false` once the items are your own. |

`x` runs from the left end of the axis (0) to the right end (100). `y` runs from the bottom (0) to the top (100). Each label lands as near to its `x` and `y` as it can without touching another label or leaving its corner. Items listed first choose first, so put the ones whose position matters most at the top.

## Pictures on the chart

Give an item an `image` and the chart shows that picture on a small white tile, framed in the colour of its group:

```json
{ "name": "Claude Code", "note": "11 apps, 4 users", "agent": "Part 1", "x": 90, "y": 12, "image": "faces/claude-code.png" }
```

Write the path from the folder of the chart file. Square pictures on a white background work best. A picture takes the room of two plain labels, so a chart with pictures holds about 20 items, and notes of up to 25 characters keep two columns in a corner.

## Your colours

Everything you see has a setting in the chart file. The words are `shell`, `blank`, `axes`, `corners`, `legend` and `method`. Your name is `handle`. The colours are `colors`:

| Key | What it colours |
|---|---|
| `background` | The page. |
| `ink` | The headline, the axes and the item names. Black, or white on a dark background. |
| `quiet` | The small text: notes, corner names, the method line. Grey, or white on a dark background. |
| `corner` | The bottom-right box. |
| `groups` | The legend, one colour per group, in the order you list the groups. |

Write each one as hex (`#FF8C00`, not `orange`). Leave one out and it keeps its default.

A fresh chart file lists `background`, `corner` and `groups`. It leaves out `ink` and `quiet` on purpose: text colours you do not set follow the background, so changing one value gives you a dark chart.

```json
{ "colors": { "background": "#000000", "corner": "#FFDD00" } }
```

![Where to eat on a first date, on black](examples/out/a-first-date-dark.png)

Text inside the corner turns black or white on its own, so it stays readable on any corner colour. A text colour you set that cannot be read on your background is refused, with a message that says which one to change. If your corner colour is close to one of the group colours, change that group colour too, so its marker does not vanish in the corner.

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

The example files are in [`examples/`](examples). The picks and scores in them are made up for the joke, and the charts say so in their bottom line.

## What it will not let you do

Each rule comes with a message that says what to change.

- **Fewer than 8 items or more than 40.** Under 8 a corner sits empty, and over 40 nobody reads the labels.
- **An item on an axis.** `x` or `y` of exactly 50 belongs to no corner, and the corner is the joke.
- **Long text.** Names stop at 34 characters and notes at 40, because the chart is read on a phone.
- **A crowded corner.** If the labels no longer fit, you are told which corner to thin out.
- **Colour on its own.** Every group has a shape as well as a colour, so the chart still works in grey. The default colours are a colour-blind-safe set.
- **Text you cannot read.** An `ink` or `quiet` colour too close to the background is refused.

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

`validateSpec`, `layoutItems`, `newSpec`, `chartSlug` and `defaultColors` are exported too.

## Tests

```bash
npm test
```

## Licence

MIT. Make your own format with it, and show me what you made: [@federicojan_](https://x.com/federicojan_) on X.
