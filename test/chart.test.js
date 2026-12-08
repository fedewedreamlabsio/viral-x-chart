import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { chartSize, chartSlug, defaultColors, layoutItems, newSpec, plot, renderChart, validateSpec } from '../src/chart.js';
import { chromeCandidates, findChrome } from '../src/png.js';

const examples = new URL('../examples/', import.meta.url);
const example = (name) => JSON.parse(readFileSync(new URL(name, examples), 'utf8'));
const exampleFiles = readdirSync(examples).filter((name) => name.endsWith('.json'));

function item(index, overrides = {}) {
  const right = index % 2;
  const top = index % 4 < 2;
  return { name: `Gift ${index}`, note: `note ${index}`, agent: ['ChatGPT', 'Grok', 'Claude', 'Gemini'][index % 4],
    x: (right ? 60 : 10) + (index % 5) * 6, y: (top ? 60 : 10) + (index % 7) * 5, ...overrides };
}

function spec(overrides = {}) {
  return { ...newSpec('your dad for Xmas'), sample: false, items: Array.from({ length: 12 }, (_, index) => item(index)), ...overrides };
}

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('names a new chart file and starts it with the fixed shell', () => {
  assert.equal(chartSlug('  Your Mom’s 60th, under $50! '), 'your-moms-60th-under-50');
  const fresh = newSpec('your boss');
  assert.equal(fresh.shell, 'What AI buys');
  assert.equal(fresh.blank, 'your boss');
  assert.deepEqual(fresh.agents, ['ChatGPT', 'Grok', 'Claude', 'Gemini']);
  assert.equal(fresh.sample, true);
  assert.equal(fresh.items.length, 8);
  assert.equal(new Set(fresh.items.map(({ x, y }) => `${x > 50}:${y > 50}`)).size, 4);
  assert.ok(renderChart(fresh).includes('Sample data'), 'a fresh chart draws straight away, marked as sample data');
  assert.throws(() => newSpec('  '), /Name what goes in the blank/);
});

test('explains what to fix in a chart file', () => {
  assert.throws(() => validateSpec({ ...newSpec('your boss'), items: newSpec('your boss').items.slice(0, 4) }), /has 4 items\. Add at least 8/);
  assert.throws(() => validateSpec(spec({ blank: '' })), /Name what goes in the blank/);
  assert.throws(() => validateSpec(spec({ items: [...spec().items, item(1, { agent: 'Bard' })] })),
    /Item 13 \("Gift 1"\) names the agent "Bard"\. Use one of: ChatGPT, Grok, Claude, Gemini\./);
  assert.throws(() => validateSpec(spec({ items: [...spec().items, item(2, { x: 50 })] })), /Item 13 \("Gift 2"\) sits on an axis/);
  assert.throws(() => validateSpec(spec({ items: [...spec().items, item(3, { y: 101 })] })), /x and y from 0 to 100/);
  assert.throws(() => validateSpec(spec({ items: [...spec().items, item(4, { name: 'A'.repeat(35) })] })), /name is 35 characters\. Keep it to 34/);
  assert.throws(() => validateSpec(spec({ items: Array.from({ length: 41 }, (_, index) => item(index)) })), /has 41 items\. Keep it to 40/);
  assert.throws(() => validateSpec(spec({ axes: { left: 'Safe' } })), /Label all four axis ends/);
  assert.throws(() => validateSpec(spec({ agents: ['ChatGPT'] })), /List 2 to 4 different agents/);
  assert.throws(() => validateSpec(spec({ agents: ['ChatGPT', 'A very long agent name'] })), /is 22 characters\. Keep names in the legend to 14/);
  assert.throws(() => validateSpec(spec({ legend: 'A legend title that runs on' })), /legend title is 27 characters/);
  assert.equal(validateSpec(spec()).items.length, 12);
});

test('takes groups in place of agents, and a legend title of your own', () => {
  const chart = spec({ agents: undefined, groups: ['Cheap', 'Fair'], legend: 'Price',
    items: Array.from({ length: 8 }, (_, index) => item(index, { agent: undefined, group: index % 2 ? 'Cheap' : 'Fair' })) });
  const svg = renderChart(chart);
  for (const text of ['Price', 'Cheap', 'Fair']) assert.ok(svg.includes(`>${text}</text>`), `missing ${text}`);
  assert.ok(!svg.includes('Picked by'));
  assert.ok(renderChart(spec()).includes('>Picked by</text>'));
  assert.throws(() => validateSpec({ ...chart, items: [...chart.items, item(9, { agent: undefined, group: 'Free' })] }),
    /names the group "Free"\. Use one of: Cheap, Fair\./);
  assert.throws(() => validateSpec({ ...chart, groups: ['Cheap', 'Cheap'] }), /List 2 to 4 different groups/);
});

