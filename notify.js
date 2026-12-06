// Vercel Serverless Function : envoie une notification Telegram
// quand une demande (table "leads") ou un rendez-vous (table "rendezvous") est enregistré dans Supabase.
// Variables d'environnement à créer dans Vercel :
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, NOTIFY_SECRET

const MODES = { appel: 'Appel', whatsapp: 'WhatsApp', visio: 'Visio' };

const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const cut = (v, n) => {
  const s = String(v == null ? '' : v).trim();
  return s.length > n ? s.slice(0, n) + '…' : s;
};

// Numéro marocain -> format international pour le lien WhatsApp
function waNumber(phone) {
  let d = String(phone || '').replace(/[^0-9]/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '212' + d.slice(1);
  return d;
}

function formatSlot(iso) {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Africa/Casablanca',
      weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
    }).format(new Date(iso));
  } catch (e) { return String(iso || ''); }
}

function buildMessage(table, r) {
  const lines = [];
  if (table === 'rendezvous') {
    lines.push('📅 <b>Nouveau rendez-vous</b>');
    lines.push('');
    lines.push('🕒 ' + esc(formatSlot(r.slot_start)));
    if (r.mode) lines.push('📲 Mode : ' + esc(MODES[r.mode] || r.mode));
    lines.push('👤 ' + esc(r.name));
    lines.push('📞 ' + esc(r.phone));
    if (r.email) lines.push('✉️ ' + esc(r.email));
    if (r.project) lines.push('💬 ' + esc(cut(r.project, 600)));
  } else {
    lines.push('🔔 <b>Nouvelle demande via le site</b>');
    lines.push('');
    lines.push('👤 ' + esc(r.name));
    if (r.business) lines.push('🏢 ' + esc(r.business));
    lines.push('📞 ' + esc(r.phone));
    if (r.email) lines.push('✉️ ' + esc(r.email));
    if (r.goal) lines.push('🎯 ' + esc(r.goal));
    if (r.message) lines.push('💬 ' + esc(cut(r.message, 600)));
    if (r.source) lines.push('📍 Source : ' + esc(r.source));
  }
  return lines.join('\n');
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });

  const secret = process.env.NOTIFY_SECRET;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!secret || !token || !chatId) {
    return res.status(500).json({ ok: false, error: 'missing_env' });
  }
  if (req.headers['x-notify-secret'] !== secret) {
    return res.status(401).json({ ok: false, error: 'unauthorized' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const record = body.record || {};
  const table = body.table === 'rendezvous' ? 'rendezvous' : 'leads';

  const payload = {
    chat_id: chatId,
    text: buildMessage(table, record),
    parse_mode: 'HTML',
    disable_web_page_preview: true
  };

  const wa = waNumber(record.phone);
  if (wa.length >= 9) {
    payload.reply_markup = {
      inline_keyboard: [[{ text: '💬 Répondre sur WhatsApp', url: 'https://wa.me/' + wa }]]
    };
  }

  try {
    const tg = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!tg.ok) {
      const detail = await tg.text();
      return res.status(502).json({ ok: false, error: 'telegram', detail: detail.slice(0, 300) });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'network' });
  }
};
