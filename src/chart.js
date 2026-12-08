// A corner chart: two axes, four corners, and a yellow bottom-right corner where the disasters live.
// The shell never changes between charts: the same headline, the same corners. A chart file fills
// in the blank and the items. No dependencies, and the SVG is the same on every machine.

const width = 1600;
const height = 1400;
export const chartSize = { width, height };
export const plot = { left: 80, right: 1520, top: 320, bottom: 1240, centerX: 800, centerY: 780 };

const shell = 'What AI buys';
const limits = { blank: 32, label: 30, name: 34, note: 40, method: 110, legend: 20, group: 14, minItems: 8, maxItems: 40 };
// The colours a chart starts with. A chart file can change any of them under "colors".
// The group colours are a colorblind-safe set (Okabe-Ito). Each group also gets its own shape,
// so color never works alone.
export const defaultColors = {
  background: '#FFFFFF', ink: '#000000', quiet: '#4D5156', corner: '#FFDD00',
  groups: ['#0072B2', '#D55E00', '#009E73', '#CC79A7'],
};
const shapes = ['circle', 'square', 'triangle', 'diamond'];
const body = "'Avenir Next','Helvetica Neue',Arial,sans-serif";
const display = "'Avenir Next Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif";
const itemSize = { name: 24, note: 19, marker: 30, height: 52 };
// An item with an "image" shows that picture on a small white tile in place of the marker.
const picture = { size: 104, gap: 14 };
const gap = { x: 24, y: 10 };
const corners = {
  topLeft: { left: plot.left, right: plot.centerX - 16, top: plot.top + 44, bottom: plot.centerY - 56, label: 'top-left' },
  topRight: { left: plot.centerX + 16, right: plot.right, top: plot.top + 44, bottom: plot.centerY - 56, label: 'top-right' },
  bottomLeft: { left: plot.left, right: plot.centerX - 16, top: plot.centerY + 16, bottom: plot.bottom - 64, label: 'bottom-left' },
  bottomRight: { left: plot.centerX + 16, right: plot.right, top: plot.centerY + 16, bottom: plot.bottom - 64, label: 'bottom-right' },
};

const text = (value) => typeof value === 'string' ? value.trim() : '';
const escape = (value) => value.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

// Good enough to keep labels apart without a browser to measure them. It errs wide.
function textWidth(value, size, bold = false) {
  let units = 0;
  for (const character of value) {
    if (character === ' ') units += 0.28;
    else if ("ijl.,:;'|!’".includes(character)) units += 0.27;
    else if ('ftr()[]-"'.includes(character)) units += 0.37;
    else if ('mw'.includes(character)) units += 0.86;
    else if ('MW'.includes(character)) units += 0.93;
    else if (character >= 'A' && character <= 'Z') units += 0.68;
    else if (character >= '0' && character <= '9') units += 0.58;
    else units += 0.56;
  }
  return units * size * (bold ? 1.06 : 1);
}

function luminance(color) {
  const digits = color.length === 4 ? [...color.slice(1)].map((digit) => digit + digit).join('') : color.slice(1);
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(digits.slice(at, at + 2), 16) / 255).map((part) => part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
// The wanted colour when it can be read on that surface, otherwise black or white, whichever reads better.
const readable = (surface, wanted) => contrast(wanted, surface) >= 4.5 ? wanted : contrast('#000000', surface) >= contrast('#FFFFFF', surface) ? '#000000' : '#FFFFFF';

// Checks the "colors" of a chart file and fills in the ones it leaves out.
function palette(given = {}) {
  const names = ['background', 'ink', 'quiet', 'corner'];
  if (typeof given !== 'object' || given === null || Array.isArray(given)) throw new Error('Write colors as a list of names and hex values, like { "corner": "#FFDD00" }.');
  const hex = (name, value) => {
    if (typeof value !== 'string' || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())) throw new Error(`colors.${name} is ${JSON.stringify(value)}. Write colours as hex, like #FFDD00.`);
    return value.trim().toUpperCase();
  };
  const unknown = Object.keys(given).find((name) => name !== 'groups' && !names.includes(name));
  if (unknown) throw new Error(`colors has no "${unknown}". The names are: ${names.join(', ')}, groups.`);
  const set = Object.fromEntries(names.filter((name) => given[name] !== undefined).map((name) => [name, hex(name, given[name])]));
  if (given.groups !== undefined && (!Array.isArray(given.groups) || given.groups.length > shapes.length)) throw new Error(`Write colors.groups as a list of up to ${shapes.length} hex colours, one per group in the legend.`);
  const groups = defaultColors.groups.map((color, index) => given.groups?.[index] === undefined ? color : hex(`groups[${index}]`, given.groups[index]));
  const background = set.background ?? defaultColors.background;
  const corner = set.corner ?? defaultColors.corner;
  // Text colours you leave out follow the background, so a dark background alone still gives a chart you can read.
  const ink = set.ink ?? readable(background, defaultColors.ink);
  const quiet = set.quiet ?? (contrast(defaultColors.quiet, background) >= 4.5 ? defaultColors.quiet : ink);
  for (const name of ['ink', 'quiet']) {
    if (set[name] && contrast(set[name], background) < 3) throw new Error(`colors.${name} (${set[name]}) is too close to the background (${background}) to read. Pick a ${luminance(background) > 0.4 ? 'darker' : 'lighter'} one, or remove colors.${name} and it will follow the background.`);
  }
  return { background, ink, quiet, corner, cornerInk: readable(corner, ink), cornerQuiet: readable(corner, quiet), groups };
}

