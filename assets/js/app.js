(() => {
const CFG = window.SITE_CONFIG, live = !!CFG.APP_URL;
const $ = (s, e = document) => e.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = (k, v) => v === undefined ? JSON.parse(localStorage.getItem(k) || 'null') : localStorage.setItem(k, JSON.stringify(v));
const clone = o => JSON.parse(JSON.stringify(o));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const set = (o, p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((a, x) => a[x], o)[l] = v; };
let cfg, pass = '', tab = 'gen', draft, adm = null;

/* ---------- Tracking (GTM / Meta Pixel) ---------- */
window.dataLayer = window.dataLayer || [];
if (CFG.GTM_ID) {
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script'); s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.GTM_ID);
  document.head.appendChild(s);
}
if (CFG.PIXEL_ID) {
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', CFG.PIXEL_ID); fbq('track', 'PageView');
}
const track = (ev, data = {}) => { dataLayer.push({ event: ev, ...data }); if (window.fbq) fbq('track', ev === 'appointment_submit' ? 'Lead' : ev, data); };

/* ---------- Data layer (live = Google Apps Script, else localStorage demo) ---------- */
async function api(action, data = {}) {
  if (live) {
    const r = await fetch(CFG.APP_URL, { method: 'POST', body: JSON.stringify({ action, pass, ...data }) });
    return r.json();
  }
  const adminOk = pass === CFG.LOCAL_PASSWORD;
  if (action === 'login') return { ok: adminOk };
  if (action === 'appointment') { const a = LS('appts') || []; a.unshift({ t: new Date().toISOString(), ...data }); LS('appts', a); return { ok: true }; }
  if (action === 'chat') { const a = LS('chats') || []; a.unshift({ t: new Date().toISOString(), ...data }); LS('chats', a); return { ok: true }; }
  if (!adminOk) return { ok: false };
  if (action === 'save') { LS('cfg', data.config); return { ok: true }; }
  if (action === 'list') return { ok: true, appts: LS('appts') || [], chats: LS('chats') || [] };
}
async function loadCfg() {
  let saved = null;
  try { saved = live ? (await (await fetch(CFG.APP_URL + '?action=config')).json()).config : LS('cfg'); } catch (e) { }
  cfg = { ...clone(CFG.DEFAULT), ...(saved || {}) };
}

/* ---------- Helpers ---------- */
const wa = p => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('0')) d = '88' + d; return 'https://wa.me/' + d; };
function embed(u) {
  u = (u || '').trim(); if (!u) return '';
  const m = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  if (m) return 'https://www.youtube.com/embed/' + m[1];
  if (/facebook\.com|fb\.watch/.test(u)) return 'https://www.facebook.com/plugins/video.php?show_text=false&href=' + encodeURIComponent(u);
  return u;
}
function dest() {
  const l = cfg.map.link || '';
  const x = l.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || l.match(/[?&](?:q|ll|query)=(-?\d+\.\d+),(-?\d+\.\d+)/);
  return x ? x[1] + ',' + x[2] : (cfg.map.address || (/^-?\d/.test(l) ? l : ''));
}
const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2500); };

