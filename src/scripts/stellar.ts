// Glowing 8-point star silhouette revealed inside the black hole shadow
// in the exact same fiery amber/crimson/white-hot palette as the singularity.
const starOuter = new Path2D();
const starInner = new Path2D();
for (let i = 0; i < 16; i++) {
  const a = (i * Math.PI) / 8 - Math.PI / 2;
  const rOut = i % 2 ? 4.2 : i % 4 ? 13.8 : i % 8 ? 22.5 : 26.0;
  const rIn = rOut * 0.56;
  const x1 = rOut * Math.cos(a), y1 = rOut * Math.sin(a);
  const x2 = rIn * Math.cos(a), y2 = rIn * Math.sin(a);
  if (i === 0) {
    starOuter.moveTo(x1, y1);
    starInner.moveTo(x2, y2);
  } else {
    starOuter.lineTo(x1, y1);
    starInner.lineTo(x2, y2);
  }
}
starOuter.closePath();
starInner.closePath();

const glyphs = '*+x:#.@';

export function stellar(c: CanvasRenderingContext2D, t: number, alpha: number) {
  if (alpha <= 0.004) return;
  c.save();
  c.translate(0, -4);
  c.rotate(0.06 * Math.sin(t * 0.72));
  const pulse = (0.72 + 0.28 * alpha) * (1 + 0.045 * Math.cos(t * 2.6));
  c.scale(pulse, pulse);
  c.globalCompositeOperation = 'lighter';

  // Soft matching cosmic aura inside the dark shadow
  c.globalAlpha = alpha * 0.92;
  const aura = c.createRadialGradient(0, 0, 0, 0, 0, 32);
  aura.addColorStop(0, '#fff4cf');
  aura.addColorStop(0.22, '#ff9c42bf');
  aura.addColorStop(0.54, '#e64c1648');
  aura.addColorStop(1, '#ff450000');
  c.fillStyle = aura;
  c.fillRect(-34, -34, 68, 68);

  // Outer glowing star silhouette
  const fill = c.createRadialGradient(0, 0, 0, 0, 0, 26);
  fill.addColorStop(0, '#fffbe6');
  fill.addColorStop(0.35, '#ffbe6b');
  fill.addColorStop(0.74, '#ff6828');
  fill.addColorStop(1, '#b82a0e');
  c.globalAlpha = Math.min(1, alpha * 1.15);
  c.fillStyle = fill;
  c.fill(starOuter);

  // Crisp luminous rim + inner incandescent star core
  c.lineWidth = 0.42;
  c.strokeStyle = '#ffe5a3';
  c.stroke(starOuter);
  c.globalAlpha = alpha * 0.95;
  c.fillStyle = '#fff9df';
  c.fill(starInner);

  // ASCII sparks aligned along the 8 rays and orbiting gently
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold 2.4px monospace';
  for (let ray = 0; ray < 8; ray++) {
    const a = (ray * Math.PI) / 4 - Math.PI / 2;
    const maxR = ray % 2 === 0 ? 29 : 19;
    for (let step = 1; step <= 4; step++) {
      const frac = step / 4;
      const dist = 7 + frac * (maxR - 5);
      const jitter = Math.sin(t * 2.4 + ray * 1.9 + step * 2.1) * 0.6;
      c.globalAlpha = alpha * (0.9 - frac * 0.45) * (0.65 + 0.35 * Math.sin(t * 3.1 + ray + step));
      c.fillStyle = step < 3 ? '#fff3cc' : '#ff9140';
      c.fillText(glyphs[(ray + step) % glyphs.length], Math.cos(a) * dist, Math.sin(a) * dist + jitter);
    }
  }
  c.restore();
}
