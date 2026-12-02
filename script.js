(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Anonymous visit stat: only the referrer (or ?ref= tag), landing path and time are sent. No IP or cookies stored.
  try {
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !sessionStorage.getItem('visit-sent')) {
      sessionStorage.setItem('visit-sent', '1');
      const q = new URLSearchParams(location.search);
      const payload = JSON.stringify({ ref: document.referrer, src: q.get('ref') || q.get('utm_source') || '', path: location.pathname });
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/visit', new Blob([payload], { type: 'application/json' })))) {
        fetch('/api/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      }
    }
  } catch (_) { /* analytics must never break the page */ }

  // Scroll progress bar (plain CSS, no effects)
  const scrollBar = document.querySelector('.progress');
  const onScroll = () => {
    if (!scrollBar) return;
    const h = document.documentElement.scrollHeight - innerHeight;
    const v = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    scrollBar.style.setProperty('--v', v);
    scrollBar.setAttribute('aria-valuenow', Math.round(v * 100));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Intro loader: a real <sakuga-progress> filled by actual readiness (fonts + window load), with a minimum show time
  const intro = document.getElementById('intro');
  const prog = intro.querySelector('sakuga-progress');
  let entering = false;

  function enter() {
    if (entering) return;
    entering = true;
    intro.classList.add('leaving');
    if (!reduce && window.__burst) window.__burst(innerWidth / 2, innerHeight / 2);
    setTimeout(() => {
      intro.remove();
      document.body.classList.remove('intro-lock');
      scrollTo(0, 0);
      onScroll();
    }, reduce ? 0 : 900);
  }

  intro.querySelector('.skip').addEventListener('click', enter);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') enter(); });
  setTimeout(enter, 15000); // safety net: never trap the visitor

  if (customElements.get('sakuga-progress') && typeof prog.set === 'function') {
    const MIN = reduce ? 400 : 2600, t0 = performance.now();
    let ready = false;
    Promise.all([
      document.fonts ? document.fonts.ready : null,
      document.readyState === 'complete' ? null : new Promise(r => addEventListener('load', r, { once: true })),
    ]).then(() => { ready = true; });
    const timer = setInterval(() => {
      const e = performance.now() - t0;
      const v = ready && e >= MIN ? 1 : Math.min(0.9, (e / MIN) * 0.9);
      prog.set(v);
      if (v === 1) clearInterval(timer);
    }, 80);
    // let the ドン! burst and the check land before the page opens
    prog.addEventListener('sakuga:done', () => setTimeout(enter, reduce ? 0 : 1400), { once: true });
  } else {
    setTimeout(enter, 1500); // component failed to load
  }

  // Contact form: sent through FormSubmit to the owner's own inbox, with a mailto fallback
  const MAIL_TO = 'thestudyhuy@gmail.com';
  const mailForm = document.getElementById('mailForm');
  if (mailForm) {
    const note = document.getElementById('mailNote');
    const btn = mailForm.querySelector('button');
    const say = (msg, ok) => { note.textContent = msg; note.classList.toggle('ok', !!ok); };
    mailForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(mailForm);
      if (f.get('_honey')) return; // bot trap
      const name = String(f.get('name') || '').trim();
      const email = String(f.get('email') || '').trim();
      const subject = String(f.get('subject') || '').trim() || 'Portfolio message from ' + name;
      const message = String(f.get('message') || '');
      btn.disabled = true; say('Sending…');
      try {
        const res = await fetch('https://formsubmit.co/ajax/' + MAIL_TO, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, message, _replyto: email, _subject: subject, _template: 'table', _captcha: 'false' }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || String(data.success) === 'false') throw new Error(data.message || 'send failed');
        say('Sent! ドン! I will reply soon.', true);
        mailForm.reset();
        if (!reduce && window.__burst) {
          const r = btn.getBoundingClientRect();
          window.__burst(r.left + r.width / 2, r.top + r.height / 2);
        }
      } catch (err) {
        const body = message + '\r\n\r\n— ' + name + ' (' + email + ')';
        say('Could not send directly, opening your mail app instead…');
        location.href = 'mailto:' + MAIL_TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      } finally {
        btn.disabled = false;
      }
    });
  }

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
  window.__burst = burst;

  addEventListener('pointerdown', (e) => {
    burst(e.clientX, e.clientY);
    const btn = e.target.closest('.sk-btn');
    if (btn) { btn.classList.add('squash'); setTimeout(() => btn.classList.remove('squash'), 140); }
  });
})();