/* ---------- Public site ---------- */
function secHTML(s) {
  const h = `<h2>${esc(s.title)}</h2>`;
  switch (s.type) {
    case 'banner': return `<section id="banner" class="banner" style="background-image:url('${esc(cfg.banner.image)}'),linear-gradient(135deg,#e11d48,#7c3aed)"><div><h1>${esc(cfg.banner.title)}</h1><p>${esc(cfg.banner.sub)}</p><a class="cta" href="#appointment">${esc(cfg.cta)}</a></div></section>`;
    case 'services': return `<section id="services">${h}<div class="pills">${cfg.services.map(x => `<span class="pill">${esc(x)}</span>`).join('')}</div></section>`;
    case 'products': return cfg.products.length ? `<section id="products">${h}<div class="grid">${cfg.products.map((p, i) => `<div class="card">${p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="${esc(p.title)}">` : ''}<div class="in"><b>${esc(p.title)}</b><p class="desc" id="d${i}">${esc(p.desc)}</p><button class="btn o" data-more="${i}">আরও দেখুন</button>${p.video ? `<button class="btn" data-vid="${esc(p.video)}">ভিডিও দেখুন</button>` : ''}</div></div>`).join('')}</div><div id="pv"></div></section>` : '';
    case 'map': { const d = dest(); return d ? `<section id="map" class="map">${h}<button class="btn" id="myloc">${esc(cfg.map.agency || 'লোকেশন দেখুন')}</button> <a class="btn o" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(d)}">Google Maps অ্যাপে খুলুন</a><iframe id="mf" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(d)}&output=embed"></iframe></section>` : ''; }
    case 'video': { const e = embed(cfg.video.url); return e ? `<section id="video">${h}<div class="frame"><iframe loading="lazy" allowfullscreen src="${esc(e)}"></iframe></div></section>` : ''; }
    case 'appointment': return `<section id="appointment">${h}<form class="f" id="apf"><input name="name" required placeholder="আপনার নাম"><input name="phone" type="tel" required placeholder="ফোন নাম্বার"><div class="chk">${cfg.services.map(x => `<label><input type="checkbox" name="svc" value="${esc(x)}"> ${esc(x)}</label>`).join('')}</div><textarea name="note" rows="3" placeholder="বিবরণ (ঐচ্ছিক)"></textarea><label>পছন্দের সময়<input type="datetime-local" name="when"></label><button class="cta">সাবমিট করুন</button></form><div class="mine" id="mine"></div></section>`;
    default: return `<section id="${esc(s.id)}">${h}<p style="white-space:pre-wrap">${esc(s.text)}</p></section>`;
  }
}
function render() {
  document.title = cfg.brand;
  const secs = cfg.sections.filter(s => s.visible), hasApt = secs.some(s => s.type === 'appointment');
  const navItems = secs.filter(s => s.type !== 'appointment');
  $('#app').innerHTML = `<header class="hd"><a class="brand" href="#banner">${esc(cfg.brand)}</a><nav class="nav">${navItems.map(s => `<a href="#${esc(s.id)}">${esc(s.label)}</a>`).join('')}</nav>
<div class="hd-r"><a class="wa" href="${wa(cfg.phone)}" target="_blank" rel="noopener">WhatsApp ${esc(cfg.phone)}</a><a class="ms" href="${esc(cfg.messenger)}" target="_blank" rel="noopener" aria-label="Messenger">💬</a>${hasApt ? `<a class="cta" href="#appointment">${esc(cfg.cta)}</a>` : ''}<button id="burger" aria-label="menu">☰</button></div></header>
<aside id="drawer">${navItems.concat(secs.filter(s => s.type === 'appointment')).map(s => `<a href="#${esc(s.id)}">${esc(s.label)}</a>`).join('')}${(cfg.menuExtra || []).map(m => `<a target="_blank" rel="noopener" href="${esc(m.url)}">${esc(m.label)}</a>`).join('')}</aside>
${secs.map(secHTML).join('')}<footer class="ft">${esc(cfg.footer)} <button id="lock" title="অ্যাডমিন">🔒</button></footer>`;
  renderMine();
}
function renderMine() {
  const m = LS('mine') || [], el = $('#mine'); if (!el || !m.length) return;
  el.innerHTML = '<b>আপনার জমা দেওয়া অনুরোধ:</b>' + m.map(a => `<div>${esc(a.name)} · ${esc(a.phone)} · ${esc(a.services || '—')} ${a.when ? '· ' + esc(a.when) : ''}</div>`).join('');
}

/* ---------- Public events ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.id === 'burger') $('#drawer').classList.toggle('on');
  else if (t.closest('#drawer a')) $('#drawer').classList.remove('on');
  if (t.dataset.more !== undefined) { const d = $('#d' + t.dataset.more); d.classList.toggle('open'); t.textContent = d.classList.contains('open') ? 'কম দেখুন' : 'আরও দেখুন'; }
  if (t.dataset.vid) { $('#pv').innerHTML = `<div class="frame"><iframe allowfullscreen src="${esc(embed(t.dataset.vid))}"></iframe></div>`; $('#pv').scrollIntoView({ behavior: 'smooth' }); }
  if (t.id === 'myloc') navigator.geolocation ? navigator.geolocation.getCurrentPosition(
    p => { $('#mf').src = `https://maps.google.com/maps?saddr=${p.coords.latitude},${p.coords.longitude}&daddr=${encodeURIComponent(dest())}&output=embed`; },
    () => toast('ব্রাউজারে লোকেশন "Allow" করুন')) : toast('এই ডিভাইসে লোকেশন সাপোর্ট নেই');
  if (t.id === 'lock') openLogin();
});
document.addEventListener('dblclick', e => { if (!e.target.closest('input,textarea,button,a,iframe,#admin,#chatbox')) openLogin(); });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'apf') return;
  e.preventDefault();
  const f = new FormData(e.target);
  const d = { name: f.get('name'), phone: f.get('phone'), services: f.getAll('svc').join(', '), note: f.get('note'), when: f.get('when') };
  await api('appointment', d);
  const m = LS('mine') || []; m.unshift(d); LS('mine', m);
  track('appointment_submit', { services: d.services });
  e.target.reset(); renderMine(); toast('ধন্যবাদ! আপনার অনুরোধ জমা হয়েছে।');
});