export function chartSlug(blank) {
  return text(blank).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function newSpec(blank) {
  if (!text(blank)) throw new Error('Name what goes in the blank, for example "your dad for Xmas".');
  return {
    sample: true, shell, blank: text(blank),
    axes: { left: 'Safe', right: 'Unhinged', top: 'They’ll think you listened', bottom: 'They’ll know AI picked it' },
    corners: { topLeft: 'Keeper', topRight: 'Bold, but it worked', bottomLeft: 'Fine. It’s fine.', bottomRight: 'Sleeping on the couch' },
    agents: ['ChatGPT', 'Grok', 'Claude', 'Gemini'],
    method: 'Asked 4 shopping agents for one gift each, 10 runs per agent.',
    handle: '',
    // No ink or quiet here: left out, the text colours follow the background.
    colors: { background: defaultColors.background, corner: defaultColors.corner, groups: [...defaultColors.groups] },
    items: [
      { name: 'A safe pick they loved', note: 'short, dry caption', agent: 'ChatGPT', x: 20, y: 80 },
      { name: 'A wild pick that worked', note: 'short, dry caption', agent: 'Grok', x: 75, y: 75 },
      { name: 'A safe pick, obviously AI', note: 'short, dry caption', agent: 'Claude', x: 25, y: 25 },
      { name: 'A wild pick, obviously AI', note: 'short, dry caption', agent: 'Gemini', x: 80, y: 20 },
      { name: 'Another safe hit', note: 'short, dry caption', agent: 'Grok', x: 36, y: 62 },
      { name: 'Another wild hit', note: 'short, dry caption', agent: 'Claude', x: 62, y: 62 },
      { name: 'Another safe miss', note: 'short, dry caption', agent: 'Gemini', x: 38, y: 38 },
      { name: 'Another wild miss', note: 'short, dry caption', agent: 'ChatGPT', x: 64, y: 36 },
    ],
  };
}

function labels(group, keys, problem) {
  const result = {};
  for (const key of keys) {
    const value = text(group?.[key]);
    if (!value) throw new Error(problem);
    if (value.length > limits.label) throw new Error(`"${value}" is ${value.length} characters. Keep axis and corner labels to ${limits.label}.`);
    result[key] = value;
  }
  return result;
}

export function validateSpec(spec) {
  const blank = text(spec?.blank);
  if (!blank) throw new Error('Name what goes in the blank, for example "your dad for Xmas".');
  if (blank.length > limits.blank) throw new Error(`The blank is ${blank.length} characters. Keep it to ${limits.blank} so the headline stays big.`);
  const axes = labels(spec.axes, ['left', 'right', 'top', 'bottom'], 'Label all four axis ends (left, right, top, bottom).');
  const cornerNames = labels(spec.corners, Object.keys(corners), 'Name all four corners (topLeft, topRight, bottomLeft, bottomRight).');
  // "agents" and "groups" mean the same thing: who or what each item belongs to.
  const word = spec.groups ? 'group' : 'agent';
  const list = spec.groups ?? spec.agents;
  const agents = Array.isArray(list) ? list.map(text) : [];
  if (agents.length < 2 || agents.length > shapes.length || agents.some((agent) => !agent) || new Set(agents).size !== agents.length) {
    throw new Error(`List 2 to ${shapes.length} different ${word}s.`);
  }
  const long = agents.find((agent) => agent.length > limits.group);
  if (long) throw new Error(`"${long}" is ${long.length} characters. Keep names in the legend to ${limits.group}.`);
  const legend = text(spec.legend) || 'Picked by';
  if (legend.length > limits.legend) throw new Error(`The legend title is ${legend.length} characters. Keep it to ${limits.legend}.`);
  const method = text(spec.method);
  if (method.length > limits.method) throw new Error(`The method line is ${method.length} characters. Keep it to ${limits.method}.`);
  const items = Array.isArray(spec.items) ? spec.items : [];
  if (items.length < limits.minItems) throw new Error(`This chart has ${items.length} items. Add at least ${limits.minItems} so every corner has something to find.`);
  if (items.length > limits.maxItems) throw new Error(`This chart has ${items.length} items. Keep it to ${limits.maxItems} so the labels stay readable.`);
  return {
    sample: spec.sample === true, shell: text(spec.shell) || shell, blank, axes, corners: cornerNames, agents, legend, method, handle: text(spec.handle),
    colors: palette(spec.colors ?? spec.colours),
    items: items.map((item, index) => {
      const name = text(item?.name);
      const note = text(item?.note);
      const where = `Item ${index + 1}${name ? ` ("${name}")` : ''}`;
      if (!name) throw new Error(`${where} needs a name.`);
      if (name.length > limits.name) throw new Error(`Item ${index + 1}'s name is ${name.length} characters. Keep it to ${limits.name}.`);
      if (note.length > limits.note) throw new Error(`Item ${index + 1}'s note is ${note.length} characters. Keep it to ${limits.note}.`);
      const agent = text(item.group ?? item.agent);
      if (!agents.includes(agent)) throw new Error(`${where} names the ${word} "${agent}". Use one of: ${agents.join(', ')}.`);
      if (![item.x, item.y].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)) throw new Error(`${where} needs x and y from 0 to 100.`);
      if (item.x === 50 || item.y === 50) throw new Error(`${where} sits on an axis. Move x or y off 50 so it lands in a corner.`);
      if (item.image !== undefined && !text(item.image)) throw new Error(`${where} has an empty "image". Give the path of a picture, or remove the line.`);
      return { name, note, agent, x: item.x, y: item.y, ...(item.image === undefined ? {} : { image: text(item.image) }) };
    }),
  };
}

