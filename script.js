(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  if (reduce) return;

  // Impact-burst canvas effects
  const cv = document.getElementById('fx');
  const ctx = cv.getContext('2d');
  const colors = ['#ff4f9a', '#2ee6d6', '#ffd23f', '#8b5cff', '#fff8ec'];
  const words = ['POW!', 'ZUBAA!', 'DON!', 'BAM!', 'ドン!', 'バン!'];
  let dpr = 1, W = 0, H = 0;
  const fx = [];

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();

  function burst(x, y) {
    const n = 12;
    const rays = Array.from({ length: n }, (_, i) => ({
      a: (i / n) * Math.PI * 2 + Math.random() * .3,
      len: 50 + Math.random() * 60,
      w: 4 + Math.random() * 5,
    }));
    const sparks = Array.from({ length: 14 }, () => {
      const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 6;
      return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, c: colors[(Math.random() * colors.length) | 0], r: 2 + Math.random() * 3 };
    });
    fx.push({ t: 0, life: 38, x, y, rays, sparks, word: words[(Math.random() * words.length) | 0], rot: (Math.random() - .5) * .5, c: colors[(Math.random() * 4) | 0] });
  }

  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const overshoot = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i], p = f.t / f.life;
      if (p >= 1) { fx.splice(i, 1); continue; }
      const e = easeOut(p), alpha = 1 - Math.pow(p, 2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(f.x, f.y);

      // jagged ink rays
      ctx.fillStyle = '#000';
      for (const r of f.rays) {
        const d0 = 14 + e * 20, d1 = d0 + r.len * e, hw = r.w * (1 - p);
        ctx.beginPath();
        ctx.moveTo(Math.cos(r.a) * d0 - Math.sin(r.a) * hw, Math.sin(r.a) * d0 + Math.cos(r.a) * hw);
        ctx.lineTo(Math.cos(r.a) * d1, Math.sin(r.a) * d1);
        ctx.lineTo(Math.cos(r.a) * d0 + Math.sin(r.a) * hw, Math.sin(r.a) * d0 - Math.cos(r.a) * hw);
        ctx.closePath(); ctx.fill();
      }

      // SFX lettering with spring overshoot
      const s = overshoot(Math.min(p * 2.2, 1));
      ctx.rotate(f.rot);
      ctx.scale(s, s * (1.15 - .15 * Math.min(p * 3, 1)));
      ctx.font = '48px Bangers, Impact, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = '#000';
      ctx.strokeText(f.word, 0, -50 - e * 12);
      ctx.fillStyle = f.c;
      ctx.fillText(f.word, 0, -50 - e * 12);
      ctx.restore();

      // sparks
      for (const sp of f.sparks) {
        sp.x += sp.vx; sp.y += sp.vy; sp.vy += .25; sp.vx *= .96;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.c; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * (1 - p * .6), 0, 6.283); ctx.fill(); ctx.stroke();
      }
      f.t++;
    }
    requestAnimationFrame(draw);
  }
  draw();

  addEventListener('pointerdown', (e) => {
    burst(e.clientX, e.clientY);
    const btn = e.target.closest('.sk-btn');
    if (btn) { btn.classList.add('squash'); setTimeout(() => btn.classList.remove('squash'), 140); }
  });
})();
