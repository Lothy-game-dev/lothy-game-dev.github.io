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
  }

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
  $('refresh').addEventListener('click', load);
  $('logout').addEventListener('click', async () => {
    await fetch('/api/login', { method: 'DELETE', credentials: 'same-origin' });
    show('gate');
  });

  load().catch(() => show('gate'));
})();
