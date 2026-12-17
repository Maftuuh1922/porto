// Path-aligned 100% ASCII Black Flash lightning erupting from the black hole shadow.
// Matches the exact typographic scale and fiery optical bloom of the ASCII black hole:
// bold, cleanly spaced, non-alphabetic ASCII symbols (# % @ = / \ | < > ^ v * + x)
// with pitch-black interiors and searing blood-crimson / fiery-scarlet glowing rims.

interface Pt {
  x: number;
  y: number;
}

interface BoltSample {
  x: number;
  y: number;
  u: number;
  size: number;
  glyph: number;
  hero: boolean;
  glint: boolean;
}

interface SparkGlyph {
  x: number;
  y: number;
  size: number;
  glyph: number;
  row: number;
  alpha: number;
}

interface ShardGlyph {
  x: number;
  y: number;
  size: number;
  glyph: number;
  hot: boolean;
}

interface AsciiFlashFrame {
  coreSamples: BoltSample[];
  auraGlyphs: SparkGlyph[];
  centerGlyphs: SparkGlyph[];
  shards: ShardGlyph[];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pure symbolic ASCII lightning ramp (NO alphabetic letters like N/Z!)
// Extra padding inside 44x52 cells allows a rich baked scarlet bloom halo around every glyph.
const RAMP = '.:;+-=*x%#@/\\|<>^v';
const GW = 44;
const GH = 52;
const atlas = document.createElement('canvas');
atlas.width = GW * RAMP.length;
atlas.height = GH * 6;
const pen = atlas.getContext('2d')!;
pen.font = '900 32px monospace';
pen.textAlign = 'center';
pen.textBaseline = 'middle';
pen.lineJoin = 'round';

// Rows 0..3: pure zero-blue glowing additive ASCII glyphs (blood-crimson -> scarlet -> fiery orange -> gold-white)
const GLOW_ROWS: Array<[string, string, number]> = [
  ['#cc0a00', '#990000', 8],  // row 0: deep blood-crimson crackle
  ['#ff1e00', '#ff1200', 10], // row 1: searing pure scarlet rim
  ['#ff7300', '#ff3b00', 10], // row 2: fiery black-hole orange hot edge
  ['#fff3cc', '#ff6e00', 12], // row 3: incandescent gold-white core flare
];
GLOW_ROWS.forEach(([col, glow, blur], row) => {
  pen.save();
  pen.fillStyle = col;
  pen.shadowColor = glow;
  pen.shadowBlur = blur;
  [...RAMP].forEach((ch, i) => {
    pen.fillText(ch, i * GW + GW / 2, row * GH + GH / 2);
  });
  pen.restore();
});

// Row 4 & 5: BLACK FLASH SIGNATURE GLYPHS — pitch-black ASCII symbol wrapped in blazing crimson bloom!
const RIM_SPECS: Array<[number, string, string, string, number]> = [
  [4, '#ff1800', '#ff3800', '#ff1200', 6.8], // pure blood-crimson glowing outline + pitch-black center
  [5, '#ff4500', '#ffa028', '#ff2a00', 6.2], // fiery scarlet-orange glowing outline near impact core
];
for (const [row, outerRim, innerRim, shadowCol, lw] of RIM_SPECS) {
  [...RAMP].forEach((ch, i) => {
    const cx = i * GW + GW / 2;
    const cy = row * GH + GH / 2;
    // Blazing crimson neon-plasma outer halo baked into the glyph cell
    pen.save();
    pen.shadowColor = shadowCol;
    pen.shadowBlur = 11;
    pen.strokeStyle = outerRim;
    pen.lineWidth = lw;
    pen.strokeText(ch, cx, cy);
    pen.restore();

    // Crisp hot inner rim
    pen.strokeStyle = innerRim;
    pen.lineWidth = lw * 0.44;
    pen.strokeText(ch, cx, cy);

    // Solid pitch-black void interior — unmistakable Black Flash inverted luminance!
    pen.fillStyle = '#020000';
    pen.fillText(ch, cx, cy);
  });
}

function ci(ch: string): number {
  const idx = RAMP.indexOf(ch);
  return idx >= 0 ? idx : 0;
}

// Pick varied, bold symbolic ASCII characters matching the segment angle (never consecutive identical letters!)
function boltChar(angle: number, stepIdx: number, u: number, r: number): number {
  if (u > 0.84) return ci(r > 0.5 ? '*' : r > 0.25 ? '^' : '+');
  // Alternate between heavy lightning-mass symbols and directional slash/angle symbols to avoid zipper repeats
  if (stepIdx % 2 === 0 && r > 0.32) {
    return ci(r > 0.78 ? '#' : r > 0.54 ? '%' : 'x');
  }
  const a = ((angle % Math.PI) + Math.PI) % Math.PI;
  if (a < 0.36 || a > Math.PI - 0.36) return ci(r > 0.45 ? '=' : r > 0.2 ? '<' : '>');
  if (a > Math.PI * 0.5 - 0.36 && a < Math.PI * 0.5 + 0.36) return ci(r > 0.5 ? '|' : r > 0.25 ? '^' : 'v');
  if (a < Math.PI * 0.5) return ci(r > 0.3 ? '\\' : '>');
  return ci(r > 0.3 ? '/' : '<');
}

function emitBolt(
  coreOut: BoltSample[],
  auraOut: SparkGlyph[],
  startX: number,
  startY: number,
  angle: number,
  length: number,
  baseSize: number,
  segs: number,
  seed: number,
  curveBias: number,
  hero: boolean,
): Pt[] {
  const rand = mulberry32(seed);
  const pts: Pt[] = [{ x: startX, y: startY }];
  let curAngle = angle;
  let px = startX;
  let py = startY;
  const stepLen = length / segs;

  for (let i = 1; i <= segs; i++) {
    const u = i / segs;
    const zigSign = (i % 2 === 0 ? 1 : -1) * (rand() > 0.16 ? 1 : -1);
    const kink = zigSign * (0.34 + rand() * 0.52) * (1 - u * 0.22) + curveBias * 0.11;
    const segAngle = curAngle + kink;
    const d = stepLen * (0.76 + rand() * 0.5);
    px += Math.cos(segAngle) * d;
    py += Math.sin(segAngle) * d;
    pts.push({ x: px, y: py });
    curAngle = angle + (segAngle - angle) * 0.36 + curveBias * u * 0.35;
  }

  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segLens.push(l);
    totalLen += l;
  }

