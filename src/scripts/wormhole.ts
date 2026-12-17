import { strip } from './rift';

const TAU = Math.PI * 2;
const ARMS = 10;
const RINGS = 34;

export function wormhole(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  t: number,
  intensity: number,
) {
  if (intensity <= 0.004) return;
  const diag = Math.hypot(w, h) * 0.62;
  const minDim = Math.min(w, h);

  // Continuous forward travel into the wormhole driven by scroll + live time
  const flow = p * 5.2 + t * 0.42;
  const spin = p * 8.4 + t * 1.1;
  // Subtle warmth transition from fiery orange-red entry toward antique gold exit
  const emerge = Math.max(0, Math.min(1, (p - 0.36) / 0.28));

  // Gently curving 3D tunnel throat centerline as a function of normalized depth z (0 = camera, 1 = deep portal)
  const bendX = Math.sin(p * 6.8 + t * 0.65) * w * 0.075 * (1 - emerge * 0.65);
  const bendY = Math.cos(p * 5.4 + t * 0.52) * h * 0.06 * (1 - emerge * 0.65);

  const centerAt = (z: number): [number, number] => {
    const curve = z * z;
    return [
      bendX * curve + Math.sin(z * 4.2 - flow * 1.1) * w * 0.018 * z,
      bendY * curve + Math.cos(z * 3.7 - flow * 0.95) * h * 0.015 * z,
    ];
  };

  // True 3D perspective projection radius along Z (z=0 near camera, z=1 far vanishing eye)
  const radiusAt = (z: number): number => {
    const depth = 0.11 + Math.pow(z, 1.38) * 3.45;
    return (diag * 0.145) / depth;
  };

  const [vx, vy] = centerAt(1);
  const eyeR = radiusAt(1);

  c.save();

  // 1. Deep dimensional glow aura radiating from the far wormhole throat
  c.globalCompositeOperation = 'lighter';
  const auraR = minDim * (0.48 + 0.14 * emerge);
  const aura = c.createRadialGradient(vx, vy, eyeR * 0.4, vx, vy, auraR);
  aura.addColorStop(0, emerge > 0.45 ? '#fff3cf' : '#ffdca3');
  aura.addColorStop(0.18, emerge > 0.45 ? '#e8b36688' : '#ff7f2c96');
  aura.addColorStop(0.48, '#a6311036');
  aura.addColorStop(1, '#00000000');
  c.globalAlpha = intensity * 0.92;
  c.fillStyle = aura;
  c.fillRect(-w / 2, -h / 2, w, h);

  // 2. Smooth 3D perspective tunnel rings receding logarithmically along Z (72-seg smooth ellipses)
  for (let i = 0; i < RINGS; i++) {
    const z = (((i / RINGS) - (flow % 1)) + 1) % 1;
    const r = radiusAt(z);
    if (r < eyeR * 0.8 || r > diag * 1.45) continue;

    const [cx, cy] = centerAt(z);
    const nearness = 1 - z;
    const fadeEdge = Math.min(1, z * 9) * Math.min(1, nearness * 3.4);
    const rx = r;
    const ry = r * 0.9;

    c.beginPath();
    const segs = 72;
    const phase = spin * 0.45 + nearness * 5.2;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * TAU;
      // Gentle organic gravitational ripple along the cylindrical throat
      const ripple = 1 + 0.028 * Math.sin(a * 3 + phase) + 0.015 * Math.cos(a * 6 - phase * 1.2);
      const px = cx + Math.cos(a) * rx * ripple;
      const py = cy + Math.sin(a) * ry * ripple;
      if (s === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();

    const major = i % 3 === 0;
    c.strokeStyle = major
      ? (emerge > 0.5 ? '#ffebc0' : '#ffd28e')
      : i % 2 === 0
        ? '#f28d3b'
        : '#b9411b';
    c.lineWidth = Math.max(0.55, (major ? 2.6 : 1.35) * (0.25 + nearness * nearness * 1.45));
    c.globalAlpha = intensity * fadeEdge * (major ? 0.56 : 0.28);
    c.stroke();
  }

  // 3. Continuous 3D helical spiral streamlines with true perspective stroke-weight bands
  const bands: Array<[number, number, number, number]> = [
    // [uStart, uEnd, lineWidth, alphaMul]  (u = 1 - z: 0 = deep throat, 1 = camera foreground)
    [0.0, 0.38, 0.85, 0.42],
    [0.36, 0.72, 1.75, 0.52],
    [0.7, 1.0, 3.1, 0.6],
  ];
  for (let arm = 0; arm < ARMS; arm++) {
    const baseAngle = (arm / ARMS) * TAU;
    const brightArm = arm % 2 === 0;
    for (const [u0, u1, lw, aMul] of bands) {
      c.beginPath();
      const steps = 28;
      for (let s = 0; s <= steps; s++) {
        const u = u0 + ((u1 - u0) * s) / steps;
        const z = 1 - u;
        const r = radiusAt(z);
        const [cx, cy] = centerAt(z);
        // Tight helical twist along the cylinder wall
        const theta = baseAngle + spin * 0.85 + Math.pow(u, 0.86) * 5.6;
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r * 0.9;
        if (s === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.strokeStyle = brightArm
        ? (u0 > 0.65 ? '#fff0cf' : '#ffbe70')
        : (u0 > 0.65 ? '#ff9d4c' : '#d65220');
      c.lineWidth = brightArm ? lw : lw * 0.68;
      c.globalAlpha = intensity * aMul * (brightArm ? 0.95 : 0.62);
      c.stroke();
    }
  }

  // 4. Perspective-scaled glowing ASCII glyphs rushing past along the helical tunnel walls
  const glyphsPerArm = 26;
  for (let arm = 0; arm < ARMS; arm++) {
    const baseAngle = (arm / ARMS) * TAU;
    for (let k = 0; k < glyphsPerArm; k++) {
      const z = (((k / glyphsPerArm) - ((flow * 1.18 + arm * 0.11) % 1)) + 1) % 1;
      const u = 1 - z;
      const r = radiusAt(z);
      if (r < eyeR * 0.95 || r > diag * 1.38) continue;

      const [cx, cy] = centerAt(z);
      const theta = baseAngle + spin * 0.85 + Math.pow(u, 0.86) * 5.6;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r * 0.9;

      // Strong perspective glyph scaling: tiny deep inside -> bold large foreground rushing past
      const perspScale = r / (diag * 0.36);
      const gw = Math.max(4.2, Math.min(30, 11.5 * Math.pow(perspScale, 0.88)));
      const gh = gw * 1.36;

      const glyphIdx = Math.min(10, Math.max(1, Math.floor(2 + u * 8.4 + Math.sin(k * 2.1 + arm * 1.7) * 1.3)));
      const rowIdx = u > 0.76 ? 3 : u > 0.48 ? 2 : u > 0.22 ? 1 : 0;
      const depthFade = Math.min(1, u * 3.5) * Math.min(1, (1 - u) * 5.2 + 0.35);

      c.globalAlpha = Math.min(0.98, intensity * depthFade * (0.42 + 0.68 * u));
      c.drawImage(strip, glyphIdx * 20, rowIdx * 28, 20, 28, px - gw / 2, py - gh / 2, gw, gh);
    }
  }

  // 5. High-speed radial hyperspace streaks streaming along the outer wormhole walls
  for (let i = 0; i < 56; i++) {
    const seed = (i * 0.6180339887) % 1;
    const z = (((seed - (flow * 1.65) % 1)) + 1) % 1;
    const u = 1 - z;
    if (u < 0.18) continue;
    const r0 = radiusAt(z);
    const r1 = radiusAt(Math.max(0.01, z - 0.085));
    const [cx0, cy0] = centerAt(z);
    const [cx1, cy1] = centerAt(Math.max(0.01, z - 0.085));
    const a = i * (TAU / 56) + spin * 0.35 + u * 1.4;
    c.strokeStyle = i % 3 === 0 ? '#fff5db' : '#ff9c48';
    c.lineWidth = 0.7 + u * 1.6;
    c.globalAlpha = intensity * Math.sin(u * Math.PI) * 0.55;
    c.beginPath();
    c.moveTo(cx0 + Math.cos(a) * r0, cy0 + Math.sin(a) * r0 * 0.9);
    c.lineTo(cx1 + Math.cos(a + 0.12) * r1, cy1 + Math.sin(a + 0.12) * r1 * 0.9);
    c.stroke();
  }

  // 6. Deep dimensional portal eye at the far throat (dark warped singularity rimmed in white-gold)
  c.globalCompositeOperation = 'source-over';
  const portalR = Math.max(12, eyeR * (1.05 + emerge * 0.45));
  const eyeGrad = c.createRadialGradient(vx, vy, portalR * 0.18, vx, vy, portalR * 1.65);
  eyeGrad.addColorStop(0, 'rgba(6, 3, 2, 0.94)');
  eyeGrad.addColorStop(0.56, 'rgba(20, 8, 4, 0.78)');
  eyeGrad.addColorStop(0.76, emerge > 0.5 ? 'rgba(255, 240, 200, 0.85)' : 'rgba(255, 195, 118, 0.82)');
  eyeGrad.addColorStop(1, 'rgba(255, 140, 50, 0)');
  c.globalAlpha = intensity * (0.95 - emerge * 0.35);
  c.fillStyle = eyeGrad;
  c.beginPath();
  c.arc(vx, vy, portalR * 1.65, 0, TAU);
  c.fill();

  c.restore();
}