/* ---------- Customer chat (appears after 3s) ---------- */
function chat() {
  setTimeout(() => {
    const fab = document.createElement('button'); fab.id = 'chatfab'; fab.className = 'cta'; fab.textContent = '💬 কাস্টমার চ্যাট';
    document.body.appendChild(fab);
    let box = null, log = LS('chatlog') || [{ u: 0, t: 'আসসালামু আলাইকুম! আমাদের ওয়েবসাইট ভিজিট করার জন্য ধন্যবাদ। বলুন, কিভাবে সহযোগিতা করতে পারি?' }];
    const paint = () => { const m = $('.m', box); m.innerHTML = log.map(x => `<div class="msg ${x.u ? 'u' : ''}">${esc(x.t)}</div>`).join(''); m.scrollTop = 9e9; };
    fab.onclick = () => {
      if (box) { box.remove(); box = null; return; }
      box = document.createElement('div'); box.id = 'chatbox';
      box.innerHTML = `<div class="h"><b>${esc(cfg.brand)}</b><span>অনলাইন</span></div><div class="q"><a href="tel:${esc(cfg.phone)}">📞 কল করুন</a><a target="_blank" rel="noopener" href="${wa(cfg.phone)}">WhatsApp</a><a target="_blank" rel="noopener" href="${esc(cfg.messenger)}">Messenger</a></div><div class="m"></div><form><input placeholder="মেসেজ লিখুন..." required><button class="cta">পাঠান</button></form>`;
      document.body.appendChild(box); paint();
      $('form', box).onsubmit = async ev => {
        ev.preventDefault(); const i = $('input', box), text = i.value.trim(); if (!text) return;
        log.push({ u: 1, t: text }); i.value = '';
        await api('chat', { name: 'Visitor', phone: '', text, vid: (LS('vid') || (LS('vid', Math.random().toString(36).slice(2)), LS('vid'))) });
        log.push({ u: 0, t: 'ধন্যবাদ! আমরা শীঘ্রই উত্তর দেব। দ্রুত কথা বলতে উপরের কল/WhatsApp বাটন ব্যবহার করুন।' });
        LS('chatlog', log); paint(); track('chat_message');
      };
    };
  }, 3000);
}

