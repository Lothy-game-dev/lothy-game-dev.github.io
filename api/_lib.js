// Shared helpers for the /api functions (underscore prefix: not exposed as a route).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Local-dev fallback: if `vercel dev` did not pass a variable to the function, read it from .env.local / .env.
// Never overrides a variable that is already set, and the env files are excluded from deploys (.vercelignore).
(function loadLocalEnv() {
  for (const dir of [process.cwd(), path.join(__dirname, '..')]) {
    for (const name of ['.env.local', '.env']) {
      let text;
      try { text = fs.readFileSync(path.join(dir, name), 'utf8'); } catch { continue; }
      for (const line of text.split(/\r?\n/)) {
        const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
        if (!m || process.env[m[1]] !== undefined) continue;
        let v = m[2];
        if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
        process.env[m[1]] = v;
      }
    }
  }
})();

const COOKIE = 'lothy_session';
const SESSION_TTL = 60 * 60 * 12; // 12 hours

const env = (n) => process.env[n];

function redisCfg() {
  const url = env('UPSTASH_REDIS_REST_URL') || env('KV_REST_API_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN') || env('KV_REST_API_TOKEN');
  return url && token ? { url, token } : null;
}

// One Redis command over Upstash's REST API, e.g. redis(['LPUSH', 'visits', '...'])
async function redis(cmd) {
  const c = redisCfg();
  if (!c) throw new Error('storage not configured');
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || 'storage error');
  return j.result;
}

const secret = () => env('SESSION_SECRET') || env('LOTHY_PASSWORD') || '';
const sign = (v) => crypto.createHmac('sha256', secret()).update(v).digest('hex');

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function makeToken() {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL;
  return exp + '.' + sign('lothy:' + exp);
}

function verifyToken(t) {
  if (!t || !secret()) return false;
  const [exp, sig] = String(t).split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign('lothy:' + exp));
}

function getCookie(req, name) {
  const hit = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
}

const isAuthed = (req) => verifyToken(getCookie(req, COOKIE));

function sessionCookie(value, maxAge) {
  return `${COOKIE}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${maxAge}`;
}

async function readBody(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  return b && typeof b === 'object' ? b : {};
}

// ---- turning a referrer into a readable source ----
const HOSTS = [
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'LinkedIn'],
  [/(^|\.)(facebook|fb|messenger)\.com$|^fb\.me$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(twitter|x)\.com$|^t\.co$/, 'X / Twitter'],
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)(bing|duckduckgo|yahoo|coccoc)\.com$/, 'Search engine'],
  [/(^|\.)(zalo\.me|zaloapp\.com|zalo\.vn)$/, 'Zalo'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)reddit\.com$/, 'Reddit'],
  [/(^|\.)(discord\.com|discord\.gg)$/, 'Discord'],
  [/(^|\.)(t\.me|telegram\.org)$/, 'Telegram'],
  [/(^|\.)itch\.io$/, 'itch.io'],
];
const NAMES = { linkedin: 'LinkedIn', facebook: 'Facebook', fb: 'Facebook', instagram: 'Instagram', twitter: 'X / Twitter', x: 'X / Twitter',
  github: 'GitHub', google: 'Google', zalo: 'Zalo', youtube: 'YouTube', reddit: 'Reddit', discord: 'Discord', telegram: 'Telegram', email: 'Email', cv: 'Resume / CV' };

function classify(refUrl, tag, ownHost) {
  const t = String(tag || '').toLowerCase().replace(/[^a-z0-9 _-]/g, '').slice(0, 30).trim();
  if (t) return { source: NAMES[t] || t.charAt(0).toUpperCase() + t.slice(1), host: '', ref: '' };
  let u;
  try { u = new URL(refUrl); } catch { return { source: 'Direct / unknown', host: '', ref: '' }; }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  if (!host || host === ownHost) return { source: 'Direct / unknown', host: '', ref: '' };
  const hit = HOSTS.find(([re]) => re.test(host));
  return { source: hit ? hit[1] : 'Other site', host, ref: (host + u.pathname).slice(0, 120) };
}

module.exports = { COOKIE, SESSION_TTL, env, redis, redisCfg, safeEqual, makeToken, isAuthed, sessionCookie, readBody, classify };
