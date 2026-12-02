// /api/jobs — LOCAL ONLY bridge to career-ops. Needs the /lothy session cookie.
//   GET  -> { available, scanning, lastScan, skills, jobs }   (jobs = unchecked leads in career-ops/data/pipeline.md, scored against cv.md)
//   POST -> runs `node scan.mjs --json --quiet` in ./career-ops (30 min cooldown unless {force:true}), then returns the same as GET.
// On the deployed site the career-ops folder is excluded (.vercelignore) and VERCEL_ENV is "production", so it reports available:false.
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { isAuthed, readBody } = require('./_lib');

const CO = [path.join(process.cwd(), 'career-ops'), path.join(__dirname, '..', 'career-ops')]
  .find((p) => fs.existsSync(path.join(p, 'scan.mjs'))) || null;
const IS_LOCAL = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'development';
const COOLDOWN_MS = 30 * 60 * 1000;
const SCAN_TIMEOUT_MS = 4 * 60 * 1000;
let running = null; // single-flight: one scan at a time

// ---- CV skills (detected from cv.md) and how a posting title is matched against them ----
const SKILLS = [
  ['Unity', /\bunity\b/i], ['C#', /c#|c[\s-]sharp/i], ['.NET', /\.net\b|dotnet/i], ['Python', /\bpython\b/i],
  ['Java', /\bjava\b(?!\s*script)/i], ['C++', /c\+\+/i], ['PHP', /\bphp\b/i], ['SQL', /\bsql\b/i],
  ['JavaScript', /\bjavascript\b|\bjs\b/i], ['React', /\breact(\.?js)?\b/i], ['Next.js', /next\.?js/i],
  ['Node.js', /\bnode(\.?js)?\b/i], ['Nest.js', /\bnest(\.?js)?\b/i], ['FastAPI', /fastapi/i], ['Flask', /\bflask\b/i],
  ['Django', /\bdjango\b/i], ['Laravel', /\blaravel\b/i], ['AWS', /\baws\b/i], ['Docker', /\bdocker\b/i],
  ['AI / ML', /\bai\b|\bml\b|machine learning|\bllm\b|\bnlp\b|deep learning/i],
  ['Game dev', /\bgames?\b|gameplay/i], ['Full stack', /full[\s-]?stack/i], ['Backend', /back[\s-]?end/i],
  ['Frontend', /front[\s-]?end/i], ['Mobile', /react native|xamarin|maui|\bmobile\b/i],
];

function cvSkills() {
  try {
    const text = fs.readFileSync(path.join(CO, 'cv.md'), 'utf8');
    return SKILLS.filter(([, re]) => re.test(text));
  } catch { return []; }
}

// Title-based CV match, 0-100. Postings from the scanner carry only title / company / location, so this is a rough signal.
function score(job, skills) {
  const hits = skills.filter(([, re]) => re.test(job.title)).map(([n]) => n);
  let s = hits.length ? Math.min(3, hits.length) * 25 : 10;
  if (/junior|fresher|entry|associate|trainee/i.test(job.title)) s += 10;
  if (/senior|lead|manager|architect|principal|head/i.test(job.title)) s -= 15;
  if (/đà nẵng|da nang|danang/i.test(job.location)) s += 15;
  else if (/hồ chí minh|ho chi minh|hà nội|hanoi|vietnam|việt nam|remote/i.test(job.location)) s += 8;
  return { match: Math.max(0, Math.min(100, s)), matched: hits };
}

// "- [ ] url | company | title | location | ..." (trailing labelled segments such as "posted: …" are skipped)
function readPipeline(skills) {
  let text = '';
  try { text = fs.readFileSync(process.env.CAREER_OPS_PIPELINE || path.join(CO, 'data', 'pipeline.md'), 'utf8'); } catch { return []; }
  const jobs = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('- [ ] ')) continue;
    const p = line.slice(6).split(' | ').map((s) => s.trim());
    if (!/^https?:\/\//i.test(p[0] || '') || !p[2]) continue;
    const location = p[3] && !/^(posted|trust|yrs|note):/i.test(p[3]) ? p[3] : '';
    const posted = (line.match(/\|\s*posted:\s*(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
    const job = { url: p[0], company: p[1] || '', title: p[2], location, posted };
    jobs.push({ ...job, group: place(job), ...score(job, skills) });
  }
  jobs.reverse(); // newest appended first (the sort below is stable, so ties keep this order)
  return jobs.sort((a, b) => a.group - b.group || b.match - a.match).slice(0, 600);
}

// 0 = Da Nang, 1 = anything that says "remote" (in the location or the title), 2 = every other place
function place(job) {
  const text = job.location + ' ' + job.title;
  if (/đà nẵng|da nang|danang/i.test(text)) return 0;
  if (/remote/i.test(text)) return 1;
  return 2;
}

const lastScanFile = () => path.join(CO, 'data', 'web-last-scan.json');
function readLastScan() { try { return JSON.parse(fs.readFileSync(lastScanFile(), 'utf8')); } catch { return null; } }

function snapshot() {
  const skills = cvSkills();
  return { available: true, scanning: !!running, lastScan: readLastScan(), skills: skills.map(([n]) => n), jobs: readPipeline(skills) };
}

// The scanner gets only what it needs to run: none of this site's secrets (password, database token) are passed on.
function childEnv() {
  const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'COMSPEC', 'TEMP', 'TMP', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY'];
  const env = {};
  for (const k of keep) if (process.env[k] !== undefined) env[k] = process.env[k];
  return env;
}

function runScan() {
  return new Promise((resolve) => {
    execFile(process.execPath, ['scan.mjs', '--json', '--quiet'], { cwd: CO, timeout: SCAN_TIMEOUT_MS, maxBuffer: 8 * 1024 * 1024, windowsHide: true, env: childEnv() },
      (err, stdout, stderr) => {
        // exit code 2 just means some sources failed; the receipt is still on stdout
        const line = String(stdout || '').split(/\r?\n/).reverse().find((l) => l.startsWith('{') && l.includes('careerops.scan.receipt'));
        let r = null;
        try { r = JSON.parse(line); } catch { /* handled below */ }
        const summary = r
          ? { at: new Date().toISOString(), ok: true, scanned: r.scanned, found: r.found, filtered: r.filtered, duplicates: r.duplicates, added: r.added,
              errors: (r.errors || []).map((e) => ({ company: String(e.company).slice(0, 80), error: String(e.error).slice(0, 160) })) }
          : { at: new Date().toISOString(), ok: false, errors: [{ company: 'scan', error: err && err.killed ? 'Scan timed out' : String(stderr || (err && err.message) || 'scan failed').slice(0, 200) }] };
        try { fs.mkdirSync(path.dirname(lastScanFile()), { recursive: true }); fs.writeFileSync(lastScanFile(), JSON.stringify(summary)); } catch { /* not fatal */ }
        resolve(summary);
      });
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAuthed(req)) return res.status(401).json({ error: 'locked' });
  const available = !!CO && IS_LOCAL;

  if (req.method === 'GET') {
    if (!available) return res.status(200).json({ available: false, reason: IS_LOCAL ? 'The career-ops folder was not found next to the site.' : 'The job scan only runs on your own computer (npx vercel dev). It is switched off on the deployed site.' });
    return res.status(200).json(snapshot());
  }

  if (req.method === 'POST') {
    if (!available) return res.status(501).json({ available: false, error: 'Job scan is local-only' });
    const b = await readBody(req);
    const last = readLastScan();
    if (!running && !b.force && last && last.ok && Date.now() - Date.parse(last.at) < COOLDOWN_MS) {
      return res.status(200).json({ ...snapshot(), cached: true });
    }
    if (!running) running = runScan().finally(() => { running = null; });
    await running;
    return res.status(200).json(snapshot());
  }

  return res.status(405).json({ error: 'method' });
};
