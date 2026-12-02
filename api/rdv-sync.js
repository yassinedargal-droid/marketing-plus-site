// POST /api/rdv-sync { id }                    : ajoute le rendez-vous au Google Agenda de l'agence (appelé après chaque réservation).
// POST /api/rdv-sync { id, action: 'cancel' }  : supprime l'événement (réservé à l'administrateur connecté au CMS).
// Fonctionne uniquement si ces variables Vercel sont renseignées ; sinon répond « skipped » sans rien casser :
//   SUPABASE_SERVICE_ROLE_KEY, GOOGLE_SERVICE_ACCOUNT_JSON, GOOGLE_CALENDAR_ID
const crypto = require('crypto');
const { requireAdmin } = require('./_auth');

const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://cnovkkilcvobthwjjkvr.supabase.co').replace(/\/+$/, '');
const TZ = 'Africa/Casablanca';
const MODES = { appel: 'Appel téléphonique', whatsapp: 'WhatsApp', visio: 'Visio (Google Meet)' };
const waNum = (p) => { let d = String(p).replace(/[^0-9]/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '212' + d.slice(1); return d; };
const b64u = (b) => Buffer.from(b).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const readBody = async (req) => { if (req.body && typeof req.body === 'object') return req.body; let d = ''; for await (const c of req) d += c; try { return JSON.parse(d); } catch (e) { return {}; } };

async function googleToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/calendar', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3300 }));
  const sig = crypto.createSign('RSA-SHA256').update(head + '.' + claim).sign(sa.private_key);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + claim + '.' + b64u(sig) }),
    signal: AbortSignal.timeout(10000)
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.access_token) throw new Error('Google : ' + (d.error_description || d.error || r.status));
  return d.access_token;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non autorisée.' });
  const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY, SAJ = process.env.GOOGLE_SERVICE_ACCOUNT_JSON, CAL = process.env.GOOGLE_CALENDAR_ID;
  if (!SRK || !SAJ || !CAL) return res.status(200).json({ skipped: true });
  let sa; try { sa = JSON.parse(SAJ); } catch (e) { return res.status(500).json({ error: 'GOOGLE_SERVICE_ACCOUNT_JSON invalide.' }); }
  if (sa.private_key) sa.private_key = String(sa.private_key).replace(/\\n/g, '\n');

  const b = await readBody(req);
  const id = String(b.id || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'Identifiant invalide.' });
  const sb = (path, opts) => fetch(SUPABASE_URL + '/rest/v1/' + path, Object.assign({}, opts, { headers: Object.assign({ apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json' }, (opts && opts.headers) || {}), signal: AbortSignal.timeout(10000) }));
  const calUrl = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(CAL) + '/events';

  try {
    if (b.action === 'cancel') {
      if (!(await requireAdmin(req))) return res.status(401).json({ error: 'Accès réservé à l’administrateur.' });
      const rows = await (await sb('rendezvous?select=gcal_event_id&id=eq.' + id)).json();
      const ev = rows[0] && rows[0].gcal_event_id;
      if (!ev || ev === 'pending') return res.status(200).json({ skipped: true });
      const tk = await googleToken(sa);
      const r = await fetch(calUrl + '/' + encodeURIComponent(ev), { method: 'DELETE', headers: { Authorization: 'Bearer ' + tk }, signal: AbortSignal.timeout(10000) });
      if (r.ok || r.status === 404 || r.status === 410) await sb('rendezvous?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ gcal_event_id: null }) });
      return res.status(200).json({ ok: true });
    }

    // Création : on réserve d'abord l'« emplacement » pour éviter tout doublon, seulement pour une réservation récente et confirmée.
    const since = new Date(Date.now() - 15 * 60000).toISOString();
    const claim = await (await sb('rendezvous?id=eq.' + id + '&gcal_event_id=is.null&status=eq.' + encodeURIComponent('confirmé') + '&created_at=gte.' + encodeURIComponent(since), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ gcal_event_id: 'pending' }) })).json();
    const r0 = Array.isArray(claim) && claim[0];
    if (!r0) return res.status(200).json({ skipped: true });
    try {
      const start = new Date(r0.slot_start), end = new Date(start.getTime() + (r0.duration_min || 30) * 60000);
      const tk = await googleToken(sa);
      const r = await fetch(calUrl, {
        method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          summary: 'RDV ' + r0.name + ' (' + (MODES[r0.mode] || r0.mode) + ')',
          description: 'Client : ' + r0.name + '\nTéléphone : ' + r0.phone + '\nMode : ' + (MODES[r0.mode] || r0.mode) + (r0.email ? '\nE-mail : ' + r0.email : '') + (r0.project ? '\n\nProjet :\n' + r0.project : '') + '\n\nWhatsApp : https://wa.me/' + waNum(r0.phone),
          start: { dateTime: start.toISOString(), timeZone: TZ }, end: { dateTime: end.toISOString(), timeZone: TZ },
          reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 30 }, { method: 'popup', minutes: 10 }] }
        })
      });
      const ev = await r.json().catch(() => ({}));
      if (!r.ok || !ev.id) throw new Error('Google Agenda : ' + ((ev.error && ev.error.message) || r.status));
      await sb('rendezvous?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ gcal_event_id: ev.id }) });
      return res.status(200).json({ ok: true });
    } catch (e) {
      await sb('rendezvous?id=eq.' + id + '&gcal_event_id=eq.pending', { method: 'PATCH', body: JSON.stringify({ gcal_event_id: null }) }).catch(() => {});
      return res.status(502).json({ error: String(e.message || e).slice(0, 200) });
    }
  } catch (e) { return res.status(502).json({ error: 'Service indisponible.' }); }
};
