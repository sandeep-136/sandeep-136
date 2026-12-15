// Draws every profile card twice (light and dark) into profile/cards/ and writes README.MD.
// Cards are plain SVG with CSS keyframes inside, because a README can only show images.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as icons from "simple-icons";
import subsetFont from "subset-font";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const config = JSON.parse(readFileSync(join(here, "config.json"), "utf8"));
const FONT = readFileSync(join(root, "JetBrainsMono.ttf"));

let data;
try {
  data = JSON.parse(readFileSync(join(here, "data", "github.json"), "utf8"));
} catch {
  data = null;
}
const sample = data === null;
const stats = data ?? {
  followers: 2, repos: 48, stars: 3, commits: 1284, prs: 46, issues: 12,
  totalContributions: 221, currentStreak: 9, longestStreak: 24, longestStreakEnd: "2026-12-14",
  days: [], languages: [
    { name: "Python", size: 62 }, { name: "JavaScript", size: 24 }, { name: "CSS", size: 8 },
    { name: "HTML", size: 4 }, { name: "Shell", size: 2 },
  ],
};

// ---------- palette ----------
const PALETTE = {
  light: { card: "#FBF3EC", border: "#EAD3CC", text: "#1E0B0C", dim: "#7A5E5A",
    squares: ["#F1E2DD", "#F7C6BF", "#F08A80", "#E1141A", "#9A0B10"] },
  dark: { card: "#140A0B", border: "#2E1A1C", text: "#FBF3EC", dim: "#A98F8B",
    squares: ["#24100F", "#5A0D12", "#9A1218", "#E1141A", "#FF5A5E"] },
};
function streakData() {
  if (data?.days?.length) {
    const weeks = [];
    let week = [];
    for (const d of data.days) {
      week.push({ date: d.date, count: d.contributionCount });
      if (week.length === 7) { weeks.push(week); week = []; }
    }
    if (week.length) weeks.push(week);
    return weeks;
  }
  const weeks = [];
  const start = new Date("2025-12-14T00:00:00Z");
  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start.getTime() + (w * 7 + d) * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      const seed = (w * 7 + d) * 2654435761 % 97;
      const busy = (w >= 44) || (w >= 20 && w <= 27) || (w >= 33 && w <= 36);
      const count = (d === 0 || d === 6) ? (seed % 5 === 0 ? 2 : 0) : busy ? 2 + (seed % 11) : (seed % 7 < 3 ? 1 + (seed % 4) : 0);
      week.push({ date: iso, count });
    }
    weeks.push(week);
  }
  return weeks;
}

const CYCLE = 12; // seconds: build, hold, clear, build again

// ---------- font ----------
const fontCache = new Map();
async function fontBase64(text) {
  const chars = [...new Set(text)].sort().join("");
  if (fontCache.has(chars)) return fontCache.get(chars);
  const buf = await subsetFont(FONT, chars, { targetFormat: "woff2" });
  const b64 = buf.toString("base64");
  fontCache.set(chars, b64);
  return b64;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function shell({ w, h, t, font, body, label }) {
  const p = PALETTE[t];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>
@font-face{font-family:'JBM';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:400}
text{font-family:'JBM',ui-monospace,SFMono-Regular,Menlo,monospace}
@keyframes pop{0%{opacity:1}5%{opacity:0}9%{opacity:1}100%{opacity:1}}
@keyframes fadein{from{opacity:0}to{opacity:1}}
@keyframes grow{0%{transform:scaleY(0)}4%{transform:scaleY(1)}90%{transform:scaleY(1)}100%{transform:scaleY(0)}}
@media (prefers-reduced-motion: reduce){*{animation:none !important}}
</style>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="${p.card}" stroke="${p.border}"/>
${body}
</svg>
`;
}

const sq = (x, y, s, fill, delay, r = 2) =>
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="${fill}" style="animation:pop ${CYCLE}s linear infinite;animation-delay:${delay.toFixed(2)}s;animation-fill-mode:both"/>`;

const staticSq = (x, y, s, fill, r = 2) =>
  `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="${fill}"/>`;

const txt = (x, y, s, fill, size = 18, weight = 400, anchor = "start", extra = "") =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;

// ---------- pixel font for the name ----------
const GLYPHS = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function nameGrid(name, x0, y0, cellWanted, t) {
  const p = PALETTE[t];
  const cols = name.length * 6 - 1;
  const cell = Math.min(cellWanted, Math.floor(cellWanted * (696 - x0) / (cols * cellWanted)));
  // the resting grid: a random contribution graph the name lights up out of.
  // Drawn as merged paths (one shape per shade) so browsers scaling the card
  // cannot drop individual cells the way they drop hundreds of tiny rects.
  let seed = 7;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const rest = [[], []];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 7; r++) {
      const shade = rand() > 0.94 ? 1 : 0;
      const x = x0 + c * cell, y = y0 + r * cell, sz = cell - 1.1;
      rest[shade].push(`M${x} ${y}h${sz}v${sz}h${-sz}z`);
    }
  }
  const parts = rest.map((d, i) => d.length ? `<path d="${d.join("")}" fill="${p.squares[i]}"/>` : "");
  // the name, lit left to right
  const lit = [];
  let col = 0;
  for (const ch of name) {
    const glyph = GLYPHS[ch] ?? GLYPHS[" "];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (glyph[r][c] === "1") {
          const x = x0 + (col + c) * cell, y = y0 + r * cell, sz = cell - 1.1;
          lit.push(`M${x} ${y}h${sz}v${sz}h${-sz}z`);
        }
      }
    }
    col += 6;
  }
  if (lit.length) parts.push(`<path d="${lit.join("")}" fill="${p.squares[4]}" style="animation:fadein 1s ease-out both"/>`);
  return parts.join("");
}

