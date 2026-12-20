#!/usr/bin/env python3
"""Génère les pages statiques Marketing+ : /services, /services/<slug>, /a-propos, /mentions-legales, /confidentialite.
Le style (couleurs, en-tête, pied de page, barre de chargement) est repris de rendez-vous.html."""
import json, re, os, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from content import SERVICES, ARTS
from legal import ABOUT, MENTIONS, PRIVACY
from casablanca import CASA
from secteurs import SECTEURS

ROOT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/marketing-plus-site'
SITE = 'https://www.lemarketingplus.com'
WA = '212708106522'
EMAIL = 'contact@lemarketingplus.com'
UPDATED = '13 décembre 2026'

rdv = open(os.path.join(ROOT, 'rendez-vous.html'), encoding='utf-8').read()
BASE_CSS = rdv.split('<style>', 1)[1].split('/* ===== Rendez-vous', 1)[0].replace('.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}\n.sr{', '.sr{')
SPLASH = re.search(r'<style id="mp-splash-css">[\s\S]*?</script>', rdv).group(0)
LOGO = re.search(r'<a class="logo"[^>]*>\s*<img src="(data:image/webp;base64,[^"]+)"', rdv).group(1)
e = html.escape

PAGE_CSS = r"""
/* ===== Pages de contenu ===== */
@media(min-width:760px){.fg{grid-template-columns:1.5fr 1fr 1fr 1fr}}
.phero{padding:128px 0 30px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(201,144,26,.12);border:1px solid rgba(201,144,26,.4);color:var(--gl);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.crumbs ol{list-style:none;display:flex;flex-wrap:wrap;gap:6px;font-size:13px;color:var(--mut);margin-bottom:18px}
.crumbs li+li::before{content:"›";margin-right:6px;color:#55555e}
.crumbs a:hover{color:var(--gold)}
.phero h1{font-size:clamp(2.1rem,5.6vw,3.6rem);font-weight:800;margin:16px 0 16px;letter-spacing:-.03em;max-width:920px}
.phero h1 span{display:block;background:linear-gradient(135deg,#fff 10%,#FDE68A 45%,#F59E0B 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.phero p.lead{max-width:720px;font-size:clamp(1rem,2.2vw,1.15rem);color:var(--tx)}
.ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.ctas .gold-btn{padding:14px 22px;font-size:15px}
.btn2{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 20px;border-radius:14px;border:1px solid var(--border);background:#0f0f12;color:#fff;font-weight:700;font-size:15px}
.btn2:hover{border-color:var(--gold);color:var(--gl)}
.btn2.wa{background:#16a34a;border-color:#16a34a}
.btn2.wa:hover{background:#15803d;color:#fff}
.perks{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
.perks span{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:999px;background:var(--card);border:1px solid var(--border);font-size:13px;font-weight:600}
.perks svg{color:var(--gold)}
section.blk{padding:46px 0}
section.blk h2{font-size:clamp(1.5rem,3.6vw,2.2rem);font-weight:800;margin-bottom:8px}
section.blk .sub{color:var(--mut);max-width:680px;margin-bottom:26px}
.cards{display:grid;gap:16px;grid-template-columns:1fr}
@media(min-width:680px){.cards{grid-template-columns:1fr 1fr}}
@media(min-width:1000px){.cards.c3{grid-template-columns:repeat(3,1fr)}}
.card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:22px;transition:border-color .2s,transform .2s}
.card:hover{border-color:rgba(201,144,26,.55)}
.card h3{font-size:1.06rem;font-weight:800;margin-bottom:6px;display:flex;align-items:center;gap:10px}
.card h3 i{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:10px;background:rgba(201,144,26,.14);border:1px solid rgba(201,144,26,.35);color:var(--gold);font-style:normal;font-size:14px;flex-shrink:0}
.card p{color:var(--mut);font-size:14.5px}
a.card{display:block}
a.card:hover{transform:translateY(-3px)}
a.card .more{display:inline-block;margin-top:12px;color:var(--gold);font-weight:700;font-size:14px}
.steps{display:grid;gap:14px;grid-template-columns:1fr;counter-reset:s}
@media(min-width:900px){.steps{grid-template-columns:repeat(4,1fr)}}
.steps div{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:20px;counter-increment:s}
.steps div::before{content:counter(s);display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#D49B27,#B88014);color:#000;font-weight:800;margin-bottom:10px}
.steps b{display:block;color:#fff;margin-bottom:4px}
.steps p{color:var(--mut);font-size:14px}
.forwho{background:linear-gradient(135deg,rgba(201,144,26,.14),rgba(201,144,26,.04));border:1px solid rgba(201,144,26,.4);border-radius:22px;padding:24px 22px;color:#fff;font-size:1.05rem;font-weight:600}
.forwho small{display:block;color:var(--gl);font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.chips span{padding:6px 12px;border-radius:999px;background:rgba(0,0,0,.35);border:1px solid var(--border);font-size:13px;font-weight:600;color:var(--tx)}
.faq{display:grid;gap:10px;max-width:860px}
.faq details{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:0 18px}
.faq summary{cursor:pointer;list-style:none;padding:16px 28px 16px 0;font-weight:700;color:#fff;position:relative}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";position:absolute;right:0;top:12px;font-size:22px;color:var(--gold);font-weight:400}
.faq details[open] summary::after{content:"–"}
.faq details p{padding:0 0 16px;color:var(--tx);font-size:15px}
.arts{display:grid;gap:10px}
.arts a{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 18px;border-radius:14px;background:var(--card);border:1px solid var(--border);font-weight:600;color:#fff}
.arts a:hover{border-color:var(--gold);color:var(--gl)}
.arts a span{color:var(--gold);flex-shrink:0}
.band{margin:40px 0 50px;padding:34px 24px;border-radius:26px;text-align:center;background:radial-gradient(80% 120% at 50% 0%,rgba(201,144,26,.28),rgba(22,22,26,1) 70%);border:1px solid rgba(201,144,26,.45)}
.band h2{font-size:clamp(1.5rem,3.8vw,2.3rem);font-weight:800;margin-bottom:8px}
.band p{max-width:620px;margin:0 auto;color:var(--tx)}
.band .ctas{justify-content:center}
/* Texte long (pages légales, à propos) */
.doc{padding-bottom:30px}
.doc>*{max-width:820px}
.doc>.band{max-width:none}
.doc h2{font-size:1.35rem;font-weight:800;margin:34px 0 10px}
.doc h3{font-size:1.05rem;font-weight:800;margin:20px 0 6px}
.doc p,.doc li{color:var(--tx);font-size:15.5px}
.doc p{margin-bottom:12px}
.doc ul{margin:0 0 14px 20px;display:grid;gap:6px}
.doc a{color:var(--gold);text-decoration:underline;text-underline-offset:3px}
.doc a.gold-btn{color:#000;text-decoration:none}
.doc a.btn2{color:#fff;text-decoration:none}
.doc .vals{max-width:none}
.doc .upd{color:var(--mut);font-size:13.5px}
.vals{display:grid;gap:14px;grid-template-columns:1fr;margin:18px 0}
@media(min-width:700px){.vals{grid-template-columns:repeat(3,1fr)}}
footer .legal{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;margin-top:10px}
footer .legal a{color:var(--mut)}
@media(max-width:600px){.phero{padding:104px 0 20px}section.blk{padding:34px 0}}
"""

