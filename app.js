{
const { useState, useEffect, useRef } = React;
const camel = k => k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const h = (type, props, ...kids) => {
  if (props) {
    const o = {};
    for (const k in props) {
      let v = props[k];
      if (k === 'class') { o.className = v; continue; }
      if (k === 'for') { o.htmlFor = v; continue; }
      if (k === 'style' && typeof v === 'string') {
        const st = {};
        v.split(';').forEach(d => { const i = d.indexOf(':'); if (i < 0) return; const a = d.slice(0, i).trim(), b = d.slice(i + 1).trim(); if (a) st[a.startsWith('--') ? a : camel(a)] = b; });
        v = st;
      }
      o[/^(data|aria)-/.test(k) ? k : camel(k)] = v;
    }
    props = o;
  }
  return React.createElement(type, props, ...kids);
};
const html = htm.bind(h);
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad2 = n => String(n).padStart(2, '0');

const HOT = window.claude && window.claude.hot;
const STORE = {};
function useForm(key, init) {
  const [v, setV] = useState(() => ({ ...init, ...(STORE[key] || {}) }));
  useEffect(() => { STORE[key] = v; }, [v]);
  return [v, (k, x) => setV(s => ({ ...s, [k]: x })), () => setV(init)];
}

/* ---------- content ---------- */
const BLOG = 'https://everdayinsightblog.blogspot.com/';
const YT = 'https://www.youtube.com/@OlowoOluwatosin';
const FB = 'https://www.facebook.com/olowo.oluwatosin.73/';
/* Contact form: on GitHub Pages notes go through FormSubmit (free, no account) to this address.
   Put his email (or the private alias FormSubmit gives after the first confirmation) here.
   Left empty, the form posts to Netlify Forms instead. */
/* contact form: Web3Forms delivers each note to his inbox (this key is public by design and only sends to his address) */
const FORM_KEY = '6875f7cd-1905-4690-ab3c-a8f5930c17b8';
const EMAIL = 'olowooluwatosin123@gmail.com';
const PHONE = ['+17676128627', '+1 (767) 612-8627'];
const REBRAND = 'https://rebrandthebrand.com';
/* his brand colours: six warm, earthy tones. Each page owns one; the wipe and accent follow it. */
const TONE = {
  clay: ['#B4552F', '#5E2412', '#E07A4C'], harbour: ['#2E5D6B', '#0F2329', '#6FB1C2'], fern: ['#6C7B5C', '#262E20', '#9DB08A'],
  ochre: ['#C28C40', '#5E3C10', '#E2A85A'], plum: ['#7A5A6E', '#2A1C25', '#C39AB4'], slate: ['#4A4E57', '#17181C', '#A3A8B3'],
};
const PAGE_TONE = { '': 'clay', journal: 'ochre', about: 'plum', works: 'harbour', contact: 'fern', notfound: 'slate' };
const ROUTES = [['', 'Home'], ['journal', 'Journal'], ['about', 'About'], ['works', 'Works'], ['contact', 'Contact']];
/* clean links: the built site sets <meta name="site-base">, and then pages live at /journal/, /about/ and /journal/<post>/ instead of after a # */
const BASE = ((document.querySelector('meta[name="site-base"]') || {}).content) || '';
const SLUGS = window.__SLUGS || {};
/* posts that already have their own built page: a post published since the last build has none yet, so link previews would fail on our address */
const BUILT = new Set(Object.keys(window.__SLUGS || {}));
const slugFromUrl = u => ((u || '').match(/\/([^/]+)\.html(?:$|[?#])/) || [])[1] || '';
const urlFor = to => { if (!to) return BASE; if (to.startsWith('post-')) return BASE + 'journal/' + (SLUGS[to] || to) + '/'; return BASE + to + '/'; };
const href = to => BASE ? urlFor(to) : '#' + to;

const P = (...ps) => ps.map(x => /^<(h2|h3|blockquote|ul|ol|div|table)/.test(x) ? x : '<p>' + x + '</p>').join('');
/* sample pictures: brand tones drawn as small SVGs, so they show inside the preview */
const pic = (c, art) => {
  const shp = {
    sea: `<circle cx='860' cy='230' r='90' fill='%23fff' opacity='.18'/><rect y='470' width='1200' height='280' fill='%23000' opacity='.22'/>`,
    hills: `<path d='M0 470C220 330 430 350 620 430S980 320 1200 380V750H0z' fill='%23000' opacity='.22'/><path d='M0 560C300 470 560 520 760 540S1080 500 1200 520V750H0z' fill='%23000' opacity='.25'/>`,
    waves: `<g fill='none' stroke='%23fff' stroke-opacity='.22' stroke-width='3'><path d='M300 620a300 300 0 0 1 600 0'/><path d='M400 620a200 200 0 0 1 400 0'/><path d='M500 620a100 100 0 0 1 200 0'/></g>`,
    route: `<path d='M180 560C360 200 860 160 1020 470' fill='none' stroke='%23fff' stroke-opacity='.35' stroke-dasharray='8 16' stroke-width='3'/><circle cx='180' cy='560' r='12' fill='%23fff' fill-opacity='.6'/><circle cx='1020' cy='470' r='12' fill='%23fff' fill-opacity='.6'/>`,
    room: `<rect x='420' y='250' width='360' height='260' rx='10' fill='%23000' opacity='.22'/><rect x='560' y='510' width='80' height='90' fill='%23000' opacity='.22'/><circle cx='600' cy='380' r='46' fill='%23fff' opacity='.16'/>`,
  }[art];
  return "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='750' viewBox='0 0 1200 750'><defs><linearGradient id='g' x1='0' y1='0' x2='.35' y2='1'><stop offset='0' stop-color='" + c[0].replace('#', '%23') + "'/><stop offset='1' stop-color='" + c[1].replace('#', '%23') + "'/></linearGradient></defs><rect width='1200' height='750' fill='url(%23g)'/>" + shp + "</svg>";
};
/* the way Blogger writes a picture with a caption */
const FIG = (c, art, cap) => `<table class="tr-caption-container" align="center"><tbody><tr><td><img src="${pic(c, art)}" alt="${cap}" width="1200" height="750"/></td></tr><tr><td class="tr-caption">${cap}</td></tr></tbody></table>`;
const IMG = (c, art) => `<div class="separator"><img src="${pic(c, art)}" alt="" width="1200" height="750"/></div>`;

const JOURNAL = [
  { id: 'post-1', d: 'Culture', t: 'Notes from Portsmouth: a first season on the Nature Isle', c: ['#B4552F', '#5E2412'], art: 'sea', date: new Date(2026, 11, 14),
    html: P(
      'The first thing you notice in Portsmouth is that people greet you by name, even when you are sure you have never told anyone your name. Word travels here the way it used to travel in the Ekiti towns of my childhood: on foot, at the market, in the pause after a church service.',
      'I came expecting to write about the sea. I have ended up writing about people.',
      '<h2>The rhythm of a small town</h2>',
      'A season in the north of Dominica teaches you a rhythm. The rain comes and goes in minutes. The bus does not leave until it is full. On a Saturday morning the stalls along the road fill with dasheen, plantain, fresh fish and conversation, and nobody is in a hurry to finish any of them.',
      FIG(['#2E5D6B', '#0F2329'], 'sea', 'Prince Rupert Bay in the early evening, when the fishing boats come back in.'),
      'For a journalist this rhythm is a gift. Stories here are not chased. They are offered, usually over a long conversation that begins with the weather and ends somewhere you did not expect.',
      '<blockquote>Every community has a story worth telling. The work is to listen long enough to hear it.</blockquote>',
      '<h2>What people want to talk about</h2>',
      'In my first months I kept a notebook of the things people raised without being asked. Three came up again and again:',
      '<ul><li>the cost of food and fuel, and what it means for families on a fixed income;</li><li>young people leaving the island for work, and whether they will come back;</li><li>the roads, the rivers and the next big storm.</li></ul>',
      'None of these are small stories. They are the same questions asked in Lagos, in London and in Ado-Ekiti, told here with a Dominican accent.',
      'These notes are the beginning of that listening. In the weeks ahead I will share some of the conversations in full, with the permission of the people who trusted me with them.',
      'If you live in Portsmouth and you have a story that should be told, my door is open.') },
  { id: 'post-2', d: 'Politics', t: 'Why local radio still matters in the Caribbean', c: ['#2E5D6B', '#0F2329'], art: 'waves', date: new Date(2026, 11, 7),
    html: P(
      'When the power goes out, the radio is still on. That simple fact has kept local stations at the centre of island life long after the experts predicted their decline.',
      'I spent most of my working life in broadcasting, first as a reporter and later as a newscaster and news editor at the Broadcasting Service of Ekiti State. So I will admit a bias. But what I have seen in Dominica has only strengthened it.',
      '<h2>Where the island talks to itself</h2>',
      'Radio is where people call in, argue, ask for help and hear the news in their own accent. A call-in programme on a weekday morning can tell you more about the mood of a country than any survey.',
      IMG(['#4A4E57', '#17181C'], 'room'),
      'It is also where the island prepares. Before a storm, the radio carries the shelter lists, the road closures and the calm voice that tells people what to do next. After the storm, it carries the names of the missing and the news that they have been found.',
      '<blockquote>A newsroom earns trust slowly, one broadcast at a time, and can lose it in an afternoon.</blockquote>',
      '<h2>What the rest of the media can learn</h2>',
      'Online platforms have speed. Radio has something harder to build: habit and trust. Families have listened to the same voices for decades. They know who will tell them the truth and who will not.',
      'Any newsroom that wants to serve the Caribbean has to learn from that. Be present every day. Speak plainly. Let the audience talk back. And when something goes wrong, stay on air.',
      'I will be writing more about Caribbean media in the coming months, including conversations with some of the people who keep these stations running.') },
  { id: 'post-3', d: 'Climate', t: 'What small islands are asking the world for', c: ['#6C7B5C', '#262E20'], art: 'hills', date: new Date(2026, 10, 29),
    html: P(
      'The coast is the front line, and the story is rarely told from here. When climate change makes the news in the big capitals, it is usually as a forecast. In the islands it is already a memory.',
      'Ask anyone in Dominica about the last great hurricane and they will tell you exactly where they were. They will tell you which roof held and which did not, and how long it took for the water to come back on.',
      FIG(['#6C7B5C', '#262E20'], 'hills', 'The hills above Picard. Many families here rebuilt with stronger roofs after the last big storm.'),
      '<h2>Not charity, but fairness</h2>',
      'Small island states have been clear about what they need, and it is not pity. They are asking for three things:',
      '<ol><li>money that reaches them quickly when disaster strikes, without years of paperwork;</li><li>help to build in ways that survive the next storm;</li><li>a fair hearing in the rooms where the big decisions are made.</li></ol>',
      'The islands produce very little of the pollution that is warming the planet. They pay a large share of the cost.',
      '<blockquote>The question is not whether the islands will adapt. They already are. The question is whether anyone is listening.</blockquote>',
      '<h2>Telling the story from here</h2>',
      'As a journalist, I think the most useful thing I can do is report from where the impact is felt, in the voices of the people living it. Not as victims, but as the experts they have become.',
      'Over the next few months I will be talking to farmers, fishermen and builders across the north of the island. If you have a story, I would like to hear it.') },
  { id: 'post-4', d: 'Travel', t: 'From Ado-Ekiti to Dominica, by way of the newsroom', c: ['#C28C40', '#5E3C10'], art: 'route', date: new Date(2026, 10, 20),
    html: P(
      'Two homes, one habit: asking questions. People often ask how a newsman from Ekiti State ended up on a small island in the Caribbean. The honest answer is that I followed the work, and the work followed me.',
      '<h2>The hills of home</h2>',
      'Ado-Ekiti is a city of hills, and so is this corner of Dominica. Both places have the same green that seems to grow back faster than you can cut it. Both have people who are proud, warm and quick to tell you when you have got something wrong.',
      IMG(['#C28C40', '#5E3C10'], 'route'),
      'In the newsroom at the Broadcasting Service of Ekiti State I learned to listen before I spoke, and to check before I broadcast. I learned that the most important person in any story is usually the one with the least power in it.',
      '<blockquote>The places change. The questions stay the same: what happened, who does it affect, and what happens next?</blockquote>',
      '<h2>Starting again, without starting over</h2>',
      'Moving across the world at this stage of life is humbling. You arrive with fourteen years of experience and still have to learn where to buy bread. But you also arrive with fresh eyes, and fresh eyes notice things that locals have stopped seeing.',
      'I am grateful to the people of Portsmouth who have made me feel at home, and to my family and colleagues in Nigeria who still read every word. This journal is for both of you.') },
  { id: 'post-5', d: 'Faith', t: 'Every voice deserves to be heard', c: ['#7A5A6E', '#2A1C25'], art: 'sea', date: new Date(2026, 10, 9),
    html: P(
      'On community, faith and the people whose stories go unwritten. I have spent my life between two callings, the newsroom and the church, and people sometimes ask whether they pull in different directions. In my experience they rarely do.',
      'Both begin with listening. Both ask you to take seriously the person in front of you, whoever they are. And both carry a duty to tell the truth, even when it is uncomfortable.',
      '<h2>The stories nobody writes</h2>',
      'Every town has people whose lives never make the news: the woman who has cooked for the sick for thirty years, the teacher who stays late every day, the young man who quietly looks after his grandmother. Their stories are not dramatic. They are the backbone of every community.',
      FIG(['#7A5A6E', '#2A1C25'], 'room', 'A Sunday morning gathering. Some of the best stories begin after the service.'),
      '<blockquote>Information remains a powerful instrument for positive change, but only when it reaches the people it is about.</blockquote>',
      'Good journalism can give these people a voice. Faith reminds us why they deserve one.',
      'In the coming weeks I want to share some of these stories from around Portsmouth. If you know someone whose work deserves to be seen, please write to me.') },
  { id: 'post-6', d: 'Politics', t: 'What a good interview owes the public', c: ['#4A4E57', '#17181C'], art: 'waves', date: new Date(2026, 9, 30),
    html: P(
      'Fourteen years of questions, and the ones that mattered most. On programmes like My Agenda I sat across from commissioners, community leaders and ordinary citizens. Some interviews went well. Some did not. All of them taught me something.',
      '<h2>Not a fight, not a favour</h2>',
      'A good interview is not a fight and not a favour. It is a service to the people watching. The guest is not the audience. The audience is the people at home who cannot ask the question themselves.',
      'That means preparing properly, asking clearly and following up when an answer does not answer anything. It also means being fair: letting people finish, and not mistaking rudeness for courage.',
      IMG(['#4A4E57', '#17181C'], 'waves'),
      '<h2>Three questions I always ask</h2>',
      '<ul><li>What exactly will change, and for whom?</li><li>When will it happen, and how will we know?</li><li>What happens if it does not?</li></ul>',
      '<blockquote>The best question is often the simplest one, asked politely and asked again.</blockquote>',
      'I am planning a series of conversations here in Dominica with people who shape public life on the island. I will hold myself to the same standard, and I hope you will hold me to it too.') },
].map(j => ({ ...j, url: BLOG, ex: j.html.replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160) }));

/* ---------- his blog, live ----------
   Every Day Insight runs on Blogger. Blogger publishes a public feed of posts.
   On his own domain the site loads that feed on each visit (JSONP, no key needed),
   keeps the last copy in the browser, and falls back to it if Blogger is slow.
   Inside the claude.ai preview outside data is blocked, so the samples above show. */
const PAGE = 150;
const FEED = (start, cb) => BLOG + 'feeds/posts/summary?alt=json-in-script&max-results=' + PAGE + '&start-index=' + start + '&callback=' + cb;
const POSTURL = id => BLOG + 'feeds/posts/default/' + id.replace('post-', '') + '?alt=json-in-script&callback=__osoPost';
const TONES = [['#B4552F', '#5E2412'], ['#2E5D6B', '#0F2329'], ['#6C7B5C', '#262E20'], ['#C28C40', '#5E3C10'], ['#7A5A6E', '#2A1C25'], ['#4A4E57', '#17181C']];
const ARTS = ['sea', 'waves', 'hills', 'route'];
const clip = (t, n) => { t = t.replace(/([a-z\)])([.!?])([A-Z][a-z])/g, '$1$2 $3'); if (t.length <= n) return t; const c = t.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(' '), n * .7)).replace(/[\s,;:.-]+$/, '') + '…'; };
const strip = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const jsonp = (url, cb) => new Promise(res => {
  const sc = document.createElement('script'); let done = false;
  const t = setTimeout(() => { if (!done) { done = true; sc.remove(); res(null); } }, 9000);
  window[cb] = d => { if (done) return; done = true; clearTimeout(t); sc.remove(); res(d); };
  sc.src = url; sc.async = true; sc.onerror = () => { if (!done) { done = true; clearTimeout(t); sc.remove(); res(null); } };
  document.body.appendChild(sc);
});
/* some posts are titled in capitals; show them in title case so the page stays calm */
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with', 'from']);
const ACRO = new Set(['PM', 'RCCG', 'DLP', 'UWP', 'CARICOM', 'OECS', 'UN', 'US', 'USA', 'UK', 'EU', 'UAE', 'NATO', 'IMF', 'CIP', 'CBI', 'ECCB', 'CXC', 'PAHO', 'TV', 'EKTV', 'BSES', 'NIJ', 'ADFIRC']);
const niceTitle = t => {
  if (!t || /[a-z]/.test(t)) return t;
  return t.toLowerCase().split(' ').map((w, i) => {
    const up = w.toUpperCase().replace(/[^A-Z]/g, '');
    if (ACRO.has(up)) return w.toUpperCase();
    if (i && SMALL.has(w)) return w;
    return w.replace(/^([^a-z]*)([a-z])/, (m, a, b) => a + b.toUpperCase());
  }).join(' ');
};
/* "ROSEAU, DOMINICA – December 18, 2026": a dateline, not a standfirst */
const DATELINE = /^[A-Z][A-Z .,'’-]+[–—-]\s*[A-Z][a-z]+\.? \d{1,2},? \d{4}\.?$/;
const dropDateline = t => t.replace(/^[A-Z][A-Z .,'’-]+[–—-]\s*[A-Z][a-z]+\.? \d{1,2},? \d{4}\s*[:.–—-]?\s*/, '');
function fromEntry(e, i) {
  const raw = (e.id && e.id.$t) || '';
  const id = 'post-' + ((raw.match(/post-(\d+)/) || [])[1] || i);
  const alt = (e.link || []).find(l => l.rel === 'alternate');
  const content = e.content && e.content.$t;
  const summary = (e.summary && e.summary.$t) || content || '';
  /* his titles sometimes carry a standfirst and a byline after a double space: keep the headline, use the standfirst as the excerpt */
  const parts = ((e.title && e.title.$t) || '').split(/\s{2,}/).map(x => x.trim()).filter(x => x && !/^by\s/i.test(x));
  const dek = parts[1] && !DATELINE.test(strip(parts[1])) ? strip(parts[1]) : '';
  let img = e.media$thumbnail && e.media$thumbnail.url;
  if (!img && content) { const m = content.match(/<img[^>]+src="([^"]+)"/i); img = m && m[1]; }
  if (img) img = img.replace(/\/(s|w)\d+(-[a-z]\d*)*\//, '/s1600/').replace(/=[swh]\d+[^/]*$/, '=s1600').replace(/\/(default|mqdefault)\.jpg$/, '/hqdefault.jpg');
  return {
    id, t: niceTitle(strip(parts[0])) || strip(summary).split(' ').slice(0, 8).join(' ') + '…',
    d: ((e.category || [])[0] || {}).term || '',
    date: e.published && e.published.$t ? new Date(e.published.$t) : null,
    url: alt ? alt.href : BLOG, slug: slugFromUrl(alt && alt.href), img, html: content || null, ex: clip(dek || dropDateline(strip(summary)).replace(/([a-z][.!?]+)([A-Z][a-z])/g, '$1 $2'), 170),
    c: TONES[i % TONES.length], art: ARTS[i % ARTS.length], live: true,
  };
}
/* short headline for cards and lists: the part before a colon when it stands on its own, then cut to a whole word */
const shortT = t => { const head = t.split(/:\s/)[0]; const base = head !== t && head.split(' ').length >= 2 ? head : t; return clip(base, 52); };
const byNewest = (a, b) => (b.date ? +b.date : 0) - (a.date ? +a.date : 0);
const revive = ps => ps.map(p => ({ ...p, date: p.date ? new Date(p.date) : null }));
function useJournal() {
  const [status, setStatus] = useState('pending');
  const [posts, setPosts] = useState(() => { try { const c = JSON.parse(localStorage.getItem('oso-feed4') || 'null'); const cached = c && c.length ? revive(c) : null; const built = window.__FEED ? window.__FEED.map(fromEntry).sort(byNewest) : null; if (cached && built) return +(cached[0].date || 0) >= +(built[0].date || 0) ? cached : built; return cached || built; } catch (e) { return window.__FEED ? window.__FEED.map(fromEntry).sort(byNewest) : null; } });
  useEffect(() => {
    let on = true;
    (async () => {
      let all = [];
      for (let n = 0; n < 20; n++) {
        const cb = n ? '__osoFeed' + n : '__osoFeed';
        const data = await jsonp(FEED(1 + n * PAGE, cb), cb);
        const es = (data && data.feed && data.feed.entry) || [];
        all = all.concat(es);
        if (es.length < PAGE) break;
      }
      if (!on) return;
      if (!all.length) { setStatus('failed'); return; }
      const ps = all.map(fromEntry).sort(byNewest);
      ps.forEach(p => { if (p.slug && !SLUGS[p.id] && !Object.values(SLUGS).includes(p.slug)) SLUGS[p.id] = p.slug; });
      setPosts(ps); setStatus('live');
      try { localStorage.setItem('oso-feed4', JSON.stringify(ps.map(p => ({ ...p, html: null })))); } catch (e) {}
    })();
    return () => { on = false; };
  }, []);
  return { posts: posts || (BASE ? [] : JOURNAL), status };
}
const FULL = {};
if (window.__POST) FULL[window.__POST.id] = window.__POST.html;
function useFullPost(p) {
  const [html, setHtml] = useState(() => p && (p.html || FULL[p.id]) || null);
  useEffect(() => {
    if (!p) return;
    const have = p.html || FULL[p.id];
    if (have) { setHtml(have); return; }
    setHtml(null);
    if (!p.live) return;
    let on = true;
    jsonp(POSTURL(p.id), '__osoPost').then(d => {
      const c = d && d.entry && d.entry.content && d.entry.content.$t;
      if (c) FULL[p.id] = c;
      if (on) setHtml(c || '');
    });
    return () => { on = false; };
  }, [p && p.id]);
  return html;
}
const fmtShort = d => { try { return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; } catch (e) { return ''; } };
const fmtDate = d => { try { return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; } catch (e) { return ''; } };

function Cover({ j }) {
  return html`<${React.Fragment}><${Tone} c=${j.c} art=${j.art}/>${j.img ? html`<img class="cimg" src=${j.img.replace('/s1600/', '/w900/').replace(/=s1600$/, '=w900')} decoding="async" alt="" loading="lazy" onError=${e => { e.target.style.display = 'none'; }}/>` : null}<//>`;
}

const WORKS = [
  { k: 'Programme | EKTV', t: 'Daybreak Nigeria', art: 'daybreak', p: 'The morning programme. The day’s news, the guests behind it and the conversation that follows. Presenter on EKTV.', c: ['#B4552F', '#4A1C0E'] },
  { k: 'Programme | EKTV', t: 'My Agenda', art: 'agenda', p: 'Current affairs that puts public issues to the people responsible for them. Presenter on EKTV.', c: ['#2E5D6B', '#0F2329'] },
  { k: 'Bulletin | BSES', t: 'The News', art: 'tv', p: 'Gathering, editing and reading the news for the Broadcasting Service of Ekiti State. Newscaster and news editor.', c: ['#3E3B37', '#121110'] },
  { k: 'Clip 01 | YouTube', t: 'In the studio', art: 'camera', p: 'Current affairs, live on air.', c: ['#6C7B5C', '#1E241A'], url: 'https://youtu.be/PQGYxY4T3wM', cta: 'Watch on YouTube', wide: true },
  { k: 'Clip 02 | YouTube', t: 'Behind the desk', art: 'desk', p: 'News presentation from the studio.', c: ['#C28C40', '#4A2F0C'], url: 'https://youtu.be/QozGepQXDsw', cta: 'Watch on YouTube', wide: true },
  { k: 'YouTube', t: 'The channel', art: 'play', p: 'Programmes, interviews and clips, gathered in one place.', c: ['#B4552F', '#5E2412'], url: YT, cta: 'Visit the channel', wide: true },
  { k: 'ADFIRC', t: 'Corporate affairs', art: 'megaphone', p: 'Director of Corporate Affairs and Social Responsibilities: corporate image, organisational communication and social media publicity.', c: ['#7A5A6E', '#22171E'] },
  { k: 'Federal Polytechnic, Ado-Ekiti', t: 'The lecture hall', art: 'lectern', p: 'Part-time lecturer, teaching and contributing to the academic development of students.', c: ['#4A4E57', '#15161A'] },
  { k: 'Every Day Insight', t: 'The journal', art: 'pen', p: 'His own writing on politics, culture, travel and climate, now from Dominica.', c: ['#8C6A4A', '#2E2116'], to: 'journal', cta: 'Read the journal' },
];
const NAMES = ['BSES', 'EKTV', 'ADFIRC', 'Fed Poly Ado-Ekiti', 'Every Day Insight'];

/* ---------- art ---------- */

/* line drawings for the path: one object per chapter, drawn in a single hand-drawn stroke */
const LINE = {
  book: 'M200 250C170 232 130 228 95 234V120C130 114 170 118 200 136ZM200 250C230 232 270 228 305 234V120C270 114 230 118 200 136ZM200 136V250M115 150C140 146 165 149 185 156M115 170C140 166 165 169 185 176M115 190C140 186 165 189 185 196M115 210C135 207 150 208 165 212M215 156C235 149 260 146 285 150M215 176C235 169 260 166 285 170M215 196C235 189 260 186 285 190M200 136C222 104 254 98 282 106M250 233V270L258 262L266 270V231',
  mic: 'M170 100A30 30 0 0 1 230 100V150A30 30 0 0 1 170 150ZM176 104H224M174 118H226M174 132H226M176 146H224M152 128V160C152 200 248 200 248 160V128M200 192V252M150 262C165 252 235 252 250 262ZM200 262C200 290 160 300 122 290',
  onair: 'M120 120H280A8 8 0 0 1 288 128V184A8 8 0 0 1 280 192H120A8 8 0 0 1 112 184V128A8 8 0 0 1 120 120ZM160 120V88M240 120V88M140 88H260M100 132C88 146 88 166 100 180M84 120C66 142 66 170 84 192M300 132C312 146 312 166 300 180M316 120C334 142 334 170 316 192M200 192V232M168 252C180 236 220 236 232 252M200 232V246',
  folder: 'M125 140V96H265V140M142 110H246M142 124H226M106 132H176L190 146H296V274H106ZM100 172H300L290 280H112ZM250 236L322 176L330 184L258 244L246 248Z',
  board: 'M100 92H300V218H100ZM140 218L120 298M260 218L280 298M200 218V286M124 124C144 116 162 132 182 122S222 114 244 126M124 150C150 142 176 158 206 148M124 176C138 170 152 178 166 172M226 182L238 196L264 164M240 232H268',
  cabrits: 'M50 232C86 164 122 150 152 196C176 150 214 136 262 232M36 232H364M70 256C90 250 110 262 130 256M180 270C200 264 220 276 240 270M262 252C282 246 302 258 322 252M220 222H262L255 231H227ZM240 222V194M240 196L258 218H240',
  /* works */
  daybreak: 'M70 230H330M130 230A70 70 0 0 1 270 230M200 140V112M150 160L134 142M250 160L266 142M120 200L96 192M280 200L304 192M160 252H220V290C220 300 212 306 202 306H178C168 306 160 300 160 290ZM220 262C238 262 238 288 220 288M180 244C174 236 186 230 180 222M200 244C194 236 206 230 200 222',
  agenda: 'M100 110H230A12 12 0 0 1 242 122V180A12 12 0 0 1 230 192H140L118 214V192H100A12 12 0 0 1 88 180V122A12 12 0 0 1 100 110ZM108 134H220M108 152H200M108 170H180M180 206H300A12 12 0 0 1 312 218V266A12 12 0 0 1 300 278H284V298L262 278H180A12 12 0 0 1 168 266V218A12 12 0 0 1 180 206ZM228 228C228 214 252 214 252 228C252 238 240 238 240 250M240 262V264',
  tv: 'M110 140H290A12 12 0 0 1 302 152V262A12 12 0 0 1 290 274H110A12 12 0 0 1 98 262V152A12 12 0 0 1 110 140ZM122 158H246V256H122ZM264 182A8 8 0 1 0 280 182A8 8 0 1 0 264 182M264 208A8 8 0 1 0 280 208A8 8 0 1 0 264 208M262 234H282M262 244H282M200 140L160 96M200 140L244 90M128 274L120 292M272 274L280 292M170 196A14 14 0 1 0 198 196A14 14 0 1 0 170 196M148 256C152 226 216 226 220 256',
  camera: 'M150 150H262V214H150ZM262 172L300 160V204L262 194M162 150V132H210V150M150 192H118M206 214V236M206 236L160 300M206 236L252 300M206 236V300M236 136A5 5 0 1 0 246 136A5 5 0 1 0 236 136M170 170H200',
  desk: 'M120 100H280V176H120ZM172 138A28 28 0 1 0 228 138A28 28 0 1 0 172 138M172 138H228M200 110C186 124 186 152 200 166M200 110C214 124 214 152 200 166M80 220H320M92 220L108 290M308 220L292 290M108 290H292M150 214L164 198H226L214 214M254 168A8 8 0 0 1 270 168V186A8 8 0 0 1 254 186ZM262 186V214M250 220V214H274V220M118 220V206H140V220',
  play: 'M110 120H290A24 24 0 0 1 314 144V236A24 24 0 0 1 290 260H110A24 24 0 0 1 86 236V144A24 24 0 0 1 110 120ZM184 160L236 190L184 220ZM96 292H304M164 292A6 6 0 1 0 176 292A6 6 0 1 0 164 292',
  megaphone: 'M110 170H140L250 116V264L140 210H110ZM140 170V210M150 214L164 258H184L174 220M272 158C288 176 288 204 272 222M294 136C320 166 320 214 294 244',
  lectern: 'M140 166H260L244 198H156ZM170 166L178 150H222L230 166M200 150V166M190 198V280M210 198V280M150 292H250M172 280H228M246 170C262 146 256 124 236 116M232 112L226 124M120 120L154 160',
  pen: 'M120 110H260V290H120ZM140 100V120M160 100V120M180 100V120M200 100V120M220 100V120M240 100V120M140 152H240M140 174H240M140 196H220M140 218H232M140 240H196M306 104L326 124L236 214L210 222L218 196ZM296 114L316 134M218 196L236 214',
};
/* the north-east arrow is drawn: iPhones turn the ↗ character into a blue emoji */
const NE = html`<svg class="ne" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4.2 3H9V7.8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
let uid = 0;
function Tone({ c, art = 'sea', cap, dy = 0, sc = .92 }) {
  const id = useRef('t' + (uid++)).current;
  const shapes = {
    sea: html`<g><circle cx="300" cy="150" r="54" fill="#fff" opacity=".18"/><rect y="250" width="400" height="250" fill="#000" opacity=".22"/><path d="M0 250h400" stroke="#fff" stroke-opacity=".25"/></g>`,
    waves: html`<g fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.5">${[40, 80, 120, 160, 200].map(r => html`<path key=${r} d=${`M${200 - r} 330a${r} ${r} 0 0 1 ${r * 2} 0`}/>`)}<circle cx="200" cy="330" r="6" fill="#fff" fill-opacity=".5" stroke="none"/></g>`,
    hills: html`<g><path d="M0 300C80 220 150 230 210 280S330 220 400 250V500H0z" fill="#000" opacity=".22"/><path d="M0 360C100 300 200 330 260 350S360 320 400 330V500H0z" fill="#000" opacity=".25"/></g>`,
    route: html`<g fill="none"><path d="M60 360C120 160 300 140 340 300" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 8" stroke-width="1.5"/><circle cx="60" cy="360" r="6" fill="#fff" fill-opacity=".6"/><circle cx="340" cy="300" r="6" fill="#fff" fill-opacity=".6"/></g>`,
    face: html`<g fill="#000" opacity=".22"><circle cx="200" cy="200" r="70"/><path d="M60 520c10-150 70-230 140-230s130 80 140 230z"/></g>`,
  };
  return html`<div class="ph">
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%" aria-hidden="true">
      <defs><linearGradient id=${id} x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color=${c[0]}/><stop offset="1" stop-color=${c[1]}/></linearGradient></defs>
      <rect width="400" height="500" fill=${`url(#${id})`}/>
      ${LINE[art] ? html`<g><defs><filter id=${id + 'r'}><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>
        ${art === 'onair' ? html`<text x="200" y="166" text-anchor="middle" font-family="'Instrument Serif',Georgia,serif" font-style="italic" font-size="34" fill="#F3F1EC" fill-opacity=".72" letter-spacing="2">On air</text>` : null}
        <path d=${LINE[art]} transform=${`translate(200 ${175 + dy}) scale(${sc}) translate(-200 -180)`} fill="none" stroke="#F3F1EC" stroke-opacity=".72" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" filter=${`url(#${id}r)`}/></g>` : shapes[art]}
    </svg>
    <div class="grain"></div>
    ${cap ? html`<span class="cap">${cap}</span>` : null}
  </div>`;
}

/* ---------- motion helpers ---------- */
function useReveal(dep) {
  useEffect(() => {
    const all = () => document.querySelectorAll('.rv:not(.in)');
    if (reduce() || !('IntersectionObserver' in window)) { const f = () => all().forEach(e => e.classList.add('in')); f(); const mo = new MutationObserver(f); mo.observe(document.body, { childList: true, subtree: true }); return () => mo.disconnect(); }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    const watch = () => all().forEach(e => { if (!e.__rv) { e.__rv = 1; io.observe(e); } });
    watch();
    const mo = new MutationObserver(watch); mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); all().forEach(e => { e.__rv = 0; }); };
  }, [dep]);
}

function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return;
    let x = -100, y = -100, cx = -100, cy = -100, raf;
    const mv = e => { x = e.clientX; y = e.clientY; if (ref.current) { ref.current.classList.add('show'); ref.current.classList.toggle('big', !!e.target.closest('a,button,select,input,textarea')); } };
    const lv = () => ref.current && ref.current.classList.remove('show');
    const tick = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; if (ref.current) ref.current.style.transform = `translate3d(${cx}px,${cy}px,0)`; raf = requestAnimationFrame(tick); };
    addEventListener('pointermove', mv); document.addEventListener('pointerleave', lv); tick();
    return () => { removeEventListener('pointermove', mv); document.removeEventListener('pointerleave', lv); cancelAnimationFrame(raf); };
  }, []);
  return html`<div class="cur" ref=${ref} aria-hidden="true"></div>`;
}

/* ---------- loader ---------- */
function Loader({ onDone }) {
  const [st, setSt] = useState('');
  const pc = useRef(null), bar = useRef(null);
  useEffect(() => {
    const t1 = setTimeout(() => setSt('on'), 60);
    const t0 = performance.now(), D = 1900; let raf;
    const tick = now => {
      const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 2.4);
      if (pc.current) pc.current.textContent = Math.round(e * 100) + '%';
      if (bar.current) bar.current.style.width = (e * 100) + '%';
      if (p < 1) raf = requestAnimationFrame(tick);
      else { setSt('on up'); onDone(); }
    };
    raf = requestAnimationFrame(tick);
    return () => { clearTimeout(t1); cancelAnimationFrame(raf); };
  }, []);
  return html`<div class=${'loader ' + st} aria-hidden="true">
    <span class="tl">Journalist, broadcaster and writer</span>
    <div class="nm"><span>Oluwatosin Samuel <span class="it" style="transform:none">Olowo</span></span></div>
    <span class="pc" ref=${pc}>0%</span>
    <i class="bar" ref=${bar}></i>
  </div>`;
}

/* ---------- pages ---------- */
function Home({ go, posts, feed }) {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () => { try { setT(new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Dominica', hour: '2-digit', minute: '2-digit' })); } catch (e) { setT(''); } };
    f(); const id = setInterval(f, 20000); return () => clearInterval(id);
  }, []);
  const offs = ['0px', '56px', '18px', '84px'];
  return html`<div>
    <section class="hero2">
      <div class="h2top">
        <div class="h2bio small">
          <p>Oluwatosin Samuel Olowo is a journalist and broadcaster with more than fourteen years in news, from the newsroom of the Broadcasting Service of Ekiti State to studios, lecture halls and his own writing.</p>
          <button class="link" onClick=${() => go('about')}>More about him <span class="ar">→</span></button>
        </div>
        <div class="h2meta small"><span>Portsmouth, Dominica</span><span class="mute">${t} local time</span></div>
      </div>
      <div class="h2mid">
        <span class="h2lbl small mute">Recent pieces from his journal ↓</span>
        ${!posts.length ? html`<${FeedNote} feed=${feed}/>` : null}
        <div class="desk">
          ${posts.slice(0, 4).map((j, i) => html`<a class="dc" key=${j.id} href=${href(j.id)} onClick=${e => { e.preventDefault(); go(j.id); }} style=${{ '--o': offs[i], '--i': i }}>
            <${Cover} j=${j}/>
            <span class="top">${j.d || fmtShort(j.date)}</span>
            <h3>${shortT(j.t)}</h3>
          </a>`)}
        </div>
      </div>
      <h1 class="h2name">Oluwatosin Samuel <span class="it">Olowo</span></h1>
    </section>
    <section class="journal">
      <div class="jhead rv"><h2>The <span class="it">journal</span></h2><span class="small mute">Personal writing from Every Day Insight.</span></div>
      ${posts.slice(0, 6).map((j, i) => html`<a class="entry rv" style=${{ '--i': i }} key=${j.id} href=${href(j.id)} onClick=${e => { e.preventDefault(); go(j.id); }}>
        <h3>${shortT(j.t)}</h3><span class="small mute c3">${fmtDate(j.date)}</span><span class="small r">Read →</span>
      </a>`)}
      <div style="display:flex;justify-content:space-between;margin-top:24px;gap:16px;flex-wrap:wrap" class="rv">
        <span></span>
        <button class="link" onClick=${() => go('journal')}>All of his writing <span class="ar">→</span></button>
      </div>
    </section>
  </div>`;
}

const PATH = [
  { pl: 'Kogi State University', wh: 'Kogi State, Nigeria', ro: 'Studied English and Literary Studies, and found his love for words.', tn: 'ochre', art: 'book' },
  { pl: 'Nigeria Institute of Journalism', wh: 'Ogba, Lagos', ro: 'Trained in broadcast journalism and learned the craft of the newsroom.', tn: 'slate', art: 'mic' },
  { pl: 'Broadcasting Service of Ekiti State', wh: 'Ado-Ekiti, Nigeria', ro: 'Reporter, newscaster and news editor, and presenter of Daybreak Nigeria and My Agenda on EKTV.', tn: 'clay', art: 'onair' },
  { pl: 'ADFIRC', wh: 'Nigeria', ro: 'Director of Corporate Affairs and Social Responsibilities: corporate image, communication and publicity.', tn: 'plum', art: 'folder' },
  { pl: 'Federal Polytechnic, Ado-Ekiti', wh: 'Ekiti State, Nigeria', ro: 'Part-time lecturer, helping the next generation find their voice.', tn: 'fern', art: 'board' },
  { pl: 'Portsmouth', wh: 'Dominica', ro: 'Where he lives and writes today, telling the stories of the island and the wider Caribbean.', tn: 'harbour', art: 'cabrits' },
];
const ARCHES = [{ tn: 'ochre', h: 54, w: 11 }, { tn: 'clay', h: 78, w: 15 }, { tn: 'plum', h: 100, w: 40, main: true }, { tn: 'harbour', h: 68, w: 15 }, { tn: 'fern', h: 42, w: 11 }];
const DOES = [['Hosting and presenting', 'clay'], ['Writing', 'ochre'], ['Interviews', 'harbour'], ['Voice work', 'plum'], ['Media training', 'fern']];

function Chapters() {
  const sec = useRef(null), track = useRef(null), bar = useRef(null);
  const [flat, setFlat] = useState(() => innerWidth < 860);
  useEffect(() => {
    let raf = 0;
    const size = () => {
      const f = innerWidth < 860; setFlat(f);
      if (!sec.current || !track.current) return;
      if (f) { sec.current.style.height = ''; track.current.style.transform = ''; return; }
      sec.current.style.height = (track.current.scrollWidth - innerWidth + innerHeight) + 'px';
      move();
    };
    const light = () => {
      const t = track.current; if (!t) return;
      const flatNow = innerWidth < 860, cs = t.querySelectorAll('.chap-card');
      let best = null, bd = 1e9;
      cs.forEach(c => { const r = c.getBoundingClientRect(); const d = flatNow ? Math.abs(r.top + r.height / 2 - innerHeight / 2) : Math.abs(r.left + r.width / 2 - innerWidth / 2) + (r.bottom < 0 || r.top > innerHeight ? 1e6 : 0); if (d < bd) { bd = d; best = c; } });
      cs.forEach(c => c.classList.toggle('on', c === best && bd < (flatNow ? innerHeight * .35 : innerWidth * .4)));
    };
    const move = () => {
      raf = 0; light(); const s = sec.current, t = track.current; if (!s || !t || innerWidth < 860) return;
      const total = s.offsetHeight - innerHeight; const p = Math.max(0, Math.min(1, -s.getBoundingClientRect().top / (total || 1)));
      t.style.transform = `translate3d(${-p * (t.scrollWidth - innerWidth)}px,0,0)`; light();
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(move); };
    size(); const t2 = setTimeout(size, 400);
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', size);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', size); cancelAnimationFrame(raf); clearTimeout(t2); };
  }, []);
  return html`<section class=${'chap' + (flat ? ' flat' : '')} ref=${sec}>
    <div class="chap-pin">
      <div class="chap-track" ref=${track}>
        <div class="chap-intro"><h2>The <span class="it">path</span></h2><p class="small mute">From Kogi State to the Caribbean.${flat ? '' : ' Keep scrolling.'}</p></div>
        ${PATH.map(c => html`<article class="chap-card" key=${c.pl} style=${{ '--t0': TONE[c.tn][0], '--t1': TONE[c.tn][1], '--t2': TONE[c.tn][2] }}>
          <${Tone} c=${TONE[c.tn]} art=${c.art}/>
          <div class="cc-in">
            <h3>${c.pl}</h3>
            <p>${c.ro}</p>
          </div>
        </article>`)}
        <div class="chap-end"></div>
      </div>
      <div class="chap-bar"><i ref=${bar}></i></div>
    </div>
  </section>`;
}

function About({ go }) {
  return html`<div class="ab">
    <section class="ab-hero">
      <div class="ab-intro">
        <span class="small mute rv">About</span>
        <h1 class="rv">A journalist who <span class="it">listens</span> first.</h1>
        <div class="ab-cols rv">
          <p class="small">From Ekiti State in Nigeria, he studied English and Literary Studies at Kogi State University, then broadcast journalism at the Nigeria Institute of Journalism in Ogba, Lagos.</p>
          <p class="small">For more than fourteen years he worked in news, as a reporter, newscaster, presenter and news editor. He has also led corporate communications and taught at a polytechnic. Today he lives and writes in Portsmouth, Dominica.</p>
        </div>
      </div>
      <div class="ab-portrait rv"><img src=${BASE + 'olowo-portrait.jpg'} width="1120" height="1400" alt="Oluwatosin Samuel Olowo speaking at an event, wearing a headset microphone" fetchpriority="high"/></div>
    </section>
    <${Chapters}/>
    <section class="ab-band rv">
      <${Tone} c=${TONE.clay} art="waves"/>
      <div class="in">
        <span class="small">His mission</span>
        <blockquote>“Every voice deserves to be heard, and information remains a powerful instrument for positive change.”</blockquote>
      </div>
    </section>
    <section class="ab-does">
      <span class="small mute rv">What he does</span>
      <ul class="rv">${DOES.map(([d, tn]) => html`<li key=${d} style=${{ '--t0': TONE[tn][0], '--t1': TONE[tn][1] }}><button onClick=${() => go('contact')}>${d}</button></li>`)}</ul>
    </section>
    <div class="next"><span class="small mute">Next</span><button onClick=${() => go('works')}>His <span class="it">works</span> →</button></div>
  </div>`;
}

function Works({ go }) {
  return html`<div>
    <section class="works-top">
      <h1 class="rv">Works</h1>
      <div class="rv"><p class="small">Fourteen years of programmes, bulletins, clips, classrooms and pages. Here are some of the things he has made and the places he has made them.</p></div>
    </section>
    <section class="wlist">
      ${WORKS.map((w, i) => html`<article class=${'work rv' + (w.wide ? ' wide' : '')} key=${w.t}>
        <div class="poster" style=${w.wide ? 'aspect-ratio:16/10' : ''}><${Tone} c=${w.c} art=${w.art} dy=${w.wide ? 34 : 0} sc=${w.wide ? .62 : .92}/><span class="t">${w.t}</span></div>
        <div><h3>${w.t}</h3><p>${w.p}</p>${w.url ? html`<a class="link" href=${w.url} target="_blank" rel="noopener">${w.cta} <span class="ar">${NE}</span></a>` : w.to ? html`<button class="link" onClick=${() => go(w.to)}>${w.cta} <span class="ar">→</span></button>` : null}</div>
      </article>`)}
    </section>
    <section class="names">
      <span class="lb small mute rv">Places he has worked with</span>
      <ul class="rv">${NAMES.map(n => html`<li key=${n}>${n}</li>`)}</ul>
      <p class="end small mute rv">And more to come.</p>
    </section>
    <div class="next"><span class="small mute">Next</span><button onClick=${() => go('contact')}>Get in <span class="it">touch</span> →</button></div>
  </div>`;
}

function Contact() {
  const [f, setF, reset] = useForm('cf', { name: '', email: '', why: 'Hosting or presenting', msg: '' });
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  return html`<section class="contact">
    <h1 class="rv">Let’s <span class="it" style="text-transform:none">talk</span></h1>
    <div class="cgrid rv">
      <div>
        <span class="h">Bookings</span>
        <p>Hosting and presenting, writing, interviews and voice work, and media training for teams and churches.</p>
        <p>Have a story in your community that should be told? Send it. Every note is read, and he replies personally.</p>
      </div>
      <div>
        <span class="h">Direct</span>
        <p><a href=${'mailto:' + EMAIL}>${EMAIL}</a><br/><a href=${'tel:' + PHONE[0]}>${PHONE[1]}</a></p>
        <span class="h">Elsewhere</span>
        <p><a href=${BLOG} target="_blank" rel="noopener">Every Day Insight</a> (his journal)<br/><a href=${YT} target="_blank" rel="noopener">YouTube</a> (programmes and clips)<br/><a href=${FB} target="_blank" rel="noopener">Facebook</a></p>
      </div>
      <form class="cf" name="contact" onSubmit=${e => {
        e.preventDefault(); if (sending) return; setSending(true);
        /* give up after 20 seconds and offer email instead */
        const ctl = 'AbortController' in window ? new AbortController() : null;
        const timer = setTimeout(() => ctl && ctl.abort(), 20000);
        const req = fetch('https://api.web3forms.com/submit', { method: 'POST', signal: ctl && ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ access_key: FORM_KEY, subject: 'New note from your website: ' + f.why, from_name: f.name + ' (website)', name: f.name, email: f.email, replyto: f.email, about: f.why, message: f.msg, botcheck: '' }) })
          .then(r => r.json().catch(() => ({}))).then(j => ({ ok: j.success === true || String(j.success) === 'true' }));
        req.then(r => { setDone(r.ok ? 'sent' : 'failed'); if (r.ok) reset(); })
          .catch(() => setDone('failed')).finally(() => { clearTimeout(timer); setSending(false); });
      }}>
        ${done === 'sent' ? html`<p class="ok" role="status">Thank you. Your note has been sent, and he will reply personally.</p>` : done === 'failed' ? html`<div class="ok" role="alert"><p>Sorry, your note didn’t send. Please try again, or send it by email.</p><div class="ok-go"><a class="link" href=${'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Note from your website: ' + f.why) + '&body=' + encodeURIComponent(f.msg + '\n\n' + f.name)}>Send by email</a><button type="button" class="link" onClick=${() => setDone(false)}>Try again</button></div></div>` : html`
        <div class="fl"><label for="cf-name">Your name</label><input id="cf-name" required autocomplete="name" value=${f.name} onChange=${e => setF('name', e.target.value)}/></div>
        <div class="fl"><label for="cf-email">Email</label><input id="cf-email" type="email" required autocomplete="email" value=${f.email} onChange=${e => setF('email', e.target.value)}/></div>
        <div class="fl"><label for="cf-why">About</label><select id="cf-why" value=${f.why} onChange=${e => setF('why', e.target.value)}>${['Hosting or presenting', 'Writing', 'Media work or interview', 'A news tip', 'Something else'].map(o => html`<option key=${o}>${o}</option>`)}</select></div>
        <div class="fl"><label for="cf-msg">Message</label><textarea id="cf-msg" required value=${f.msg} onChange=${e => setF('msg', e.target.value)}></textarea></div>
        <button class="send" type="submit" disabled=${sending}><i></i>${sending ? 'Sending…' : 'Send note'}</button>`}
      </form>
    </div>
    <div class="colo"><span>© ${new Date().getFullYear()} Oluwatosin Samuel Olowo</span><span>Site by <a href=${REBRAND} target="_blank" rel="noopener">Rebrand — TheBrand</a></span></div>
  </section>`;
}

function Share({ url, title }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const box = useRef(null);
  useEffect(() => { setOpen(false); setDone(false); }, [url]);
  useEffect(() => {
    if (!open) return;
    const away = e => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); }
    catch (_) { const t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (__) {} t.remove(); }
    setDone(true); setOpen(false); setTimeout(() => setDone(false), 2200);
  };
  const press = async () => {
    /* phones and tablets: the system share sheet already lists every app and "Copy" */
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      try { await navigator.share({ title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    setOpen(o => !o);
  };
  const q = encodeURIComponent, text = q(title + ' ' + url);
  const apps = [
    ['WhatsApp', 'https://wa.me/?text=' + text],
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + q(url)],
    ['X', 'https://twitter.com/intent/tweet?text=' + q(title) + '&url=' + q(url)],
    ['Email', 'mailto:?subject=' + q(title) + '&body=' + q(url)]
  ];
  return html`<div class="shr" ref=${box}>
    <button class="link shr-b" aria-haspopup="menu" aria-expanded=${open} onClick=${press}>
      <svg class="shr-i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="12.5" cy="3.5" r="2" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="3.5" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="12.5" cy="12.5" r="2" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M5.3 7l5.4-2.5M5.3 9l5.4 2.5" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>
      <span>${done ? 'Link copied' : 'Share'}</span>
    </button>
    <span class="sr-only" role="status" aria-live="polite">${done ? 'Link copied' : ''}</span>
    ${open ? html`<div class="shr-m" role="menu">
      <button role="menuitem" onClick=${copy}>Copy link</button>
      ${apps.map(([n, h]) => html`<a key=${n} role="menuitem" href=${h} target="_blank" rel="noopener" onClick=${() => setOpen(false)}>${n}</a>`)}
    </div>` : null}
  </div>`;
}

function Post({ go, posts, id }) {
  const p = posts.find(x => x.id === id);
  const full = useFullPost(p);
  const body = useRef(null);
  useEffect(() => {
    if (!body.current) return;
    if (full == null || full === '') {
      body.current.innerHTML = '';
      const q = document.createElement('p'); q.textContent = p ? p.ex : ''; body.current.appendChild(q);
      const n = document.createElement('p'); n.className = 'rstate small';
      if (full == null) { n.textContent = 'Loading the full piece…'; n.classList.add('pulse'); }
      else { n.append('The full piece couldn’t load here just now. '); const a = document.createElement('a'); a.href = p ? p.url : BLOG; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Read it on Every Day Insight'; n.append(a, '.'); }
      body.current.appendChild(n); return;
    }
    const clean = window.DOMPurify ? window.DOMPurify.sanitize(full, { FORBID_TAGS: ['style', 'script', 'iframe', 'form'], FORBID_ATTR: ['style'] }) : null;
    if (clean != null) body.current.innerHTML = clean; else body.current.textContent = strip(full);
    body.current.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    /* Blogger habits: larger inline pictures, no repeat of the cover picture, no empty opening paragraph */
    const key = u => String(u || '').replace(/\/[^/]+\/[^/]+$/, '').replace(/=[^/]*$/, '');
    body.current.querySelectorAll('img').forEach((im, i) => {
      if (p && p.img && i === 0 && key(im.getAttribute('src')) === key(p.img)) { (im.closest('.separator, table, a') || im).remove(); return; }
      const src = im.getAttribute('src') || '';
      if (/googleusercontent|bp\.blogspot/.test(src)) im.setAttribute('src', src.replace(/\/(s|w)\d+(-[a-z]\d*)*\//, '/s1600/'));
      im.removeAttribute('width'); im.removeAttribute('height');
    });
    while (body.current.firstElementChild && !body.current.firstElementChild.textContent.trim() && !body.current.firstElementChild.querySelector('img')) body.current.firstElementChild.remove();
  }, [id, full]);
  if (!p) return html`<${NotFound} go=${go} posts=${posts} piece/>`;
  const i = posts.indexOf(p);
  const more = posts.filter(x => x !== p).slice(0, 3);
  const nxt = i >= 0 && posts[i + 1] && !more.includes(posts[i + 1]) ? posts[i + 1] : null;
  return html`<article class="read">
    <div class="rmeta small mute"><button class="link" onClick=${() => go('journal')}>Journal</button>${p.d ? html`<span>${p.d}</span>` : null}<span>${fmtDate(p.date)}</span><${Share} url=${BASE && BUILT.has(p.id) ? location.origin + urlFor(p.id) : BASE && p.url ? p.url : location.href} title=${p.t}/></div>
    <h1 class="rtitle">${p.t}</h1>
    ${p.img ? html`<figure class="rphoto"><img src=${p.img} alt="" onError=${e => { e.target.closest('figure').style.display = 'none'; }}/></figure>` : !p.live ? html`<div class="rimg"><${Cover} j=${p}/></div>` : null}
    <div class="rbody" ref=${body}></div>
    <div class="rfoot"><a class="link small" href=${p.url} target="_blank" rel="noopener">Read on Every Day Insight <span class="ar">${NE}</span></a><button class="link small" onClick=${() => go('journal')}>All of his writing</button></div>
    ${nxt ? html`<a class="rnext" href=${href(nxt.id)} onClick=${e => { e.preventDefault(); go(nxt.id); }}><span class="small mute">Next</span><span class="rn-t">${shortT(nxt.t)} <span class="ar">→</span></span></a>` : null}
    ${more.length ? html`<div class="rmore-h small mute">More from the journal</div><div class="rmore">${more.map(m => html`<a key=${m.id} class="dc" href=${href(m.id)} onClick=${e => { e.preventDefault(); go(m.id); }} style=${{ '--o': '0px' }}><${Cover} j=${m}/><span class="top">${m.d || fmtShort(m.date)}</span><h3>${shortT(m.t)}</h3></a>`)}</div>` : null}
  </article>`;
}

function NotFound({ go, posts, piece }) {
  return html`<section class="nf">
    <span class="small mute rv">${piece ? 'Piece not found' : 'Page not found'}</span>
    <h1 class="rv">${piece ? html`This piece <span class="it">has moved.</span>` : html`This page <span class="it">isn’t here.</span>`}</h1>
    <p class="nf-lede rv">${piece ? 'It may have been renamed or taken down on Every Day Insight.' : 'The link may be mistyped, or the page may have moved.'} Here is where to go next.</p>
    <div class="nf-go rv">
      <button class="link" onClick=${() => go('')}>Home <span class="ar">→</span></button>
      <button class="link" onClick=${() => go('journal')}>The journal <span class="ar">→</span></button>
      <a class="link" href=${BLOG} target="_blank" rel="noopener">Every Day Insight <span class="ar">${NE}</span></a>
    </div>
    ${posts.length ? html`<div class="nf-list"><span class="small mute rv">Latest from the journal</span>
      ${posts.slice(0, 3).map((j, i) => html`<a class="entry rv" style=${{ '--i': i }} key=${j.id} href=${href(j.id)} onClick=${e => { e.preventDefault(); go(j.id); }}><h3>${shortT(j.t)}</h3><span class="small mute c3">${fmtDate(j.date)}</span><span class="small r">Read →</span></a>`)}
    </div>` : null}
  </section>`;
}

function Finding() {
  return html`<section class="nf"><p class="small mute pulse">Finding this piece…</p></section>`;
}

function FeedNote({ feed }) {
  return feed === 'failed'
    ? html`<p class="fnote small">The journal couldn’t load just now. <button class="link" onClick=${() => location.reload()}>Try again</button> or read it on <a href=${BLOG} target="_blank" rel="noopener">Every Day Insight</a>.</p>`
    : html`<p class="fnote small mute pulse">Loading his writing…</p>`;
}

function Journal({ go, posts, feed }) {
  const [topic, setTopic] = useState('All');
  const [q, setQ] = useState('');
  const [n, setN] = useState(10);
  const topics = ['All', ...Array.from(new Set(posts.map(p => p.d).filter(Boolean)))];
  const ql = q.trim().toLowerCase();
  const shown = posts.filter(p => (topic === 'All' || p.d === topic) && (!ql || (p.t + ' ' + p.ex).toLowerCase().includes(ql)));
  const [lead, ...rest] = shown;
  return html`<div class="jpage">
    <section class="jtop">
      <h1 class="rv">The <span class="it">journal</span></h1>
      <div class="rv"><p class="small">His writing on politics, culture, travel, climate and faith.</p><a class="link small" href=${BLOG} target="_blank" rel="noopener">Every Day Insight on Blogger <span class="ar">${NE}</span></a></div>
    </section>
    <div class="jbar rv">
      ${topics.length > 2 ? html`<div class="chips" role="group" aria-label="Topics">${topics.map(t => html`<button key=${t} class=${topic === t ? 'on' : ''} aria-pressed=${topic === t} onClick=${() => { setTopic(t); setN(10); }}>${t}</button>`)}</div>` : html`<span class="small mute">${posts.length} pieces</span>`}
      <label class="search"><span class="small mute">Search</span><input id="j-search" type="search" value=${q} onInput=${e => { setQ(e.target.value); setN(10); }} placeholder="A word or a place"/></label>
    </div>
    ${!posts.length ? html`<${FeedNote} feed=${feed}/>` : !shown.length ? html`<p class="small mute" style="padding:40px var(--pad)">Nothing matches that yet.</p>` : null}
    ${lead ? html`<a class="jlead rv" href=${href(lead.id)} onClick=${e => { e.preventDefault(); go(lead.id); }}>
      <div class="jl-img"><${Cover} j=${lead}/></div>
      <div class="jl-txt"><span class="small mute">${[lead.d, fmtDate(lead.date)].filter(Boolean).join(' · ')}</span><h2>${lead.t}</h2><p class="small">${lead.ex}</p><span class="link">Read <span class="ar">→</span></span></div>
    </a>` : null}
    <div class="jgrid">
      ${rest.slice(0, n).map(j => html`<a class="jcard rv" key=${j.id} href=${href(j.id)} onClick=${e => { e.preventDefault(); go(j.id); }}>
        <div class="jc-img"><${Cover} j=${j}/></div>
        <span class="small mute">${[j.d, fmtDate(j.date)].filter(Boolean).join(' · ')}</span>
        <h3>${shortT(j.t)}</h3>
      </a>`)}
    </div>
    ${rest.length > n ? html`<div style="text-align:center;padding:30px 0"><button class="send" style="background:var(--fg);color:var(--bg)" onClick=${() => setN(n + 12)}>Load more</button></div>` : null}
  </div>`;
}

/* ---------- app ---------- */
const parseHash = () => { const r = location.hash.replace(/^#\/?/, ''); return ROUTES.some(([p]) => p === r) || /^post-\d+$/.test(r) ? r : ''; };
const parse = () => {
  if (!BASE) return parseHash();
  if (location.hash.length > 1) { const r = parseHash(); history.replaceState(null, '', urlFor(r)); return r; }
  let r = decodeURI(location.pathname); r = r.startsWith(BASE) ? r.slice(BASE.length) : r.replace(/^\//, ''); r = r.replace(/index\.html$/, '').replace(/\/+$/, '');
  const m = r.match(/^journal\/(.+)$/);
  if (m) { const id = Object.keys(SLUGS).find(k => SLUGS[k] === m[1]) || (/^post-\d+$/.test(m[1]) ? m[1] : ''); return id || 'find:' + m[1]; }
  if (ROUTES.some(([p]) => p === r)) return r;
  return r ? 'notfound' : '';
};
const setUrl = to => { if (BASE) history.pushState(null, '', urlFor(to)); else location.hash = to; };
const seen = () => { try { return sessionStorage.getItem('oso-load') === '1'; } catch (e) { return false; } };
const markSeen = () => { try { sessionStorage.setItem('oso-load', '1'); } catch (e) {} };

function App() {
  const [route, setRoute] = useState(parse);
  const [loading, setLoading] = useState(() => !seen() && !reduce());
  const [ready, setReady] = useState(() => seen() || reduce());
  const [wipe, setWipe] = useState('');
  const [wt, setWt] = useState({ c: TONE.clay, label: '' });
  const busy = useRef(false);
  const { posts, status: feed } = useJournal();
  const [scr, setScr] = useState(false);
  useEffect(() => { const f = () => setScr(window.scrollY > 30); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const pg = useRef(null);

  useEffect(() => {
    const f = () => { setRoute(parse()); window.scrollTo(0, 0); };
    const ev = BASE ? 'popstate' : 'hashchange'; addEventListener(ev, f); return () => removeEventListener(ev, f);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('light', route === 'contact');
    const tn = TONE[PAGE_TONE[route] || 'ochre'];
    document.body.style.setProperty('--accent', route === 'contact' ? '#4F6140' : tn[2]);
  }, [route]);
  useEffect(() => { document.body.style.overflow = loading && !ready ? 'hidden' : ''; }, [loading, ready]);
  useEffect(() => {
    if (!route.startsWith('find:')) return;
    const m = posts.find(x => x.slug === route.slice(5));
    if (m) setRoute(m.id); else if (feed !== 'pending') setRoute('notfound');
  }, [route, posts, feed]);
  useEffect(() => {
    const name = 'Oluwatosin Samuel Olowo';
    const pp = route.startsWith('post-') && posts.find(x => x.id === route);
    document.title = pp ? pp.t + ' – ' + name : route === 'notfound' || (route.startsWith('post-') && !pp) ? 'Page not found – ' + name : route.startsWith('find:') ? name : route ? (ROUTES.find(r => r[0] === route) || [0, ''])[1] + ' – ' + name : name;
  }, [route, posts]);
  useEffect(() => {
    if (!ready || !pg.current) return;
    const el = pg.current; el.classList.remove('in');
    const t = setTimeout(() => el.classList.add('in'), 40);
    return () => clearTimeout(t);
  }, [route, ready]);
  useReveal(route + (ready ? '1' : '0') + posts.length + (posts[0] ? posts[0].id : ''));

  const go = to => {
    if (busy.current) return;
    if (to === route) { window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' }); return; }
    if (reduce()) { setUrl(to); setRoute(to); window.scrollTo(0, 0); return; }
    const isPost = to.startsWith('post-');
    const pp = isPost && posts.find(x => x.id === to);
    setWt({ c: pp ? pp.c : TONE[PAGE_TONE[to] || 'ochre'], label: isPost ? ((pp && pp.d) || 'Journal') : (ROUTES.find(r => r[0] === to) || [0, ''])[1] });
    busy.current = true; setWipe('in');
    setTimeout(() => { setUrl(to); setRoute(to); window.scrollTo(0, 0); setWipe('out'); }, 900);
    setTimeout(() => { setWipe('reset'); }, 1900);
    setTimeout(() => { setWipe(''); busy.current = false; }, 1960);
  };
  const loaded = () => { markSeen(); setTimeout(() => setReady(true), 250); setTimeout(() => setLoading(false), 1200); };

  const Page = route.startsWith('post-') ? Post : route.startsWith('find:') ? Finding : { '': Home, journal: Journal, about: About, works: Works, contact: Contact }[route] || NotFound;
  return html`
    ${loading ? html`<${Loader} onDone=${loaded}/>` : null}
    <div class=${'wipe ' + wipe} aria-hidden="true" style=${{ '--w0': wt.c[0], '--w1': wt.c[1] }}><i></i><i></i><i><span class="grain"></span><b>${wt.label}</b></i></div>
    <${Cursor}/>
    <div class=${'navbg' + (scr ? ' on' : '')} aria-hidden="true"></div>
    <header class="nav">
      <button class="sig" onClick=${() => go('')} aria-label="Oluwatosin Olowo, home">Oluwatosin Olowo</button>
      <nav aria-label="Main">${ROUTES.map(([p, t]) => html`<button key=${p} aria-current=${route === p || (p === 'journal' && route.startsWith('post-')) ? 'page' : undefined} onClick=${() => go(p)}>${t}</button>`)}</nav>
    </header>
    <main class="pg" ref=${pg} key=${route}><${Page} go=${go} posts=${posts} id=${route} feed=${feed}/></main>
    ${route !== 'contact' ? html`<footer class="foot"><span>© ${new Date().getFullYear()} Oluwatosin Samuel Olowo</span><span>Site by <a href=${REBRAND} target="_blank" rel="noopener">Rebrand — TheBrand</a></span></footer>` : null}
`;
}

const boot = () => ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
if (HOT && HOT.snapshot) HOT.snapshot(() => ({ ...STORE }));
if (HOT && HOT.ready) HOT.ready(() => { Object.assign(STORE, HOT.data || {}); boot(); }); else boot();
}