// ---------- photo as a 40x40 grid ----------
const PHOTO_N = 52; // 48-56 reads as a face without going muddy; 64 lost the features
// tight bust crop around the head (hair top -> collar), measured from the source
const PHOTO_CROP = { left: 176, top: 71, width: 720, height: 720 };

async function photoGrid(t) {
  const p = PALETTE[t];
  const n = PHOTO_N;
  const { data } = await sharp(join(here, "avatar.jpg"))
    .extract(PHOTO_CROP)
    .resize(n, n, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgb = (x, y) => { const i = (y * n + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const lum = (x, y) => { const [r, g, b] = rgb(x, y); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  // The wall is a red light gradient, so a single-colour flood eats either the wall or the
  // hair. Grow the background cell by cell, comparing each neighbour to the cell it came
  // from: it follows the gradient but stops dead at the hair and jaw edges.
  const wall = rgb(Math.floor(n * 0.5), 0);
  const bg = new Uint8Array(n * n);
  const stack = [];
  const push = (x, y, from) => {
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    const i = y * n + x;
    if (bg[i]) return;
    const c = rgb(x, y);
    if (dist(c, wall) > 150) return;
    if (dist(c, from) > 18) return;
    bg[i] = 1;
    stack.push([x, y]);
  };
  for (let x = 0; x < n; x++) { push(x, 0, wall); push(x, n - 1, rgb(x, n - 1)); }
  for (let y = 0; y < n; y++) { push(0, y, wall); push(n - 1, y, rgb(n - 1, y)); }
  while (stack.length) {
    const [x, y] = stack.pop();
    const c = rgb(x, y);
    push(x + 1, y, c); push(x - 1, y, c); push(x, y + 1, c); push(x, y - 1, c);
  }

  // full tonal range across the subject: stretch to the actual darkest/brightest, then a
  // gamma that gives the mid-tones weight so hair, glasses, beard and the shadow side are
  // solid shapes rather than a scatter of edge dots
  let lo = 1, hi = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (bg[y * n + x]) continue;
    const v = lum(x, y);
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  // drop stray specks: keep only the biggest connected blob of subject cells
  const seen = new Uint8Array(n * n);
  let best = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (bg[y * n + x] || seen[y * n + x]) continue;
    const comp = [], st2 = [[x, y]];
    seen[y * n + x] = 1;
    while (st2.length) {
      const [cx, cy] = st2.pop();
      comp.push([cx, cy]);
      for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
        const j = ny * n + nx;
        if (bg[j] || seen[j]) continue;
        seen[j] = 1;
        st2.push([nx, ny]);
      }
    }
    if (comp.length > best.length) best = comp;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!bg[y * n + x]) bg[y * n + x] = 1;
  for (const [cx, cy] of best) bg[cy * n + cx] = 0;

  const LO = Math.max(lo, 0.05);
  const shades = p.squares;
  const cells = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (bg[y * n + x]) continue;
      const v = lum(x, y);
      const t01 = Math.pow(Math.min(1, Math.max(0, (v - LO) / Math.max(0.001, hi - LO))), 1.4);
      const idx = Math.min(4, Math.max(1, Math.round(4 - t01 * 3)));
      cells.push({ x, y, fill: shades[idx] });
    }
  }
  return cells;
}

