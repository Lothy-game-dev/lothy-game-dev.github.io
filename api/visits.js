// GET /api/visits  — returns the newest visits. Requires the session cookie from /api/login.
const { redis, isAuthed } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  if (!isAuthed(req)) return res.status(401).json({ error: 'locked' });
  try {
    const [rows, total] = await Promise.all([redis(['LRANGE', 'visits', 0, 999]), redis(['LLEN', 'visits'])]);
    const visits = rows.map((r) => { try { return JSON.parse(r); } catch { return null; } }).filter(Boolean)
      .filter((v) => !/(^|\.)vercel\.com$/.test(v.host || '')); // also hide ones logged before the filter existed
    return res.status(200).json({ total, visits });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
