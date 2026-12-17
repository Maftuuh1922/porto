import { singularity } from './rift';
import { drawPalms, prepare } from './marble';
import { wormhole } from './wormhole';

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export async function mountGravityHero(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const btn = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const passage = root.querySelector<HTMLElement>('[data-passage]')!;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');

  // --- Interactive Left / Right Carousel for .passage ---
  const slides = Array.from(passage.querySelectorAll<HTMLElement>('[data-slide]'));
  const dots = Array.from(passage.querySelectorAll<HTMLButtonElement>('[data-jump]'));
  const kickerEl = passage.querySelector<HTMLElement>('[data-kicker]');
  const titleEl = passage.querySelector<HTMLAnchorElement>('[data-title]');
  const noteEl = passage.querySelector<HTMLElement>('[data-passage-note]');
  let activeIndex = 0;

  function selectSlide(next: number) {
    if (!slides.length) return;
    const total = slides.length;
    activeIndex = ((next % total) + total) % total;
    const leftIdx = (activeIndex - 1 + total) % total;
    const rightIdx = (activeIndex + 1) % total;

    slides.forEach((el, idx) => {
      const pos =
        idx === activeIndex ? 'center' : idx === leftIdx ? 'left' : idx === rightIdx ? 'right' : 'hidden';
      el.dataset.pos = pos;
      el.tabIndex = idx === activeIndex ? 0 : -1;
    });
    dots.forEach((d, idx) => d.setAttribute('aria-selected', String(idx === activeIndex)));

    const cur = slides[activeIndex];
    const num = String(activeIndex + 1).padStart(2, '0');
    const tot = String(total).padStart(2, '0');
    if (kickerEl) kickerEl.textContent = `${num} / ${tot} · ${cur.dataset.tag ?? ''}`;
    if (noteEl) noteEl.textContent = cur.dataset.note ?? '';
    if (titleEl) {
      titleEl.href = cur.dataset.href ?? '#portfolio';
      if (cur.dataset.ext) {
        titleEl.target = '_blank';
        titleEl.rel = 'noopener';
      } else {
        titleEl.removeAttribute('target');
        titleEl.removeAttribute('rel');
      }
      titleEl.innerHTML = `${cur.dataset.name ?? ''} <span aria-hidden="true">↗</span>`;
    }
  }

  passage.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((navBtn) => {
    navBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectSlide(activeIndex + Number(navBtn.dataset.dir || 0));
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      selectSlide(Number(dot.dataset.jump || 0));
    });
  });

  slides.forEach((el, idx) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (el.dataset.pos === 'left') selectSlide(activeIndex - 1);
      else if (el.dataset.pos === 'right') selectSlide(activeIndex + 1);
      else if (idx === activeIndex) {
        const href = el.dataset.href;
        if (href) {
          if (el.dataset.ext) window.open(href, '_blank', 'noopener');
          else window.location.href = href;
        }
      }
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });
  });

  // Keyboard ArrowLeft / ArrowRight when passage showcase is active
  addEventListener('keydown', (e) => {
    if (!passage.classList.contains('ready')) return;
    if (e.key === 'ArrowLeft') selectSlide(activeIndex - 1);
    else if (e.key === 'ArrowRight') selectSlide(activeIndex + 1);
  });

  // Touch swipe left / right on mobile
  let touchStartX: number | null = null;
  passage.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0]?.clientX ?? null;
  }, { passive: true });
  passage.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 36) selectSlide(activeIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  await prepare();
  const stars = Array.from({ length: 1100 }, () => [Math.random() - 0.5, Math.random() - 0.5, Math.random()]);
  let paused = false,
    time = 0,
    prev = 0,
    id = 0,
    mx = 0,
    my = 0,
    x = 0,
    y = 0,
    visible = true;

  function request() {
    if (!id && visible && !document.hidden) id = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    id = 0;
    const active = !paused && !reduced.matches;
    if (active) {
      time += Math.min(60, now - prev) * 0.001;
      x += (mx - x) * 0.08;
      y += (my - y) * 0.08;
    }
    prev = now;

    const w = stage.clientWidth,
      h = stage.clientHeight,
      dpr = Math.min(2, Math.max(1.5, devicePixelRatio), 2400 / w);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const p = reduced.matches
      ? 0
      : Math.min(1, Math.max(0, -root.getBoundingClientRect().top / Math.max(1, root.offsetHeight - h)));
    const beat = reduced.matches ? 0 : time < 3.6 ? 0 : (time - 3.6) % 11.6;
    const auto = 1 - smooth(0, 0.16, p);
    const dive = auto * smooth(1.08, 2.86, beat) * (1 - smooth(3.03, 4.58, beat));
    const second = auto * smooth(6.2, 7.6, beat) * (1 - smooth(7.8, 9.48, beat));
    const code = Math.max(auto * smooth(2.68, 3.1, beat) * (1 - smooth(8.1, 9.62, beat)), smooth(0.1, 0.42, p));
    const out = Math.max(smooth(0, 0.14, p), auto * smooth(0.4, 1.95, beat) * (1 - smooth(8.78, 10.3, beat)));
    const pull = smooth(0.08, 0.44, p);
    const burst = smooth(0.1, 0.44, p);
    const settle = smooth(0.56, 0.85, p);
    const lens = Math.max(dive, second * 0.81);
    const reveal = auto * smooth(3.5, 4.62, beat) * (1 - smooth(6.3, 7.49, beat));

    // Wormhole spiral peaks as you dive into the black hole interior (p = 0.22..0.64),
    // then opens cleanly into the interactive Greek ASCII showcase (p = 0.56..1.0)
    const tunnel = smooth(0.24, 0.36, p) * (1 - smooth(0.58, 0.76, p));
    const entry = smooth(0.56, 0.84, p);
    const spread = smooth(0.66, 0.96, p);

    stage.style.setProperty('--code', String(code));
    stage.style.setProperty('--tilt', String(dive));
    stage.style.setProperty('--out', String(out));
    stage.style.setProperty('--in', String(reveal));
    stage.style.setProperty('--progress', String(p));
    stage.style.setProperty('--entry', String(entry));
    stage.style.setProperty('--spread', String(spread));
    stage.style.setProperty('--leaving', String(smooth(0.18, 0.42, p)));
    passage.classList.toggle('ready', entry > 0.35);

    ctx.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, (h * dpr) / 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'black';
    ctx.fillRect(-w / 2, -h / 2, w, h);

    const size = w / h <= 1.2 ? Math.min(w * 1.05, h * 0.59) : Math.min(w * 0.66, h * 0.98);
    const warp = Math.max(burst * (1 - settle), lens * 0.67);
    const zoom = 1 + 3.6 * smooth(0, 0.34, p) + 11 * smooth(0.28, 0.6, p);

    ctx.translate(x * size * 0.024, y * size * 0.019);
    ctx.fillStyle = '#fff5f0';
    for (const [a, b, k] of stars) {
      const drift = 1 + 0.15 * Math.sin(0.52 * time + k * 6.28);
      const sx = a * w * (drift + warp * k),
        sy = b * h * (drift + warp * k),
        l = k * 1.7;
      ctx.globalAlpha = k * (0.43 + 0.2 * Math.sin(time + k * 83) + warp * 0.35) * (1 - tunnel * 0.55);
      if (warp > 0.02) {
        ctx.strokeStyle = '#ffdfd9';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx * (1 + warp * 0.14), sy * (1 + warp * 0.14));
        ctx.stroke();
      } else ctx.fillRect(sx, sy, l, l);
    }

    const away = Math.max(smooth(0, 0.22, p), smooth(0.23, 0.81, lens));
    const push = 1 + 0.17 * smooth(0, 1.7, beat) + 0.08 * reveal - 0.17 * smooth(9, 11.6, beat);
    ctx.save();
    ctx.rotate(0.074 * Math.sin((beat * Math.PI) / 5.8) + 0.21 * dive - 0.13 * second);
    ctx.scale(push, push);
    const grip = reduced.matches ? 0 : smooth(0, 0.15, p) * (1 - smooth(0.67, 0.96, p));
    const held = reduced.matches ? 1 : smooth(2.55, 3.98, time);

    // Star silhouette inside the black hole void:
    // appears when zooming into the shadow (auto-dive OR scroll-dive p=0.07..0.44)
    const starAlpha = Math.max(
      smooth(0.25, 0.68, lens),
      smooth(0.07, 0.2, p) * (1 - smooth(0.27, 0.36, p)),
    );

    if (p < 0.4) {
      const fade = smooth(0.25, 0.39, p);
      singularity(
        ctx,
        (size / 600) * (1 + 0.02 * held + (zoom - 1) + 3.1 * lens * lens),
        time + dive * 0.44 + 3 * p,
        -0.235 + x * 0.06 + 0.075 * Math.sin(time * 0.7) - pull * 1.15 - 0.33 * dive,
        starAlpha,
      );
      if (fade > 0) {
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#000';
        ctx.fillRect(-2 * w, -2 * h, 4 * w, 4 * h);
      }
    }

    ctx.globalAlpha = 1;
    if (away < 1) drawPalms(ctx, size, time, grip, away, reduced.matches, code);

    // Reflected light where the fingertips frame the photon ring
    if (held > 0 && away < 1) {
      ctx.save();
      ctx.scale(size / 600, size / 600);
      ctx.globalCompositeOperation = 'lighter';
      const contact = ctx.createRadialGradient(0, 0, 37, 0, 0, 92);
      contact.addColorStop(0, '#ff773000');
      contact.addColorStop(0.32, '#ff892956');
      contact.addColorStop(1, '#ff5f0000');
      ctx.globalAlpha = held * (1 - away) * (0.76 + 0.14 * Math.sin(time * 2));
      ctx.fillStyle = contact;
      ctx.fillRect(-140, -140, 280, 280);
      ctx.restore();
    }
    ctx.restore();

    // 3D Swirling ASCII Wormhole Spiral Tunnel into another dimension
    if (tunnel > 0.004) {
      wormhole(ctx, w, h, p, time, tunnel);
    }

    const flare =
      Math.exp(-(((beat - 2.94) / 0.134) ** 2)) + 0.65 * Math.exp(-(((beat - 7.74) / 0.17) ** 2));
    if (flare > 0.01 && auto) {
      ctx.globalAlpha = flare * 0.27 * auto;
      ctx.fillStyle = '#ffebd2';
      ctx.fillRect(-w, -h, w * 2, h * 2);
    }
    if (active) request();
  }

  stage.addEventListener('pointermove', (e) => {
    mx = e.clientX / stage.clientWidth - 0.5;
    my = e.clientY / stage.clientHeight - 0.5;
  });
  root.querySelector<HTMLButtonElement>('.replay')!.onclick = () => {
    root.scrollIntoView({ behavior: 'instant', block: 'start' });
    time = 0;
    prev = performance.now();
    paused = false;
    btn.textContent = btn.dataset.stop!;
    request();
  };
  btn.onclick = () => {
    paused = !paused;
    btn.textContent = (paused ? btn.dataset.play : btn.dataset.stop)!;
    request();
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    request();
  }).observe(root);
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  document.addEventListener('visibilitychange', request);
  reduced.addEventListener('change', request);
  request();
}