function photoCells(cells, x0, y0, cell) {
  // one fade for the whole portrait instead of a blink per cell: 4k animated rects
  // are heavy on a phone and rasterise badly when the card is scaled
  const body = cells.map((c) => staticSq(x0 + c.x * cell, y0 + c.y * cell, cell - 1, c.fill, 1.5)).join("");
  return `<g style="animation:fadein 0.9s ease-out both">${body}</g>`;
}

// ---------- cards ----------
async function header(t) {
  const p = PALETTE[t];
  const cell = 240 / PHOTO_N;
  const photo = await photoGrid(t);
  const body = [
    `<text x="24" y="34" fill="${p.dim}" font-size="11" letter-spacing="3">${sample ? "SAMPLE DATA" : "LIVE FROM GITHUB"}</text>`,
    photoCells(photo, 20, 56, cell),
    nameGrid(config.shortName, 264, 92, 6, t),
    txt(264, 186, config.role.toUpperCase(), p.dim, 12, 400, "start", 'letter-spacing="1.2"'),
    txt(264, 214, config.location, p.text, 12, 700, "start", 'letter-spacing="2"'),
  ].join("\n");
  const font = await fontBase64("SANDEEP SAGAR" + config.role + config.location + "SAMPLE DATALIVEFROMGITHUB");
  return shell({ w: 720, h: 320, t, font, body, label: "Sandeep Sagar" });
}

async function about(t) {
  const p = PALETTE[t];
  const rows = config.about.map((a, i) => {
    const hash = Buffer.from(a.message).toString("hex").slice(0, 7);
    const head = "";
    return { hash, message: a.message, date: a.date, head, i };
  });
  const body = [];
  body.push(txt(24, 36, "git log --graph", p.dim, 13));
  const lineX = 36;
  body.push(`<line x1="${lineX}" y1="56" x2="${lineX}" y2="${56 + rows.length * 44}" stroke="${p.squares[3]}" stroke-width="2" style="animation:grow ${CYCLE}s linear infinite;transform-origin:${lineX}px 56px;animation-fill-mode:both"/>`);
  rows.forEach((r, i) => {
    const y = 72 + i * 44;
    body.push(staticSq(lineX - 4, y - 9, 8, p.squares[3], 4.5));
    body.push(txt(52, y, r.hash, p.squares[3], 13));
    body.push(txt(118, y, r.message + r.head, p.text, 13));
    body.push(txt(696, y, r.date, p.dim, 12, 400, "end"));
  });
  const font = await fontBase64("git log --graph" + rows.map((r) => r.hash + r.message + r.head + r.date).join(""));
  return shell({ w: 720, h: 74 + rows.length * 44 + 16, t, font, body: body.join("\n"), label: "About, newest first" });
}

const SLUGS = {
  "Python": "python", "JavaScript": "javascript", "FastAPI": "fastapi", "SQLite": "sqlite",
  "PostgreSQL": "postgresql", "React": "react", "Node.js": "nodedotjs", "Express": "express",
  "Docker": "docker", "GitHub Actions": "githubactions", "Pytest": "pytest", "NumPy": "numpy",
  "scikit-learn": "scikitlearn", "Three.js": "threedotjs", "Git": "git", "Linux": "linux",
};