ICONS = ['✦', '◆', '▲', '●', '■', '★']
CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'


def wa_link(text):
    from urllib.parse import quote
    return 'https://wa.me/%s?text=%s' % (WA, quote(text))


def svc(slug):
    return next(s for s in SERVICES if s['slug'] == slug)


def nav(current):
    items = [('/services', 'Nos Services', 'services'), ('/#realisations', 'Réalisations', ''), ('/#simulateur', 'Estimer un Pack', ''),
             ('/actu', 'ACTU+', ''), ('/rendez-vous.html', 'Rendez-vous', ''), ('/#contact', 'Contact', '')]
    def a(h, t, k):
        cur = ' aria-current="page"' if k and k == current else ''
        return '<a href="%s"%s>%s</a>' % (h, cur, t)
    return '\n        '.join(a(*i) for i in items)


def page(path, title, desc, body, current='', ld=None, og_type='website'):
    url = SITE + path
    lds = ''.join('<script type="application/ld+json">%s</script>\n' % json.dumps(x, ensure_ascii=False).replace('</', '<\\/') for x in (ld or []))
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#070708">
<link rel="canonical" href="{url}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:site_name" content="Marketing+">
<meta property="og:locale" content="fr_MA">
<meta property="og:type" content="{og_type}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/partage.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
{lds}<style>{BASE_CSS}{PAGE_CSS}</style>
{SPLASH}
<script defer src="/mp-track.js"></script>
</head>
<body>
<div id="mp-splash" aria-hidden="true"><i></i></div>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="site">
  <div class="wrap">
    <div class="bar">
      <a class="logo" href="/" aria-label="Marketing+ – retour à l'accueil">
        <img src="{LOGO}" alt="Logo Marketing+" width="107" height="96">
        <span><b>Marketing<i>+</i></b><small>Moroccan Digital Agency</small></span>
      </a>
      <nav class="main" aria-label="Navigation principale">
        {nav(current)}
      </nav>
      <a class="gold-btn cta-h" href="/rendez-vous.html">Prendre RDV →</a>
      <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="mm">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
  <div class="mm" id="mm">
    {nav(current)}
    <a class="gold-btn" href="/rendez-vous.html">Prendre rendez-vous</a>
  </div>