test('keeps every label readable, inside the chart and in its own corner', () => {
  const charts = [...exampleFiles.map(example), spec(), spec({ items: Array.from({ length: 8 }, (_, index) => item(index, { x: 80, y: 20 })) })];
  for (const chart of charts) {
    const boxes = layoutItems(validateSpec(chart));
    assert.equal(boxes.length, chart.items.length);
    for (const [index, box] of boxes.entries()) {
      const source = chart.items[index];
      assert.equal(box.name, source.name);
      assert.ok(box.x >= plot.left && box.x + box.w <= plot.right && box.y >= plot.top && box.y + box.h <= plot.bottom, `${box.name} leaves the chart`);
      assert.equal(box.x + box.w / 2 > plot.centerX, source.x > 50, `${box.name} changed sides`);
      assert.equal(box.y + box.h / 2 < plot.centerY, source.y > 50, `${box.name} changed rows`);
      for (const other of boxes.slice(index + 1)) assert.ok(!overlaps(box, other), `${box.name} overlaps ${other.name}`);
    }
  }
  const crowded = spec({ items: Array.from({ length: 40 }, (_, index) => item(index, { x: 80, y: 20, name: `A very long gift name no. ${index}` })) });
  assert.throws(() => layoutItems(validateSpec(crowded)), /bottom-right corner is too crowded/);
});

test('draws the same shell every time and escapes what goes in it', () => {
  const chart = spec({ handle: '@agentshopper', method: 'Asked 4 agents <once> & twice.',
    items: [...spec().items, item(5, { name: 'Salt & <pepper> set', note: '"best seller"' })] });
  const svg = renderChart(chart);
  assert.deepEqual(chartSize, { width: 1600, height: 1400 });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1600" height="1400" viewBox="0 0 1600 1400"/);
  assert.equal(svg, renderChart(structuredClone(chart)));
  for (const text of ['What AI buys', 'your dad for Xmas', '@agentshopper', 'Salt &amp; &lt;pepper&gt; set', '&quot;best seller&quot;',
    'Asked 4 agents &lt;once&gt; &amp; twice.', 'ChatGPT', 'Grok', 'Claude', 'Gemini', chart.axes.left, chart.corners.bottomRight]) {
    assert.ok(svg.includes(text), `missing ${text}`);
  }
  assert.ok(!svg.includes('<pepper>'));
  assert.equal(svg.match(/class="item"/g).length, 13);
  assert.ok(!svg.includes('textLength'));
  assert.match(renderChart({ ...chart, blank: 'your mother-in-law, under $50' }), /textLength="1180" lengthAdjust="spacingAndGlyphs">your mother-in-law, under \$50</);
  assert.ok(!svg.includes('Sample data'));
  assert.ok(renderChart({ ...chart, sample: true }).includes('Sample data'));
});