  let acc = 0;
  let stepIdx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const l = segLens[i] || 1;
    const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const nx = -(p1.y - p0.y) / l;
    const ny = (p1.x - p0.x) / l;

    let s = 0;
    while (s < l) {
      const u = Math.min(1, (acc + s) / (totalLen || 1));
      // Bold, legible ASCII scale matching the black hole's 5x6.7 glyphs — NO hairline stippling!
      const minSize = hero ? 3.8 : 3.2;
      const size = Math.max(minSize, baseSize * (1 - u * 0.44));
      const tFrac = s / l;
      const x = p0.x + (p1.x - p0.x) * tFrac;
      const y = p0.y + (p1.y - p0.y) * tFrac;
      const r = rand();

      coreOut.push({
        x,
        y,
        u,
        size,
        glyph: boltChar(ang, stepIdx, u, r),
        hero,
        glint: hero && s === 0 && i >= 2 && i <= pts.length - 2 && r > 0.45,
      });

      // Sparse, crisp glowing crimson/orange ASCII sparks licking off the jagged bolt flanks
      if (r > (hero ? 0.54 : 0.7)) {
        const side = rand() > 0.5 ? 1 : -1;
        const spread = size * (0.52 + rand() * 0.42);
        const sparkSet = '*+x:/\\^v';
        auraOut.push({
          x: x + nx * side * spread,
          y: y + ny * side * spread,
          size: Math.max(2.6, size * (0.58 + rand() * 0.24)),
          glyph: ci(sparkSet[Math.floor(rand() * sparkSet.length)]),
          row: u < 0.38 && rand() > 0.4 ? 2 : 1,
          alpha: (0.94 - u * 0.34) * (0.75 + rand() * 0.25),
        });
      }

      stepIdx++;
      // Clean typographic rhythm so every individual ASCII character stays crisp and separated!
      s += size * 0.62;
    }
    acc += l;
  }

  return pts;
}