/* ---------- Admin ---------- */
function openLogin() {
  if (!adm) adm = $('#admin');
  adm.hidden = false;
  adm.innerHTML = `<form class="lg" id="lgf"><b>অ্যাডমিন লগইন</b><input type="password" id="pw" placeholder="পাসওয়ার্ড" autofocus><button class="cta">এন্টার</button><button type="button" class="btn o" data-a="close">বাতিল</button></form>`;
  setTimeout(() => $('#pw')?.focus(), 50);
}
adm = null;
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lgf') return;
  e.preventDefault(); pass = $('#pw').value;
  let r; try { r = await api('login'); } catch (x) { r = { ok: false }; }
  if (!r.ok) { pass = ''; return toast('ভুল পাসওয়ার্ড'); }
  draft = clone(cfg); tab = 'gen'; panel();
});
const TABS = { gen: 'সাধারণ', sec: 'সেকশন', ban: 'ব্যানার', srv: 'সার্ভিস', prd: 'প্রোডাক্ট', map: 'ম্যাপ', vid: 'ভিডিও', apt: 'অ্যাপয়েন্টমেন্ট ও চ্যাট' };
const I = (p, l, a) => `<label>${l}${a ? `<textarea rows="4" data-p="${p}">${esc(get(draft, p))}</textarea>` : `<input data-p="${p}" value="${esc(get(draft, p))}">`}</label>`;
const X = (act, i, txt = '✕') => `<button class="btn o" data-a="${act}" data-i="${i}">${txt}</button>`;
let data = { appts: [], chats: [] };
function panel() {
  let b = '';
  if (tab === 'gen') b = I('brand', 'ব্র্যান্ড/কোম্পানির নাম') + I('phone', 'ফোন/WhatsApp নাম্বার') + I('messenger', 'Messenger লিংক (https://m.me/পেজের-নাম)') + I('cta', 'অ্যাপয়েন্টমেন্ট বাটনের লেখা') + I('footer', 'ফুটার লেখা') +
    '<b>থ্রি-লাইন মেনুর অতিরিক্ত লিংক</b>' + draft.menuExtra.map((m, i) => `<div class="row">${I('menuExtra.' + i + '.label', 'নাম')}${I('menuExtra.' + i + '.url', 'লিংক')}${X('delmenu', i)}</div>`).join('') + '<button class="btn o" data-a="addmenu">+ মেনু লিংক যোগ</button>';
  if (tab === 'sec') b = '<p>👁 চোখে ক্লিক করে সেকশন লুকান/দেখান। নাম ও শিরোনাম বদলাতে পারবেন।</p>' + draft.sections.map((s, i) => `<div class="row ${s.visible ? '' : 'h'}"><div>${X('eye', i, s.visible ? '👁 দেখানো হচ্ছে' : '🚫 লুকানো')} ${s.type === 'custom' ? X('delsec', i, '🗑 মুছুন') : ''}</div>${I('sections.' + i + '.label', 'মেনুর নাম')}${I('sections.' + i + '.title', 'শিরোনাম')}${s.type === 'custom' ? I('sections.' + i + '.text', 'লেখা', 1) : ''}</div>`).join('') + '<button class="btn o" data-a="addsec">+ নতুন সেকশন যোগ</button>';
  if (tab === 'ban') b = I('banner.image', 'ব্যানার ছবির পাথ/লিংক (যেমন assets/uploads/banner.jpg)') + I('banner.title', 'ব্যানার শিরোনাম') + I('banner.sub', 'ব্যানার সাবটাইটেল');
  if (tab === 'srv') b = '<p>এই সার্ভিসগুলোই অ্যাপয়েন্টমেন্ট ফর্মে টিক-বক্স হিসেবে আসবে।</p>' + draft.services.map((s, i) => `<div class="row">${I('services.' + i, 'সার্ভিসের নাম')}${X('delsrv', i)}</div>`).join('') + '<button class="btn o" data-a="addsrv">+ সার্ভিস যোগ</button>';
  if (tab === 'prd') b = draft.products.map((p, i) => `<div class="row">${I('products.' + i + '.title', 'টাইটেল')}${I('products.' + i + '.desc', 'বিবরণ (সম্পূর্ণ)', 1)}${I('products.' + i + '.image', 'ছবির পাথ বা লিংক (assets/uploads/xxx.jpg)')}${I('products.' + i + '.video', 'ভিডিও লিংক (YouTube / Facebook)')}${X('delprd', i, '🗑 প্রোডাক্ট মুছুন')}</div>`).join('') + '<button class="btn o" data-a="addprd">+ আরও প্রোডাক্ট/সার্ভিস যোগ</button>';
  if (tab === 'map') b = I('map.agency', 'বাটনের লেখা (যেমন: আমাদের অফিসের লোকেশন দেখুন)') + I('map.address', 'ঠিকানার বিবরণ (বা lat,lng)') + I('map.link', 'Google Maps লিংক (লম্বা লিংক, যেখানে @lat,lng আছে)') + '<p>ছোট লিংক (maps.app.goo.gl) থেকে অবস্থান বের হয় না, তাই ঠিকানা বা lat,lng-ও দিন।</p>';
  if (tab === 'vid') b = I('video.url', 'ওয়েবসাইটের নিচে দেখানোর YouTube ভিডিও লিংক');
  if (tab === 'apt') {
    b = `<button class="btn" data-a="csv">⬇ CSV (Google Sheet এ Import)</button><b>অ্যাপয়েন্টমেন্ট (${data.appts.length})</b><div style="overflow:auto"><table><tr><th>সময়</th><th>নাম</th><th>ফোন</th><th>সার্ভিস</th><th>বিবরণ</th><th>পছন্দের সময়</th></tr>${data.appts.map(a => `<tr><td>${esc(a.t)}</td><td>${esc(a.name)}</td><td>${esc(a.phone)}</td><td>${esc(a.services)}</td><td>${esc(a.note)}</td><td>${esc(a.when)}</td></tr>`).join('')}</table></div><b>চ্যাট মেসেজ (${data.chats.length})</b><div style="overflow:auto"><table>${data.chats.map(c => `<tr><td>${esc(c.t)}</td><td>${esc(c.text)}</td></tr>`).join('')}</table></div>`;
  }
  adm.innerHTML = `<div class="ap"><div class="aph"><b>অ্যাডমিন প্যানেল ${live ? '' : '(ডেমো মোড)'}</b><span><button class="cta" data-a="save">সেভ করুন</button> <button class="btn o" data-a="close">বন্ধ</button></span></div><div class="tabs">${Object.entries(TABS).map(([k, v]) => `<button class="btn o ${k === tab ? 'on' : ''}" data-a="tab" data-i="${k}">${v}</button>`).join('')}</div><div class="apb">${b}</div></div>`;
}
document.addEventListener('input', e => { if (e.target.dataset.p && draft) set(draft, e.target.dataset.p, e.target.value); });
document.addEventListener('click', async e => {
  const a = e.target.dataset.a; if (!a) return;
  const i = e.target.dataset.i, n = +i;
  if (a === 'close') { adm.hidden = true; pass = ''; draft = null; return; }
  if (a === 'tab') { tab = i; if (tab === 'apt') { const r = await api('list'); data = { appts: r.appts || [], chats: r.chats || [] }; } return panel(); }
  if (a === 'eye') draft.sections[n].visible = !draft.sections[n].visible;
  if (a === 'delsec') draft.sections.splice(n, 1);
  if (a === 'addsec') { let k = draft.sections.findIndex(s => s.type === 'appointment'); if (k < 0) k = draft.sections.length; draft.sections.splice(k, 0, { id: 'c' + Date.now(), type: 'custom', label: 'নতুন', title: 'নতুন সেকশন', text: '', visible: true }); }
  if (a === 'addsrv') draft.services.push('নতুন সার্ভিস');
  if (a === 'delsrv') draft.services.splice(n, 1);
  if (a === 'addprd') draft.products.push({ title: '', desc: '', image: '', video: '' });
  if (a === 'delprd') draft.products.splice(n, 1);
  if (a === 'addmenu') draft.menuExtra.push({ label: 'নতুন', url: 'https://' });
  if (a === 'delmenu') draft.menuExtra.splice(n, 1);
  if (a === 'csv') {
    const rows = [['Time', 'Name', 'Phone', 'Services', 'Note', 'When'], ...data.appts.map(x => [x.t, x.name, x.phone, x.services, x.note, x.when])];
    const csv = '\ufeff' + rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); l.download = 'appointments.csv'; l.click(); return;
  }
  if (a === 'save') { const r = await api('save', { config: draft }); if (r.ok) { cfg = clone(draft); render(); toast('সেভ হয়েছে ✔'); } else toast('সেভ হয়নি'); return; }
  panel();
});

(async () => { await loadCfg(); render(); chat(); track('page_ready'); })();
})();
