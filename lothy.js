(() => {
  const $ = (id) => document.getElementById(id);
  const TZ = 'Asia/Ho_Chi_Minh'; // GMT+7, no daylight saving

  const fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const fmtDay = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }); // YYYY-MM-DD

  function show(which) {
    $('gate').hidden = which !== 'gate';
    $('dash').hidden = which !== 'dash';
    if (which === 'gate') $('pw').focus();
  }

  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }

  function render({ total, visits }) {
    const today = fmtDay.format(new Date());
    const weekAgo = Date.now() - 7 * 864e5;
    const counts = new Map();
    let nToday = 0, n7 = 0;
    for (const v of visits) {
      const ts = new Date(v.t);
      if (fmtDay.format(ts) === today) nToday++;
      if (ts.getTime() >= weekAgo) n7++;
      counts.set(v.source, (counts.get(v.source) || 0) + 1);
    }
    const ranked = [...counts].sort((a, b) => b[1] - a[1]);

    $('cTotal').textContent = total;
    $('cToday').textContent = nToday;
    $('c7').textContent = n7;
    $('cTop').textContent = ranked[0] ? ranked[0][0] : '–';

    const src = $('src'); src.replaceChildren();
    const max = ranked[0] ? ranked[0][1] : 1;
    for (const [name, n] of ranked) {
      const row = el('div'); const bar = el('i');
      bar.style.width = Math.max(2, (n / max) * 100) + '%';
      const track = el('span'); track.appendChild(bar);
      row.append(el('span', name), track, el('span', String(n)));
      src.appendChild(row);
    }

    const body = $('rows'); body.replaceChildren();
    for (const v of visits) {
      const tr = el('tr');
      const src = el('td'); src.appendChild(el('span', v.source, 'pill'));
      tr.append(el('td', fmtTime.format(new Date(v.t)).replace(',', '')), src, el('td', v.ref || '–', 'ref'), el('td', v.path || '/'), el('td', v.device || ''));
      body.appendChild(tr);
    }
    $('empty').hidden = visits.length > 0;
  }

  async function load() {
    const res = await fetch('/api/visits', { credentials: 'same-origin' });
    if (res.status === 401) return show('gate');
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { show('gate'); $('err').textContent = data.error || 'Could not load the log'; return; }
    render(data);
    show('dash');
    initJobs(); // first time in: show saved results and start a scan
  }

  // ---------- tabs ----------
  function selectTab(name) {
    const jobs = name === 'jobs';
    $('tabVisits').hidden = jobs;
    $('tabJobs').hidden = !jobs;
    $('tabBtnVisits').setAttribute('aria-selected', String(!jobs));
    $('tabBtnJobs').setAttribute('aria-selected', String(jobs));
    try { history.replaceState(null, '', jobs ? '#jobs' : location.pathname); } catch { /* ignore */ }
  }
  $('tabBtnVisits').addEventListener('click', () => selectTab('visits'));
  $('tabBtnJobs').addEventListener('click', () => selectTab('jobs'));
  if (location.hash === '#jobs') selectTab('jobs');

  // ---------- jobs (career-ops, local only) ----------
  let jobsStarted = false, scanning = false;

  const safeHref = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };

  function renderJobs(d) {
    if (!d.available) {
      $('jOn').hidden = true;
      $('jOff').hidden = false;
      $('jOff').textContent = d.reason || d.error || 'The job scan is not available here.';
      $('jobsBadge').hidden = true;
      return;
    }
    $('jOff').hidden = true;
    $('jOn').hidden = false;
    const ls = d.lastScan, ok = ls && ls.ok;
    const strong = d.jobs.filter((j) => j.match >= 60).length;
    $('jFound').textContent = ok ? ls.found : '–';
    $('jNew').textContent = ok ? ls.added : '–';
    $('jStrong').textContent = strong;
    $('jLast').textContent = ls ? fmtTime.format(new Date(ls.at)).replace(',', '') : 'never';
    $('jobsBadge').hidden = !strong;
    $('jobsBadge').textContent = strong;

    const sk = $('jSkills'); sk.replaceChildren();
    for (const s of d.skills || []) sk.appendChild(el('span', s, 'sk-btn chip'));
    if (!(d.skills || []).length) sk.appendChild(el('span', 'No cv.md found in career-ops/', 'sk-btn chip'));

    const body = $('jRows'); body.replaceChildren();
    const GROUPS = ['📍 Đà Nẵng', '🌐 Remote', 'Other locations'];
    let lastGroup = -1;
    for (const j of d.jobs) {
      if (j.group !== lastGroup) {
        lastGroup = j.group;
        const n = d.jobs.filter((x) => x.group === j.group).length;
        const gr = el('tr', null, 'grp');
        const cell = el('td', GROUPS[j.group] + ' (' + n + ')');
        cell.colSpan = 5;
        gr.appendChild(cell);
        body.appendChild(gr);
      }
      const tr = el('tr');
      const pct = el('td'); pct.appendChild(el('span', j.match + '%', 'pct ' + (j.match >= 60 ? 'hi' : j.match < 30 ? 'lo' : '')));
      const title = el('td', null, 'jtitle');
      const href = safeHref(j.url);
      if (href) { const a = el('a', j.title); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; title.appendChild(a); }
      else title.textContent = j.title;
      tr.append(pct, title, el('td', j.company, 'co'), el('td', j.location || '–'), el('td', (j.matched || []).join(' · ') || '–', 'sk'));
      body.appendChild(tr);
    }
    $('jEmpty').hidden = d.jobs.length > 0;

    const errs = $('jErrors'); errs.replaceChildren();
    for (const e of (ls && ls.errors) || []) errs.appendChild(el('li', e.company + ': ' + e.error));
  }

  async function getJobs() {
    const res = await fetch('/api/jobs', { credentials: 'same-origin' });
    if (res.status === 401) { show('gate'); return null; }
    return res.json().catch(() => null);
  }

  async function refreshJobs() {
    const d = await getJobs();
    if (d) renderJobs(d);
    return d;
  }

  async function scanJobs(force) {
    if (scanning) return;
    scanning = true;
    const st = $('jStatus');
    st.textContent = 'Scanning job boards… this can take up to a minute';
    st.classList.add('busy');
    $('rescan').disabled = true;
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ force: !!force }),
      });
      if (res.status === 401) return show('gate');
      const d = await res.json().catch(() => ({}));
      if (!res.ok && res.status !== 501) throw new Error(d.error || 'scan failed');
      renderJobs(d);
      const ls = d.lastScan;
      st.textContent = d.cached
        ? 'Showing the scan from ' + fmtTime.format(new Date(ls.at)).replace(',', '') + ' (GMT+7). Scans run at most every 30 minutes; press Scan now to force one.'
        : ls && ls.ok ? 'Scan finished: ' + ls.added + ' new posting' + (ls.added === 1 ? '' : 's') + '.' : 'The scan did not complete. See the warnings below.';
    } catch (e) {
      st.textContent = 'Scan failed: ' + (e.message || 'unknown error');
    } finally {
      scanning = false;
      st.classList.remove('busy');
      $('rescan').disabled = false;
    }
  }

  async function initJobs() {
    if (jobsStarted) return;
    jobsStarted = true;
    const d = await refreshJobs();           // saved results appear straight away
    if (d && d.available) scanJobs(false);   // then scan on entry (skipped inside the 30 min cooldown)
    else $('jStatus').textContent = '';
  }
  $('rescan').addEventListener('click', () => scanJobs(true));

  $('gate').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('err').textContent = '';
    try {
      const res = await fetch('/api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ password: $('pw').value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { $('err').textContent = data.error || 'Wrong password'; $('pw').select(); return; }
      $('pw').value = '';
      await load();
    } catch { $('err').textContent = 'Network error'; }
  });
  $('refresh').addEventListener('click', () => { load(); if (jobsStarted) refreshJobs(); });
  $('logout').addEventListener('click', async () => {
    await fetch('/api/login', { method: 'DELETE', credentials: 'same-origin' });
    jobsStarted = false;
    show('gate');
  });

  load().catch(() => show('gate'));
})();