// 4 dominant space-tearing ASCII Black Flash bolts + 4 erratic crackling tendrils (clean silhouette, zero spiderweb clutter!)
const HERO_ANGLES = [-2.26, -0.7, 0.46, 2.34];
const MINOR_ANGLES = [-1.48, -0.1, 1.32, 2.94];

const FRAMES: AsciiFlashFrame[] = Array.from({ length: 4 }, (_, fIdx) => {
  const rand = mulberry32(91813 + fIdx * 6247);
  const coreSamples: BoltSample[] = [];
  const auraGlyphs: SparkGlyph[] = [];
  const centerGlyphs: SparkGlyph[] = [];
  const shards: ShardGlyph[] = [];

  HERO_ANGLES.forEach((baseA, i) => {
    const angle = baseA + (rand() - 0.5) * 0.24;
    const len = i === 0 || i === 2 ? 70 + rand() * 10 : 58 + rand() * 9;
    const baseSize = 6.6 + rand() * 0.8;
    const curve = (i % 2 === 0 ? 1 : -1) * (0.34 + rand() * 0.38);
    const pts = emitBolt(
      coreSamples,
      auraGlyphs,
      Math.cos(angle) * 3.0,
      Math.sin(angle) * 3.0,
      angle,
      len,
      baseSize,
      9,
      3000 + fIdx * 313 + i * 59,
      curve,
      true,
    );

    // 1–2 bold jagged forks off each dominant bolt
    const forks = i % 2 === 0 ? 2 : 1;
    for (let fk = 0; fk < forks; fk++) {
      const origin = pts[Math.min(pts.length - 3, 2 + fk * 3)];
      const side = (fk + i) % 2 === 0 ? 1 : -1;
      emitBolt(
        coreSamples,
        auraGlyphs,
        origin.x,
        origin.y,
        angle + side * (0.46 + rand() * 0.52),
        len * (0.34 + rand() * 0.22),
        baseSize * 0.72,
        4,
        6000 + fIdx * 401 + i * 71 + fk * 29,
        side * 0.45,
        false,
      );
    }
  });

  MINOR_ANGLES.forEach((baseA, i) => {
    const angle = baseA + (rand() - 0.5) * 0.32;
    const len = 26 + rand() * 18;
    const baseSize = 4.9 + rand() * 0.7;
    emitBolt(
      coreSamples,
      auraGlyphs,
      Math.cos(angle) * 3.2,
      Math.sin(angle) * 3.2,
      angle,
      len,
      baseSize,
      5,
      11000 + fIdx * 277 + i * 43,
      (rand() - 0.5) * 0.8,
      false,
    );
  });

  // Clean, punchy incandescent ASCII rupture burst at the exact impact point
  centerGlyphs.push({ x: 0, y: 0, size: 7.4, glyph: ci('*'), row: 3, alpha: 1 });
  centerGlyphs.push({ x: 0, y: 0, size: 5.8, glyph: ci('@'), row: 3, alpha: 0.92 });
  const coreRing = ['#', '*', '+', 'x', '/', '\\'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const dist = i % 2 === 0 ? 4.4 + rand() * 2.8 : 2.6 + rand() * 1.4;
    centerGlyphs.push({
      x: Math.cos(a) * dist,
      y: Math.sin(a) * dist,
      size: i % 2 === 0 ? 4.6 : 3.8,
      glyph: ci(coreRing[i % coreRing.length]),
      row: dist < 4.2 ? 3 : 2,
      alpha: 0.94,
    });
  }

  // Crisp crimson-outlined pitch-black ASCII shrapnel shards flying radially outward
  const shardSet = '^v<>/\\#%';
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2;
    const dist = 14 + rand() * 36;
    shards.push({
      x: Math.cos(a) * dist,
      y: Math.sin(a) * dist,
      size: 3.4 + rand() * 1.6,
      glyph: ci(shardSet[Math.floor(rand() * shardSet.length)]),
      hot: i % 3 === 0,
    });
  }

  return { coreSamples, auraGlyphs, centerGlyphs, shards };
});

