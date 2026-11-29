// POST /api/generer { title, link, summary, source, angle? } -> brouillon d'article ORIGINAL (jamais publié automatiquement).
const { requireAdmin } = require('./_auth');

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const CATEGORIES = ['Référencement local', 'Publicité en ligne', 'Réseaux sociaux', 'Création de contenu', 'Sites web', 'Tendances'];

const words = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
function overlap(generated, source, n) {
  const g = words(generated), s = words(source);
  if (g.length < n || s.length < n) return 0;
  const set = new Set(); for (let i = 0; i <= s.length - n; i++) set.add(s.slice(i, i + n).join(' '));
  let hit = 0, tot = 0; for (let i = 0; i <= g.length - n; i++) { tot++; if (set.has(g.slice(i, i + n).join(' '))) hit++; }
  return tot ? hit / tot : 0;
}
const slugify = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);
const readBody = async (req) => { if (req.body && typeof req.body === 'object') return req.body; let d = ''; for await (const c of req) d += c; try { return JSON.parse(d); } catch (e) { return {}; } };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
  if (!(await requireAdmin(req))) return res.status(401).json({ error: 'Accès réservé à l’administrateur. Reconnectez-vous au CMS.' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'ANTHROPIC_API_KEY manquante dans les variables d’environnement Vercel.' });

  const b = await readBody(req);
  const topic = String(b.title || '').slice(0, 300);
  const hint = String(b.summary || '').slice(0, 500);
  const link = /^https:\/\//.test(String(b.link || '')) ? String(b.link) : '';
  const source = String(b.source || '').slice(0, 80);
  const angle = String(b.angle || '').slice(0, 300);
  if (topic.length < 5) return res.status(400).json({ error: 'Sujet manquant.' });

  const system = `Tu es rédacteur pour ACTU+, le blog de Marketing+, agence de marketing digital au Maroc (clients : parapharmacies, opticiens, agences de location de voitures, boucheries, cabinets médicaux, boutiques en ligne).
Tu écris un article ORIGINAL en français, à partir d'un simple sujet d'actualité. Règles strictes :
- Tu ne reproduis aucune phrase, aucun plan, aucun exemple de la source : tu traites le sujet avec tes propres connaissances et ton propre plan.
- Angle : ce que ce sujet change concrètement pour un petit commerce ou une PME au Maroc, avec des conseils actionnables.
- N'invente aucun chiffre, aucune citation, aucun fait précis que tu ne peux pas affirmer avec certitude. En cas de doute, reste général.
- 600 à 900 mots. Markdown simple : sections avec "## ", listes avec "- ", **gras** possible. Pas de titre H1 dans le contenu. Pas d'emoji.
- Ton professionnel, clair, chaleureux, sans jargon inutile.
- Réponds UNIQUEMENT par un objet JSON : {"title": "...(max 90 caractères)", "excerpt": "...(max 155 caractères)", "category": "une valeur parmi ${CATEGORIES.join(' | ')}", "content": "...markdown..."}`;
  const user = `Sujet d'actualité : ${topic}\n${hint ? 'Aperçu (contexte seulement, ne pas recopier) : ' + hint + '\n' : ''}${angle ? 'Angle demandé par l\'éditeur : ' + angle + '\n' : ''}Rédige l'article.`;

  let data;
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 3000, system, messages: [{ role: 'user', content: user }] }),
      signal: AbortSignal.timeout(55000)
    });
    data = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'Erreur du service de rédaction : ' + String((data.error && data.error.message) || r.status) });
  } catch (e) { return res.status(502).json({ error: 'Service de rédaction injoignable.' }); }

  const text = (data.content || []).map(p => p.text || '').join('');
  let art;
  try { art = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch (e) { return res.status(502).json({ error: 'Réponse illisible, réessayez.' }); }

  let content = String(art.content || '').trim();
  if (!content) return res.status(502).json({ error: 'Article vide, réessayez.' });
  if (link) content += '\n\nSource d’inspiration : [' + (source || 'article d’origine') + '](' + link + ')';
  const title = String(art.title || topic).trim().slice(0, 160);
  const category = CATEGORIES.includes(art.category) ? art.category : 'Tendances';

  const warnings = [];
  const ov = overlap(art.content, topic + ' ' + hint, 4);
  if (ov > 0.08) warnings.push('Ressemblance élevée avec la source (' + Math.round(ov * 100) + ' % de passages identiques) : réécrivez ou régénérez avant de publier.');

  res.status(200).json({ title, slug: slugify(title), excerpt: String(art.excerpt || '').slice(0, 300), category, content: content.slice(0, 60000), warnings });
};
