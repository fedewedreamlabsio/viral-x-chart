#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { chartSize, chartSlug, newSpec, renderChart } from './chart.js';
import { savePng } from './png.js';

const folder = 'charts';
const usage = `Use:
  npm run chart -- new "your dad for Xmas"     starts charts/your-dad-for-xmas.json
  npm run chart -- render [file.json ...]      draws every chart in charts/, or the files you name`;

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (command === 'new') {
    const spec = newSpec(rest.join(' '));
    const path = join(folder, `${chartSlug(spec.blank)}.json`);
    if (existsSync(path)) throw new Error(`${path} already exists. Edit it, or pick another blank.`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(path, `${JSON.stringify(spec, null, 2)}\n`);
    console.log(`Started ${path}. See it with: npm run chart -- render ${path}\nThen replace the 8 example items with your own and set "sample" to false.`);
    return;
  }
  if (command !== 'render') throw new Error(usage);
  const files = rest.length ? rest : existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.json')).sort().map((name) => join(folder, name)) : [];
  if (!files.length) throw new Error('No chart files yet. Start one with: npm run chart -- new "your dad for Xmas"');
  let failed = false;
  for (const file of files) {
    try {
      const spec = JSON.parse(readFileSync(file, 'utf8'));
      const out = join(dirname(file), 'out');
      const name = basename(file, '.json');
      const svgPath = join(out, `${name}.svg`);
      const pngPath = join(out, `${name}.png`);
      mkdirSync(out, { recursive: true });
      // An item's "image" is a path next to the chart file. The SVG sits in out/, so it loads the picture from there.
      const image = (path) => {
        if (/^(data:|https?:)/.test(path)) return path;
        const found = resolve(dirname(file), path);
        if (!existsSync(found)) throw new Error(`The picture ${path} was not found. Write the path from the folder of the chart file.`);
        return relative(out, found).split(sep).map(encodeURIComponent).join('/');
      };
      writeFileSync(svgPath, renderChart(spec, { image }));
      const png = await savePng(svgPath, pngPath, chartSize.width, chartSize.height);
      console.log(`${file}: ${png ? pngPath : `${svgPath} (no Chrome found, so no PNG. Set CHROME_PATH to a Chrome, Chromium or Edge binary)`}`
        + (spec.sample === true ? '. Marked as sample data: set "sample" to false once the items are your own.' : ''));
    } catch (error) {
      failed = true;
      console.error(`${file}: ${error.message}`);
    }
  }
  if (failed) process.exitCode = 1;
}

await main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
