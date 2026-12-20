// GET /sitemap.xml (réécrit vers /api/sitemap) : plan du site généré automatiquement,
// avec chaque article ACTU+ publié. Rien à télécharger ni à envoyer sur GitHub.
const { sb, artUrl, SITE_URL, PUBLISHED } = require('./_actu');

const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = async (req, res) => {
  let rows = [];
  try {
    rows = await sb('actu_articles?select=slug,updated_at,published_at&status=eq.' + PUBLISHED + '&order=published_at.desc&limit=1000');
  } catch (e) { /* on renvoie au moins les pages fixes */ }
  const latest = rows.length ? String(rows[0].updated_at || rows[0].published_at || '').slice(0, 10) : '';
  const urls = [
    { loc: SITE_URL + '/', pr: '1.0' },
    { loc: artUrl(''), pr: '0.8', mod: latest },
    { loc: SITE_URL + '/rendez-vous.html', pr: '0.8' },
    { loc: SITE_URL + '/services', pr: '0.9' },
    { loc: SITE_URL + '/services/gestion-reseaux-sociaux', pr: '0.9' },
    { loc: SITE_URL + '/services/publicite-meta-tiktok', pr: '0.9' },
    { loc: SITE_URL + '/services/creation-site-web', pr: '0.9' },
    { loc: SITE_URL + '/services/referencement-google', pr: '0.9' },
    { loc: SITE_URL + '/services/videos-visuels', pr: '0.9' },
    { loc: SITE_URL + '/agence-marketing-digital-casablanca', pr: '0.9' },
    { loc: SITE_URL + '/marketing-parapharmacie', pr: '0.9' },
    { loc: SITE_URL + '/marketing-boucherie', pr: '0.9' },
    { loc: SITE_URL + '/marketing-location-voiture', pr: '0.9' },
    { loc: SITE_URL + '/marketing-opticien', pr: '0.9' },
    { loc: SITE_URL + '/marketing-restaurant', pr: '0.8' },
    { loc: SITE_URL + '/marketing-salon-beaute', pr: '0.8' },
    { loc: SITE_URL + '/marketing-dentiste', pr: '0.8' },
    { loc: SITE_URL + '/marketing-immobilier', pr: '0.8' },
    { loc: SITE_URL + '/marketing-boutique-mode', pr: '0.8' },
    { loc: SITE_URL + '/marketing-salle-de-sport', pr: '0.8' },
    { loc: SITE_URL + '/marketing-ecole-formation', pr: '0.8' },
    { loc: SITE_URL + '/marketing-patisserie', pr: '0.8' },
    { loc: SITE_URL + '/a-propos', pr: '0.6' },
    { loc: SITE_URL + '/mentions-legales', pr: '0.2' },
    { loc: SITE_URL + '/confidentialite', pr: '0.2' }
  ].concat(rows.map((r) => ({ loc: artUrl(r.slug), pr: '0.7', mod: String(r.updated_at || r.published_at || '').slice(0, 10) })));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => '  <url><loc>' + x(u.loc) + '</loc>' + (u.mod ? '<lastmod>' + u.mod + '</lastmod>' : '') + '<priority>' + u.pr + '</priority></url>').join('\n') +
    '\n</urlset>\n';
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  res.status(200).send(xml);
};
