/*
 * Procedural placeholder "photography" for the Muralize site.
 * Runs in a browser (see render-placeholders.mjs). Every image is a painted-light
 * interior render with a mural, so the layout looks real before actual photos exist.
 * Replace the files in assets/img with real daylight photography when available.
 */
(function () {
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // Hand-painted edge: subdivide a polygon and jitter it slightly.
  function wob(ctx, pts, j, R, closed = true) {
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      if (!closed && i === n - 1) { out.push(a); break; }
      const b = pts[(i + 1) % n];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 24));
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([a[0] + (b[0] - a[0]) * t + (R() - 0.5) * j, a[1] + (b[1] - a[1]) * t + (R() - 0.5) * j]);
      }
    }
    ctx.beginPath();
    ctx.moveTo(out[0][0], out[0][1]);
    for (let i = 1; i < out.length; i++) ctx.lineTo(out[i][0], out[i][1]);
    if (closed) ctx.closePath();
  }
  function circlePts(cx, cy, rx, ry, n = 48, rot = 0) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const x = Math.cos(t) * rx, y = Math.sin(t) * ry;
      p.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return p;
  }
  function fillWob(ctx, pts, color, R, j = 2) { ctx.fillStyle = color; wob(ctx, pts, j, R); ctx.fill(); }
  function strokeWob(ctx, pts, color, width, R, j = 1.5) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    wob(ctx, pts, j, R, false); ctx.stroke();
  }
  function curve(fn, n = 60) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  // Brush streak + plaster texture laid over a painted surface.
  function texture(ctx, w, h, R, strength = 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    for (let i = 0; i < (w * h) / 600; i++) {
      const x = R() * w, y = R() * h, len = 10 + R() * 60;
      ctx.strokeStyle = R() > 0.5 ? `rgba(255,255,255,${0.10 * strength})` : `rgba(0,0,0,${0.10 * strength})`;
      ctx.lineWidth = 0.6 + R() * 2.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + (R() - 0.5) * 4); ctx.stroke();
    }
    ctx.restore();
  }
  function grain(ctx, w, h, R, amt = 18) {
    const img = ctx.getImageData(0, 0, w, h); const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (R() - 0.5) * amt;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  }
  function vignette(ctx, w, h, a = 0.35) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    g.addColorStop(0, 'rgba(30,22,16,0)'); g.addColorStop(1, `rgba(30,22,16,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }

  /* ---------------- Mural motifs ---------------- */
  const MURALS = {
    cafe(ctx, w, h, R) {
      const C = { cream: '#EAD9BF', olive: '#4E5B3A', olive2: '#6E7A4E', terra: '#B5573A', ochre: '#C89B4A', char: '#2E2B28', sand: '#D9C29C' };
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, w, h);
      fillWob(ctx, circlePts(w * 0.70, h * 0.30, h * 0.17, h * 0.17), C.ochre, R);
      // hills
      fillWob(ctx, [[0, h], ...curve(t => [t * w, h * (0.52 - 0.16 * Math.sin(t * Math.PI * 1.1) + 0.05 * Math.sin(t * 9))]), [w, h]], C.olive2, R);
      fillWob(ctx, [[0, h], ...curve(t => [t * w, h * (0.74 - 0.12 * Math.sin(t * Math.PI * 0.9 + 0.4))]), [w, h]], C.olive, R);
      // stacked hillside houses
      const cols = [C.cream, C.sand, C.terra, '#E4CFAE', C.cream, C.sand];
      for (let i = 0; i < 16; i++) {
        const bx = w * (0.04 + (i % 8) * 0.065), row = Math.floor(i / 8);
        const by = h * (0.40 + row * 0.15 + (i % 8) * 0.018 + (i % 3) * 0.02);
        const bw = w * (0.05 + (i % 3) * 0.01), bh = h * (0.12 + (i % 2) * 0.05);
        fillWob(ctx, [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], cols[(i * 5) % cols.length], R);
        ctx.fillStyle = C.char;
        ctx.fillRect(bx + bw * 0.3, by + bh * 0.28, bw * 0.16, bh * 0.22);
        if (i % 2) ctx.fillRect(bx + bw * 0.6, by + bh * 0.28, bw * 0.16, bh * 0.22);
      }
      // stairs
      const st = []; let sx = w * 0.20, sy = h * 0.98;
      for (let i = 0; i < 9; i++) { st.push([sx, sy]); sx += w * 0.018; st.push([sx, sy]); sy -= h * 0.05; }
      strokeWob(ctx, st, C.char, 3, R, 0.8);
      // the continuous line: "sila", connection
      strokeWob(ctx, curve(t => [t * w, h * (0.30 + 0.12 * Math.sin(t * 7.5) + 0.25 * t * t)], 140), C.char, 3.2, R, 0.6);
      // coffee branch
      strokeWob(ctx, curve(t => [w * (0.80 + 0.17 * t), h * (0.98 - 0.75 * t + 0.08 * Math.sin(t * 4))]), C.char, 7, R, 1);
      for (let i = 0; i < 9; i++) {
        const t = 0.12 + i * 0.095;
        const x = w * (0.80 + 0.17 * t), y = h * (0.98 - 0.75 * t + 0.08 * Math.sin(t * 4));
        const side = i % 2 ? 1 : -1;
        fillWob(ctx, circlePts(x + side * w * 0.03, y - h * 0.02, w * 0.034, h * 0.035, 32, side * 0.6), i % 3 ? C.olive : C.olive2, R, 1.5);
        if (i % 2 === 0) for (let k = 0; k < 4; k++) fillWob(ctx, circlePts(x - side * w * (0.01 + k * 0.007), y + h * (0.02 + (k % 2) * 0.025), h * 0.022, h * 0.022, 20), k % 2 ? C.terra : '#9C4530', R, 1);
      }
    },
    kids(ctx, w, h, R) {
      const C = { bg: '#EFE3CC', sage: '#8FA68A', sage2: '#6F8A6B', sand: '#E3C9A0', coral: '#D98E73', sky: '#A9C3CC', mustard: '#D3A857', trunk: '#8A5A3F' };
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      fillWob(ctx, circlePts(w * 0.12, h * 0.22, h * 0.11, h * 0.11), C.coral, R);
      fillWob(ctx, [[0, h], ...curve(t => [t * w, h * (0.80 - 0.07 * Math.sin(t * Math.PI))]), [w, h]], C.sage, R);
      // trunk and branches
      const tx = w * 0.60;
      fillWob(ctx, [[tx - w * 0.03, h * 0.86], [tx - w * 0.018, h * 0.50], [tx - w * 0.08, h * 0.32], [tx - w * 0.07, h * 0.30], [tx - w * 0.005, h * 0.44], [tx + w * 0.01, h * 0.26], [tx + w * 0.025, h * 0.26], [tx + w * 0.02, h * 0.45], [tx + w * 0.09, h * 0.33], [tx + w * 0.1, h * 0.35], [tx + w * 0.03, h * 0.52], [tx + w * 0.035, h * 0.86]], C.trunk, R);
      // canopy: one circle for every child
      const leaves = [C.sage, C.sage2, C.coral, C.sky, C.mustard, C.sand];
      for (let i = 0; i < 90; i++) {
        const a = R() * Math.PI * 2, rr = Math.sqrt(R());
        const x = tx + Math.cos(a) * rr * w * 0.20, y = h * 0.28 + Math.sin(a) * rr * h * 0.22;
        const r = h * (0.025 + R() * 0.03);
        fillWob(ctx, circlePts(x, y, r, r, 24), leaves[Math.floor(R() * leaves.length)], R, 1.2);
      }
      // five stepping stones
      for (let i = 0; i < 5; i++) {
        fillWob(ctx, circlePts(w * (0.10 + i * 0.085), h * (0.93 - i * 0.025), w * 0.032, h * 0.022, 30), C.sand, R, 1.2);
      }
      // birds leaving the nest
      for (let i = 0; i < 4; i++) {
        const x = w * (0.80 + i * 0.045), y = h * (0.20 - i * 0.03), s = w * 0.014;
        strokeWob(ctx, [[x - s, y - s * 0.4], [x, y + s * 0.2], [x + s, y - s * 0.4]], '#5B4A3E', 3, R, 0.5);
      }
    },
    clinic(ctx, w, h, R) {
      const C = { sky: '#DCE3DF', mist: '#A8BCC0', sea: '#6F9A8D', sea2: '#8DB0A4', sand: '#E6D5B8', terra: '#C98B6B', hill: '#B9C6BE' };
      ctx.fillStyle = C.sky; ctx.fillRect(0, 0, w, h);
      fillWob(ctx, circlePts(w * 0.62, h * 0.47, h * 0.13, h * 0.13), C.terra, R);
      fillWob(ctx, [[0, h * 0.62], ...curve(t => [t * w, h * (0.42 + 0.06 * Math.sin(t * 5 + 1))]), [w, h * 0.62]], C.hill, R);
      fillWob(ctx, [[0, h * 0.62], ...curve(t => [t * w, h * (0.50 + 0.05 * Math.sin(t * 3))]), [w, h * 0.62]], C.mist, R);
      ctx.fillStyle = C.sea2; ctx.fillRect(0, h * 0.58, w, h * 0.14);
      ctx.fillStyle = C.sea; ctx.fillRect(0, h * 0.72, w, h * 0.1);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) { const y = h * (0.6 + R() * 0.2), x = R() * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * (0.03 + R() * 0.06), y); ctx.stroke(); }
      fillWob(ctx, [[0, h], [0, h * 0.82], ...curve(t => [t * w, h * (0.82 + 0.02 * Math.sin(t * 6))]), [w, h]], C.sand, R);
      // seven birds to count while waiting
      const birds = [[0.12, 0.18], [0.2, 0.12], [0.33, 0.24], [0.45, 0.1], [0.78, 0.2], [0.86, 0.13], [0.93, 0.27]];
      birds.forEach(([bx, by]) => { const x = w * bx, y = h * by, s = w * 0.011; strokeWob(ctx, [[x - s, y - s * 0.35], [x, y + s * 0.15], [x + s, y - s * 0.35]], '#4F6662', 3, R, 0.4); });
      // turtle: take your time
      const tx = w * 0.24, ty = h * 0.9;
      fillWob(ctx, circlePts(tx + w * 0.045, ty, w * 0.012, h * 0.016), '#7C8F72', R, 0.8);
      fillWob(ctx, circlePts(tx, ty, w * 0.042, h * 0.04), '#7C8F72', R, 1);
      fillWob(ctx, circlePts(tx, ty - h * 0.004, w * 0.026, h * 0.024), '#9DAE8F', R, 0.8);
    },
    office(ctx, w, h, R) {
      const C = { bg: '#ECE6DC', navy: '#27384A', terra: '#B9603F', ochre: '#C9A15A', stone: '#B8AFA3', green: '#55684F' };
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
      const arch = (x, wd, top, col) => {
        const pts = [[x, h], [x, top + wd / 2], ...curve(t => [x + wd / 2 - Math.cos(t * Math.PI) * wd / 2, top + wd / 2 - Math.sin(t * Math.PI) * wd / 2], 40), [x + wd, top + wd / 2], [x + wd, h]];
        fillWob(ctx, pts, col, R, 1.5);
      };
      arch(w * 0.06, w * 0.16, h * 0.18, C.navy);
      arch(w * 0.26, w * 0.16, h * 0.34, C.terra);
      arch(w * 0.46, w * 0.16, h * 0.10, C.ochre);
      arch(w * 0.66, w * 0.16, h * 0.28, C.green);
      fillWob(ctx, circlePts(w * 0.88, h * 0.26, h * 0.12, h * 0.12), C.terra, R);
      ctx.strokeStyle = C.navy; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) strokeWob(ctx, curve(t => [w * (0.02 + t * 0.96), h * (0.84 + i * 0.03)]), C.navy, 3, R, 1);
    },
  };

  /* ---------------- Rooms ---------------- */
  function room(opts) {
    const W = 1600, H = 1000, R = rng(opts.seed);
    const c = canvas(W, H), ctx = c.getContext('2d');
    const L = W * 0.14, T = H * 0.06, F = H * 0.74;
    const vp = [W * 0.6, H * 0.42];

    // ceiling
    ctx.fillStyle = '#E2DBD0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, T); ctx.lineTo(L, T); ctx.closePath(); ctx.fill();
    // left wall with window
    ctx.fillStyle = opts.sideWall || '#DCD3C6'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, T); ctx.lineTo(L, F); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FBF6EC'; ctx.beginPath(); ctx.moveTo(L * 0.18, H * 0.12); ctx.lineTo(L * 0.78, H * 0.17); ctx.lineTo(L * 0.78, H * 0.62); ctx.lineTo(L * 0.18, H * 0.72); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8F8579'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L * 0.48, H * 0.145); ctx.lineTo(L * 0.48, H * 0.67); ctx.stroke();

    // back wall
    ctx.fillStyle = opts.wall || '#EDE6DA'; ctx.fillRect(L, T, W - L, F - T);
    if (opts.stains) {
      ctx.save(); ctx.filter = 'blur(18px)';
      for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(120,100,80,${0.04 + R() * 0.06})`; ctx.beginPath(); ctx.ellipse(L + R() * (W - L), T + R() * (F - T), 30 + R() * 120, 20 + R() * 80, R(), 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(90,80,70,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { let x = L + R() * (W - L), y = T + R() * (F - T); ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.3) * 30; y += R() * 25; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.fillStyle = '#F5EFE4'; ctx.fillRect(W * 0.52, H * 0.36, 26, 40); // outlet patch
    }

    // mural
    const mx = L + W * 0.07, my = T + H * 0.08, mw = W - L - W * 0.12, mh = F - T - H * 0.16;
    if (opts.mural) {
      const m = canvas(Math.round(mw), Math.round(mh)), mctx = m.getContext('2d');
      MURALS[opts.mural](mctx, mw, mh, rng(opts.seed + 7));
      texture(mctx, mw, mh, rng(opts.seed + 3), 0.8);
      if (opts.partial) {
        // work in progress: right part still pencil grid on plaster
        mctx.fillStyle = opts.wall || '#EDE6DA'; mctx.fillRect(mw * opts.partial, 0, mw, mh);
        mctx.strokeStyle = 'rgba(80,70,60,0.35)'; mctx.lineWidth = 1;
        for (let x = mw * opts.partial; x < mw; x += mw / 16) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, mh); mctx.stroke(); }
        for (let y = 0; y < mh; y += mh / 7) { mctx.beginPath(); mctx.moveTo(mw * opts.partial, y); mctx.lineTo(mw, y); mctx.stroke(); }
      }
      ctx.drawImage(m, mx, my);
    }
    if (opts.sketches) {
      for (let i = 0; i < 5; i++) {
        const x = W * (0.58 + (i % 3) * 0.12), y = H * (0.14 + Math.floor(i / 3) * 0.22);
        ctx.fillStyle = '#FAF7F0'; ctx.fillRect(x, y, W * 0.09, H * 0.16);
        ctx.fillStyle = ['#C2643F', '#6E7A4E', '#C89B4A', '#A8BCC0', '#B5573A'][i]; ctx.globalAlpha = 0.75;
        ctx.beginPath(); ctx.arc(x + W * 0.045, y + H * 0.07, W * 0.022, 0, 7); ctx.fill(); ctx.fillRect(x + W * 0.012, y + H * 0.11, W * 0.066, H * 0.02); ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(200,190,170,0.8)'; ctx.fillRect(x + W * 0.03, y - 6, W * 0.03, 14);
      }
    }

    // wall lighting: window on the left, warm falloff to the right
    let g = ctx.createLinearGradient(L, 0, W, 0);
    g.addColorStop(0, 'rgba(255,248,235,0.10)'); g.addColorStop(1, 'rgba(70,52,38,0.22)');
    ctx.fillStyle = g; ctx.fillRect(L, T, W - L, F - T);
    g = ctx.createLinearGradient(0, T, 0, T + H * 0.12); g.addColorStop(0, 'rgba(60,45,35,0.18)'); g.addColorStop(1, 'rgba(60,45,35,0)');
    ctx.fillStyle = g; ctx.fillRect(L, T, W - L, H * 0.12);
    g = ctx.createLinearGradient(0, F - H * 0.06, 0, F); g.addColorStop(0, 'rgba(50,38,28,0)'); g.addColorStop(1, 'rgba(50,38,28,0.25)');
    ctx.fillStyle = g; ctx.fillRect(L, F - H * 0.06, W - L, H * 0.06);
    g = ctx.createLinearGradient(L, 0, L + W * 0.05, 0); g.addColorStop(0, 'rgba(50,38,28,0.25)'); g.addColorStop(1, 'rgba(50,38,28,0)');
    ctx.fillStyle = g; ctx.fillRect(L, T, W * 0.05, F - T);
    // window light patch
    ctx.save(); ctx.filter = 'blur(26px)'; ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(255,236,205,0.30)';
    ctx.beginPath(); ctx.moveTo(L + W * 0.10, T + H * 0.10); ctx.lineTo(L + W * 0.30, T + H * 0.05); ctx.lineTo(L + W * 0.40, F); ctx.lineTo(L + W * 0.16, F); ctx.closePath(); ctx.fill();
    ctx.restore();

    // floor
    ctx.fillStyle = opts.floor || '#B08D6C'; ctx.beginPath(); ctx.moveTo(L, F); ctx.lineTo(W, F); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    if (opts.floorType === 'planks') {
      ctx.strokeStyle = 'rgba(70,48,30,0.35)'; ctx.lineWidth = 1.4;
      for (let i = -12; i <= 24; i++) { const x = L + i * 70; ctx.beginPath(); ctx.moveTo(vp[0] + (x - vp[0]) * ((F - vp[1]) / (F - vp[1])), F); ctx.lineTo(vp[0] + (x - vp[0]) * ((H - vp[1]) / (F - vp[1])), H); ctx.stroke(); }
    } else if (opts.floorType === 'terrazzo') {
      for (let i = 0; i < 2500; i++) { const y = F + Math.pow(R(), 0.8) * (H - F), x = R() * W; if (x < L * (1 - (y - F) / (H - F)) ) continue; ctx.fillStyle = ['#9C9184', '#C7BCAD', '#8A7F72', '#D9CFC1'][i % 4]; ctx.fillRect(x, y, 2 + R() * 4 * ((y - F) / (H - F) + 0.3), 2 + R() * 3); }
    } else if (opts.floorType === 'concrete') {
      ctx.save(); ctx.filter = 'blur(30px)'; for (let i = 0; i < 20; i++) { ctx.fillStyle = `rgba(90,85,80,${0.05 + R() * 0.06})`; ctx.beginPath(); ctx.ellipse(R() * W, F + R() * (H - F), 80 + R() * 160, 20 + R() * 40, 0, 0, 7); ctx.fill(); } ctx.restore();
    }
    g = ctx.createLinearGradient(0, F, 0, H); g.addColorStop(0, 'rgba(40,30,22,0.25)'); g.addColorStop(1, 'rgba(40,30,22,0)');
    ctx.fillStyle = g; ctx.fillRect(0, F, W, H - F);
    ctx.save(); ctx.filter = 'blur(30px)'; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,236,205,0.22)';
    ctx.beginPath(); ctx.moveTo(L * 0.4, F + 20); ctx.lineTo(L + W * 0.22, F + 10); ctx.lineTo(L + W * 0.32, H); ctx.lineTo(L * 0.2, H); ctx.closePath(); ctx.fill(); ctx.restore();
    // skirting line
    ctx.fillStyle = 'rgba(60,48,38,0.35)'; ctx.fillRect(L, F - 3, W - L, 3);

    if (opts.furniture) opts.furniture(ctx, W, H, F, T, R);
    grain(ctx, W, H, rng(opts.seed + 11), 14);
    vignette(ctx, W, H, 0.3);
    return { canvas: c, mural: opts.mural };
  }

  /* ---------------- Furniture silhouettes ---------------- */
  const FURN = {
    cafe(ctx, W, H, F, T) {
      // pendant lights
      [0.42, 0.62, 0.82].forEach(p => {
        const x = W * p; ctx.strokeStyle = '#2B2622'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H * 0.2); ctx.stroke();
        ctx.fillStyle = '#2B2622'; ctx.beginPath(); ctx.ellipse(x, H * 0.22, 34, 24, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = 'rgba(255,225,170,0.9)'; ctx.beginPath(); ctx.ellipse(x, H * 0.22, 22, 6, 0, 0, Math.PI); ctx.fill();
      });
      // two round tables and stools
      [[0.36, 0.90, 1.0], [0.70, 0.84, 0.85]].forEach(([p, y, s]) => {
        const x = W * p, top = H * y - 120 * s;
        ctx.fillStyle = 'rgba(30,22,16,0.25)'; ctx.beginPath(); ctx.ellipse(x, H * y + 6, 110 * s, 16 * s, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#2E2723'; ctx.fillRect(x - 5 * s, top, 10 * s, 120 * s);
        ctx.fillStyle = '#6B4E3A'; ctx.beginPath(); ctx.ellipse(x, top, 95 * s, 18 * s, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#4E392B'; ctx.fillRect(x - 95 * s, top, 190 * s, 8 * s);
        ctx.fillStyle = '#F2ECE2'; ctx.beginPath(); ctx.ellipse(x - 30 * s, top - 10 * s, 14 * s, 5 * s, 0, 0, 7); ctx.fill(); ctx.fillRect(x - 42 * s, top - 26 * s, 24 * s, 16 * s);
        [-1, 1].forEach(d => {
          const sx = x + d * 150 * s, sy = H * y - 80 * s;
          ctx.fillStyle = '#2E2723'; ctx.fillRect(sx - 30 * s, sy, 4 * s, 80 * s); ctx.fillRect(sx + 26 * s, sy, 4 * s, 80 * s);
          ctx.fillStyle = '#8A6A4F'; ctx.beginPath(); ctx.ellipse(sx, sy, 36 * s, 10 * s, 0, 0, 7); ctx.fill();
        });
      });
      // plant
      ctx.fillStyle = '#C9B8A3'; ctx.fillRect(W * 0.93, H * 0.80, 70, 90);
      ctx.fillStyle = '#4C5A3B'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(W * 0.93 + 35 + Math.cos(i) * 40, H * 0.78 - i * 18, 18, 46, i * 0.7, 0, 7); ctx.fill(); }
    },
    kids(ctx, W, H, F) {
      // low bench with cushions
      ctx.fillStyle = 'rgba(30,22,16,0.2)'; ctx.fillRect(W * 0.28, H * 0.905, W * 0.42, 10);
      ctx.fillStyle = '#C9A57E'; ctx.fillRect(W * 0.28, H * 0.82, W * 0.42, 26);
      ctx.fillStyle = '#A9835E'; ctx.fillRect(W * 0.29, H * 0.846, 14, 55); ctx.fillRect(W * 0.69 - 14, H * 0.846, 14, 55);
      ['#D98E73', '#A9C3CC', '#D3A857'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(W * (0.31 + i * 0.13), H * 0.775, 120, 48, 18); ctx.fill(); });
      // small chairs
      [0.12, 0.82].forEach(p => {
        const x = W * p, y = H * 0.93; ctx.fillStyle = '#E9DDC8';
        ctx.fillRect(x, y - 70, 70, 12); ctx.fillRect(x, y - 130, 10, 130); ctx.fillRect(x + 60, y - 70, 10, 70); ctx.fillRect(x, y - 130, 70, 30);
      });
    },
    clinic(ctx, W, H, F) {
      for (let i = 0; i < 4; i++) {
        const x = W * (0.30 + i * 0.12), y = H * 0.93;
        ctx.fillStyle = 'rgba(30,22,16,0.18)'; ctx.fillRect(x - 6, y, 150, 10);
        ctx.fillStyle = '#7E928C'; ctx.beginPath(); ctx.roundRect(x, y - 150, 140, 70, 14); ctx.fill();
        ctx.fillStyle = '#90A59F'; ctx.beginPath(); ctx.roundRect(x - 4, y - 92, 148, 38, 12); ctx.fill();
        ctx.fillStyle = '#3B3632'; ctx.fillRect(x + 10, y - 56, 6, 56); ctx.fillRect(x + 124, y - 56, 6, 56);
      }
      ctx.fillStyle = '#D8CDBE'; ctx.beginPath(); ctx.ellipse(W * 0.2, H * 0.92, 50, 14, 0, 0, 7); ctx.fill(); ctx.fillRect(W * 0.2 - 50, H * 0.82, 100, 100);
      ctx.fillStyle = '#5E6E52'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(W * 0.2 + Math.cos(i * 1.3) * 50, H * 0.78 - i * 22, 16, 50, i * 0.9, 0, 7); ctx.fill(); }
    },
    office(ctx, W, H, F) {
      ctx.fillStyle = 'rgba(30,22,16,0.2)'; ctx.fillRect(W * 0.26, H * 0.95, W * 0.5, 10);
      ctx.fillStyle = '#CDBFAE'; ctx.fillRect(W * 0.24, H * 0.80, W * 0.54, 18);
      ctx.fillStyle = '#2E2A27'; ctx.fillRect(W * 0.27, H * 0.818, 10, 120); ctx.fillRect(W * 0.75, H * 0.818, 10, 120);
      ctx.fillStyle = '#F2ECE2'; ctx.fillRect(W * 0.4, H * 0.785, 110, 14);
      for (let i = 0; i < 4; i++) { const x = W * (0.29 + i * 0.13); ctx.fillStyle = '#3A3632'; ctx.beginPath(); ctx.roundRect(x, H * 0.72, 80, 70, 10); ctx.fill(); }
    },
    studio(ctx, W, H, F) {
      // ladder
      ctx.strokeStyle = '#8A6A4F'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W * 0.34, H * 0.97); ctx.lineTo(W * 0.40, H * 0.32); ctx.moveTo(W * 0.46, H * 0.97); ctx.lineTo(W * 0.43, H * 0.32); ctx.stroke();
      ctx.lineWidth = 8; for (let i = 1; i < 7; i++) { const t = i / 7; ctx.beginPath(); ctx.moveTo(W * (0.34 + 0.06 * t), H * (0.97 - 0.65 * t)); ctx.lineTo(W * (0.46 - 0.03 * t), H * (0.97 - 0.65 * t)); ctx.stroke(); }
      // paint tins
      [['#C2643F', 0.56], ['#6E7A4E', 0.62], ['#C89B4A', 0.67], ['#EAD9BF', 0.72]].forEach(([c, p], i) => {
        const x = W * p, y = H * (0.92 - (i % 2) * 0.02);
        ctx.fillStyle = '#9A958D'; ctx.fillRect(x, y - 80, 70, 80);
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + 35, y - 80, 35, 9, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#E9E3D8'; ctx.fillRect(x + 8, y - 60, 54, 30);
      });
      ctx.fillStyle = '#D7CDBE'; ctx.fillRect(W * 0.08, H * 0.88, W * 0.84, 6);
    },
  };

  /* ---------------- Outputs ---------------- */
  function toJpeg(c, q = 0.82) { return c.toDataURL('image/jpeg', q); }
  function crop(src, sx, sy, sw, sh, size, seed) {
    const c = canvas(size, size), ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, size, size);
    texture(ctx, size, size, rng(seed), 1.4);
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, 'rgba(255,245,225,0.12)'); g.addColorStop(1, 'rgba(50,38,28,0.22)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
    grain(ctx, size, size, rng(seed + 1), 22);
    return c;
  }
  function muralHiRes(name, seed) {
    const w = 2400, h = 1100, c = canvas(w, h), ctx = c.getContext('2d');
    MURALS[name](ctx, w, h, rng(seed + 7));
    texture(ctx, w, h, rng(seed + 3), 1);
    return c;
  }

  window.renderAll = function () {
    const out = {};
    const cases = [
      { key: 'cafe', seed: 11, wall: '#EDE6DA', floor: '#9C7A5B', floorType: 'planks', crops: [[1650, 120, 600], [180, 420, 520], [900, 250, 500]] },
      { key: 'kids', seed: 23, wall: '#F0E9DD', floor: '#C7A887', floorType: 'planks', crops: [[1250, 120, 600], [150, 820, 280], [1880, 140, 300]] },
      { key: 'clinic', seed: 37, wall: '#ECE7DE', floor: '#D7CEC1', floorType: 'terrazzo', crops: [[1320, 330, 360], [440, 850, 240], [1780, 60, 360]] },
    ];
    cases.forEach(cs => {
      out[`${cs.key}-after.jpg`] = toJpeg(room({ seed: cs.seed, wall: cs.wall, floor: cs.floor, floorType: cs.floorType, mural: cs.key, furniture: FURN[cs.key] }).canvas);
      out[`${cs.key}-before.jpg`] = toJpeg(room({ seed: cs.seed, wall: '#E3DACB', floor: cs.floor, floorType: cs.floorType, stains: true }).canvas);
      const hi = muralHiRes(cs.key, cs.seed);
      cs.crops.forEach(([x, y, s], i) => { out[`${cs.key}-detail-${i + 1}.jpg`] = toJpeg(crop(hi, x, y, s, s, 900, cs.seed + i * 5)); });
    });
    out['office-after.jpg'] = toJpeg(room({ seed: 51, wall: '#EAE4DA', floor: '#A9A39A', floorType: 'concrete', mural: 'office', furniture: FURN.office }).canvas);
    out['studio.jpg'] = toJpeg(room({ seed: 63, wall: '#EDE6DA', floor: '#B9AE9F', floorType: 'concrete', mural: 'cafe', partial: 0.45, furniture: FURN.studio }).canvas);
    return out;
  };
})();