async function stack(t) {
  const p = PALETTE[t];
  const body = [txt(24, 36, "STACK", p.dim, 13)];
  const perRow = 4, cell = 158, gap = 10, x0 = 24, y0 = 56, rowH = 84;
  config.stack.forEach((name, i) => {
    const col = i % perRow, row = Math.floor(i / perRow);
    const x = x0 + col * (cell + gap), y = y0 + row * (rowH + gap);
    const delay = 0.3 + i * 0.09;
    const ic = icons[`si${(SLUGS[name] ?? "").replace(/(^|-)([a-z])/g, (m, d, c) => c.toUpperCase())}`];
    body.push(`<g style="animation:pop ${CYCLE}s linear infinite;animation-delay:${delay.toFixed(2)}s;animation-fill-mode:both">
      <rect x="${x}" y="${y}" width="${cell}" height="${rowH}" rx="10" fill="none" stroke="${p.border}"/>
      ${ic ? `<path transform="translate(${x + 16},${y + 16}) scale(1.1)" d="${ic.path}" fill="${p.squares[4]}"/>` : `<rect x="${x + 16}" y="${y + 16}" width="26" height="26" rx="6" fill="${p.squares[3]}"/>`}
      ${txt(x + 16, y + 68, name.toUpperCase(), p.text, 12, 700)}
    </g>`);
  });
  const rows = Math.ceil(config.stack.length / perRow);
  const font = await fontBase64("STACK" + config.stack.join("").toUpperCase());
  return shell({ w: 720, h: 56 + rows * rowH + (rows - 1) * gap + 20, t, font, body: body.join("\n"), label: "Stack" });
}

function tower(x, baseY, value, max, t, delay, label) {
  const p = PALETTE[t];
  const block = 9, gap = 2;
  const scale = Math.log10(value + 1) / Math.log10(max + 1);
  const blocks = Math.max(1, Math.round(scale * 10));
  const parts = [];
  for (let i = 0; i < blocks; i++) {
    parts.push(sq(x, baseY - (i + 1) * (block + gap), block, p.squares[i >= 7 ? 4 : i >= 4 ? 3 : 2], delay + i * 0.06, 2));
  }
  parts.push(txt(x + block / 2, baseY - blocks * (block + gap) - 10, String(value), p.text, 15, 700, "middle"));
  parts.push(txt(x + block / 2, baseY + 18, label.toUpperCase(), p.dim, 9, 400, "middle"));
  return parts.join("");
}

async function statsCard(t) {
  const p = PALETTE[t];
  const all = [
    ["contributions", stats.totalContributions ?? 0],
    ["commits", stats.commits || 0],
    ["repos", stats.repos || 0],
    ["prs", stats.prs || 0],
    ["issues", stats.issues || 0],
    ["stars", stats.stars || 0],
  ];
  // a zero says nothing good on a profile people screen, so it does not get a tower
  const items = all.filter(([, v]) => v > 0);
  const max = Math.max(...items.map(([, v]) => v), 1);
  const body = [txt(20, 34, "STATS", p.dim, 12)];
  body.push(txt(336, 34, sample ? "SAMPLE DATA" : "GITHUB · " + (stats.fetchedAt ?? "").slice(0, 10), p.dim, 10, 400, "end"));
  const baseY = 286;
  const step = Math.min(96, Math.floor((355 - 60) / Math.max(items.length, 1)));
  const startX = Math.round((355 - (items.length - 1) * step) / 2) - 4;
  items.forEach(([label, value], i) => {
    body.push(tower(startX + i * step, baseY, value, max, t, 0.3 + i * 0.2, label));
  });
  const font = await fontBase64("STATS" + all.map(([l, v]) => l + v).join("") + "SAMPLE DATAGITHUB · 0123456789-");
  return shell({ w: 355, h: 320, t, font, body: body.join("\n"), label: "GitHub stats" });
}

async function languagesCard(t) {
  const p = PALETTE[t];
  const all = stats.languages.slice(0, 5);
  const langs = all.filter((l) => Math.round((l.size / (all.reduce((n, x) => n + x.size, 0) || 1)) * 100) > 0);
  const total = langs.reduce((n, l) => n + l.size, 0) || 1;
  const body = [txt(20, 34, "LANGUAGES", p.dim, 12)];
  body.push(txt(336, 34, sample ? "SAMPLE DATA" : "GITHUB · " + (stats.fetchedAt ?? "").slice(0, 10), p.dim, 10, 400, "end"));
  const shares = langs.map((l) => Math.round((l.size / total) * 100));
  const ramp = [p.squares[4], p.squares[3], p.squares[2], p.squares[1], p.squares[0]];
  const order = [];
  shares.forEach((share, i) => { for (let n = 0; n < share; n++) order.push(i); });
  for (let i = 0; i < 100; i++) {
    const c = i % 10, r = Math.floor(i / 10);
    const idx = order[i] ?? langs.length - 1;
    body.push(sq(20 + c * 21, 54 + r * 21, 18, ramp[idx], 0.3 + i * 0.02, 3));
  }
  langs.forEach((l, i) => {
    const lx = 238, ly = 72 + i * 40;
    body.push(staticSq(lx, ly - 9, 10, ramp[i], 2));
    body.push(txt(lx + 16, ly, l.name, p.text, 10));
    body.push(txt(344, ly, `${shares[i]}%`, p.dim, 9, 400, "end"));
  });
  const font = await fontBase64("LANGUAGES" + langs.map((l) => l.name).join("") + "SAMPLE DATAGITHUB · 0123456789%-");
  return shell({ w: 355, h: 320, t, font, body: body.join("\n"), label: "Languages" });
}

