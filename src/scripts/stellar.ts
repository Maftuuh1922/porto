// Authentic Jujutsu Kaisen Black-Flash-style jagged spatial lightning burst
// erupting from inside the black hole shadow: asymmetric whip-sharp pitch-black
// lightning bolts tearing past the photon ring, zero-blue hyper-saturated
// blood-crimson & fiery scarlet glowing rims, irregular shattered shards,
// and a violent asymmetrical impact flash core.

interface Pt {
  x: number;
  y: number;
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

interface BoltGeom {
  spine: Pt[];
  poly: Pt[];
  glints: Pt[];
  hero: boolean;
}

// Build an aggressive, whip-sharp jagged lightning ribbon tapering cleanly to a 0-width needle tip
function makeBolt(
  startX: number,
  startY: number,
  angle: number,
  length: number,
  baseWidth: number,
  segs: number,
  seed: number,
  curveBias: number,
  hero: boolean,
): BoltGeom {
  const rand = mulberry32(seed);
  const spine: Pt[] = [{ x: startX, y: startY }];
  const widths: number[] = [baseWidth];
  const glints: Pt[] = [];

  let curAngle = angle;
  let px = startX;
  let py = startY;
  const stepLen = length / segs;

  for (let i = 1; i <= segs; i++) {
    const u = i / segs;
    const zigSign = (i % 2 === 0 ? 1 : -1) * (rand() > 0.16 ? 1 : -1);
    const kink = zigSign * (0.3 + rand() * 0.52) * (1 - u * 0.25) + curveBias * 0.11;
    const segAngle = curAngle + kink;
    const d = stepLen * (0.76 + rand() * 0.52);
    px += Math.cos(segAngle) * d;
    py += Math.sin(segAngle) * d;
    spine.push({ x: px, y: py });

    // Aggressive razor-whip taper to 0 at tip, with sudden ink-wedge barbs along the mid-shaft
    const taper = i === segs ? 0 : Math.pow(1 - u, 1.48);
    const barb = i > 1 && i < segs - 1 && rand() > 0.6 ? 1.68 : 1.0;
    widths.push(i === segs ? 0 : Math.max(0.06, baseWidth * taper * barb * (0.7 + rand() * 0.48)));

    if (hero && i >= 2 && i <= segs - 2 && rand() > 0.56) {
      glints.push({ x: px, y: py });
    }
    curAngle = angle + (segAngle - angle) * 0.36 + curveBias * u * 0.38;
  }

  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < spine.length - 1; i++) {
    const pPrev = spine[Math.max(0, i - 1)];
    const pNext = spine[Math.min(spine.length - 1, i + 1)];
    const dx = pNext.x - pPrev.x;
    const dy = pNext.y - pPrev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const half = widths[i] * 0.5;
    left.push({ x: spine[i].x + nx * half, y: spine[i].y + ny * half });
    right.push({ x: spine[i].x - nx * half, y: spine[i].y - ny * half });
  }

  const tip = spine[spine.length - 1];
  const poly: Pt[] = [...left, tip, ...right.reverse()];
  return { spine, poly, glints, hero };
}

interface FlashFrame {
  corePoly: Pt[];
  impactRupture: Pt[];
  bolts: BoltGeom[];
  shards: Array<{ pts: Pt[]; hot: boolean }>;
  streaks: Array<{ x0: number; y0: number; x1: number; y1: number; w: number; hot: boolean }>;
}

// Violent asymmetric impact vectors — 4 space-tearing hero bolts decisively slash PAST the 43.8 photon ring!
const HERO_ANGLES = [-2.28, -0.74, 0.48, 2.34];
const MINOR_ANGLES = [-2.92, -1.52, -0.14, 1.15, 1.78, 2.84];