export function stellar(c: CanvasRenderingContext2D, t: number, alpha: number) {
  if (alpha <= 0.004) return;
  const frame = FRAMES[Math.abs(Math.floor(t * 9.5)) % FRAMES.length];

  c.save();
  c.translate(0, -2.0);
  c.rotate(0.03 * Math.sin(t * 1.4));
  const surge = (0.82 + 0.18 * alpha) * (1 + 0.045 * Math.sin(t * 12.6));
  c.scale(surge, surge);

  // 1. Intense zero-blue blood-crimson impact aura inside the dark shadow
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.min(1, alpha * 0.92);
  const bloom = c.createRadialGradient(0, 0, 0, 0, 0, 48);
  bloom.addColorStop(0, '#ff7300d8');
  bloom.addColorStop(0.16, '#ff1200d0');
  bloom.addColorStop(0.42, '#b8000084');
  bloom.addColorStop(0.74, '#54000030');
  bloom.addColorStop(1, '#18000000');
  c.fillStyle = bloom;
  c.fillRect(-50, -50, 100, 100);

  // Strong local scarlet bloom beads hugging every bolt so the black ASCII lightning POPs against the dark shadow!
  for (let i = 0; i < frame.coreSamples.length; i += 2) {
    const s = frame.coreSamples[i];
    const br = s.size * (s.hero ? 1.7 : 1.3);
    const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, br);
    g.addColorStop(0, s.u < 0.35 ? '#ff4a00a8' : '#ff140096');
    g.addColorStop(0.5, '#b8000048');
    g.addColorStop(1, '#60000000');
    c.globalAlpha = alpha * (0.88 - s.u * 0.3);
    c.fillStyle = g;
    c.fillRect(s.x - br, s.y - br, br * 2, br * 2);
  }

  // 2. Crisp glowing scarlet/orange ASCII crackle sparks hugging the bolts
  for (const ag of frame.auraGlyphs) {
    const w = ag.size * 1.15;
    const h = ag.size * 1.36;
    c.globalAlpha = Math.min(1, alpha * ag.alpha);
    c.drawImage(atlas, ag.glyph * GW, ag.row * GH, GW, GH, ag.x - w * 0.5, ag.y - h * 0.5, w, h);
  }

  // 3. BLACK FLASH ASCII LIGHTNING BOLTS: bold crimson-rimmed PITCH-BLACK ASCII symbols!
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = Math.min(1, alpha * 1.15);
  for (const s of frame.coreSamples) {
    const w = s.size * 1.18;
    const h = s.size * 1.4;
    const row = s.u < 0.25 ? 5 : 4;
    c.drawImage(atlas, s.glyph * GW, row * GH, GW, GH, s.x - w * 0.5, s.y - h * 0.5, w, h);
  }

  // Crimson-outlined pitch-black ASCII shards
  c.globalAlpha = Math.min(1, alpha * 0.98);
  for (const sh of frame.shards) {
    const w = sh.size * 1.18;
    const h = sh.size * 1.4;
    const row = sh.hot ? 5 : 4;
    c.drawImage(atlas, sh.glyph * GW, row * GH, GW, GH, sh.x - w * 0.5, sh.y - h * 0.5, w, h);
  }

  // 4. Blazing gold-white & orange-scarlet ASCII impact rupture at the strike epicenter + kink glints
  c.globalCompositeOperation = 'lighter';
  for (const s of frame.coreSamples) {
    if (!s.glint) continue;
    const gs = s.size * 0.95;
    c.globalAlpha = alpha * 0.92;
    c.drawImage(atlas, ci('*') * GW, 3 * GH, GW, GH, s.x - gs * 0.5, s.y - gs * 0.6, gs, gs * 1.2);
  }

  for (const cg of frame.centerGlyphs) {
    const w = cg.size * 1.18;
    const h = cg.size * 1.4;
    c.globalAlpha = Math.min(1, alpha * cg.alpha);
    c.drawImage(atlas, cg.glyph * GW, cg.row * GH, GW, GH, cg.x - w * 0.5, cg.y - h * 0.5, w, h);
  }

  c.restore();
}
