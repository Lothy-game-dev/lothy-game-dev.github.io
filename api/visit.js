// POST /api/visit  — records one anonymous visit: source, time, landing path, device. No IP, no user-agent string is stored.
const { redis, redisCfg, readBody, classify } = require('./_lib');

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|curl|wget/i;
const KEEP = 5000; // newest visits kept

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const ua = String(req.headers['user-agent'] || '');
  if (BOT.test(ua) || !redisCfg()) return res.status(204).end();

  try {
    const b = await readBody(req);
    const own = String(req.headers.host || '').toLowerCase().replace(/^www\./, '');
    const { source, host, ref } = classify(String(b.ref || '').slice(0, 500), b.src, own);
    if (/(^|\.)vercel\.com$/.test(host)) return res.status(204).end(); // your own dashboard clicks are not visits
    const path = String(b.path || '/').slice(0, 80).replace(/[^\w\-./]/g, '') || '/';
    const device = /mobi|android|iphone|ipad/i.test(ua) ? 'mobile' : 'desktop';
    const rec = { t: new Date().toISOString(), source, host, ref, path, device };
    await redis(['LPUSH', 'visits', JSON.stringify(rec)]);
    await redis(['LTRIM', 'visits', 0, KEEP - 1]);
    return res.status(204).end();
  } catch {
    return res.status(204).end(); // never break the page over analytics
  }
};
