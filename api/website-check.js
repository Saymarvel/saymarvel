// Free booking website checker: POST {website, industry} -> score out of 100, 15 checks, top 3 fixes.
// Optional env: PSI_API_KEY (Google PageSpeed Insights). Without it Google allows a small number of tests.
import dns from 'node:dns/promises';
import net from 'node:net';
import crypto from 'node:crypto';
import { analysePage, speedCheck, INDUSTRIES } from './_site-checks.js';

const PAGE_TIMEOUT_MS = 12000, PSI_TIMEOUT_MS = 45000, MAX_PAGE_BYTES = 400000, MAX_REDIRECTS = 5;
const CACHE_MS = 24 * 3600e3, LIMIT = 6, WINDOW_MS = 3600e3;
const cache = new Map(), attempts = new Map();

export function normaliseSite(input) {
  let raw = String(input || '').trim();
  if (!raw || raw.length > 300) return null;
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.port) return null;
  const h = u.hostname.toLowerCase();
  if (!h.includes('.') || net.isIP(h.replace(/^\[|\]$/g, '')) ||
      /(^|\.)(localhost|local|internal|lan|home|corp|intranet|test|invalid|example)$/.test(h)) return null;
  u.hash = '';
  return u;
}

function privateAddress(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19));
  }
  const v = ip.toLowerCase();
  if (v.startsWith('::ffff:')) return privateAddress(v.slice(7));
  return v === '::' || v === '::1' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb');
}

async function publicHost(hostname) {
  try {
    const found = await dns.lookup(hostname, { all: true });
    return found.length > 0 && found.every(r => !privateAddress(r.address));
  } catch { return false; }
}

async function fetchPage(href) {
  let url = href;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const u = normaliseSite(url);
    if (!u || !(await publicHost(u.hostname))) return { ok: false };
    let res;
    try {
      res = await fetch(u.href, { redirect: 'manual', signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OyeolaOnlineChecker/1.0; +https://www.oyeolaonline.com/website-check)', Accept: 'text/html' } });
    } catch { return { ok: false }; }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = new URL(res.headers.get('location'), u.href).href;
      continue;
    }
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('html') || !res.body) return { ok: false };
    const reader = res.body.getReader(), dec = new TextDecoder();
    let html = '', size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length; html += dec.decode(value, { stream: true });
      if (size > MAX_PAGE_BYTES) { reader.cancel().catch(() => {}); break; }
    }
    return { ok: true, html, finalUrl: u.href };
  }
  return { ok: false };
}

async function runPageSpeed(href) {
  try {
    const api = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
    api.searchParams.set('url', href);
    api.searchParams.set('strategy', 'mobile');
    api.searchParams.set('category', 'performance');
    if (process.env.PSI_API_KEY) api.searchParams.set('key', process.env.PSI_API_KEY);
    const res = await fetch(api, { signal: AbortSignal.timeout(PSI_TIMEOUT_MS) });
    if (!res.ok) return null;
    const data = await res.json();
    const perf = data?.lighthouseResult?.categories?.performance?.score;
    if (typeof perf !== 'number') return null;
    const lcp = data?.lighthouseResult?.audits?.['largest-contentful-paint']?.numericValue;
    return { perf, lcpSeconds: typeof lcp === 'number' ? Math.round(lcp / 100) / 10 : null };
  } catch { return null; }
}

export async function checkSite(href, industry) {
  const [page, psi] = await Promise.all([fetchPage(href), runPageSpeed(href)]);
  if (!page.ok) return { error: "We couldn't open that website. Please check the address and try again." };
  const checks = analysePage(page.html, page.finalUrl, industry, new Date().getFullYear());
  checks.unshift(speedCheck(psi, industry));
  const points = checks.reduce((s, c) => s + c.points, 0);
  const outOf = checks.reduce((s, c) => s + (c.status === 'Not measured' ? 0 : c.max), 0);
  const fixes = checks.filter(c => c.fix && c.status !== 'Not measured')
    .sort((x, y) => (y.max - y.points) - (x.max - x.points)).slice(0, 3).map(c => c.fix);
  return { score: outOf ? Math.round(points * 100 / outOf) : 0, checks, fixes, checkedAt: new Date().toISOString() };
}

function limited(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown').split(',')[0].trim().slice(0, 70);
  const key = crypto.createHash('sha256').update(ip).digest('hex'), now = Date.now();
  if (attempts.size > 2000) for (const [k, v] of attempts) if (now - v.first > WINDOW_MS) attempts.delete(k);
  const prev = attempts.get(key);
  if (!prev || now - prev.first > WINDOW_MS) { attempts.set(key, { first: now, count: 1 }); return false; }
  return ++prev.count > LIMIT;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = req.body || {};
  if (body.company_fax) return res.status(200).json({ ok: true, score: 0, checks: [], fixes: [] });
  const site = normaliseSite(body.website);
  if (!site) return res.status(400).json({ error: 'Please enter a public website address, like yourbusiness.com.' });
  const industry = INDUSTRIES.includes(body.industry) ? body.industry : 'other';
  if (limited(req)) return res.status(429).json({ error: 'Too many checks from this connection. Please try again in an hour.' });
  const key = industry + ':' + site.href, hit = cache.get(key);
  let result = hit && Date.now() - hit.at < CACHE_MS ? hit.result : null;
  if (!result) {
    result = await checkSite(site.href, industry);
    if (result.error) return res.status(422).json({ error: result.error });
    if (cache.size > 500) cache.clear();
    cache.set(key, { at: Date.now(), result });
  }
  return res.status(200).json({ ok: true, website: site.href, industry, ...result });
}
