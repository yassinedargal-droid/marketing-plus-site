// GET /api/agenda?k=VOTRE_JETON : flux calendrier (.ics) de vos rendez-vous, à abonner dans Google Agenda.
// Valeurs fixes (clé publique du site) : on ignore volontairement les variables d'environnement Vercel/Supabase.
const SUPABASE_URL = 'https://cnovkkilcvobthwjjkvr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_FmH6WZl2WnBiC3KFizbfxw_5V2_yka1';

module.exports = async (req, res) => {
  const token = String((req.query && req.query.k) || new URL(req.url, 'http://x').searchParams.get('k') || '');
  if (!/^[A-Za-z0-9]{16,128}$/.test(token)) return res.status(404).send('Introuvable (jeton invalide)');
  try {
    const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/rdv_ics', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token }),
      signal: AbortSignal.timeout(10000)
    });
    const body = await r.text();
    if (!r.ok) return res.status(502).send('Supabase HTTP ' + r.status + ' : ' + body.slice(0, 300));
    let ics = null;
    try { ics = JSON.parse(body); } catch (e) { ics = null; }
    if (!ics) return res.status(404).send('Introuvable (jeton refusé par la base)');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.setHeader('Content-Disposition', 'inline; filename="rendez-vous-marketing-plus.ics"');
    return res.status(200).send(ics);
  } catch (e) { return res.status(502).send('Service indisponible : ' + (e && e.message || e)); }
};
