// Builds the site into _site/ with a real page for every route and every journal post.
// Runs in GitHub Actions (on push and every hour), so new Blogger posts get their own page,
// title, sharing preview and sitemap entry without anyone touching the code.
// Usage: SITE_URL=https://example.com/ node scripts/build.mjs   (FEED_FILE=feed.json to build offline)
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, '_site');
const SITE = (process.env.SITE_URL || 'https://olowooluwatosin.com/').replace(/\/?$/, '/');
const BASE = new URL(SITE).pathname;
const BLOG = 'https://everdayinsightblog.blogspot.com/';
const NAME = 'Oluwatosin Samuel Olowo';
const SAME_AS = [BLOG, 'https://www.youtube.com/@OlowoOluwatosin', 'https://www.facebook.com/olowo.oluwatosin.73/'];

/* ---------- text helpers (kept in step with app.js) ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));
const strip = s => decode(String(s || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const clip = (s, n) => { if (s.length <= n) return s; const c = s.slice(0, n); const i = c.lastIndexOf(' '); return (i > n * 0.6 ? c.slice(0, i) : c).replace(/[\s,;:.–—-]+$/, '') + '…'; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with', 'from']);
const ACRO = new Set(['PM', 'RCCG', 'DLP', 'UWP', 'CARICOM', 'OECS', 'UN', 'US', 'USA', 'UK', 'EU', 'UAE', 'NATO', 'IMF', 'CIP', 'CBI', 'ECCB', 'CXC', 'PAHO', 'TV', 'EKTV', 'BSES', 'NIJ', 'ADFIRC']);
const niceTitle = t => !t || /[a-z]/.test(t) ? t : t.toLowerCase().split(' ').map((w, i) => {
  const up = w.toUpperCase().replace(/[^A-Z]/g, '');
  if (ACRO.has(up)) return w.toUpperCase();
  if (i && SMALL.has(w)) return w;
  return w.replace(/^([^a-z]*)([a-z])/, (m, a, b) => a + b.toUpperCase());
}).join(' ');
const DATELINE = /^[A-Z][A-Z .,'’-]+[–—-]\s*[A-Z][a-z]+\.? \d{1,2},? \d{4}\.?$/;
const DROP = /^[A-Z][A-Z .,'’-]+[–—-]\s*[A-Z][a-z]+\.? \d{1,2},? \d{4}\s*[:.–—-]?\s*/;
const bigImg = u => u && u.replace(/\/(s|w)\d+(-[a-z]\d*)*\//, '/s1600/').replace(/=[swh]\d+[^/]*$/, '=s1600');
const paras = h => decode(String(h || '')
  .replace(/<(script|style|iframe|noscript)[\s\S]*?<\/\1>/gi, '')
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li|blockquote|tr)>/gi, '\n\n')
  .replace(/<[^>]*>/g, ''))
  .split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').trim()).filter(Boolean);

/* ---------- feed ---------- */
async function loadFeed() {
  if (process.env.FEED_FILE) return JSON.parse(await readFile(process.env.FEED_FILE, 'utf8')).feed.entry || [];
  let all = [];
  for (let n = 0; n < 20; n++) {
    const url = `${BLOG}feeds/posts/default?alt=json&max-results=150&start-index=${1 + n * 150}`;
    let res;
    for (let k = 0; k < 4; k++) { res = await fetch(url).catch(() => null); if (res && res.ok) break; await new Promise(r => setTimeout(r, 2000 * (k + 1))); }
    if (!res || !res.ok) throw new Error('Could not read the Blogger feed: ' + url);
    const es = (await res.json()).feed.entry || [];
    all = all.concat(es);
    if (es.length < 150) break;
  }
  return all;
}