function streakGrid(weeks, t) {
  const p = PALETTE[t];
  const body = [];
  const cell = 8, gap = 2, x0 = 20, y0 = 58;
  let total = 0, longest = 0, run = 0, bestStart = 0, current = 0;
  const flat = weeks.flat();
  flat.forEach((d, i) => {
    total += d.count;
    if (d.count > 0) { run++; if (run > longest) { longest = run; bestStart = i - run + 1; } } else { run = 0; }
  });
  for (let i = flat.length - 1; i >= 0 && flat[i].count > 0; i--) current++;
  weeks.forEach((week, w) => {
    week.forEach((d, day) => {
      const i = w * 7 + day;
      const lit = i >= bestStart && i < bestStart + longest;
      const shade = d.count === 0 ? p.squares[0] : d.count < 3 ? p.squares[1] : d.count < 6 ? p.squares[2] : d.count < 10 ? p.squares[3] : p.squares[4];
      const delay = lit ? 1.6 + (i - bestStart) * 0.05 : 0.2 + i * 0.004;
      body.push(sq(x0 + w * (cell + gap), y0 + day * (cell + gap), cell, shade, delay, 2));
    });
  });
  const rightX = x0 + weeks.length * (cell + gap) + 24;
  body.push(txt(rightX, y0 + 34, String(total), p.text, 26, 700));
  body.push(txt(rightX, y0 + 52, "TOTAL CONTRIBUTIONS", p.dim, 10));
  const showCurrent = current > 0;
  const longestY = showCurrent ? y0 + 158 : y0 + 100;
  if (showCurrent) {
    body.push(txt(rightX, y0 + 96, `${current} days`, p.text, 18, 700));
    body.push(txt(rightX, y0 + 114, "CURRENT STREAK", p.dim, 10));
  }
  body.push(txt(rightX, longestY, `${longest} days`, p.text, 18, 700));
  body.push(txt(rightX, longestY + 18, "LONGEST STREAK", p.dim, 10));
  body.push(txt(rightX, longestY + 38, `${flat[bestStart]?.date ?? ""} to ${flat[bestStart + longest - 1]?.date ?? ""}`, p.dim, 10));
  return body;
}

async function streak(t) {
  const p = PALETTE[t];
  const body = [txt(20, 34, "STREAK", p.dim, 12)];
  body.push(txt(696, 34, sample ? "SAMPLE DATA" : "GITHUB · " + (stats.fetchedAt ?? "").slice(0, 10), p.dim, 10, 400, "end"));
  body.push(...streakGrid(streakData(), t));
  const font = await fontBase64("STREAKTOTAL CONTRIBUTIONSCURRENT STREAKLONGEST STREAKSAMPLE DATAGITHUB · 0123456789 days to-");
  return shell({ w: 720, h: 272, t, font, body: body.join("\n"), label: "Contribution streak" });
}

async function projectsHeading(t) {
  const p = PALETTE[t];
  const body = [txt(24, 50, "PROJECTS", p.text, 24, 700), txt(24, 74, "FOUR THINGS WORTH OPENING", p.dim, 11)];
  const font = await fontBase64("PROJECTSFOUR THINGS WORTH OPENING");
  return shell({ w: 720, h: 92, t, font, body: body.join("\n"), label: "Projects" });
}

function wrap(text, max) {
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > max && line) { lines.push(line); line = w; }
    else line = (line + " " + w).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

