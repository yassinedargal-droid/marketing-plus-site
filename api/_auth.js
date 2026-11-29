// Vérifie que l'appelant est un administrateur Supabase (même règle que le CMS : public.is_admin()).
const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://cnovkkilcvobthwjjkvr.supabase.co').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_FmH6WZl2WnBiC3KFizbfxw_5V2_yka1';

async function requireAdmin(req) {
  const h = String(req.headers.authorization || '');
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!token) return false;
  try {
    const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/is_admin', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: '{}'
    });
    if (!r.ok) return false;
    return (await r.json()) === true;
  } catch (e) { return false; }
}
module.exports = { requireAdmin };
