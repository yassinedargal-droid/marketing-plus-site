// Outils partagés par /api/article et /api/sitemap (lecture publique des articles ACTU+ dans Supabase).
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://cnovkkilcvobthwjjkvr.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_FmH6WZl2WnBiC3KFizbfxw_5V2_yka1';
const SITE_URL = 'https://www.lemarketingplus.com';
const SITE = 'Marketing+';
const PUBLISHED = encodeURIComponent('publié');

async function sb(path) {
  const h = { apikey: SUPABASE_ANON_KEY };
  if (/^eyJ/.test(SUPABASE_ANON_KEY)) h.Authorization = 'Bearer ' + SUPABASE_ANON_KEY;
  const r = await fetch(SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/' + path, { headers: h });
  if (!r.ok) throw new Error('Supabase HTTP ' + r.status);
  return r.json();
}

const artUrl = (slug) => SITE_URL + '/actu' + (slug ? '/' + encodeURIComponent(slug) : '');

// ---- Même rendu Markdown que actu.html (tout le HTML saisi est échappé) ----
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function slugify(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function inline(t) {
  t = esc(t);
  t = t.replace(/!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)/g, (m, a, u) => '<img src="' + u + '" alt="' + a + '" loading="lazy">');
  t = t.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\/|\.\/|#)[^\s)]*)\)/g, (m, a, u) =>
    '<a href="' + u + '"' + (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + a + '</a>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/`([^`]+)`/g, '<code>$1</code>');
  return t;
}
function md(src) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n'); const out = []; let para = []; let i = 0; let m;
  const flush = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
  while (i < lines.length) {
    const L = lines[i];
    if (!L.trim()) { flush(); i++; continue; }
    if ((m = L.match(/^(#{1,3})\s+(.*)$/))) { flush(); const lvl = m[1].length === 3 ? 3 : 2; out.push('<h' + lvl + ' id="' + slugify(m[2]) + '">' + inline(m[2]) + '</h' + lvl + '>'); i++; continue; }
    if (/^(-{3,}|\*{3,})$/.test(L.trim())) { flush(); out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(L)) { flush(); const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; } out.push('<blockquote>' + inline(q.join(' ')) + '</blockquote>'); continue; }
    if (/^[-*]\s+/.test(L)) { flush(); const u = []; while (i < lines.length && /^[-*]\s+/.test(lines[i])) { u.push('<li>' + inline(lines[i].replace(/^[-*]\s+/, '')) + '</li>'); i++; } out.push('<ul>' + u.join('') + '</ul>'); continue; }
    if (/^\d+[.)]\s+/.test(L)) { flush(); const o = []; while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) { o.push('<li>' + inline(lines[i].replace(/^\d+[.)]\s+/, '')) + '</li>'); i++; } out.push('<ol>' + o.join('') + '</ol>'); continue; }
    para.push(L.trim()); i++;
  }
  flush();
  return out.join('\n');
}

module.exports = { sb, esc, md, artUrl, SITE_URL, SITE, PUBLISHED };