test('takes your own colours, keeps the text readable on them, and says what is wrong with a bad one', () => {
  const { ink, quiet, ...shown } = defaultColors;
  assert.deepEqual(newSpec('your boss').colors, shown, 'a fresh chart file lists the colours, and leaves the text colours to follow the background');
  assert.equal(validateSpec({ ...newSpec('your boss'), colors: { ...shown, background: '#000000' } }).colors.ink, '#FFFFFF', 'so a dark background is a one-word change in a fresh file');
  const { colors, ...plain } = spec();
  assert.equal(renderChart(plain), renderChart(spec()), 'a chart file without colors draws in the default colours');
  assert.equal(renderChart({ ...plain, colours: { corner: '#FF4F8B' } }), renderChart({ ...plain, colors: { corner: '#FF4F8B' } }), 'both spellings work');

  const brand = renderChart(spec({ colors: { background: '#0b1f3a', ink: '#fff', quiet: '#B7C4D6', corner: '#FF4F8B', groups: ['#7CE0C3', '#FFD166'] } }));
  assert.ok(brand.includes('<rect width="1600" height="1400" fill="#0B1F3A"/>'));
  assert.ok(brand.includes('fill="#FF4F8B"/>'), 'the corner takes its colour');
  assert.ok(brand.includes('fill="#7CE0C3" stroke="#0B1F3A"') && brand.includes('fill="#FFD166"'), 'groups take their colours in legend order');
  assert.ok(brand.includes(`fill="${defaultColors.groups[2]}"`), 'groups you leave out keep the default colour');
  assert.ok(!brand.includes('#FFDD00') && !brand.includes('fill="#FFFFFF"/>'), 'nothing of the default corner or background is left');

  // A dark background on its own: text you did not set turns light, and text on the yellow corner stays dark.
  const dark = validateSpec(spec({ colors: { background: '#000000' } })).colors;
  assert.deepEqual([dark.ink, dark.quiet, dark.cornerInk, dark.cornerQuiet], ['#FFFFFF', '#FFFFFF', '#000000', '#000000']);
  const light = validateSpec(spec()).colors;
  assert.deepEqual([light.cornerInk, light.cornerQuiet], [light.ink, light.quiet]);
  assert.equal(validateSpec(spec({ colors: { corner: '#111111' } })).colors.cornerInk, '#FFFFFF', 'a dark corner gets light text');

  assert.throws(() => validateSpec(spec({ colors: { corner: 'yellow' } })), /colors\.corner is "yellow"\. Write colours as hex, like #FFDD00\./);
  assert.throws(() => validateSpec(spec({ colors: { accent: '#FF0000' } })), /colors has no "accent"\. The names are: background, ink, quiet, corner, groups\./);
  assert.throws(() => validateSpec(spec({ colors: { background: '#000', ink: '#222' } })), /colors\.ink \(#222\) is too close to the background \(#000\) to read\. Pick a lighter one, or remove colors\.ink and it will follow the background\./);
  assert.throws(() => validateSpec(spec({ colors: { groups: '#FF0000' } })), /colors\.groups as a list of up to 4 hex colours/);
  assert.throws(() => validateSpec(spec({ colors: { groups: ['red'] } })), /colors\.groups\[0\] is "red"/);
  assert.throws(() => validateSpec(spec({ colors: '#000' })), /Write colors as a list of names and hex values/);
});

test('every example in the repo draws', () => {
  assert.ok(exampleFiles.length >= 2);
  for (const name of exampleFiles) assert.match(renderChart(example(name)), /<\/svg>$/, name);
});

test('finds a Chrome-family browser on macOS, Linux and Windows, and lets CHROME_PATH win', () => {
  assert.deepEqual(chromeCandidates({ CHROME_PATH: '/opt/my-chrome' }, 'linux'), ['/opt/my-chrome']);
  assert.equal(findChrome({}, 'darwin', (path) => path.endsWith('/Chromium')), '/Applications/Chromium.app/Contents/MacOS/Chromium');
  assert.equal(findChrome({ PATH: '/usr/local/bin:/usr/bin' }, 'linux', (path) => path === '/usr/bin/chromium'), '/usr/bin/chromium');
  assert.equal(findChrome({ PROGRAMFILES: 'C:\\Program Files' }, 'win32', (path) => path.endsWith('msedge.exe')),
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe');
  assert.equal(findChrome({ PATH: '/usr/bin' }, 'linux', () => false), null);
  assert.equal(findChrome({ CHROME_PATH: '/missing' }, 'darwin', () => false), null);
});

test('shows a picture on an item that has an image, and keeps the pictures apart', () => {
  const items = Array.from({ length: 12 }, (_, index) => item(index, index % 3 ? {} : { image: `faces/face ${index}.png` }));
  const withPictures = validateSpec(spec({ items }));
  const placed = layoutItems(withPictures);
  for (const [index, box] of placed.entries()) {
    assert.equal(box.h, box.image ? 104 : 52);
    for (const other of placed.slice(index + 1)) assert.equal(overlaps(box, other), false);
  }
  const svg = renderChart(spec({ items }), { image: (path) => `../${encodeURI(path)}` });
  assert.equal(svg.match(/<image /g).length, 4);
  assert.match(svg, /<image href="\.\.\/faces\/face%200\.png"/);
  assert.doesNotMatch(renderChart(spec()), /<image /);
  assert.throws(() => renderChart(spec({ items: [item(0, { image: ' ' }), ...items.slice(1)] })), /Item 1 \("Gift 0"\) has an empty "image"/);
});
