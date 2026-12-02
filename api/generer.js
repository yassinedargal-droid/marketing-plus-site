// GET /api/agenda?k=VOTRE_JETON : flux calendrier (.ics) de vos rendez-vous, à abonner dans Google Agenda.
// Le jeton se trouve dans Supabase > Table Editor > rdv_settings (ligne ics_token). Sans jeton valide : 404.
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://cnovkkilcvobthwjjkvr.supabase.co').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_FmH6WZl2WnBiC3KFizbfxw_5V2_yka1';

module.exports = async (req, res) => {
  const token = String((req.query && req.query.k) || new URL(req.url, 'http://x').searchParams.get('k') || '');
  if (!/^[A-Za-z0-9]{16,128}$/.test(token)) return res.status(404).send('Introuvable');
  try {
    const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/rdv_ics', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token }),
      signal: AbortSignal.timeout(10000)
    });
    const ics = r.ok ? await r.json() : null;
    if (!ics) return res.status(404).send('Introuvable');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.setHeader('Content-Disposition', 'inline; filename="rendez-vous-marketing-plus.ics"');
    return res.status(200).send(ics);
  } catch (e) { return res.status(502).send('Service indisponible'); }
};