const FRAMES: FlashFrame[] = Array.from({ length: 4 }, (_, fIdx) => {
  const rand = mulberry32(31973 + fIdx * 4817);
  const bolts: BoltGeom[] = [];

  HERO_ANGLES.forEach((baseA, i) => {
    const angle = baseA + (rand() - 0.5) * 0.24;
    // Account for zigzag path shortening: length 68-82 reaches radial ~54-66, decisively piercing the 43.8 ring!
    const len = i === 0 || i === 2 ? 72 + rand() * 11 : 60 + rand() * 10;
    const width = 2.9 + rand() * 1.15;
    const curve = (i % 2 === 0 ? 1 : -1) * (0.35 + rand() * 0.45);

    const main = makeBolt(
      Math.cos(angle) * 1.1,
      Math.sin(angle) * 1.1,
      angle,
      len,
      width,
      10,
      3000 + fIdx * 313 + i * 59,
      curve,
      true,
    );
    bolts.push(main);

    for (let fk = 0; fk < 2; fk++) {
      const idx = Math.min(main.spine.length - 3, 2 + fk * 3);
      const origin = main.spine[idx];
      const side = (fk + i) % 2 === 0 ? 1 : -1;
      const forkAngle = angle + side * (0.42 + rand() * 0.58);
      const forkLen = len * (0.3 + rand() * 0.24);
      const fork = makeBolt(
        origin.x,
        origin.y,
        forkAngle,
        forkLen,
        width * 0.44,
        5,
        6000 + fIdx * 401 + i * 71 + fk * 29,
        side * 0.55,
        false,
      );
      bolts.push(fork);

      if (fk === 0 && fork.spine.length > 3) {
        const subOrig = fork.spine[2];
        bolts.push(
          makeBolt(
            subOrig.x,
            subOrig.y,
            forkAngle - side * (0.5 + rand() * 0.45),
            forkLen * 0.48,
            width * 0.22,
            4,
            8000 + fIdx * 211 + i * 37,
            -side * 0.35,
            false,
          ),
        );
      }
    }
  });

  MINOR_ANGLES.forEach((baseA, i) => {
    const angle = baseA + (rand() - 0.5) * 0.36;
    const len = 24 + rand() * 22;
    const width = 1.25 + rand() * 0.7;
    const main = makeBolt(
      Math.cos(angle) * 1.4,
      Math.sin(angle) * 1.4,
      angle,
      len,
      width,
      6,
      11000 + fIdx * 277 + i * 43,
      (rand() - 0.5) * 0.9,
      false,
    );
    bolts.push(main);

    if (rand() > 0.28 && main.spine.length > 3) {
      const origin = main.spine[2];
      const side = i % 2 === 0 ? 1 : -1;
      bolts.push(
        makeBolt(
          origin.x,
          origin.y,
          angle + side * (0.45 + rand() * 0.5),
          len * (0.38 + rand() * 0.26),
          width * 0.42,
          4,
          14000 + fIdx * 191 + i * 61,
          side * 0.45,
          false,
        ),
      );
    }
  });

  // Shattered asymmetrical pitch-black void epicenter
  const corePoly: Pt[] = [];
  const spikes = 18;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2 + (rand() - 0.5) * 0.26;
    const r = i % 2 === 0 ? 4.2 + rand() * 6.4 : 1.1 + rand() * 1.5;
    corePoly.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }

  // Chaotic, jagged asymmetrical spatial rupture flash (replaces tidy 4-point cross sparkle!)
  const impactRupture: Pt[] = [];
  const ruptureSpikes = 14;
  for (let i = 0; i < ruptureSpikes; i++) {
    const a = (i / ruptureSpikes) * Math.PI * 2 + (rand() - 0.5) * 0.34;
    const bigSpike = i % 2 === 0;
    const r = bigSpike
      ? (i % 4 === 0 ? 7.6 + rand() * 5.2 : 3.4 + rand() * 3.8)
      : 0.7 + rand() * 0.9;
    impactRupture.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }

  // Splintered, jagged irregular dark shrapnel shards (stretched slivers, NOT tidy triangles)
  const shards: Array<{ pts: Pt[]; hot: boolean }> = [];
  for (let i = 0; i < 24; i++) {
    const a = rand() * Math.PI * 2;
    const dist = 11 + rand() * 38;
    const cx = Math.cos(a) * dist;
    const cy = Math.sin(a) * dist;
    const len = 1.6 + rand() * 3.4;
    const wid = 0.45 + rand() * 1.05;
    const rot = a + (rand() - 0.5) * 0.7;
    const cR = Math.cos(rot), sR = Math.sin(rot);
    const local: Pt[] = [
      { x: len * 0.85, y: (rand() - 0.5) * wid * 0.4 },
      { x: len * 0.1, y: wid * (0.7 + rand() * 0.6) },
      { x: -len * 0.65, y: wid * (0.1 + rand() * 0.35) },
      { x: -len * 0.25, y: -wid * (0.65 + rand() * 0.55) },
    ];
    shards.push({
      pts: local.map((p) => ({ x: cx + p.x * cR - p.y * sR, y: cy + p.x * sR + p.y * cR })),
      hot: i % 3 === 0,
    });
  }

  // Intense radial needle spark streaks shooting outward across the event horizon
  const streaks: Array<{ x0: number; y0: number; x1: number; y1: number; w: number; hot: boolean }> = [];
  for (let i = 0; i < 36; i++) {
    const a = rand() * Math.PI * 2;
    const r0 = 7 + rand() * 30;
    const len = 3.2 + rand() * 9.5;
    streaks.push({
      x0: Math.cos(a) * r0,
      y0: Math.sin(a) * r0,
      x1: Math.cos(a) * (r0 + len),
      y1: Math.sin(a) * (r0 + len),
      w: 0.28 + rand() * 0.48,
      hot: i % 4 === 0,
    });
  }

  return { corePoly, impactRupture, bolts, shards, streaks };
});

function tracePoly(c: CanvasRenderingContext2D, pts: Pt[]) {
  if (!pts.length) return;
  c.beginPath();
  c.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
  c.closePath();
}