// Each label takes the free spot nearest to where the chart file put it, without leaving its corner.
// Earlier items choose first, so list the ones whose position matters most at the top of the file.
export function layoutItems(spec) {
  const placed = [];
  for (const item of spec.items) {
    const cornerName = `${item.y > 50 ? 'top' : 'bottom'}${item.x > 50 ? 'Right' : 'Left'}`;
    const corner = corners[cornerName];
    const lead = item.image ? picture.size + picture.gap : itemSize.marker;
    const w = Math.ceil(lead + Math.max(textWidth(item.name, itemSize.name, true), textWidth(item.note, itemSize.note)));
    const h = item.image ? picture.size : itemSize.height;
    const wantX = plot.left + item.x / 100 * (plot.right - plot.left) - w / 2;
    const wantY = plot.bottom - item.y / 100 * (plot.bottom - plot.top) - h / 2;
    let best = null;
    for (let y = corner.top; y <= corner.bottom - h; y += 4) {
      for (let x = corner.left; x <= corner.right - w; x += 6) {
        const distance = (x - wantX) ** 2 + (y - wantY) ** 2;
        if (best && distance >= best.distance) continue;
        if (placed.some((other) => x < other.x + other.w + gap.x && other.x < x + w + gap.x && y < other.y + other.h + gap.y && other.y < y + h + gap.y)) continue;
        best = { x, y, distance };
      }
    }
    if (!best) throw new Error(`The ${corner.label} corner is too crowded. Move or remove an item there, or shorten its text.`);
    placed.push({ ...item, x: best.x, y: best.y, w, h, corner: cornerName });
  }
  return placed;
}

function marker(colors, agentIndex, cx, cy, radius = 10) {
  const shape = shapes[agentIndex];
  const ring = `fill="${colors.groups[agentIndex]}" stroke="${colors.background}" stroke-width="2"`;
  if (shape === 'circle') return `<circle cx="${cx}" cy="${cy}" r="${radius}" ${ring}/>`;
  if (shape === 'square') return `<rect x="${cx - radius + 1}" y="${cy - radius + 1}" width="${radius * 2 - 2}" height="${radius * 2 - 2}" ${ring}/>`;
  if (shape === 'triangle') return `<path d="M${cx} ${cy - radius - 1}L${cx + radius + 1} ${cy + radius - 1}H${cx - radius - 1}Z" ${ring}/>`;
  return `<path d="M${cx} ${cy - radius - 2}L${cx + radius + 2} ${cy}L${cx} ${cy + radius + 2}L${cx - radius - 2} ${cy}Z" ${ring}/>`;
}

// The picture of an item on a white tile, framed in its group's colour, with the group's shape on the corner.
function tile(colors, agentIndex, item, href) {
  const { size } = picture;
  return `<rect x="${item.x + 2}" y="${item.y + 2}" width="${size - 4}" height="${size - 4}" rx="12" fill="#FFFFFF" stroke="${colors.groups[agentIndex]}" stroke-width="4"/>`
    + `<image href="${escape(href)}" x="${item.x + 7}" y="${item.y + 7}" width="${size - 14}" height="${size - 14}" preserveAspectRatio="xMidYMid meet"/>`
    + marker(colors, agentIndex, item.x + 9, item.y + size - 9);
}

