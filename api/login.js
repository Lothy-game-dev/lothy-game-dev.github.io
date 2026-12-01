// POST /api/login  {password}  -> sets a signed, HttpOnly session cookie.   DELETE /api/login -> logs out.
const crypto = require('crypto');
const { env, redis, redisCfg, safeEqual, makeToken, sessionCookie, readBody, SESSION_TTL } = require('./_lib');

const MAX_TRIES = 8, WINDOW_SEC = 600;

async function tooMany(req) {
  if (!redisCfg()) return false;
  try {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
    const key = 'rl:' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16); // hashed, expires, only used for throttling
    const n = await redis(['INCR', key]);
    if (n === 1) await redis(['EXPIRE', key, WINDOW_SEC]);
    return n > MAX_TRIES;
  } catch { return false; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', sessionCookie('', 0));
    return res.status(204).end();
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const pw = env('LOTHY_PASSWORD');
  if (!pw) return res.status(500).json({ error: 'LOTHY_PASSWORD is not set on the server' });
  if (await tooMany(req)) return res.status(429).json({ error: 'Too many tries. Wait a few minutes.' });

  const b = await readBody(req);
  if (!safeEqual(String(b.password || ''), pw)) return res.status(401).json({ error: 'Wrong password' });

  res.setHeader('Set-Cookie', sessionCookie(makeToken(), SESSION_TTL));
  return res.status(200).json({ ok: true });
};
