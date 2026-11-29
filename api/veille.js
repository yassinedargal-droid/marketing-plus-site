// GET /api/veille : liste les derniers sujets des flux RSS configurés (titres + courts résumés + liens uniquement).
const { requireAdmin } = require('./_auth');

// Flux surveillés. Modifiable sans toucher au code : variable Vercel VEILLE_FEEDS (adresses séparées par des virgules).
const DEFAULT_FEEDS = [
  // Créativité & publicité
  'https://creapills.com/feed',
  'https://www.blogdumoderateur.com/feed/',
  'https://www.leptidigital.fr/feed/',
  'https://www.e-marketing.fr/rss',
  // Réseaux sociaux
  'https://www.socialmediatoday.com/feeds/news/',
  'https://blog.hootsuite.com/feed/',
  // Référencement & publicité en ligne
  'https://searchengineland.com/feed',
  'https://www.marketingdive.com/feeds/news/',
  // Marketing, e-commerce & entrepreneuriat
  'https://blog.hubspot.com/marketing/rss.xml',
  'https://www.maddyness.com/feed/',
  'https://www.frenchweb.fr/feed'
];
const PER_SOURCE = 8; // pour qu'un seul site ne domine pas la liste

const decode = (s) => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');
const strip = (s) => decode(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (block, name) => { const m = block.match(new RegExp('<' + name + '[^>]*>([\\s\\S]*?)</' + name + '>', 'i')); return m ? m[1] : ''; };

function parse(xml, source) {
  const out = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks) {
    let link = strip(tag(b, 'link'));
    if (!link) { const m = b.match(/<link[^>]+href="([^"]+)"/i); link = m ? m[1] : ''; }
    const title = strip(tag(b, 'title'));
    if (!title || !/^https:\/\//.test(link)) continue;
    const summary = strip(tag(b, 'description') || tag(b, 'summary')).slice(0, 400);
    const date = strip(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated'));
    out.push({ title, link, summary, date, source });
  }
  return out;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!(await requireAdmin(req))) return res.status(401).json({ error: 'Accès réservé à l’administrateur. Reconnectez-vous au CMS.' });
  const feeds = (process.env.VEILLE_FEEDS ? process.env.VEILLE_FEEDS.split(',') : DEFAULT_FEEDS).map(s => s.trim()).filter(u => /^https:\/\//.test(u));
  const items = []; const errors = [];
  await Promise.all(feeds.map(async (url) => {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'MarketingPlusVeille/1.0', Accept: 'application/rss+xml, application/xml, text/xml, */*' }, signal: AbortSignal.timeout(10000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const host = new URL(url).hostname.replace(/^www\./, '');
      items.push(...parse(await r.text(), host));
    } catch (e) { errors.push(new URL(url).hostname + ' : ' + e.message); }
  }));
  items.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  const seen = new Set(), count = {}, out = [];
  for (const it of items) {
    if (seen.has(it.link)) continue;
    count[it.source] = (count[it.source] || 0) + 1;
    if (count[it.source] > PER_SOURCE) continue;
    seen.add(it.link); out.push(it);
  }
  res.status(200).json({ items: out.slice(0, 80), errors });
};