// image(path) turns the "image" of an item into the address the SVG loads. The command line passes one
// that finds the file next to the chart file.
export function renderChart(input, { image = (path) => path } = {}) {
  const spec = validateSpec(input);
  const items = layoutItems(spec);
  const { background, ink, quiet, corner: sticker, cornerInk, cornerQuiet } = spec.colors;
  const legendLeft = 1330;
  // The headline must never run into the legend, whatever font the machine has. Size it from a
  // rough width, then pin any line that comes close to the limit to exactly the room available.
  const titleRoom = legendLeft - 70 - plot.left;
  const rough = (value) => [...value].reduce((units, character) => units + (character === ' ' ? 0.25 : 0.46), 0);
  const titleSize = Math.floor(Math.min(116, titleRoom / Math.max(rough(spec.shell), rough(spec.blank))));
  const titleLine = (value, y) => `<text x="${plot.left}" y="${y}"${rough(value) * titleSize >= titleRoom * 0.9
    ? ` textLength="${titleRoom}" lengthAdjust="spacingAndGlyphs"` : ''}>${escape(value)}</text>`;
  const label = (value, x, y, anchor, size = 28, weight = 700, fill = ink) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(value)}</text>`;
  const { left, right, top, bottom, centerX, centerY } = plot;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${body}">`,
    `<title>${escape(`${spec.shell} ${spec.blank}`)}</title>`,
    `<rect width="${width}" height="${height}" fill="${background}"/>`,
    `<rect x="${centerX}" y="${centerY}" width="${right - centerX}" height="${bottom - centerY}" fill="${sticker}"/>`,
    spec.sample ? `<text x="${centerX}" y="${centerY + 70}" text-anchor="middle" font-size="230" font-weight="800" fill="${ink}" fill-opacity="0.08" transform="rotate(-16 ${centerX} ${centerY})">Sample data</text>` : '',
    `<g font-family="${display}" font-weight="800" font-size="${titleSize}" fill="${ink}">`,
    `${titleLine(spec.shell, 132)}${titleLine(spec.blank, 132 + Math.round(titleSize * 0.96))}</g>`,
    label(spec.legend, legendLeft, 78, 'start', 22, 500, quiet),
    ...spec.agents.map((agent, index) => `<g>${marker(spec.colors, index, legendLeft + 12, 112 + index * 40)}${label(agent, legendLeft + 36, 121 + index * 40, 'start', 26, 600)}</g>`),
    `<path d="M${left} ${centerY}H${right}M${centerX} ${top}V${bottom}" stroke="${ink}" stroke-width="3"/>`,
    `<path d="M${left - 2} ${centerY}l18 -10v20ZM${right + 2} ${centerY}l-18 -10v20ZM${centerX} ${top - 2}l-10 18h20ZM${centerX} ${bottom + 2}l-10 -18h20Z" fill="${ink}"/>`,
    label(spec.axes.left, left + 28, centerY - 18, 'start'), label(spec.axes.right, right - 28, centerY - 18, 'end'),
    label(spec.axes.top, centerX, top - 16, 'middle'), label(spec.axes.bottom, centerX, bottom + 42, 'middle'),
    label(spec.corners.topLeft, left, top + 26, 'start', 22, 500, quiet), label(spec.corners.topRight, right, top + 26, 'end', 22, 500, quiet),
    label(spec.corners.bottomLeft, left, bottom - 20, 'start', 22, 500, quiet), label(spec.corners.bottomRight, right - 22, bottom - 22, 'end', 34, 800, cornerInk),
    ...items.map((item) => {
      const group = spec.agents.indexOf(item.agent);
      const textX = item.x + (item.image ? picture.size + picture.gap : itemSize.marker);
      const textY = item.y + (item.image ? (picture.size - itemSize.height) / 2 + (item.note ? 0 : 12) : 0);
      return `<g class="item">${item.image ? tile(spec.colors, group, item, image(item.image)) : marker(spec.colors, group, item.x + 11, item.y + 15)}`
        + label(item.name, textX, textY + 23, 'start', itemSize.name, 600, item.corner === 'bottomRight' ? cornerInk : ink)
        + (item.note ? label(item.note, textX, textY + 47, 'start', itemSize.note, 400, item.corner === 'bottomRight' ? cornerQuiet : quiet) : '') + '</g>';
    }),
    label([spec.sample ? 'Sample data, not real results.' : '', spec.method].filter(Boolean).join(' '), left, 1345, 'start', 22, 400, quiet),
    spec.handle ? label(spec.handle, right, 1345, 'end', 26, 700) : '',
    '</svg>',
  ].filter(Boolean).join('\n');
}