function toPost(e, i, used) {
  const id = 'post-' + (((e.id && e.id.$t) || '').match(/post-(\d+)/) || [])[1];
  const alt = (e.link || []).find(l => l.rel === 'alternate');
  const content = (e.content && e.content.$t) || '';
  const parts = ((e.title && e.title.$t) || '').split(/\s{2,}/).map(x => x.trim()).filter(x => x && !/^by\s/i.test(x));
  const text = paras(content);
  const title = niceTitle(strip(parts[0])) || clip(text.join(' '), 60);
  let img = e.media$thumbnail && e.media$thumbnail.url;
  if (!img) { const m = content.match(/<img[^>]+src="([^"]+)"/i); img = m && m[1]; }
  let slug = ((alt && alt.href || '').match(/\/([^/]+)\.html/) || [])[1] || id;
  if (used.has(slug)) slug += '-' + id.slice(5);
  used.add(slug);
  return {
    id, slug, title, img: bigImg(img), content, text,
    desc: clip((parts[1] && !DATELINE.test(strip(parts[1])) && strip(parts[1])) || text.join(' ').replace(DROP, ''), 160),
    published: e.published && e.published.$t, updated: (e.updated && e.updated.$t) || (e.published && e.published.$t),
    url: alt ? alt.href : BLOG,
    lite: { // trimmed entry the app reads on first paint
      id: e.id, title: e.title, published: e.published, link: alt ? [alt] : [], category: e.category,
      media$thumbnail: img ? { url: img } : undefined, summary: { $t: clip(text.join(' ').replace(DROP, ''), 400) },
    },
  };
}

/* ---------- pages ---------- */
const PAGES = {
  '': { title: NAME, desc: `${NAME}: journalist, broadcaster and writer. His journal, his work in news and how to get in touch.` },
  journal: { title: `Journal – ${NAME}`, desc: `Everything ${NAME} writes on Every Day Insight, from news and Dominica to travel and more.` },
  about: { title: `About – ${NAME}`, desc: `${NAME} is a journalist and broadcaster with more than fourteen years in news, from the Broadcasting Service of Ekiti State to studios, lecture halls and his own writing.` },
  works: { title: `Works – ${NAME}`, desc: `Programmes, clips and roles from ${NAME}'s work in news and broadcasting.` },
  contact: { title: `Contact – ${NAME}`, desc: `Get in touch with ${NAME}.` },
};