async function projectCard(t, project, i) {
  const p = PALETTE[t];
  const lines = wrap(project.description, 40);
  const body = [
    txt(20, 40, project.name, p.text, 21, 700),
    ...lines.map((l, n) => txt(20, 66 + n * 18, l, p.dim, 12)),
  ];
  body.push(staticSq(20, 110, 9, p.squares[3], 2));
  body.push(txt(36, 119, project.language, p.dim, 11));
  project.tags.forEach((tag, n) => {
    const x = 108 + n * 98;
    body.push(`<rect x="${x}" y="104" width="90" height="22" rx="6" fill="none" stroke="${p.border}"/>`);
    body.push(txt(x + 45, 119, tag.toUpperCase(), p.dim, 10, 400, "middle"));
  });
  body.push(txt(336, 40, `0${i + 1}`, p.dim, 12, 400, "end"));
  const font = await fontBase64(project.name + project.description + project.language + project.tags.join("") + "0" + (i + 1));
  return shell({ w: 355, h: 148, t, font, body: body.join("\n"), label: project.name });
}

async function linkCard(t, link) {
  const p = PALETTE[t];
  const icon = icons[`si${link.icon[0].toUpperCase()}${link.icon.slice(1)}`];
  const body = [`<g style="animation:pop ${CYCLE}s linear infinite;animation-delay:0.3s;animation-fill-mode:both">
      <rect x="1" y="1" width="174" height="62" rx="10" fill="none" stroke="${p.border}"/>
      ${icon ? `<path transform="translate(14,20) scale(0.82)" d="${icon.path}" fill="${p.text}"/>` : ""}
      ${txt(44, 38, link.label.toUpperCase(), p.text, 12, 700)}
    </g>`];
  const font = await fontBase64(link.label.toUpperCase());
  return shell({ w: 176, h: 64, t, font, body: body.join("\n"), label: `${link.label} link` });
}

async function footer(t) {
  const p = PALETTE[t];
  const body = [txt(24, 38, "$ git push origin main", p.dim, 13)];
  for (let i = 0; i < 30; i++) {
    body.push(sq(24 + i * 20, 54, 14, p.squares[3], 0.3 + i * 0.03, 3));
  }
  body.push(txt(696, 38, "Everything up-to-date", p.dim, 12, 400, "end"));
  const font = await fontBase64("$ git push origin mainEverything up-to-date");
  return shell({ w: 720, h: 90, t, font, body: body.join("\n"), label: "Footer" });
}

// ---------- write everything ----------
mkdirSync(join(here, "cards"), { recursive: true });
const cards = {
  header, about, stack, "stats": statsCard, "languages": languagesCard, streak,
  "projects-heading": projectsHeading, footer,
};
const files = {};
for (const t of ["light", "dark"]) {
  for (const [name, fn] of Object.entries(cards)) {
    const svg = await fn(t);
    const file = `${name}-${t}.svg`;
    writeFileSync(join(here, "cards", file), svg);
    files[`${name}-${t}`] = file;
  }
  for (let i = 0; i < config.projects.length; i++) {
    const svg = await projectCard(t, config.projects[i], i);
    const file = `project-${i + 1}-${t}.svg`;
    writeFileSync(join(here, "cards", file), svg);
    files[`project-${i + 1}-${t}`] = file;
  }
  for (let i = 0; i < config.links.length; i++) {
    const svg = await linkCard(t, config.links[i]);
    const file = `link-${i + 1}-${t}.svg`;
    writeFileSync(join(here, "cards", file), svg);
    files[`link-${i + 1}-${t}`] = file;
  }
}

const pic = (base, w, alt, link) => {
  const inner = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${base}-dark.svg">
  <img src="profile/cards/${base}-light.svg" width="${w}" alt="${esc(alt)}">
</picture>`;
  return link ? `<a href="${link}">${inner}</a>` : inner;
};

const readme = `# ${config.shortName}

${pic("header", "100%", `${config.shortName}: photo and name drawn as contribution squares`)}
${pic("about", "100%", "About, as a git log")}
${pic("stack", "100%", "Stack")}

${pic("stats", "49%", "GitHub stats")} ${pic("languages", "49%", "Languages")}

${pic("streak", "100%", "Contribution streak")}

${pic("projects-heading", "100%", "Projects")}

${config.projects.map((pr, i) => `<a href="${pr.url}">${pic(`project-${i + 1}`, "49%", pr.name)}</a>`).join(" ")}

${config.links.map((l, i) => `<a href="${l.url}">${pic(`link-${i + 1}`, "23%", l.label)}</a>`).join(" ")}

${pic("footer", "100%", "Footer")}
`;
writeFileSync(join(root, "README.MD"), readme);
console.log(`Wrote ${Object.keys(files).length} cards and README.MD${sample ? " (sample data)" : ""}.`);
