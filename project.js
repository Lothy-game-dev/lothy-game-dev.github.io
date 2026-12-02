(() => {
  const root = document.getElementById('project');
  document.getElementById('year').textContent = new Date().getFullYear();

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const asset = (kind, slug, file) => `project-assets/${kind}/${encodeURIComponent(slug)}/${encodeURIComponent(file)}`;
  // The slug rides in the #hash (survives Vercel's cleanUrls redirect, which drops ?query); ?p= still works.
  const slug = decodeURIComponent(location.hash.slice(1)) || new URLSearchParams(location.search).get('p');
  const p = window.PROJECTS.find((x) => x.slug === slug);

  if (!p) {
    document.title = 'Project not found — Lothy';
    root.innerHTML = `<section class="panel nf"><h1 class="heading">404 ✦ Project not found</h1>
      <a class="sk-btn primary" href="index.html#work">◀ Back to work</a></section>`;
    return;
  }

  document.title = `${p.title} — Lothy`;
  document.querySelector('meta[name="description"]').content = p.tagline;
  root.style.setProperty('--c', p.color);

  const portrait = (cls = '') =>
    `<div class="cap ${cls}"><span>${esc(p.title)}</span><img src="${asset('portrait', p.slug, 'portrait.jpg')}" alt="${esc(p.title)} cover" onerror="this.remove()"></div>`;
  const chips = (arr) => `<div class="chips">${arr.map((t) => `<i>${esc(t)}</i>`).join('')}</div>`;
  const ytId = (u) => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
  const links = (p.links || []).map((l) => `<a class="sk-btn small" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('');

  /* ---------- Steam-style game page ---------- */
  function game() {
    const media = p.preview || [];
    const thumb = (m, i) => {
      const src = m.type === 'youtube' ? `https://i.ytimg.com/vi/${m.id}/mqdefault.jpg`
        : m.type === 'video' ? (m.poster ? asset('preview', p.slug, m.poster) : '')
        : asset('preview', p.slug, m.file);
      const play = m.type === 'image' ? '' : '<b>▶</b>';
      return `<button type="button" class="th" data-i="${i}" aria-label="Show media ${i + 1}">${src ? `<img src="${src}" alt="" onerror="this.remove()">` : ''}${play}</button>`;
    };
    const videos = (p.videos || []).map((v) => {
      const id = ytId(v.url);
      return `<a class="vid sk-card" href="${esc(v.url)}" target="_blank" rel="noopener">
        <div class="vthumb">${id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">` : ''}<b>▶</b></div>
        <h4>${esc(v.title || 'Video')}</h4>${v.by ? `<small>by ${esc(v.by)}</small>` : ''}</a>`;
    }).join('');

    return `
    <section class="panel game">
      <p class="crumb"><a href="index.html#work">Work</a> › <a href="index.html#work">Games</a> › ${esc(p.title)}</p>
      <h1 class="ptitle">${esc(p.title)}</h1>
      <div class="store">
        <div class="media">
          <div class="viewer sk-card" id="viewer"></div>
          ${media.length > 1 ? `<div class="strip" id="strip">${media.map(thumb).join('')}</div>` : ''}
        </div>
        <aside class="side sk-card">
          ${portrait('side-cap')}
          <p class="short">${esc(p.tagline)}</p>
          <dl class="facts">${p.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          <p class="mini">Genres</p>${chips(p.genres)}
          ${links ? `<div class="actions">${links}</div>` : ''}
        </aside>
      </div>

      ${p.stats ? `<div class="metrics">${p.stats.map(([v, l]) => `<div class="sk-card"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>${p.statsNote ? `<p class="mini note">${esc(p.statsNote)}</p>` : ''}` : ''}

      <h2 class="heading sm"><span>▶</span> About this game</h2>
      <div class="about-game">${p.about.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      <div class="features">
        ${p.highlights.map((h, i) => `
        <article class="feat sk-card ${i % 2 ? 'flip' : ''}">
          <div class="fimg"><span>${esc(h.title)}</span>${h.image ? `<img src="${asset('highlight', p.slug, h.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>
          <div class="ftxt"><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div>
        </article>`).join('')}
      </div>

      <h2 class="heading sm"><span>▶</span> Player videos</h2>
      ${videos ? `<div class="vids">${videos}</div>`
        : '<p class="empty sk-card">No player videos yet. When someone posts a YouTube video of the game, it will show up here.</p>'}
    </section>`;
  }

  /* ---------- Case-study page ---------- */
  function study() {
    const gallery = (p.preview || []).filter((m) => m.type === 'image').map((m) =>
      `<figure class="shot sk-card"><img src="${asset('preview', p.slug, m.file)}" alt="${esc(m.alt || p.title)}" loading="lazy" onerror="this.closest('figure').remove()"></figure>`).join('');
    const secId = (t) => 's-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `
    <section class="panel study">
      <p class="crumb"><a href="index.html#work">Work</a> › ${esc(p.title)}</p>
      <header class="hero-s">
        <div>
          <h1 class="ptitle">${esc(p.title)}</h1>
          <p class="lede">${esc(p.tagline)}</p>
          ${chips(p.stack)}
          ${links ? `<div class="actions">${links}</div>` : ''}
        </div>
        ${portrait('hero-cap')}
      </header>

      <dl class="rail sk-card">${p.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${p.metrics.length ? `<div class="metrics">${p.metrics.map(([v, l]) => `<div class="sk-card"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : ''}

      <div class="body">
        <nav class="toc" aria-label="On this page">${p.sections.map((s) => `<a href="#${secId(s.title)}">${esc(s.title)}</a>`).join('')}${gallery ? '<a href="#s-gallery">Gallery</a>' : ''}</nav>
        <div class="prose">
          ${p.sections.map((s) => `
          <section id="${secId(s.title)}">
            <h2 class="heading sm"><span>▶</span> ${esc(s.title)}</h2>
            ${(s.body || []).map((t) => `<p>${esc(t)}</p>`).join('')}
            ${s.list ? `<ul>${s.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
          </section>`).join('')}
          ${gallery ? `<section id="s-gallery"><h2 class="heading sm"><span>▶</span> Gallery</h2><div class="gallery">${gallery}</div></section>` : ''}
        </div>
      </div>
    </section>`;
  }

  root.innerHTML = p.kind === 'game' ? game() : study();

  /* ---------- Media viewer (games) ---------- */
  if (p.kind === 'game') {
    const viewer = document.getElementById('viewer');
    const strip = document.getElementById('strip');
    const media = p.preview || [];
    const show = (i) => {
      const m = media[i];
      if (!m) {
        viewer.innerHTML = `<div class="ph"><span>${esc(p.title)}</span><small>Previews coming soon</small></div>`;
        return;
      }
      if (m.type === 'youtube') {
        viewer.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.id)}" title="${esc(p.title)} video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      } else if (m.type === 'video') {
        viewer.innerHTML = `<video controls preload="metadata" ${m.poster ? `poster="${asset('preview', p.slug, m.poster)}"` : ''} src="${asset('preview', p.slug, m.file)}"></video>`;
      } else {
        viewer.innerHTML = `<img src="${asset('preview', p.slug, m.file)}" alt="${esc(p.title)} screenshot ${i + 1}">`;
      }
      if (strip) strip.querySelectorAll('.th').forEach((b, j) => b.classList.toggle('on', j === i));
    };
    show(0);
    if (strip) strip.addEventListener('click', (e) => {
      const b = e.target.closest('.th');
      if (b) show(+b.dataset.i);
    });
  }
})();