</header>
<main id="contenu">
{body}
</main>
<footer class="site">
  <div class="wrap">
    <div class="fg">
      <div>
        <div class="logo" style="margin-bottom:14px"><img src="{LOGO}" alt="" width="107" height="96"><span><b>Marketing<i>+</i></b><small>Moroccan Digital Agency</small></span></div>
        <p>Agence de marketing digital portée par une équipe jeune et créative, disponible 7j/7 de 11h à 23h, sans engagement de durée.</p>
        <p style="margin-top:10px">WhatsApp : <a href="https://wa.me/{WA}">+212 70 810 65 22</a><br>E-mail : <a href="mailto:{EMAIL}">{EMAIL}</a></p>
      </div>
      <div>
        <h3>Services</h3>
        <ul>{''.join('<li><a href="/services/%s">%s</a></li>' % (s['slug'], e(s['short'])) for s in SERVICES)}<li><a href="{CASA['path']}">{CASA['short']}</a></li></ul>
      </div>
      <div>
        <h3>Votre métier</h3>
        <ul>{''.join('<li><a href="%s">%s</a></li>' % (x['path'], e(x['short'])) for x in SECTEURS)}</ul>
      </div>
      <div>
        <h3>Marketing+</h3>
        <ul><li><a href="/">Accueil</a></li><li><a href="/a-propos">À propos</a></li><li><a href="/actu">ACTU+</a></li><li><a href="/rendez-vous.html">Prendre rendez-vous</a></li><li><a href="/#contact">Contact</a></li></ul>
      </div>
    </div>
    <div class="copy">© <span id="yr">2026</span> Marketing+ – Moroccan Digital Agency.
      <div class="legal"><a href="/mentions-legales">Mentions légales</a><a href="/confidentialite">Politique de confidentialité</a></div>
    </div>
  </div>
