// POST /api/generer { title, link, summary, source, angle? } -> brouillon d'article ORIGINAL (jamais publié automatiquement).
const { requireAdmin } = require('./_auth');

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
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'GEMINI_API_KEY manquante dans les variables d’environnement Vercel.' });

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
- 400 à 600 mots. Markdown simple : sections avec "## ", listes avec "- ", **gras** possible. Pas de titre H1 dans le contenu. Pas d'emoji.
- Ton professionnel, clair, chaleureux, sans jargon inutile.
- Réponds UNIQUEMENT par un objet JSON : {"title": "...(max 90 caractères)", "excerpt": "...(max 155 caractères)", "category": "une valeur parmi ${CATEGORIES.join(' | ')}", "content": "...markdown..."}`;
  const user = `Sujet d'actualité : ${topic}\n${hint ? 'Aperçu (contexte seulement, ne pas recopier) : ' + hint + '\n' : ''}${angle ? 'Angle demandé par l\'éditeur : ' + angle + '\n' : ''}Rédige l'article.`;

  // Rédaction via Google Gemini (offre gratuite, clé sans carte bancaire : aistudio.google.com)
  const key = String(process.env.GEMINI_API_KEY).trim();
  const models = process.env.GEMINI_MODEL ? process.env.GEMINI_MODEL.split(',').map(s => s.trim()).filter(Boolean) : ['gemini-3.8-flash', 'gemini-flash-latest'];
  const t0 = Date.now();
  const deadline = t0 + 56000;
  // Réglages de « réflexion » à essayer (du plus rapide au plus compatible) : une erreur 400 = réglage refusé, on passe au suivant.
  const thinkingModes = [{ thinkingLevel: 'minimal' }, { thinkingBudget: 0 }, null];
  const call = async (model, thinking) => {
    const left = deadline - Date.now();
    if (left < 4000) throw new Error('délai dépassé après ' + Math.round((Date.now() - t0) / 1000) + ' s');
    const generationConfig = { responseMimeType: 'application/json', maxOutputTokens: 3000, temperature: 0.8 };
    if (thinking) generationConfig.thinkingConfig = thinking;
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig }),
      signal: AbortSignal.timeout(left)
    });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
  let text = '', lastErr = '';
  // Jusqu'à 2 tours sur la liste des modèles : un modèle surchargé (503) ou limité (429) est simplement remplacé par le suivant.
  const errs = {};
  for (let round = 0; round < 4 && !text; round++) {
    if (round > 0) { if (deadline - Date.now() < 10000) break; await new Promise(r => setTimeout(r, 3000)); }
    for (const model of models) {
      try {
        let out;
        for (const th of thinkingModes) { out = await call(model, th); if (out.status !== 400) break; lastErr = model + ' : ' + String((out.data.error && out.data.error.message) || 400).slice(0, 160); }
        if (out.status === 429) { errs[model] = 'limite gratuite'; lastErr = 'Limite gratuite atteinte : réessayez dans une minute.'; continue; }
        if (out.status === 503 || out.status === 500) { errs[model] = 'surchargé'; lastErr = model + ' : modèle surchargé.'; continue; }
        if (out.status !== 200) { errs[model] = String((out.data.error && out.data.error.message) || out.status).slice(0, 80); lastErr = model + ' : ' + errs[model]; continue; }
        const parts = (out.data.candidates && out.data.candidates[0] && out.data.candidates[0].content && out.data.candidates[0].content.parts) || [];
        text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
        if (text) break;
        lastErr = model + ' : réponse vide.';
      } catch (e) { lastErr = 'Service injoignable (' + model + ' : ' + String((e && (e.cause && e.cause.message || e.message)) || e).slice(0, 120) + ', après ' + Math.round((Date.now() - t0) / 1000) + ' s).'; }
    }
  }
  if (!text) { const sum = Object.keys(errs).map(m => m + ' → ' + errs[m]).join(' ; '); return res.status(502).json({ error: 'Erreur du service de rédaction : ' + (sum || lastErr) + (Object.values(errs).every(v => v === 'surchargé') ? ' Google est surchargé : réessayez dans quelques minutes.' : '') }); }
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
