// GET /actu et /actu/<slug> (réécrits vers /api/article) : renvoie actu.html déjà rempli
// (titre, description, image de partage, données structurées et texte de l'article),
// pour que Google, WhatsApp, Facebook et LinkedIn voient le vrai contenu sans exécuter de JavaScript.
// Le script de la page prend ensuite le relais comme avant.
const fs = require('fs');
const path = require('path');
const { sb, esc, md, artUrl, SITE_URL, SITE, PUBLISHED } = require('./_actu');

let TEMPLATE = null;
const template = () => TEMPLATE || (TEMPLATE = fs.readFileSync(path.join(process.cwd(), 'actu.html'), 'utf8'));

const fmtDate = (iso) => { try { return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Casablanca' }); } catch (e) { return ''; } };
const readTime = (t) => Math.max(1, Math.round(String(t || '').trim().split(/\s+/).length / 200));
const jsonScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

function fill(html, o) {
  const setMeta = (attr, name, val) => {
    const re = new RegExp('<meta ' + attr + '="' + name.replace(/[:]/g, '\\:') + '" content="[^"]*">');
    const tagHtml = '<meta ' + attr + '="' + name + '" content="' + esc(val) + '">';
    html = re.test(html) ? html.replace(re, tagHtml) : html.replace('</head>', tagHtml + '\n</head>');
  };
  html = html.replace(/<title>[^<]*<\/title>/, '<title>' + esc(o.title) + '</title>');
  setMeta('name', 'description', o.desc);
  setMeta('name', 'robots', o.robots || 'index, follow, max-image-preview:large');
  html = html.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + esc(o.url) + '">');
  setMeta('property', 'og:type', o.type || 'website');
  setMeta('property', 'og:title', o.title);
  setMeta('property', 'og:description', o.desc);
  setMeta('property', 'og:url', o.url);
  if (o.image) setMeta('property', 'og:image', o.image);
  setMeta('name', 'twitter:card', o.image ? 'summary_large_image' : 'summary');
  html = html.replace(/<script type="application\/ld\+json" id="ld-json"><\/script>/,
    '<script type="application/ld+json" id="ld-json">' + jsonScript(o.ld) + '</script>');
  if (o.seed) html = html.replace('</head>', '<script>window.__MP_ACTU=' + jsonScript(o.seed) + ';</script>\n</head>');
  html = html.replace('<div id="app"></div>', '<div id="app">' + o.body + '</div>');
  return html;
}

function card(a) {
  return '<article class="card"><div class="cv">' + (a.cover_url ? '<img src="' + esc(a.cover_url) + '" alt="" loading="lazy">' : '<div class="ph" aria-hidden="true">+</div>') +
    '</div><div class="bd">' + (a.category ? '<span class="tag">' + esc(a.category) + '</span>' : '') +
    '<h2><a href="/actu/' + encodeURIComponent(a.slug) + '" data-art="' + esc(a.slug) + '">' + esc(a.title) + '</a></h2>' +
    (a.excerpt ? '<p>' + esc(a.excerpt) + '</p>' : '') +
    '<div class="meta"><time datetime="' + esc(a.published_at) + '">' + fmtDate(a.published_at) + '</time></div></div></article>';
}

module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || '').trim();
  let html = template();
  let status = 200;
  try {
    const list = await sb('actu_articles?select=slug,title,excerpt,category,cover_url,published_at,updated_at&status=eq.' + PUBLISHED + '&order=published_at.desc&limit=200');
    if (!slug) {
      const url = artUrl('');
      html = fill(html, {
        title: 'ACTU+ | Actualités et conseils marketing digital au Maroc – ' + SITE,
        desc: 'ACTU+ : les actualités, conseils et bonnes pratiques de ' + SITE + ' pour développer votre présence digitale au Maroc : réseaux sociaux, publicité en ligne, référencement et sites web.',
        url,
        ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'ACTU+', url, inLanguage: 'fr',
          isPartOf: { '@type': 'WebSite', name: SITE, url: SITE_URL + '/' },
          mainEntity: { '@type': 'ItemList', itemListElement: list.slice(0, 20).map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: artUrl(a.slug), name: a.title })) } },
        seed: { list },
        body: '<section class="hero wrap"><span class="eyebrow">Actualités &amp; conseils</span><h1><span>ACTU+</span></h1></section>' +
          '<div class="wrap"><div class="grid">' + list.map(card).join('') + '</div></div>'
      });
    } else {
      const rows = await sb('actu_articles?select=*&status=eq.' + PUBLISHED + '&slug=eq.' + encodeURIComponent(slug) + '&limit=1');
      const a = rows[0];
      if (!a) {
        status = 404;
        html = fill(html, { title: 'Article introuvable | ACTU+ ' + SITE, desc: 'Cet article n’existe pas ou n’est plus disponible.', url: artUrl(''), robots: 'noindex, follow', ld: {}, seed: { list },
          body: '<div class="wrap nf"><h1>Article introuvable</h1><p style="margin-bottom:20px">Cet article n’existe pas ou n’est plus disponible.</p><a class="gold-btn" href="/actu">Voir tous les articles</a></div>' });
      } else {
        const url = artUrl(a.slug);
        const desc = (a.excerpt || String(a.content).replace(/[#*>\[\]\(\)`_-]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 158);
        const node = { '@type': 'BlogPosting', headline: a.title, description: desc, inLanguage: 'fr', url, mainEntityOfPage: url,
          datePublished: a.published_at, dateModified: a.updated_at || a.published_at,
          author: { '@type': 'Organization', name: SITE, url: SITE_URL + '/' },
          publisher: { '@type': 'Organization', name: SITE, url: SITE_URL + '/', logo: { '@type': 'ImageObject', url: SITE_URL + '/favicon-192.png' } },
          articleSection: a.category || undefined, wordCount: String(a.content).trim().split(/\s+/).length };
        if (a.cover_url) node.image = a.cover_url;
        const rel = list.filter((r) => r.slug !== a.slug);
        const same = rel.filter((r) => r.category && r.category === a.category);
        const related = same.concat(rel.filter((r) => same.indexOf(r) === -1)).slice(0, 3);
        html = fill(html, {
          title: a.title + ' | ACTU+ ' + SITE, desc, url, image: a.cover_url || '', type: 'article',
          ld: { '@context': 'https://schema.org', '@graph': [node, { '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL + '/' },
            { '@type': 'ListItem', position: 2, name: 'ACTU+', item: artUrl('') },
            { '@type': 'ListItem', position: 3, name: a.title, item: url }] }] },
          seed: { list, article: a },
          body: '<div class="wrap"><nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="/">Accueil</a></li><li><a href="/actu" data-home="1">ACTU+</a></li><li aria-current="page">' + esc(a.title) + '</li></ol></nav>' +
            '<article class="art"><header>' + (a.category ? '<span class="tag">' + esc(a.category) + '</span>' : '') +
            '<h1>' + esc(a.title) + '</h1>' + (a.excerpt ? '<p class="lead">' + esc(a.excerpt) + '</p>' : '') +
            '<div class="meta" style="padding-top:0"><span>Par l’équipe ' + SITE + '</span><i>•</i><time datetime="' + esc(a.published_at) + '">' + fmtDate(a.published_at) + '</time><i>•</i><span>' + readTime(a.content) + ' min de lecture</span></div></header>' +
            (a.cover_url ? '<figure class="cover"><img src="' + esc(a.cover_url) + '" alt="' + esc(a.title) + '"></figure>' : '') +
            '<div class="prose" id="prose">' + md(a.content) + '</div></article>' +
            (related.length ? '<section class="rel" aria-labelledby="rel-t"><h2 id="rel-t">À lire aussi</h2><div class="grid">' + related.map(card).join('') + '</div></section>' : '') +
            '</div>'
        });
      }
    }
  } catch (e) {
    // Supabase injoignable : on sert la page normale, le script de la page fera le travail
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // Cache court au niveau de Vercel : un article publié ou modifié apparaît en quelques minutes
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  res.status(status).send(html);
};