</footer>
<script>
(function () {{
  var y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
  var b = document.getElementById('burger'), m = document.getElementById('mm');
  if (b && m) b.addEventListener('click', function () {{ var o = m.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }});
}})();
</script>
</body>
</html>
'''


def crumbs(items):
    lis = ''.join('<li><a href="%s">%s</a></li>' % (h, e(t)) if h else '<li aria-current="page">%s</li>' % e(t) for h, t in items)
    return '<nav class="crumbs" aria-label="Fil d’Ariane"><ol>%s</ol></nav>' % lis


def bc_ld(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': t, 'item': SITE + (h or '')} for i, (h, t) in enumerate(items)]}


ORG = {'@type': 'ProfessionalService', '@id': SITE + '/#agence', 'name': 'Marketing+', 'url': SITE + '/',
       'logo': SITE + '/favicon-192.png', 'image': SITE + '/partage.jpg', 'email': EMAIL, 'telephone': '+212708106522',
       'areaServed': {'@type': 'Country', 'name': 'Maroc'},
       'openingHoursSpecification': {'@type': 'OpeningHoursSpecification', 'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], 'opens': '11:00', 'closes': '23:00'},
       'sameAs': ['https://www.instagram.com/lemarketingplus', 'https://www.facebook.com/Lemarketingplus']}

PERKS = ''.join('<span>%s %s</span>' % (CHECK, t) for t in ['Sans engagement', 'Disponible 7j/7, 11h–23h', 'Audit et formation inclus'])
STEPS = '''<div class="steps">
<div><b>Échange gratuit</b><p>On écoute votre projet, en visio ou chez vous. Sans engagement.</p></div>
<div><b>Audit et stratégie</b><p>On analyse votre présence actuelle et on vous propose un plan clair.</p></div>
<div><b>Production</b><p>On crée, on publie, on lance et on ajuste chaque mois.</p></div>
<div><b>Formation</b><p>On vous forme pour que vous puissiez gérer vous-même ensuite.</p></div>
</div>'''


def service_page(s):
    path = '/services/' + s['slug']
    items = [('/', 'Accueil'), ('/services', 'Services'), (None, s['short'])]
    wa = wa_link('Bonjour Marketing+, je souhaite en savoir plus sur : %s.' % s['name'])
    cards = ''.join('<div class="card"><h3><i>%s</i>%s</h3><p>%s</p></div>' % (ICONS[i % 6], e(t), e(d)) for i, (t, d) in enumerate(s['what']))
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in s['faq'])
    arts = ''.join('<a href="%s">%s<span>Lire →</span></a>' % (ARTS[k][0], e(ARTS[k][1])) for k in s['arts'])
    rel = ''.join('<a class="card" href="/services/%s"><h3><i>→</i>%s</h3><p>%s</p><span class="more">Découvrir</span></a>' % (r, e(svc(r)['name']), e(svc(r)['card'])) for r in s['related'])
    body = f'''<section class="phero"><div class="wrap">
{crumbs(items)}
<span class="eyebrow">{e(s['eyebrow'])}</span>
<h1>{e(s['h1'][0])} <span>{e(s['h1'][1])}</span></h1>
<p class="lead">{e(s['intro'])}</p>
<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2 wa" href="{wa}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>
<div class="perks">{PERKS}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>{e(s['what_t'])}</h2>
<p class="sub">Un accompagnement complet, adapté à votre activité et à votre rythme.</p>
<div class="cards c3">{cards}</div>
</div></section>
<section class="blk"><div class="wrap">
<div class="forwho"><small>Pour qui ?</small>{e(s['for'])}
<div class="chips"><span>Commerces</span><span>Parapharmacies</span><span>Opticiens</span><span>Cabinets de santé</span><span>Restaurants</span><span>Location de voitures</span><span>E-commerce</span><span>Et bien d’autres</span></div></div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Comment ça se passe</h2>
<p class="sub">Quatre étapes simples, sans contrat bloquant.</p>
{STEPS}
</div></section>
<section class="blk"><div class="wrap">
<h2>Questions fréquentes</h2>
<p class="sub">Les réponses claires aux questions qu’on nous pose le plus.</p>
<div class="faq">{faq}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>À lire sur ACTU+</h2>
<p class="sub">Nos conseils et analyses sur le sujet.</p>
<div class="arts">{arts}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Ça va bien ensemble</h2>
<p class="sub">Les services qui complètent celui-ci.</p>
<div class="cards">{rel}</div>
<div class="band"><h2>On en parle ?</h2><p>Un premier échange gratuit pour faire le point sur votre présence en ligne et voir ce qu’on peut améliorer. Sans engagement.</p>
<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2 wa" href="{wa}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div></div>
</div></section>'''
    ld = [
        {'@context': 'https://schema.org', '@type': 'Service', 'name': s['name'], 'serviceType': s['name'], 'description': s['desc'], 'url': SITE + path,
         'provider': ORG, 'areaServed': {'@type': 'Country', 'name': 'Maroc'}, 'inLanguage': 'fr'},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in s['faq']]},
        bc_ld(items),
    ]
    return path, page(path, s['title'], s['desc'], body, 'services', ld)


def realisations(choix, titre):
    """Reprend la section « On a ajouté le plus » de index.html avec les clients choisis : {fichier: texte avec la ville}."""
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    css = re.search(r'<style>\n#realisations\{[\s\S]*?</style>', s).group(0)
    sec = re.search(r'<section id="realisations"[\s\S]*?</section>\s*<script>[\s\S]*?</script>', s).group(0)
    lis = re.findall(r'<li class="rl-c[\s\S]*?</li>', sec)
    out = []
    for f, txt in choix.items():
        li = next(x for x in lis if '/realisations/%s.webp' % f in x)
        out.append(re.sub(r'(</strong><br>)[\s\S]*?</p>', lambda m: m.group(1) + e(txt) + '</p>', li))
    out.append(next(x for x in lis if 'rl-v' in x))
    sec = re.sub(r'(<ul class="rl-row"[^>]*>)[\s\S]*?(</ul>)', lambda m: m.group(1) + '\n' + '\n'.join(out) + '\n' + m.group(2), sec)
    sec = re.sub(r'(<h2 id="rl-titre">)[\s\S]*?( <span>)', lambda m: m.group(1) + e(titre) + m.group(2), sec)
    sec = sec.replace('href="rendez-vous.html"', 'href="/rendez-vous.html"')
    css = css.replace('</style>', '@media(min-width:1000px){.rl-c{flex-basis:calc((100% - 60px)/4)}.rl-nav{display:none}}\n</style>')
    return css + '\n' + sec


def casa_page():
    c = CASA
    items = [('/', 'Accueil'), (None, c['short'])]
    wa = wa_link('Bonjour Marketing+, je suis à Casablanca et je voudrais parler de mon projet.')
    svcs = ''.join('<a class="card" href="/services/%s"><h3><i>%s</i>%s</h3><p>%s</p><span class="more">Découvrir →</span></a>' % (k, ICONS[i % 6], e(t), e(d)) for i, (k, t, d) in enumerate(c['services']))
    local = ''.join('<div class="card"><h3><i>%s</i>%s</h3><p>%s</p></div>' % (ICONS[i % 6], e(t), e(d)) for i, (t, d) in enumerate(c['local']))
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in c['faq'])
    arts = ''.join('<a href="%s">%s<span>Lire →</span></a>' % (ARTS[k][0], e(ARTS[k][1])) for k in c['arts'])
    ctas = f'<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2 wa" href="{wa}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>'
    body = f'''<section class="phero"><div class="wrap">
{crumbs(items)}
<span class="eyebrow">Casablanca</span>
<h1>{e(c['h1'][0])} <span>{e(c['h1'][1])}</span></h1>
<p class="lead">{e(c['intro'])}</p>
{ctas}
<div class="perks">{PERKS}</div>
</div></section>
{realisations(c['clients'], c['clients_t'])}
<section class="blk"><div class="wrap">
<h2>Ce que nous faisons pour les entreprises de Casablanca</h2>
<p class="sub">Un seul service ou un accompagnement complet : vous choisissez.</p>
<div class="cards c3">{svcs}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Une agence qui se déplace</h2>
<p class="sub">Une bonne communication commence sur le terrain, pas derrière un écran.</p>
<div class="cards c3">{local}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Comment ça se passe</h2>
<p class="sub">Quatre étapes simples, sans contrat bloquant.</p>
{STEPS}
</div></section>
<section class="blk"><div class="wrap">
<h2>Questions fréquentes</h2>
<p class="sub">Ce qu’il faut savoir avant de choisir une agence à Casablanca.</p>
<div class="faq">{faq}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>À lire sur ACTU+</h2>
<p class="sub">Des conseils à appliquer dès aujourd’hui.</p>
<div class="arts">{arts}</div>
<div class="band"><h2>Votre projet à Casablanca, on en parle ?</h2><p>Un premier échange gratuit pour faire le point sur votre présence en ligne. Sans engagement.</p>
{ctas}</div>
</div></section>'''
    ld = [
        {'@context': 'https://schema.org', '@type': 'Service', 'name': 'Agence marketing digital à Casablanca', 'serviceType': 'Marketing digital', 'description': c['desc'], 'url': SITE + c['path'],
         'provider': ORG, 'areaServed': {'@type': 'City', 'name': 'Casablanca'}},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c['faq']]},
        bc_ld(items),
    ]
    return c['path'], page(c['path'], c['title'], c['desc'], body, '', ld)


def sector_page(c):
    items = [('/', 'Accueil'), (None, c['short'])]
    wa = wa_link(c['wa'])
    svcs = ''.join('<a class="card" href="/services/%s"><h3><i>%s</i>%s</h3><p>%s</p><span class="more">Découvrir →</span></a>' % (k, ICONS[i % 6], e(t), e(d)) for i, (k, t, d) in enumerate(c['services']))
    local = ''.join('<div class="card"><h3><i>%s</i>%s</h3><p>%s</p></div>' % (ICONS[i % 6], e(t), e(d)) for i, (t, d) in enumerate(c['local']))
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in c['faq'])
    arts = ''.join('<a href="%s">%s<span>Lire →</span></a>' % (ARTS[k][0], e(ARTS[k][1])) for k in c['arts'])
    ctas = f'<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2 wa" href="{wa}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>'
    body = f'''<section class="phero"><div class="wrap">
{crumbs(items)}
<span class="eyebrow">{e(c['eyebrow'])}</span>
<h1>{e(c['h1'][0])} <span>{e(c['h1'][1])}</span></h1>
<p class="lead">{e(c['intro'])}</p>
{ctas}
<div class="perks">{PERKS}</div>
</div></section>
{realisations(c['clients'], c['clients_t'])}
<section class="blk"><div class="wrap">
<h2>{e(c['svc_t'])}</h2>
<p class="sub">{e(c['svc_sub'])}</p>
<div class="cards c3">{svcs}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>{e(c['local_t'])}</h2>
<p class="sub">{e(c['local_sub'])}</p>
<div class="cards c3">{local}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Comment ça se passe</h2>
<p class="sub">Quatre étapes simples, sans contrat bloquant.</p>
{STEPS}
</div></section>
<section class="blk"><div class="wrap">
<h2>Questions fréquentes</h2>
<p class="sub">{e(c['faq_sub'])}</p>
<div class="faq">{faq}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>À lire sur ACTU+</h2>
<p class="sub">Des conseils à appliquer dès aujourd’hui.</p>
<div class="arts">{arts}</div>
<div class="band"><h2>{e(c['band_t'])}</h2><p>{e(c['band_p'])}</p>
{ctas}</div>
</div></section>'''
    ld = [
        {'@context': 'https://schema.org', '@type': 'Service', 'name': c['service_name'], 'serviceType': 'Marketing digital', 'description': c['desc'], 'url': SITE + c['path'],
         'provider': ORG, 'areaServed': {'@type': 'Country', 'name': 'Maroc'}},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c['faq']]},
        bc_ld(items),
    ]
    return c['path'], page(c['path'], c['title'], c['desc'], body, '', ld)


def hub_page():
    path = '/services'
    items = [('/', 'Accueil'), (None, 'Services')]
    cards = ''.join('<a class="card" href="/services/%s"><h3><i>%s</i>%s</h3><p>%s</p><span class="more">Découvrir →</span></a>' % (s['slug'], ICONS[i], e(s['name']), e(s['card'])) for i, s in enumerate(SERVICES))
    body = f'''<section class="phero"><div class="wrap">
{crumbs(items)}
<span class="eyebrow">Nos services</span>
<h1>Tout pour exister en ligne. <span>Rien pour vous enfermer.</span></h1>
<p class="lead">Réseaux sociaux, publicité, site web, Google, vidéos : choisissez ce dont vous avez besoin, on s’occupe du reste. Toutes nos offres sont sans engagement, et chaque accompagnement inclut un audit et une formation pour que vous gardiez la main.</p>
<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2" href="/#simulateur">Estimer mon pack</a></div>
<div class="perks">{PERKS}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Nos 5 expertises</h2>
<p class="sub">Chaque service a sa page : ce qu’on fait, comment on travaille, et les réponses à vos questions.</p>
<div class="cards c3">{cards}</div>
</div></section>
<section class="blk"><div class="wrap">
<h2>Comment ça se passe</h2>
<p class="sub">Quatre étapes simples, sans contrat bloquant.</p>
{STEPS}
<div class="band"><h2>Vous ne savez pas par où commencer ?</h2><p>C’est normal. Réservez un échange gratuit : on regarde votre situation ensemble et on vous dit honnêtement ce qui vaut la peine d’être fait en premier.</p>
<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2 wa" href="{wa_link('Bonjour Marketing+, je voudrais parler de mon projet.')}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div></div>
</div></section>'''
    ld = [{'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Services Marketing+', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'url': SITE + '/services/' + s['slug'], 'name': s['name']} for i, s in enumerate(SERVICES)]},
        dict({'@context': 'https://schema.org'}, **ORG), bc_ld(items)]
    return path, page(path, 'Nos services : réseaux sociaux, publicité, site web, Google, vidéos | Marketing+',
                      'Découvrez les services de Marketing+ au Maroc : gestion des réseaux sociaux, publicité Meta et TikTok, création de site web, référencement Google, vidéos et visuels. Sans engagement.',
                      body, 'services', ld)


def doc_page(path, crumb, eyebrow, h1, lead, inner, title, desc, ld_extra=None):
    items = [('/', 'Accueil'), (None, crumb)]
    body = f'''<section class="phero"><div class="wrap">
{crumbs(items)}
<span class="eyebrow">{e(eyebrow)}</span>
<h1>{h1}</h1>
<p class="lead">{lead}</p>
</div></section>
<section class="blk" style="padding-top:10px"><div class="wrap doc">
{inner}
</div></section>'''
    ld = [bc_ld(items)] + (ld_extra or [])
    return path, page(path, title, desc, body, '', ld)


def build():
    out = []
    for s in SERVICES:
        out.append(service_page(s))
    out.append(hub_page())
    out.append(casa_page())
    for c in SECTEURS:
        out.append(sector_page(c))
    out.append(doc_page('/a-propos', 'À propos', 'À propos', 'Une équipe jeune. <span>Une seule obsession : votre image.</span>',
                        e(ABOUT['lead']), ABOUT['html'](SERVICES, wa_link('Bonjour Marketing+, je voudrais parler de mon projet.')),
                        'À propos de Marketing+ – Agence de marketing digital au Maroc', ABOUT['desc'],
                        [dict({'@context': 'https://schema.org', '@type': 'AboutPage', 'url': SITE + '/a-propos', 'about': {'@id': SITE + '/#agence'}}), dict({'@context': 'https://schema.org'}, **ORG)]))
    out.append(doc_page('/mentions-legales', 'Mentions légales', 'Informations légales', 'Mentions légales', 'Les informations sur l’éditeur et l’hébergement du site lemarketingplus.com.',
                        MENTIONS(EMAIL, WA, UPDATED), 'Mentions légales | Marketing+', 'Mentions légales du site lemarketingplus.com : éditeur, contact, hébergement et propriété intellectuelle.'))
    out.append(doc_page('/confidentialite', 'Confidentialité', 'Vos données', 'Politique de confidentialité', 'Quelles données nous recueillons, pourquoi, et comment exercer vos droits.',
                        PRIVACY(EMAIL, WA, UPDATED), 'Politique de confidentialité | Marketing+', 'Politique de confidentialité de Marketing+ : données recueillies via le site, finalités, durée de conservation, cookies et droits selon la loi 09-08.'))
    files = []
    for path, htm in out:
        rel = path.strip('/') + '.html' if path != '/services' else 'services/index.html'
        fp = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(fp), exist_ok=True)
        open(fp, 'w', encoding='utf-8').write(htm)
        files.append((path, rel, len(htm)))
    return files


if __name__ == '__main__':
    for f in build():
        print(*f)
