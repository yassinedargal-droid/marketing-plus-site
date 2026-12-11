/* Marketing+ : suivi (Google Analytics 4 + Pixel Meta) avec consentement. Réglé depuis le CMS (onglet SEO). */
(function () {
  'use strict';
  var SB = 'https://cnovkkilcvobthwjjkvr.supabase.co';
  var KEY = 'sb_publishable_FmH6WZl2WnBiC3KFizbfxw_5V2_yka1';
  var CFG = 'mp_track_cfg', CONSENT = 'mp_consent', TTL = 10 * 60 * 1000;
  var cfg = { ga4: '', pixel: '' }, loaded = false, queue = [];
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  // Pas de suivi pendant que l'administrateur est connecté au CMS (évite de fausser les statistiques)
  try { if (sessionStorage.getItem('mp_leads_session')) return; } catch (e) {}

  function valid(c) {
    return { ga4: /^G-[A-Z0-9]{6,14}$/i.test(c.ga4 || '') ? c.ga4.toUpperCase() : '', pixel: /^\d{8,20}$/.test(c.pixel || '') ? c.pixel : '' };
  }
  function load() {
    if (loaded) return; loaded = true;
    if (cfg.ga4) {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', cfg.ga4, { anonymize_ip: true });
    }
    if (cfg.pixel) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', cfg.pixel);
      window.fbq('track', 'PageView');
    }
    queue.splice(0).forEach(function (q) { send(q[0], q[1]); });
  }
  var MAP = {
    lead: ['generate_lead', 'Lead'],
    rdv: ['schedule_appointment', 'Schedule'],
    contact: ['contact', 'Contact'],
    view: ['view', 'ViewContent']
  };
  function send(name, params) {
    var m = MAP[name] || [name, null];
    if (window.gtag && cfg.ga4) window.gtag('event', m[0], params || {});
    if (window.fbq && cfg.pixel && m[1]) window.fbq('track', m[1], params || {});
  }
  // API publique : mpTrack('lead' | 'rdv' | 'contact')
  var GTM_EVENTS = { lead: 'generate_lead', rdv: 'schedule_appointment', contact: 'contact', view: 'article_view' };
  function toGtm(name, params) {
    try {
      window.dataLayer = window.dataLayer || [];
      var o = { event: GTM_EVENTS[name] || name }; params = params || {};
      for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) o['mp_' + k] = params[k];
      window.dataLayer.push(o);
    } catch (e) {}
  }
  window.mpTrack = function (name, params) { toGtm(name, params); if (ls.get(CONSENT) !== 'yes') return; if (!loaded) queue.push([name, params]); else send(name, params); };

  function banner() {
    if (document.getElementById('mp-consent')) return;
    var d = document.createElement('div'); d.id = 'mp-consent'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:calc(100% - 24px);max-width:520px;z-index:2147482000;background:#101013;border:1px solid rgba(201,144,26,.55);border-radius:16px;padding:14px 16px;box-shadow:0 18px 50px rgba(0,0,0,.65);color:#e5e5e5;font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif';
    d.innerHTML = '<div style="margin-bottom:10px">Nous utilisons des cookies de mesure d’audience (Google Analytics, Meta) pour améliorer le site. Vous pouvez refuser, le site fonctionne pareil.</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-v="no" style="padding:9px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font:600 12px system-ui;cursor:pointer">Refuser</button>' +
      '<button type="button" data-v="yes" style="padding:9px 16px;border-radius:10px;border:0;background:linear-gradient(135deg,#E5AC34,#B88014);color:#000;font:700 12px system-ui;cursor:pointer">Accepter</button></div>';
    d.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute('data-v'); if (!v) return;
      ls.set(CONSENT, v); d.remove(); if (v === 'yes') load();
    });
    document.body.appendChild(d);
  }
  function start() {
    cfg = valid(cfg);
    if (!cfg.ga4 && !cfg.pixel) return;
    var c = ls.get(CONSENT);
    if (c === 'yes') load(); else if (!c) banner();
  }
  // Contacts WhatsApp / téléphone
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me|whatsapp\.com|^tel:/i.test(h)) window.mpTrack('contact', { method: /^tel:/i.test(h) ? 'phone' : 'whatsapp' });
  }, true);

  function init() {
    var cached = null; try { cached = JSON.parse(ls.get(CFG) || 'null'); } catch (e) {}
    if (cached && cached.t && Date.now() - cached.t < TTL) { cfg = { ga4: cached.ga4, pixel: cached.pixel }; start(); return; }
    if (cached) cfg = { ga4: cached.ga4 || '', pixel: cached.pixel || '' };
    fetch(SB + '/rest/v1/site_settings?select=key,value&key=in.(ga4_id,meta_pixel_id)', { headers: { apikey: KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var n = { ga4: '', pixel: '' };
        (rows || []).forEach(function (x) { if (x.key === 'ga4_id') n.ga4 = x.value; if (x.key === 'meta_pixel_id') n.pixel = x.value; });
        ls.set(CFG, JSON.stringify({ t: Date.now(), ga4: n.ga4, pixel: n.pixel }));
        cfg = n; start();
      }).catch(function () { start(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