export function stellar(c: CanvasRenderingContext2D, t: number, alpha: number) {
  if (alpha <= 0.004) return;
  const frame = FRAMES[Math.abs(Math.floor(t * 10.5)) % FRAMES.length];

  c.save();
  c.translate(0, -2.0);
  c.rotate(0.035 * Math.sin(t * 1.5));
  const surge = (0.8 + 0.2 * alpha) * (1 + 0.05 * Math.sin(t * 13.5));
  c.scale(surge, surge);

  // 1. Pure ZERO-BLUE blood-crimson cursed-energy impact bloom (never drifts pink/magenta!)
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.min(1, alpha * 0.94);
  const bloom = c.createRadialGradient(0, 0, 0, 0, 0, 46);
  bloom.addColorStop(0, '#ff6800');
  bloom.addColorStop(0.14, '#eb0a00e0');
  bloom.addColorStop(0.38, '#b3000096');
  bloom.addColorStop(0.7, '#5c00003a');
  bloom.addColorStop(1, '#26000000');
  c.fillStyle = bloom;
  c.fillRect(-48, -48, 96, 96);

  // Faint blood-red spatial shockwave ring pulsing outward
  const shockR = 12 + ((t * 21) % 28);
  const shockFade = Math.max(0, 1 - (shockR - 12) / 28);
  c.globalAlpha = alpha * shockFade * 0.48;
  c.strokeStyle = '#e00600';
  c.lineWidth = 0.95 * shockFade + 0.2;
  c.beginPath();
  c.ellipse(0, 0, shockR * 1.15, shockR * 0.82, -0.35, 0, Math.PI * 2);
  c.stroke();

  // 2. Uneven, multi-pass ZERO-BLUE blood-crimson & fiery scarlet plasma aura hugging every jagged bolt
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Wide chaotic deep-blood plasma wisps (offset slightly per frame for organic cursed-energy turbulence)
  c.globalAlpha = Math.min(1, alpha * 0.62);
  c.strokeStyle = '#b80000';
  c.lineWidth = 3.8;
  c.save();
  c.translate(Math.sin(t * 21) * 0.35, Math.cos(t * 27) * 0.35);
  for (const b of frame.bolts) {
    tracePoly(c, b.poly);
    c.stroke();
  }
  tracePoly(c, frame.corePoly);
  c.stroke();
  c.restore();

  // Mid-layer hyper-saturated pure scarlet-crimson energy rim
  c.globalAlpha = Math.min(1, alpha * 0.92);
  c.strokeStyle = '#ff0c00';
  c.lineWidth = 2.0;
  for (const b of frame.bolts) {
    tracePoly(c, b.poly);
    c.stroke();
  }
  tracePoly(c, frame.corePoly);
  c.stroke();

  // Razor-thin molten fiery-orange edge hugging the pitch-black boundary (zero blue -> zero pink!)
  c.globalAlpha = Math.min(1, alpha * 0.96);
  c.strokeStyle = '#ff4800';
  c.lineWidth = 0.85;
  for (const b of frame.bolts) {
    tracePoly(c, b.poly);
    c.stroke();
  }
  tracePoly(c, frame.corePoly);
  c.stroke();

  // 3. BLACK FLASH INVERTED LUMINANCE: absolute obsidian-black lightning slicing through crimson fire!
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = Math.min(1, alpha * 1.15);
  c.fillStyle = '#020000';
  for (const b of frame.bolts) {
    tracePoly(c, b.poly);
    c.fill();
  }
  tracePoly(c, frame.corePoly);
  c.fill();

  // 4. Splintered pitch-black angular spatial shards rim-lit in pure crimson/fiery scarlet
  for (const sh of frame.shards) {
    tracePoly(c, sh.pts);
    c.globalAlpha = alpha * 0.94;
    c.strokeStyle = sh.hot ? '#ff4400' : '#db0600';
    c.lineWidth = 0.65;
    c.stroke();
    c.globalAlpha = alpha * 0.98;
    c.fillStyle = '#020000';
    c.fill();
  }

  // 5. Elongated radial needle spark streaks + blazing scarlet/amber hotspots at sharp bolt kinks
  c.globalCompositeOperation = 'lighter';
  for (const st of frame.streaks) {
    c.globalAlpha = alpha * (st.hot ? 0.85 : 0.62);
    c.strokeStyle = st.hot ? '#ff9426' : '#f21000';
    c.lineWidth = st.w;
    c.beginPath();
    c.moveTo(st.x0, st.y0);
    c.lineTo(st.x1, st.y1);
    c.stroke();
  }

  for (const b of frame.bolts) {
    for (const g of b.glints) {
      c.globalAlpha = alpha * 0.9;
      const gGrad = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, 3.0);
      gGrad.addColorStop(0, '#ffdf9e');
      gGrad.addColorStop(0.28, '#ff2400d8');
      gGrad.addColorStop(1, '#8a000000');
      c.fillStyle = gGrad;
      c.beginPath();
      c.arc(g.x, g.y, 3.0, 0, Math.PI * 2);
      c.fill();
    }
  }

  // 6. Violent asymmetrical jagged spatial-rupture flash right at the strike epicenter
  c.globalAlpha = Math.min(1, alpha * 0.98);
  c.strokeStyle = '#ff1400';
  c.lineWidth = 1.4;
  tracePoly(c, frame.impactRupture);
  c.stroke();
  c.fillStyle = '#ffe2a8';
  c.fill();

  c.restore();
}