/* security policy: scripts only from this site and his Blogger feed, plus the exact inline data this page carries */
const sha = s => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
const csp = extra => {
  const inline = [...extra.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => sha(m[1]));
  return [
    "default-src 'self'",
    `script-src 'self' ${new URL(BLOG).origin} ${inline.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://api.web3forms.com",
    "media-src https:", "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    "form-action 'self' https://api.web3forms.com", "base-uri 'self'", "object-src 'none'",
  ].join('; ');
};

function page(shell, { path, title, desc, image, type = 'website', ld, body, extra = '', noindex = false, article = null }) {
  const url = SITE + path;
  const head = [
    `<meta http-equiv="Content-Security-Policy" content="${esc(csp(extra))}">`,
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    `<meta name="site-base" content="${esc(BASE)}">`,
    noindex ? "" : `<link rel="canonical" href="${esc(url)}">`,
    noindex ? '<meta name="robots" content="noindex">' : '',
    `<meta property="og:site_name" content="${esc(NAME)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image || SITE + 'og.png')}">`,
    image ? '' : '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(image ? title : NAME + ', journalist and broadcaster')}">`,
    '<meta property="og:locale" content="en_GB">',
    article ? [`<meta property="article:published_time" content="${esc(article.published)}">`, `<meta property="article:modified_time" content="${esc(article.updated)}">`, `<meta property="article:author" content="${esc(SITE + 'about/')}">`].join('\n') : '',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="author" content="${esc(NAME)}">`,
    `<link rel="manifest" href="${BASE}site.webmanifest">`,
    '<meta name="apple-mobile-web-app-title" content="Olowo">',
    ld ? `<script type="application/ld+json">${json(ld)}</script>` : '',
  ].filter(Boolean).join('\n');
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}">\n${head}`)
    .replace(/(src|href)="(lib\/|app\.js|favicon\.ico|icon-)/g, `$1="${BASE}$2`)
    .replace('<div id="root"></div>', `<div id="root"><div class="pre">${body}</div></div>\n${extra}`);
}

const link = (p, text) => `<a href="${esc(BASE + p)}">${esc(text)}</a>`;
const nav = `<p>${link('', 'Home')} · ${link('journal/', 'Journal')} · ${link('about/', 'About')} · ${link('works/', 'Works')} · ${link('contact/', 'Contact')}</p>`;
const fmt = d => d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Dominica' }) : '';

async function write(path, html) {
  const dir = join(OUT, path);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), html);
}

async function main() {
  const shell = await readFile(join(ROOT, 'index.html'), 'utf8');
  const used = new Set();
  const posts = (await loadFeed()).map((e, i) => toPost(e, i, used)).filter(p => p.id !== 'post-undefined')
    .sort((a, b) => new Date(b.published) - new Date(a.published));
  const SL = Object.fromEntries(posts.map(p => [p.id, p.slug]));
  const boot = `<script>window.__SLUGS=${json(SL)};window.__FEED=${json(posts.map(p => p.lite))};</script>`;
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: NAME, url: SITE, jobTitle: 'Journalist and broadcaster', sameAs: SAME_AS };
  const list = ps => `<ul>${ps.map(p => `<li>${link('journal/' + p.slug + '/', p.title)} <small>${esc(fmt(p.published))}</small></li>`).join('')}</ul>`;

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  await cp(join(ROOT, 'app.js'), join(OUT, 'app.js'));
  await cp(join(ROOT, 'lib'), join(OUT, 'lib'), { recursive: true });
  for (const f of ['og.png', 'favicon.ico', 'icon-32.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'olowo-portrait.jpg']) if (existsSync(join(ROOT, f))) await cp(join(ROOT, f), join(OUT, f));
  await writeFile(join(OUT, '.nojekyll'), '');

  const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE, inLanguage: 'en', author: { '@type': 'Person', name: NAME } };
  await write('', page(shell, { path: '', ...PAGES[''], ld: [person, website], extra: boot,
    body: `<h1>${NAME}</h1><p>${esc(PAGES[''].desc)}</p>${nav}<h2>The journal</h2>${list(posts.slice(0, 6))}` }));
  await write('journal', page(shell, { path: 'journal/', ...PAGES.journal, extra: boot,
    body: `<h1>The journal</h1><p>${esc(PAGES.journal.desc)}</p>${nav}${list(posts)}` }));
  for (const k of ['about', 'works', 'contact']) {
    await write(k, page(shell, { path: k + '/', ...PAGES[k], ld: k === 'about' ? person : null, extra: boot,
      body: `<h1>${esc(PAGES[k].title.split(' – ')[0])}</h1><p>${esc(PAGES[k].desc)}</p>${nav}` }));
  }
  for (const p of posts) {
    const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.desc,
      datePublished: p.published, dateModified: p.updated, image: p.img || undefined, url: SITE + 'journal/' + p.slug + '/',
      mainEntityOfPage: SITE + 'journal/' + p.slug + '/', author: { '@type': 'Person', name: NAME, url: SITE } };
    await write('journal/' + p.slug, page(shell, { path: 'journal/' + p.slug + '/', title: `${p.title} – ${NAME}`, desc: p.desc,
      image: p.img, type: 'article', ld, article: p,
      extra: boot.replace('</script>', `window.__POST=${json({ id: p.id, html: p.content })};</script>`),
      body: `<article><h1>${esc(p.title)}</h1><p><small>${esc(fmt(p.published))}</small></p>${p.text.map(t => `<p>${esc(t)}</p>`).join('')}</article>${nav}` }));
  }
  await writeFile(join(OUT, '404.html'), page(shell, { path: '404.html', title: `Page not found – ${NAME}`, desc: 'This page isn’t here. The link may be mistyped, or the page may have moved.', noindex: true, extra: boot, body: `<h1>Page not found</h1><p>The link may be mistyped, or the page may have moved.</p>${nav}` }));
  const urls = [['', null], ['journal/', posts[0] && posts[0].updated], ['about/', null], ['works/', null], ['contact/', null], ...posts.map(p => ['journal/' + p.slug + '/', p.updated])];
  await writeFile(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${esc(SITE + u)}</loc>${d ? `<lastmod>${d.slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
  await writeFile(join(OUT, 'site.webmanifest'), JSON.stringify({ name: NAME, short_name: 'Olowo', start_url: BASE, scope: BASE, display: 'browser', background_color: '#1B1A19', theme_color: '#1B1A19',
    icons: [{ src: BASE + 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: BASE + 'icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
  await writeFile(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
  if (existsSync(join(ROOT, 'CNAME'))) await cp(join(ROOT, 'CNAME'), join(OUT, 'CNAME'));
  console.log(`Built ${posts.length} posts and ${urls.length} pages into _site for ${SITE}`);
}

main().catch(e => { console.error(e); process.exit(1); });
