// SmartPlanner — main app
import { store, COLLECTIONS } from './store.js';
import { t, tAll, getLang, setLang } from './i18n.js';
import { MODULES, OPTIONS, OPT_PREFIX, sumPayments, pledgeStatus } from './modules.js';

/* ───────────────────────── helpers ───────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => Number(v) || 0;
const money = (v) => 'TSh ' + Math.round(num(v)).toLocaleString('en-US');
const shortMoney = (v) => {
  const n = num(v);
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (Math.abs(n) >= 1e3) return Math.round(n / 1e3) + 'K';
  return String(Math.round(n));
};
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const daysUntil = (ds) => {
  if (!ds) return null;
  const [y, m, d] = ds.split('-').map(Number);
  const target = new Date(y, m - 1, d); const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((target - now) / 86400000);
};
const fmtDate = (ds) => {
  if (!ds) return '';
  const [y, m, d] = ds.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(getLang() === 'sw' ? 'sw-TZ' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const timeAgo = (ms) => {
  const s = Math.max(1, Math.round((Date.now() - ms) / 1000));
  const sw = getLang() === 'sw';
  if (s < 60) return sw ? 'sasa hivi' : 'just now';
  const m = Math.round(s / 60); if (m < 60) return sw ? `dakika ${m} zilizopita` : `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return sw ? `saa ${h} zilizopita` : `${h} h ago`;
  const d = Math.round(h / 24); return sw ? `siku ${d} zilizopita` : `${d} d ago`;
};
const optLabel = (list, v) => (v ? t((OPT_PREFIX[list] ?? '') + v) : '');
const pct = (a, b) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0);
const errMsg = (e) => {
  const code = e?.code || e?.message || '';
  const k = Object.keys({ 'auth/invalid-credential': 1, 'auth/wrong-password': 1, 'auth/user-not-found': 1 }).includes(code) ? 'auth/invalid-credential' : code;
  const msg = t(k);
  return msg === k ? t('genericError') : msg;
};

/* ───────────────────────── icons ───────────────────────── */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>',
  coins: '<ellipse cx="9" cy="6" rx="6" ry="2.8"/><path d="M3 6v5c0 1.6 2.7 2.8 6 2.8s6-1.2 6-2.8V6"/><path d="M9 16.8c-3.3 0-6-1.2-6-2.8"/><path d="M15 11.2c3.3 0 6 1.2 6 2.8v4c0 1.6-2.7 2.8-6 2.8s-6-1.2-6-2.8v-2"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.3"/>',
  store: '<path d="M4 9.5V20h16V9.5"/><path d="M3 4h18l-1.5 5.5a2.7 2.7 0 0 1-5 0 2.7 2.7 0 0 1-5 0 2.7 2.7 0 0 1-5 0z"/><path d="M10 20v-5h4v5"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  team: '<circle cx="12" cy="7.5" r="3.2"/><circle cx="5" cy="10" r="2.3"/><circle cx="19" cy="10" r="2.3"/><path d="M6.5 20c.6-3.4 2.7-5.3 5.5-5.3s4.9 1.9 5.5 5.3M1.5 18c.3-2 1.5-3.3 3.3-3.6M22.5 18c-.3-2-1.5-3.3-3.3-3.6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/>',
  upload: '<path d="M12 16V5m0 0-4 4m4-4 4 4M4 19h16"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  logout: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const LOGO = `<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#0B3B8C"/><rect x="11" y="13" width="26" height="24" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M17 9.5v7M31 9.5v7" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="m17.5 25.5 4.5 4.5 8.5-9" fill="none" stroke="#FFC629" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const wordmark = () => `<span class="wordmark">${LOGO}<span><b>Smart</b>Planner</span></span>`;

/* ───────────────────────── state ───────────────────────── */
const S = {
  user: null, events: [], ev: null, evId: null, page: 'dashboard',
  data: Object.fromEntries(COLLECTIONS.map((c) => [c, []])),
  subs: [], evListSub: null, ui: {}, loaded: {},
};
const app = $('#app');

/* ───────────────────────── toast & modal ───────────────────────── */
function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`; el.textContent = msg;
  $('#toasts').appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 2600);
}

function openModal({ title, body, submitLabel = t('save'), onSubmit, danger = false, wide = false, noFooter = false, onOpen }) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `
    <div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <form novalidate>
        <header class="modal-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-close aria-label="${t('cancel')}">${icon('x')}</button></header>
        <div class="modal-body">${body}</div>
        ${noFooter ? '' : `<footer class="modal-foot"><button type="button" class="btn ghost" data-close>${t('cancel')}</button><button type="submit" class="btn ${danger ? 'danger' : 'primary'}">${esc(submitLabel)}</button></footer>`}
      </form>
    </div>`;
  document.body.appendChild(wrap);
  const prevFocus = document.activeElement;
  const close = () => { wrap.classList.remove('show'); setTimeout(() => wrap.remove(), 200); prevFocus?.focus?.(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) close(); });
  $$('[data-close]', wrap).forEach((b) => b.addEventListener('click', close));
  const form = $('form', wrap);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!onSubmit) return close();
    // validation
    let bad = null;
    $$('[required]', form).forEach((inp) => {
      const ok = String(inp.value).trim() !== '';
      inp.closest('.field')?.classList.toggle('invalid', !ok);
      if (!ok && !bad) bad = inp;
    });
    if (bad) { bad.focus(); return; }
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.classList.add('loading');
    try {
      const r = await onSubmit(form, close);
      if (r !== false) close();
    } catch (err) {
      console.error(err);
      toast(errMsg(err), 'err');
    } finally { btn.disabled = false; btn.classList.remove('loading'); }
  });
  $$('input,select,textarea', form).forEach((inp) => inp.addEventListener('input', () => inp.closest('.field')?.classList.remove('invalid')));
  requestAnimationFrame(() => { wrap.classList.add('show'); $('input:not([type=hidden]),select,textarea', form)?.focus(); });
  onOpen?.(wrap, close);
  return { wrap, close };
}
const confirmBox = (text, label = t('delete')) => new Promise((res) => {
  openModal({ title: label, body: `<p class="confirm-text">${esc(text)}</p>`, submitLabel: label, danger: true, onSubmit: () => { res(true); } });
  setTimeout(() => {
    const w = $$('.modal-wrap').pop();
    $$('[data-close]', w).forEach((b) => b.addEventListener('click', () => res(false)));
  });
});

/* ───────────────────────── form fields ───────────────────────── */
function memberNames() {
  const names = Object.values(S.ev?.memberInfo || {}).map((m) => m.name);
  return [...new Set(names.filter(Boolean))];
}
function fieldHtml(f, val) {
  const id = 'f_' + f.key;
  const v = val ?? f.default ?? '';
  const req = f.required ? 'required' : '';
  const lbl = `<label for="${id}">${esc(t(f.label))}${f.required ? ' <span class="req">*</span>' : ''}</label>`;
  let input;
  switch (f.type) {
    case 'select': {
      const opts = OPTIONS[f.options] || [];
      input = `<select id="${id}" name="${f.key}" ${req}>${f.required ? '' : '<option value="">—</option>'}${opts.map((o) => `<option value="${o}" ${o === v ? 'selected' : ''}>${esc(optLabel(f.options, o))}</option>`).join('')}</select>`;
      break;
    }
    case 'textarea': input = `<textarea id="${id}" name="${f.key}" rows="3" ${req}>${esc(v)}</textarea>`; break;
    case 'money': input = `<div class="money-input"><span>TSh</span><input id="${id}" name="${f.key}" type="number" inputmode="numeric" min="0" step="any" value="${esc(v)}" ${req}></div>`; break;
    case 'number': input = `<input id="${id}" name="${f.key}" type="number" inputmode="numeric" min="0" value="${esc(v)}" ${req}>`; break;
    case 'date': input = `<input id="${id}" name="${f.key}" type="date" value="${esc(v)}" ${req}>`; break;
    case 'time': input = `<input id="${id}" name="${f.key}" type="time" value="${esc(v)}" ${req}>`; break;
    case 'phone': input = `<input id="${id}" name="${f.key}" type="tel" inputmode="tel" placeholder="07XX XXX XXX" value="${esc(v)}" ${req}>`; break;
    case 'member': input = `<input id="${id}" name="${f.key}" list="dl_members" autocomplete="off" value="${esc(v)}" ${req}>`; break;
    default: input = `<input id="${id}" name="${f.key}" type="text" value="${esc(v)}" ${req} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''}>`;
  }
  const full = f.type === 'textarea' || f.full;
  return `<div class="field ${full ? 'full' : ''}">${lbl}${input}<small class="err">${t('required')}</small></div>`;
}
const memberDatalist = () => `<datalist id="dl_members">${memberNames().map((n) => `<option value="${esc(n)}">`).join('')}</datalist>`;
function readForm(form, fields) {
  const fd = new FormData(form), out = {};
  for (const f of fields) {
    if (f.computed) continue;
    let v = fd.get(f.key);
    if (v === null) continue;
    v = String(v).trim();
    if (f.type === 'money' || f.type === 'number') v = v === '' ? 0 : Number(v);
    out[f.key] = v;
  }
  return out;
}

/* ───────────────────────── activity log ───────────────────────── */
function logAct(action, coll, label, extra = '') {
  if (!S.evId) return;
  store.add(S.evId, 'activity', { action, coll, label: String(label || '').slice(0, 80), extra, by: S.user?.name || '' }).catch(() => {});
}
function actText(a) {
  const who = `<b>${esc(a.by || '?')}</b>`;
  if (a.action === 'joined') return `${who} ${t('joined')}`;
  if (a.action === 'paid') return `${who} ${t('a_paid')} <b>${money(a.extra)}</b> ${t('a_for')} ${esc(a.label)}`;
  return `${who} ${t('a_' + a.action)} ${t('e_' + a.coll)} <b>${esc(a.label)}</b>`;
}

/* ───────────────────────── shell / layout ───────────────────────── */
const NAV = [
  ['dashboard', 'home'], ['guests', 'users'], ['pledges', 'coins'], ['budget', 'wallet'], ['vendors', 'store'],
  ['tasks', 'check'], ['programme', 'clock'], ['meetings', 'chat'], ['reminders', 'bell'], ['committee', 'team'], ['settings', 'settings'],
];
const PAGE_COLL = { budget: 'expenses' };

function langSwitch() {
  const l = getLang();
  return `<div class="lang-switch" role="group" aria-label="${t('language')}"><button data-lang="en" class="${l === 'en' ? 'on' : ''}">EN</button><button data-lang="sw" class="${l === 'sw' ? 'on' : ''}">SW</button></div>`;
}
function bindLang(root = document) {
  $$('[data-lang]', root).forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); route(); }));
}
const demoBanner = () => (store.mode === 'demo' ? `<div class="demo-banner">${icon('alert')}<span>${t('demoBanner')}</span></div>` : '');

function eventCountdown(ev) {
  const d = daysUntil(ev?.date);
  if (d === null) return '';
  if (d === 0) return t('today');
  if (d < 0) return t('eventPassed');
  return `${d} ${d === 1 ? t('dayToGo') : t('daysToGo')}`;
}

function shell(content) {
  const ev = S.ev;
  const nav = NAV.map(([k, ic]) => `<a href="#/e/${S.evId}/${k}" class="nav-item ${S.page === k ? 'on' : ''}">${icon(ic)}<span>${t(k)}</span></a>`).join('');
  const mobileNav = ['dashboard', 'guests', 'pledges', 'tasks'].map((k) => {
    const ic = NAV.find((n) => n[0] === k)[1];
    return `<a href="#/e/${S.evId}/${k}" class="${S.page === k ? 'on' : ''}">${icon(ic)}<span>${t(k)}</span></a>`;
  }).join('');
  app.innerHTML = `
    ${demoBanner()}
    <div class="layout">
      <aside class="sidebar" id="sidebar">
        <div class="side-top">${wordmark()}<button class="icon-btn only-mobile" id="closeSide" aria-label="${t('cancel')}">${icon('x')}</button></div>
        <a href="#/" class="back-link">${icon('back')} ${t('allEvents')}</a>
        <div class="side-event">
          <div class="side-event-type">${esc(optLabel('eventType', ev.type))}</div>
          <div class="side-event-name">${esc(ev.name)}</div>
          <div class="side-event-meta">${icon('calendar')} ${fmtDate(ev.date) || '—'}</div>
          <div class="side-count">${eventCountdown(ev)}</div>
        </div>
        <nav class="nav">${nav}</nav>
        <div class="side-foot">
          ${langSwitch()}
          <div class="me"><span class="avatar">${esc((S.user.name || '?')[0].toUpperCase())}</span><span class="me-name">${esc(S.user.name)}</span>
          <button class="icon-btn" id="signOutBtn" title="${t('signOut')}" aria-label="${t('signOut')}">${icon('logout')}</button></div>
        </div>
      </aside>
      <div class="scrim" id="scrim"></div>
      <main class="main">
        <header class="topbar only-mobile">
          <button class="icon-btn" id="openSide" aria-label="${t('more')}">${icon('menu')}</button>
          <div class="topbar-title">${esc(ev.name)}</div>
          <span class="live-dot" title="${t('liveNow')}"></span>
        </header>
        <div class="page" id="page">${content}</div>
      </main>
      <nav class="bottom-nav only-mobile">${mobileNav}<button id="moreNav">${icon('menu')}<span>${t('more')}</span></button></nav>
    </div>
    ${memberDatalist()}`;
  const side = $('#sidebar'), scrim = $('#scrim');
  const openS = () => { side.classList.add('open'); scrim.classList.add('show'); };
  const closeS = () => { side.classList.remove('open'); scrim.classList.remove('show'); };
  $('#openSide')?.addEventListener('click', openS); $('#moreNav')?.addEventListener('click', openS);
  $('#closeSide')?.addEventListener('click', closeS); scrim.addEventListener('click', closeS);
  $('#signOutBtn').addEventListener('click', () => store.signOut());
  bindLang(side);
}

const pageHead = (title, sub = '', actions = '') => `
  <div class="page-head"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="head-actions">${actions}</div></div>`;
const statCard = (label, value, extra = '', tone = '') => `<div class="stat ${tone}"><div class="stat-label">${label}</div><div class="stat-value">${value}</div>${extra ? `<div class="stat-extra">${extra}</div>` : ''}</div>`;
const bar = (p, tone = '') => `<div class="bar ${tone}"><span style="width:${Math.max(0, Math.min(100, p))}%"></span></div>`;
const badge = (list, v) => (v ? `<span class="badge b-${list}-${v}">${esc(optLabel(list, v))}</span>` : '');
const empty = (ic, title, help, action = '') => `<div class="empty">${icon(ic, 'empty-ic')}<h3>${esc(title)}</h3><p>${esc(help)}</p>${action}</div>`;

/* ───────────────────────── auth screen ───────────────────────── */
function renderAuth(mode = 'signin') {
  const isUp = mode === 'signup', isReset = mode === 'reset';
  app.innerHTML = `
    ${demoBanner()}
    <div class="auth">
      <section class="auth-art">
        <div class="auth-art-inner">
          ${wordmark()}
          <h1>${t('appTagline')}</h1>
          <p>${t('authIntro')}</p>
          <ul class="auth-points">
            <li>${icon('users')} ${t('guests')}</li><li>${icon('coins')} ${t('pledges')}</li><li>${icon('wallet')} ${t('budget')}</li>
            <li>${icon('store')} ${t('vendors')}</li><li>${icon('check')} ${t('tasks')}</li><li>${icon('chat')} ${t('meetings')}</li>
          </ul>
        </div>
        <div class="auth-ticket" aria-hidden="true"><span>${getLang() === 'sw' ? 'SIKU' : 'DAYS'}</span><b>42</b><span>${getLang() === 'sw' ? 'ZIMEBAKI' : 'TO GO'}</span></div>
      </section>
      <section class="auth-form-wrap">
        <div class="auth-top">${langSwitch()}</div>
        <form class="auth-form" id="authForm" novalidate>
          <h2>${isReset ? t('forgotPassword') : isUp ? t('createYourAccount') : t('welcomeBack')}</h2>
          ${isUp ? `<div class="field"><label for="a_name">${t('fullName')}</label><input id="a_name" name="name" autocomplete="name" required></div>` : ''}
          <div class="field"><label for="a_email">${t('email')}</label><input id="a_email" name="email" type="email" autocomplete="email" required></div>
          ${isReset ? '' : `<div class="field"><label for="a_pw">${t('password')}</label><input id="a_pw" name="password" type="password" minlength="6" autocomplete="${isUp ? 'new-password' : 'current-password'}" required></div>`}
          <p class="form-error" id="authErr" role="alert"></p>
          <button class="btn primary block" type="submit">${isReset ? t('sendReset') : isUp ? t('signUp') : t('signIn')}</button>
          ${!isUp && !isReset ? `<button type="button" class="link-btn" data-mode="reset">${t('forgotPassword')}</button>` : ''}
          <p class="switch">${isReset ? `<button type="button" class="link-btn" data-mode="signin">${t('backToSignIn')}</button>`
            : isUp ? `${t('haveAccount')} <button type="button" class="link-btn" data-mode="signin">${t('signIn')}</button>`
            : `${t('noAccount')} <button type="button" class="link-btn" data-mode="signup">${t('signUp')}</button>`}</p>
        </form>
      </section>
    </div>`;
  bindLang();
  $$('[data-mode]').forEach((b) => b.addEventListener('click', () => { S.authMode = b.dataset.mode; renderAuth(b.dataset.mode); }));
  $('#authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, err = $('#authErr'), btn = $('button[type=submit]', f);
    const d = Object.fromEntries(new FormData(f));
    err.textContent = '';
    if (!d.email || (!isReset && !d.password) || (isUp && !d.name)) { err.textContent = t('required'); return; }
    if (!isReset && d.password.length < 6) { err.textContent = t('auth/weak-password'); return; }
    btn.disabled = true; btn.classList.add('loading');
    try {
      if (isReset) { await store.resetPassword(d.email); err.textContent = ''; toast(t('resetSent')); renderAuth('signin'); }
      else if (isUp) await store.signUp(d.name.trim(), d.email, d.password);
      else await store.signIn(d.email, d.password);
    } catch (ex) { err.textContent = errMsg(ex); }
    finally { btn.disabled = false; btn.classList.remove('loading'); }
  });
}

/* ───────────────────────── events list ───────────────────────── */
const EVENT_FIELDS = [
  { key: 'name', label: 'eventName', type: 'text', required: true, full: true },
  { key: 'type', label: 'eventType', type: 'select', options: 'eventType', required: true, default: 'wedding' },
  { key: 'date', label: 'eventDate', type: 'date', required: true },
  { key: 'time', label: 'eventTime', type: 'time' },
  { key: 'venue', label: 'venue', type: 'text' },
  { key: 'brideName', label: 'brideName', type: 'text', couple: true },
  { key: 'groomName', label: 'groomName', type: 'text', couple: true },
  { key: 'hosts', label: 'hostNames', type: 'text', nonCouple: true },
  { key: 'budgetTotal', label: 'budgetTotal', type: 'money' },
  { key: 'pledgeTarget', label: 'pledgeTarget', type: 'money' },
];
const isCoupleType = (ty) => ty === 'wedding' || ty === 'sendoff' || ty === 'kitchen';
function eventFormBody(ev = {}) {
  return `<div class="form-grid">${EVENT_FIELDS.map((f) => {
    const h = fieldHtml(f, ev[f.key]);
    const cls = f.couple ? 'couple' : f.nonCouple ? 'noncouple' : '';
    return cls ? h.replace('class="field', `class="field ${cls}`) : h;
  }).join('')}</div>`;
}
function bindEventForm(wrap) {
  const sel = $('#f_type', wrap);
  const sync = () => {
    const c = isCoupleType(sel.value);
    $$('.couple', wrap).forEach((e) => (e.hidden = !c));
    $$('.noncouple', wrap).forEach((e) => (e.hidden = c));
  };
  sel.addEventListener('change', sync); sync();
}

function renderEvents() {
  const evs = [...S.events].sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
  app.innerHTML = `
    ${demoBanner()}
    <div class="events-page">
      <header class="events-top">${wordmark()}<div class="events-top-right">${langSwitch()}
        <span class="avatar">${esc((S.user.name || '?')[0].toUpperCase())}</span>
        <button class="icon-btn" id="signOutBtn" title="${t('signOut')}" aria-label="${t('signOut')}">${icon('logout')}</button></div></header>
      <div class="events-wrap">
        ${pageHead(t('myEvents'), '', `<button class="btn ghost" id="joinBtn">${icon('link')} ${t('joinEvent')}</button><button class="btn primary" id="newBtn">${icon('plus')} ${t('newEvent')}</button>`)}
        ${!S.eventsLoaded && store.mode === 'live' ? '<div class="skeleton tall"></div>' : evs.length ? `<div class="event-grid">${evs.map((ev) => {
          const d = daysUntil(ev.date);
          const n = Object.keys(ev.memberInfo || {}).length;
          return `<a class="event-card" href="#/e/${ev.id}/dashboard">
            <div class="ec-stub"><span class="ec-days">${d === null ? '—' : d < 0 ? '✓' : d}</span><span class="ec-days-l">${d !== null && d >= 0 ? (d === 1 ? t('dayToGo') : t('daysToGo')) : ''}</span></div>
            <div class="ec-body">
              <span class="ec-type">${esc(optLabel('eventType', ev.type))}</span>
              <h3>${esc(ev.name)}</h3>
              <p>${icon('calendar')} ${fmtDate(ev.date) || '—'}${ev.venue ? ` · ${icon('pin')} ${esc(ev.venue)}` : ''}</p>
              <p class="ec-members">${icon('team')} ${n} ${t('members')}</p>
            </div></a>`;
        }).join('')}</div>`
        : empty('calendar', t('noEvents'), t('noEventsHelp'), `<button class="btn primary" id="newBtn2">${icon('plus')} ${t('newEvent')}</button>`)}
      </div>
    </div>`;
  bindLang();
  $('#signOutBtn').addEventListener('click', () => store.signOut());
  const create = () => openModal({
    title: t('newEvent'), body: eventFormBody(), submitLabel: t('newEvent'), wide: true,
    onOpen: (w) => bindEventForm(w),
    onSubmit: async (form) => {
      const data = readForm(form, EVENT_FIELDS);
      const id = await store.createEvent(data);
      location.hash = `#/e/${id}/dashboard`;
    },
  });
  $('#newBtn')?.addEventListener('click', create); $('#newBtn2')?.addEventListener('click', create);
  $('#joinBtn').addEventListener('click', () => openModal({
    title: t('joinEvent'), submitLabel: t('join'),
    body: `<div class="field"><label for="j_code">${t('joinCode')}</label><input id="j_code" name="code" class="code-input" maxlength="6" autocomplete="off" autocapitalize="characters" required placeholder="ABC123"><small class="hint">${t('joinHelp')}</small><small class="err">${t('required')}</small></div>`,
    onSubmit: async (form) => {
      const id = await store.joinEvent(new FormData(form).get('code'));
      S.pendingJoinLog = id;
      location.hash = `#/e/${id}/dashboard`;
    },
  }));
}

/* ───────────────────────── event subscription ───────────────────────── */
function leaveEvent() {
  S.subs.forEach((u) => u && u()); S.subs = [];
  S.ev = null; S.evId = null; S.loaded = {};
  COLLECTIONS.forEach((c) => (S.data[c] = []));
}
function enterEvent(id) {
  if (S.evId === id) return;
  leaveEvent();
  S.evId = id;
  S.subs.push(store.watchEvent(id, (ev) => {
    if (!ev) { if (S.evId === id) { toast(t('genericError'), 'err'); location.hash = '#/'; } return; }
    const first = !S.ev; S.ev = ev;
    if (S.pendingJoinLog === id) { S.pendingJoinLog = null; logAct('joined', 'committee', ''); }
    first ? renderEventPage() : refresh('event');
  }));
  COLLECTIONS.forEach((c) => S.subs.push(store.watchColl(id, c, (rows) => {
    S.data[c] = rows; S.loaded[c] = true; refresh(c);
  })));
}
let refreshTimer = null;
function refresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => { if (S.ev) renderEventPage(true); }, 40);
}

/* ───────────────────────── pages ───────────────────────── */
function renderEventPage(isRefresh = false) {
  if (!S.ev) { app.innerHTML = `<div class="loading-screen">${LOGO}</div>`; return; }
  const p = S.page;
  if (isRefresh && p === 'settings' && S.renderedPage === 'settings') return; // don't wipe a form being edited
  // Keep typing focus on refresh: only redraw the list area for list pages
  if (isRefresh && $('#page') && S.renderedPage === p && LIST_PAGES[p] && $('#listArea')) {
    const def = LIST_PAGES[p];
    $('#summaryArea') && ($('#summaryArea').innerHTML = def.summary ? def.summary() : '');
    drawList(p);
    $('.side-count') && ($('.side-count').textContent = eventCountdown(S.ev));
    return;
  }
  const scroll = isRefresh ? $('.main')?.scrollTop : 0;
  let html;
  if (p === 'dashboard') html = pageDashboard();
  else if (p === 'committee') html = pageCommittee();
  else if (p === 'settings') html = pageSettings();
  else if (p === 'reminders') html = pageReminders();
  else if (LIST_PAGES[p]) html = pageList(p);
  else { S.page = 'dashboard'; html = pageDashboard(); }
  shell(html);
  S.renderedPage = p;
  bindPage(p);
  if (isRefresh && $('.main')) $('.main').scrollTop = scroll;
}

/* ── dashboard ── */
function totals() {
  const d = S.data, ev = S.ev;
  const g = d.guests;
  const pledged = d.pledges.reduce((s, r) => s + num(r.pledge), 0);
  const collected = d.pledges.reduce((s, r) => s + sumPayments(r), 0) ;
  const outstanding = d.pledges.reduce((s, r) => s + Math.max(0, num(r.pledge) - sumPayments(r)), 0);
  const kikaoCollected = 0; // meeting totals are informational only
  const spent = d.expenses.reduce((s, r) => s + num(r.spent), 0);
  const planned = d.expenses.reduce((s, r) => s + num(r.planned), 0);
  const vendorContract = d.vendors.filter((v) => v.status !== 'cancelled').reduce((s, r) => s + num(r.amount), 0);
  const vendorPaid = d.vendors.filter((v) => v.status !== 'cancelled').reduce((s, r) => s + sumPayments(r), 0);
  const today = todayStr();
  const openTasks = d.tasks.filter((x) => x.status !== 'done');
  return {
    cards: g.length, people: g.reduce((s, r) => s + (num(r.seats) || 1), 0),
    confirmedPeople: g.filter((r) => r.rsvp === 'confirmed').reduce((s, r) => s + (num(r.seats) || 1), 0),
    delivered: g.filter((r) => r.cardStatus === 'delivered').length,
    declined: g.filter((r) => r.rsvp === 'declined').length,
    pledged, collected: collected + kikaoCollected, outstanding, spent, planned,
    budget: num(ev.budgetTotal) || planned, target: num(ev.pledgeTarget) || pledged,
    vendorContract, vendorPaid, vendorBalance: Math.max(0, vendorContract - vendorPaid),
    openTasks: openTasks.length, overdue: openTasks.filter((x) => x.dueDate && x.dueDate < today).length,
    doneTasks: d.tasks.length - openTasks.length, contributors: d.pledges.length,
  };
}

function upcomingItems(daysAhead = 14) {
  const d = S.data, out = [], today = todayStr();
  const limit = new Date(); limit.setDate(limit.getDate() + daysAhead);
  const lim = `${limit.getFullYear()}-${String(limit.getMonth() + 1).padStart(2, '0')}-${String(limit.getDate()).padStart(2, '0')}`;
  const push = (date, kind, title, page, extra = '') => { if (date && date <= lim) out.push({ date, kind, title, page, extra, overdue: date < today }); };
  d.tasks.filter((x) => x.status !== 'done').forEach((x) => push(x.dueDate, 'task', x.title, 'tasks', x.assignee));
  d.vendors.filter((v) => v.status !== 'cancelled' && num(v.amount) - sumPayments(v) > 0).forEach((v) => push(v.dueDate, 'vendor', v.name, 'vendors', money(num(v.amount) - sumPayments(v))));
  d.pledges.filter((p) => num(p.pledge) - sumPayments(p) > 0).forEach((p) => push(p.dueDate, 'pledge', p.name, 'pledges', money(num(p.pledge) - sumPayments(p))));
  d.meetings.filter((m) => m.date >= today).forEach((m) => push(m.date, 'meeting', m.venue || t('meetings'), 'meetings', m.time || ''));
  d.reminders.filter((r) => r.done !== 'yes').forEach((r) => push(r.date, 'custom', r.title, 'reminders', r.time || ''));
  if (S.ev.date && S.ev.date >= today) push(S.ev.date, 'event', S.ev.name, 'programme', S.ev.time || '');
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
const KIND_IC = { task: 'check', vendor: 'store', pledge: 'coins', meeting: 'chat', custom: 'bell', event: 'calendar' };
function upcomingList(items) {
  if (!items.length) return `<p class="muted pad">${t('noUpcoming')}</p>`;
  return `<ul class="up-list">${items.map((i) => {
    const dd = daysUntil(i.date);
    const when = i.overdue ? `<span class="tag red">${t('overdue')}</span>` : dd === 0 ? `<span class="tag yellow">${t('today')}</span>` : `<span class="up-date">${fmtDate(i.date)}</span>`;
    return `<li><a href="#/e/${S.evId}/${i.page}"><span class="up-ic k-${i.kind}">${icon(KIND_IC[i.kind])}</span><span class="up-main"><span class="up-kind">${t('r_' + i.kind)}</span><span class="up-title">${esc(i.title)}</span></span><span class="up-right">${when}${i.extra ? `<small>${esc(i.extra)}</small>` : ''}</span></a></li>`;
  }).join('')}</ul>`;
}

function pageDashboard() {
  const ev = S.ev, T = totals();
  const d = daysUntil(ev.date);
  const couple = isCoupleType(ev.type) && (ev.brideName || ev.groomName) ? `${esc(ev.brideName || '')}${ev.brideName && ev.groomName ? ' <span class="amp">&</span> ' : ''}${esc(ev.groomName || '')}` : esc(ev.hosts || '');
  const acts = [...S.data.activity].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 12);
  const cash = T.collected - T.spent;
  return `
    <section class="hero">
      <div class="hero-main">
        <span class="hero-type">${esc(optLabel('eventType', ev.type))}</span>
        <h1>${esc(ev.name)}</h1>
        ${couple ? `<p class="hero-couple">${couple}</p>` : ''}
        <p class="hero-meta">${icon('calendar')} ${fmtDate(ev.date) || '—'}${ev.time ? ` · ${esc(ev.time)}` : ''}${ev.venue ? ` <span class="sep">·</span> ${icon('pin')} ${esc(ev.venue)}` : ''}</p>
      </div>
      <div class="hero-count">
        <span class="hc-num">${d === null ? '—' : d < 0 ? '✓' : d}</span>
        <span class="hc-label">${d === null ? '' : d < 0 ? t('eventPassed') : d === 0 ? t('today') : d === 1 ? t('dayToGo') : t('daysToGo')}</span>
      </div>
    </section>

    <section class="stats">
      <a class="stat-link" href="#/e/${S.evId}/guests">${statCard(t('guestCards'), T.cards, `${T.people} ${t('people')} · ${T.confirmedPeople} ${t('confirmed').toLowerCase()}`)}</a>
      <a class="stat-link" href="#/e/${S.evId}/pledges">${statCard(t('collected'), `<span title="${money(T.collected)}">${shortMoney(T.collected)}</span>`, `${bar(pct(T.collected, T.target), 'yellow')}<span>${pct(T.collected, T.target)}% ${t('ofTarget')} · ${shortMoney(T.target)}</span>`)}</a>
      <a class="stat-link" href="#/e/${S.evId}/budget">${statCard(t('spent'), `<span title="${money(T.spent)}">${shortMoney(T.spent)}</span>`, `${bar(pct(T.spent, T.budget), T.spent > T.budget && T.budget ? 'red' : '')}<span>${pct(T.spent, T.budget)}% ${t('ofBudget')} · ${shortMoney(T.budget)}</span>`)}</a>
      <a class="stat-link" href="#/e/${S.evId}/tasks">${statCard(t('openTasks'), T.openTasks, T.overdue ? `<span class="tag red">${T.overdue} ${t('overdue')}</span>` : `${T.doneTasks} ${t('ts_done').toLowerCase()}`)}</a>
    </section>

    <section class="dash-grid">
      <div class="card">
        <div class="card-head"><h2>${t('upcoming')}</h2><a href="#/e/${S.evId}/reminders" class="link">${t('viewAll')}</a></div>
        ${upcomingList(upcomingItems(14).slice(0, 8))}
      </div>
      <div class="card">
        <div class="card-head"><h2>${t('recentActivity')} <span class="live-dot"></span></h2></div>
        ${acts.length ? `<ul class="act-list">${acts.map((a) => `<li><span class="avatar sm">${esc((a.by || '?')[0].toUpperCase())}</span><span class="act-text"><span>${actText(a)}</span><small>${timeAgo(a.createdAt || Date.now())}</small></span></li>`).join('')}</ul>` : `<p class="muted pad">${t('noActivity')}</p>`}
      </div>
      <div class="card money-card">
        <div class="card-head"><h2>${t('cashOnHand')}</h2></div>
        <div class="cash ${cash < 0 ? 'neg' : ''}">${money(cash)}</div>
        <p class="muted small">${t('cashHelp')}</p>
        <dl class="kv">
          <div><dt>${t('pledged')}</dt><dd>${money(T.pledged)}</dd></div>
          <div><dt>${t('collected')}</dt><dd>${money(T.collected)}</dd></div>
          <div><dt>${t('outstanding')}</dt><dd>${money(T.outstanding)}</dd></div>
          <div><dt>${t('spent')}</dt><dd>${money(T.spent)}</dd></div>
          <div><dt>${t('vendorBalance')}</dt><dd>${money(T.vendorBalance)}</dd></div>
        </dl>
      </div>
      <div class="card">
        <div class="card-head"><h2>${t('guests')}</h2><a href="#/e/${S.evId}/guests" class="link">${t('viewAll')}</a></div>
        ${guestBreakdown()}
      </div>
    </section>`;
}
function guestBreakdown() {
  const g = S.data.guests; if (!g.length) return `<p class="muted pad">${t('nothingHere')}</p>`;
  const row = (label, n, total, tone) => `<div class="bd-row"><span>${label}</span><span class="bd-n">${n}</span>${bar(pct(n, total), tone)}</div>`;
  const tot = g.length;
  const by = (k, v) => g.filter((r) => r[k] === v).length;
  return `<div class="bd">
    ${row(t('rsvp_confirmed'), by('rsvp', 'confirmed'), tot, 'green')}
    ${row(t('rsvp_pending'), by('rsvp', 'pending') + g.filter((r) => !r.rsvp).length, tot, 'yellow')}
    ${row(t('rsvp_declined'), by('rsvp', 'declined'), tot, 'red')}
    ${row(t('cs_delivered'), by('cardStatus', 'delivered'), tot, '')}
  </div>`;
}

/* ── generic list pages ── */
const LIST_PAGES = {
  guests: {
    coll: 'guests',
    summary: () => {
      const T = totals();
      return `<div class="mini-stats">${statCard(t('guestCards'), T.cards)}${statCard(t('people'), T.people)}${statCard(t('confirmed'), T.confirmedPeople, '', 'green')}${statCard(t('cs_delivered'), T.delivered)}</div>`;
    },
  },
  pledges: {
    coll: 'pledges',
    summary: () => {
      const T = totals();
      return `<div class="mini-stats">${statCard(t('pledged'), money(T.pledged), `${T.contributors} ${t('contributorsN')}`)}${statCard(t('collected'), money(T.collected), `${bar(pct(T.collected, T.target), 'yellow')}<span>${pct(T.collected, T.target)}% ${t('ofTarget')}</span>`, 'blue')}${statCard(t('outstanding'), money(T.outstanding), '', T.outstanding ? 'warn' : '')}${statCard(t('pledgeTarget').replace(' (TSh)', ''), money(T.target))}</div>`;
    },
  },
  budget: {
    coll: 'expenses',
    summary: () => {
      const T = totals();
      const cats = {};
      S.data.expenses.forEach((r) => { const c = r.category || 'other'; cats[c] ??= { planned: 0, spent: 0 }; cats[c].planned += num(r.planned); cats[c].spent += num(r.spent); });
      const catRows = Object.entries(cats).sort((a, b) => b[1].spent + b[1].planned - (a[1].spent + a[1].planned));
      return `<div class="mini-stats">${statCard(t('budgetTotal').replace(' (TSh)', ''), money(T.budget))}${statCard(t('planned'), money(T.planned))}${statCard(t('spent'), money(T.spent), `${bar(pct(T.spent, T.budget), T.spent > T.budget && T.budget ? 'red' : '')}<span>${pct(T.spent, T.budget)}% ${t('ofBudget')}</span>`, T.spent > T.budget && T.budget ? 'warn' : 'blue')}${statCard(t('cashOnHand'), money(T.collected - T.spent), t('cashHelp'), T.collected - T.spent < 0 ? 'warn' : 'green')}</div>
      ${catRows.length ? `<div class="card cat-card"><div class="cat-grid">${catRows.map(([c, v]) => `<div class="cat-row"><div class="cat-name">${esc(optLabel('budgetCat', c))}</div><div class="cat-bar">${bar(pct(v.spent, Math.max(v.planned, v.spent)), v.planned && v.spent > v.planned ? 'red' : '')}</div><div class="cat-val">${shortMoney(v.spent)} <span class="muted">/ ${shortMoney(v.planned)}</span></div></div>`).join('')}</div><p class="muted small">${t('addToExpenses')}</p></div>` : ''}`;
    },
  },
  vendors: {
    coll: 'vendors',
    summary: () => {
      const T = totals();
      return `<div class="mini-stats">${statCard(t('contract'), money(T.vendorContract))}${statCard(t('paid'), money(T.vendorPaid), bar(pct(T.vendorPaid, T.vendorContract), 'yellow'), 'blue')}${statCard(t('balance'), money(T.vendorBalance), '', T.vendorBalance ? 'warn' : '')}${statCard(t('vendors'), S.data.vendors.length)}</div>`;
    },
  },
  tasks: {
    coll: 'tasks',
    summary: () => {
      const T = totals();
      return `<div class="mini-stats">${statCard(t('openTasks'), T.openTasks)}${statCard(t('overdue'), T.overdue, '', T.overdue ? 'warn' : '')}${statCard(t('ts_done'), T.doneTasks, bar(pct(T.doneTasks, S.data.tasks.length), 'green'), 'green')}</div>`;
    },
  },
  programme: { coll: 'programme', view: 'timeline' },
  meetings: { coll: 'meetings', view: 'cards' },
};

function pageList(p) {
  const def = LIST_PAGES[p], mod = MODULES[def.coll];
  S.ui[p] ??= { q: '', filters: {} };
  const ui = S.ui[p];
  const filterFields = mod.fields.filter((f) => f.filter);
  const extra = p === 'programme' ? `<button class="btn ghost" id="printBtn">${icon('print')} <span class="hide-sm">${t('printProgramme')}</span></button>` : '';
  const csvBtns = ['guests', 'pledges', 'budget', 'vendors', 'tasks'].includes(p)
    ? `<button class="btn ghost" id="importBtn" title="${t('importCsv')}">${icon('upload')} <span class="hide-sm">${t('importCsv')}</span></button><button class="btn ghost" id="exportBtn" title="${t('exportCsv')}">${icon('download')} <span class="hide-sm">${t('exportCsv')}</span></button>` : '';
  return `
    ${pageHead(t(p), p === 'programme' && S.ev.date ? `${fmtDate(S.ev.date)}${S.ev.venue ? ' · ' + esc(S.ev.venue) : ''}` : '', `${extra}${csvBtns}<button class="btn primary" id="addBtn">${icon('plus')} ${t('add')}</button>`)}
    <div id="summaryArea">${def.summary ? def.summary() : ''}</div>
    ${def.view ? '' : `<div class="toolbar">
      <label class="search">${icon('search')}<input id="searchInp" type="search" placeholder="${t('search')}" value="${esc(ui.q)}" aria-label="${t('search')}"></label>
      ${filterFields.map((f) => `<select class="filter" data-filter="${f.key}" aria-label="${esc(t(f.label))}"><option value="">${esc(t(f.label))}: ${t('all')}</option>${OPTIONS[f.options].map((o) => `<option value="${o}" ${ui.filters[f.key] === o ? 'selected' : ''}>${esc(optLabel(f.options, o))}</option>`).join('')}</select>`).join('')}
    </div>`}
    <div id="listArea"></div>
    <input type="file" id="csvFile" accept=".csv,text/csv" hidden>`;
}

function rowVal(r, f) { return f.computed ? f.computed(r) : r[f.key]; }
function cellHtml(r, f) {
  const v = rowVal(r, f);
  if (f.badge && f.type === 'select') return badge(f.options, v);
  if (f.type === 'select') return esc(optLabel(f.options, v));
  if (f.type === 'money') return `<span class="num">${num(v) ? money(v) : '—'}</span>`;
  if (f.type === 'date') {
    if (!v) return '—';
    const late = (f.key === 'dueDate') && v < todayStr() && r.status !== 'done' && r.done !== 'yes';
    return `<span class="${late ? 'late' : ''}">${fmtDate(v)}</span>`;
  }
  if (f.type === 'phone' && v) return `<a href="tel:${esc(String(v).replace(/\s/g, ''))}" class="tel">${esc(v)}</a>`;
  return v === '' || v === undefined || v === null ? '<span class="muted">—</span>' : esc(v);
}

function filteredRows(p) {
  const def = LIST_PAGES[p], mod = MODULES[def.coll], ui = S.ui[p] || { q: '', filters: {} };
  let rows = [...S.data[def.coll]].sort(mod.sort);
  const q = ui.q.trim().toLowerCase();
  if (q) rows = rows.filter((r) => mod.fields.some((f) => {
    const v = rowVal(r, f);
    const s = f.type === 'select' ? optLabel(f.options, v) : String(v ?? '');
    return s.toLowerCase().includes(q) || String(v ?? '').toLowerCase().includes(q);
  }));
  for (const [k, v] of Object.entries(ui.filters)) {
    if (!v) continue;
    const f = mod.fields.find((x) => x.key === k);
    rows = rows.filter((r) => (rowVal(r, f) || (f.options === 'yesno' ? 'no' : '')) === v);
  }
  return rows;
}

function rowActions(p, r) {
  const mod = MODULES[LIST_PAGES[p].coll];
  return `<div class="row-actions">
    ${mod.payments ? `<button class="btn sm yellow" data-pay="${r.id}">${icon('money')} <span class="hide-sm">${t('recordPayment')}</span></button>` : ''}
    ${p === 'tasks' && r.status !== 'done' ? `<button class="icon-btn" data-done="${r.id}" title="${t('markDone')}" aria-label="${t('markDone')}">${icon('check')}</button>` : ''}
    <button class="icon-btn" data-edit="${r.id}" title="${t('edit')}" aria-label="${t('edit')}">${icon('edit')}</button>
    <button class="icon-btn danger" data-del="${r.id}" title="${t('delete')}" aria-label="${t('delete')}">${icon('trash')}</button>
  </div>`;
}

function drawList(p) {
  const area = $('#listArea'); if (!area) return;
  const def = LIST_PAGES[p], mod = MODULES[def.coll];
  const all = S.data[def.coll];
  if (!S.loaded[def.coll] && store.mode === 'live') { area.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`; return; }
  if (!all.length) { area.innerHTML = empty(mod.icon, t('nothingHere'), t('nothingHelp'), `<button class="btn primary" data-addfirst>${icon('plus')} ${t('add')}</button>`); $('[data-addfirst]', area)?.addEventListener('click', () => editRow(p)); return; }
  const rows = filteredRows(p);

  if (def.view === 'timeline') {
    area.innerHTML = `<ol class="timeline">${rows.map((r) => `
      <li><div class="tl-time">${esc(r.start || '')}${r.end ? `<small>– ${esc(r.end)}</small>` : ''}</div>
      <div class="tl-card"><div class="tl-main"><h3>${esc(r.activity)}</h3>
      <p class="muted">${r.responsible ? `${icon('users')} ${esc(r.responsible)}` : ''}${r.location ? ` ${icon('pin')} ${esc(r.location)}` : ''}</p>
      ${r.notes ? `<p class="tl-notes">${esc(r.notes)}</p>` : ''}</div>${rowActions(p, r)}</div></li>`).join('')}</ol>`;
  } else if (def.view === 'cards') {
    area.innerHTML = `<div class="meet-list">${rows.map((r) => `
      <article class="card meet">
        <div class="meet-head"><div class="meet-date"><b>${r.date ? new Date(r.date + 'T00:00').getDate() : '—'}</b><span>${r.date ? new Date(r.date + 'T00:00').toLocaleDateString(getLang() === 'sw' ? 'sw-TZ' : 'en-GB', { month: 'short', year: 'numeric' }) : ''}</span></div>
        <div class="meet-info"><h3>${esc(r.venue || t('meetings'))}</h3><p class="muted">${r.time ? `${icon('clock')} ${esc(r.time)}` : ''} ${num(r.attendance) ? ` · ${icon('users')} ${num(r.attendance)}` : ''} ${num(r.collected) ? ` · ${icon('coins')} ${money(r.collected)}` : ''}</p></div>
        ${rowActions(p, r)}</div>
        ${r.agenda ? `<div class="meet-sec"><h4>${t('agenda')}</h4><p>${esc(r.agenda)}</p></div>` : ''}
        ${r.minutes ? `<div class="meet-sec"><h4>${t('minutes')}</h4><p>${esc(r.minutes)}</p></div>` : ''}
      </article>`).join('')}</div>`;
  } else {
    const cols = mod.fields.filter((f) => f.col);
    area.innerHTML = rows.length ? `
      <p class="count muted small">${t('showing', { n: rows.length })} ${rows.length !== all.length ? `${t('of')} ${all.length}` : ''}</p>
      <div class="table-wrap"><table class="table">
        <thead><tr>${cols.map((f) => `<th class="${f.type === 'money' ? 'r' : ''}">${esc(t(f.label))}</th>`).join('')}<th class="r"><span class="sr">${t('actions')}</span></th></tr></thead>
        <tbody>${rows.map((r) => `<tr class="${p === 'tasks' && r.status === 'done' ? 'is-done' : ''}">${cols.map((f, i) => `<td data-label="${esc(t(f.label))}" class="${i === 0 ? 'primary-cell' : ''} ${f.type === 'money' ? 'r' : ''}">${i === 0 ? `<button class="cell-link" data-edit="${r.id}">${cellHtml(r, f)}</button>` : cellHtml(r, f)}</td>`).join('')}<td class="r act-cell">${rowActions(p, r)}</td></tr>`).join('')}</tbody>
      </table></div>` : `<div class="empty sm"><p>${t('noResults')}</p></div>`;
  }
  bindRowActions(p);
}

function bindRowActions(p) {
  const coll = LIST_PAGES[p].coll, mod = MODULES[coll];
  const find = (id) => S.data[coll].find((r) => r.id === id);
  $$('[data-edit]').forEach((b) => b.addEventListener('click', () => editRow(p, find(b.dataset.edit))));
  $$('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    const r = find(b.dataset.del); if (!r) return;
    if (!(await confirmBox(t('confirmDelete')))) return;
    await store.remove(S.evId, coll, r.id);
    // remove linked vendor-payment expenses
    if (coll === 'vendors') for (const ex of S.data.expenses.filter((x) => x.vendorId === r.id)) await store.remove(S.evId, 'expenses', ex.id);
    logAct('deleted', coll, r[mod.titleKey]);
    toast(t('deleted'));
  }));
  $$('[data-done]').forEach((b) => b.addEventListener('click', async () => {
    const r = find(b.dataset.done); if (!r) return;
    await store.update(S.evId, coll, r.id, { status: 'done' });
    logAct('updated', coll, r.title);
  }));
  $$('[data-pay]').forEach((b) => b.addEventListener('click', () => paymentModal(coll, find(b.dataset.pay))));
}

function editRow(p, row) {
  const coll = LIST_PAGES[p].coll, mod = MODULES[coll];
  const fields = mod.fields.filter((f) => !f.computed);
  openModal({
    title: `${row ? t('edit') : t('add')}: ${t(p === 'budget' ? 'budget' : p)}`, wide: fields.length > 5,
    body: `<div class="form-grid">${fields.map((f) => fieldHtml(f, row?.[f.key])).join('')}</div>`,
    onOpen: (w) => {
      if (coll !== 'guests') return;
      const ct = $('#f_cardType', w), seats = $('#f_seats', w);
      ct?.addEventListener('change', () => { seats.value = ct.value === 'double' ? 2 : ct.value === 'single' ? 1 : seats.value; });
    },
    onSubmit: async (form) => {
      const data = readForm(form, fields);
      if (row) { await store.update(S.evId, coll, row.id, data); logAct('updated', coll, data[mod.titleKey] ?? row[mod.titleKey]); }
      else { await store.add(S.evId, coll, coll === 'vendors' || coll === 'pledges' ? { ...data, payments: [] } : data); logAct('added', coll, data[mod.titleKey]); }
      toast(t('saved'));
    },
  });
}

function paymentModal(coll, row) {
  if (!row) return;
  const total = coll === 'pledges' ? num(row.pledge) : num(row.amount);
  const paid = sumPayments(row);
  const pays = [...(row.payments || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const body = `
    <div class="pay-summary"><div><span>${coll === 'pledges' ? t('pledge') : t('contract')}</span><b>${money(total)}</b></div><div><span>${t('paid')}</span><b>${money(paid)}</b></div><div><span>${t('balance')}</span><b class="${total - paid > 0 ? 'warn-t' : 'ok-t'}">${money(Math.max(0, total - paid))}</b></div></div>
    <div class="form-grid">
      ${fieldHtml({ key: 'amount', label: 'amount', type: 'money', required: true }, total - paid > 0 ? total - paid : '')}
      ${fieldHtml({ key: 'date', label: 'date', type: 'date', required: true }, todayStr())}
      ${fieldHtml({ key: 'method', label: 'method', type: 'select', options: 'method', required: true }, 'mpesa')}
      ${fieldHtml({ key: 'receivedBy', label: coll === 'pledges' ? 'receivedBy' : 'paidBy', type: 'member' }, S.user.name)}
    </div>
    <h3 class="pay-h">${t('payments')}</h3>
    ${pays.length ? `<ul class="pay-list">${pays.map((p) => `<li><span><b>${money(p.amount)}</b> · ${esc(optLabel('method', p.method))}<small>${fmtDate(p.date)}${p.receivedBy ? ' · ' + esc(p.receivedBy) : ''}</small></span><button type="button" class="icon-btn danger" data-delpay="${esc(p.id)}" aria-label="${t('delete')}">${icon('trash')}</button></li>`).join('')}</ul>` : `<p class="muted">${t('noPayments')}</p>`}`;
  openModal({
    title: `${t('recordPayment')}: ${row.name}`, body, submitLabel: t('recordPayment'),
    onOpen: (w, close) => {
      $$('[data-delpay]', w).forEach((b) => b.addEventListener('click', async () => {
        if (!(await confirmBox(t('confirmDelete')))) return;
        const pid = b.dataset.delpay;
        await store.update(S.evId, coll, row.id, { payments: (row.payments || []).filter((p) => p.id !== pid) });
        const linked = S.data.expenses.find((x) => x.paymentId === pid);
        if (linked) await store.remove(S.evId, 'expenses', linked.id);
        close(); toast(t('deleted'));
      }));
    },
    onSubmit: async (form) => {
      const d = Object.fromEntries(new FormData(form));
      const pay = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), amount: num(d.amount), date: d.date, method: d.method, receivedBy: (d.receivedBy || '').trim() };
      if (pay.amount <= 0) { $('#f_amount', form).closest('.field').classList.add('invalid'); return false; }
      await store.update(S.evId, coll, row.id, { payments: [...(row.payments || []), pay] });
      if (coll === 'vendors') {
        await store.add(S.evId, 'expenses', { item: row.name, category: row.service || 'other', planned: 0, spent: pay.amount, paidBy: pay.receivedBy, date: pay.date, notes: optLabel('method', pay.method), vendorId: row.id, paymentId: pay.id });
      }
      logAct('paid', coll, row.name, pay.amount);
      toast(t('saved'));
    },
  });
}

/* ── CSV ── */
function csvEscape(v) { const s = String(v ?? ''); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function exportCsv(p) {
  const coll = LIST_PAGES[p].coll, mod = MODULES[coll];
  const fields = mod.fields;
  const rows = filteredRows(p);
  const lines = [fields.map((f) => csvEscape(t(f.label))).join(',')];
  rows.forEach((r) => lines.push(fields.map((f) => {
    const v = rowVal(r, f);
    return csvEscape(f.type === 'select' ? optLabel(f.options, v) : v);
  }).join(',')));
  download(`${slug(S.ev.name)}-${slug(t(p))}.csv`, '﻿' + lines.join('\n'), 'text/csv');
}
const slug = (s) => String(s || 'smartplanner').toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
function download(name, content, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}
async function importCsv(p, file) {
  const coll = LIST_PAGES[p].coll, mod = MODULES[coll];
  const rows = parseCsv(await file.text());
  if (rows.length < 2) { toast(t('genericError'), 'err'); return; }
  const norm = (s) => String(s || '').trim().toLowerCase();
  const head = rows[0].map(norm);
  const map = mod.fields.filter((f) => !f.computed).map((f) => {
    const names = [f.key, ...tAll(f.label)].map(norm);
    return { f, idx: head.findIndex((h) => names.includes(h)) };
  }).filter((m) => m.idx >= 0);
  if (!map.length) { toast(t('genericError'), 'err'); return; }
  let n = 0;
  for (const r of rows.slice(1)) {
    const data = {};
    for (const { f, idx } of map) {
      let v = (r[idx] ?? '').trim();
      if (f.type === 'money' || f.type === 'number') v = Number(v.replace(/[^\d.-]/g, '')) || 0;
      if (f.type === 'select' && v) {
        const opt = OPTIONS[f.options].find((o) => norm(o) === norm(v) || tAll((OPT_PREFIX[f.options] ?? '') + o).map(norm).includes(norm(v)));
        v = opt || '';
      }
      data[f.key] = v;
    }
    const first = mod.fields.find((f) => f.required);
    if (first && !data[first.key]) continue;
    for (const f of mod.fields) if (f.default !== undefined && !data[f.key]) data[f.key] = f.default;
    if (mod.payments) data.payments = [];
    await store.add(S.evId, coll, data); n++;
  }
  logAct('added', coll, `${n} × CSV`);
  toast(t('importDone', { n }));
}

/* ── reminders ── */
function pageReminders() {
  const auto = upcomingItems(60).filter((i) => i.kind !== 'custom');
  const custom = [...S.data.reminders].sort(MODULES.reminders.sort);
  return `
    ${pageHead(t('reminders'), '', `<button class="btn primary" id="addRem">${icon('plus')} ${t('add')}</button>`)}
    <div class="two-col">
      <div class="card"><div class="card-head"><h2>${t('myReminders')}</h2></div>
        ${custom.length ? `<ul class="rem-list">${custom.map((r) => {
          const late = r.done !== 'yes' && r.date < todayStr();
          return `<li class="${r.done === 'yes' ? 'is-done' : ''}">
            <button class="check-btn ${r.done === 'yes' ? 'on' : ''}" data-toggle="${r.id}" aria-label="${t('done')}">${icon('check')}</button>
            <div class="rem-main"><b>${esc(r.title)}</b><small class="${late ? 'late' : ''}">${fmtDate(r.date)}${r.time ? ' · ' + esc(r.time) : ''}${late ? ' · ' + t('overdue') : ''}</small>${r.notes ? `<p>${esc(r.notes)}</p>` : ''}</div>
            <div class="row-actions"><button class="icon-btn" data-redit="${r.id}" aria-label="${t('edit')}">${icon('edit')}</button><button class="icon-btn danger" data-rdel="${r.id}" aria-label="${t('delete')}">${icon('trash')}</button></div></li>`;
        }).join('')}</ul>` : `<p class="muted pad">${t('nothingHelp')}</p>`}
      </div>
      <div class="card"><div class="card-head"><h2>${t('autoReminders')}</h2></div>${upcomingList(auto)}</div>
    </div>`;
}

/* ── committee ── */
function pageCommittee() {
  const ev = S.ev, isOwner = ev.ownerId === S.user.uid;
  const myRole = ev.memberInfo?.[S.user.uid]?.role;
  const canManage = isOwner || myRole === 'admin';
  const members = Object.entries(ev.memberInfo || {}).filter(([id]) => (ev.members || []).includes(id));
  return `
    ${pageHead(t('committee'), `${members.length} ${t('members')}`)}
    <div class="invite card">
      <div><h2>${t('inviteTitle')}</h2><p class="muted">${t('inviteHelp')}</p></div>
      <div class="invite-code"><span class="code">${esc(ev.joinCode || '')}</span><button class="btn yellow" id="copyCode">${icon('copy')} ${t('copyCode')}</button></div>
    </div>
    <div class="card"><ul class="member-list">${members.map(([id, m]) => `
      <li><span class="avatar">${esc((m.name || '?')[0].toUpperCase())}</span>
      <div class="m-main"><b>${esc(m.name)}${id === S.user.uid ? ` <span class="muted">(${t('you')})</span>` : ''}</b><small>${esc(m.email || '')}</small></div>
      <div class="m-pos">${canManage ? `<input class="pos-input" data-pos="${id}" value="${esc(m.title || '')}" placeholder="${t('positionPh')}" aria-label="${t('position')}">` : `<span>${esc(m.title || '')}</span>`}</div>
      <div class="m-role">${isOwner && id !== ev.ownerId ? `<select data-role="${id}" aria-label="${t('role')}">${['admin', 'member'].map((r) => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}</select>` : `<span class="badge b-role-${m.role}">${t('role_' + (m.role || 'member'))}</span>`}</div>
      ${canManage && id !== ev.ownerId && id !== S.user.uid ? `<button class="icon-btn danger" data-remove="${id}" aria-label="${t('removeMember')}">${icon('trash')}</button>` : '<span class="spacer"></span>'}
      </li>`).join('')}</ul></div>`;
}

/* ── settings ── */
function pageSettings() {
  const ev = S.ev, isOwner = ev.ownerId === S.user.uid;
  return `
    ${pageHead(t('settings'))}
    <form class="card settings-form" id="evForm" novalidate>${eventFormBody(ev)}<div class="form-actions"><button class="btn primary" type="submit">${t('saveChanges')}</button></div></form>
    <div class="card"><div class="card-head"><h2>${t('backup')}</h2></div><p class="muted">${t('backupHelp')}</p><button class="btn ghost" id="backupBtn">${icon('download')} ${t('downloadBackup')}</button></div>
    ${isOwner ? `<div class="card danger-zone"><div class="card-head"><h2>${t('dangerZone')}</h2></div><button class="btn danger" id="delEvent">${icon('trash')} ${t('deleteEvent')}</button></div>` : ''}`;
}

/* ───────────────────────── page bindings ───────────────────────── */
function bindPage(p) {
  if (LIST_PAGES[p]) {
    drawList(p);
    $('#addBtn')?.addEventListener('click', () => editRow(p));
    const ui = S.ui[p];
    $('#searchInp')?.addEventListener('input', (e) => { ui.q = e.target.value; drawList(p); });
    $$('[data-filter]').forEach((s) => s.addEventListener('change', () => { ui.filters[s.dataset.filter] = s.value; drawList(p); }));
    $('#exportBtn')?.addEventListener('click', () => exportCsv(p));
    $('#importBtn')?.addEventListener('click', () => $('#csvFile').click());
    $('#csvFile')?.addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) await importCsv(p, f).catch(() => toast(t('genericError'), 'err')); e.target.value = ''; });
    $('#printBtn')?.addEventListener('click', () => window.print());
  }
  if (p === 'reminders') {
    const mod = MODULES.reminders, find = (id) => S.data.reminders.find((r) => r.id === id);
    const edit = (row) => openModal({
      title: `${row ? t('edit') : t('add')}: ${t('reminder')}`,
      body: `<div class="form-grid">${mod.fields.map((f) => fieldHtml(f, row?.[f.key])).join('')}</div>`,
      onSubmit: async (form) => {
        const data = readForm(form, mod.fields);
        if (row) await store.update(S.evId, 'reminders', row.id, data); else await store.add(S.evId, 'reminders', data);
        logAct(row ? 'updated' : 'added', 'reminders', data.title); toast(t('saved'));
      },
    });
    $('#addRem').addEventListener('click', () => edit());
    $$('[data-redit]').forEach((b) => b.addEventListener('click', () => edit(find(b.dataset.redit))));
    $$('[data-rdel]').forEach((b) => b.addEventListener('click', async () => { const r = find(b.dataset.rdel); if (await confirmBox(t('confirmDelete'))) { await store.remove(S.evId, 'reminders', r.id); logAct('deleted', 'reminders', r.title); } }));
    $$('[data-toggle]').forEach((b) => b.addEventListener('click', async () => { const r = find(b.dataset.toggle); await store.update(S.evId, 'reminders', r.id, { done: r.done === 'yes' ? 'no' : 'yes' }); }));
  }
  if (p === 'committee') {
    $('#copyCode')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(S.ev.joinCode); toast(t('copied')); } catch { toast(S.ev.joinCode); } });
    $$('[data-pos]').forEach((inp) => inp.addEventListener('change', () => store.updateEvent(S.evId, { [`memberInfo.${inp.dataset.pos}.title`]: inp.value.trim() }).then(() => toast(t('saved')))));
    $$('[data-role]').forEach((sel) => sel.addEventListener('change', () => store.updateEvent(S.evId, { [`memberInfo.${sel.dataset.role}.role`]: sel.value }).then(() => toast(t('saved')))));
    $$('[data-remove]').forEach((b) => b.addEventListener('click', async () => {
      if (!(await confirmBox(t('confirmDelete'), t('removeMember')))) return;
      const id = b.dataset.remove;
      const info = { ...S.ev.memberInfo }; delete info[id];
      await store.updateEvent(S.evId, { members: S.ev.members.filter((m) => m !== id), memberInfo: info });
    }));
  }
  if (p === 'settings') {
    bindEventForm($('#evForm'));
    $('#evForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('#f_name', e.target);
      if (!name.value.trim()) { name.closest('.field').classList.add('invalid'); name.focus(); return; }
      await store.updateEvent(S.evId, readForm(e.target, EVENT_FIELDS));
      toast(t('saved'));
    });
    $('#backupBtn').addEventListener('click', () => {
      const data = { event: S.ev, exportedAt: new Date().toISOString(), ...Object.fromEntries(COLLECTIONS.map((c) => [c, S.data[c]])) };
      download(`${slug(S.ev.name)}-backup-${todayStr()}.json`, JSON.stringify(data, null, 2), 'application/json');
    });
    $('#delEvent')?.addEventListener('click', () => openModal({
      title: t('deleteEvent'), danger: true, submitLabel: t('deleteEvent'),
      body: `<p class="confirm-text">${t('deleteEventConfirm')}</p><p><b>${esc(S.ev.name)}</b></p><div class="field"><input name="confirm" autocomplete="off" required aria-label="${t('eventName')}"><small class="err">${t('required')}</small></div>`,
      onSubmit: async (form) => {
        if (new FormData(form).get('confirm').trim() !== S.ev.name.trim()) { $('input', form).closest('.field').classList.add('invalid'); return false; }
        const id = S.evId; leaveEvent(); await store.deleteEvent(id); location.hash = '#/';
      },
    }));
  }
}

/* ───────────────────────── router ───────────────────────── */
function route() {
  if (!S.user) { leaveEvent(); renderAuth(S.authMode || 'signin'); return; }
  const m = location.hash.match(/^#\/e\/([^/]+)\/?([\w-]*)/);
  if (m) {
    S.page = m[2] || 'dashboard';
    if (S.evId !== m[1]) { app.innerHTML = `<div class="loading-screen">${LOGO}</div>`; enterEvent(m[1]); }
    else renderEventPage();
    window.scrollTo(0, 0);
  } else {
    leaveEvent();
    renderEvents();
  }
}
window.addEventListener('hashchange', route);

/* ───────────────────────── start ───────────────────────── */
(async function start() {
  app.innerHTML = `<div class="loading-screen">${LOGO}</div>`;
  try { await store.init(); } catch (e) { console.error(e); app.innerHTML = `<div class="loading-screen err"><p>${t('genericError')}</p></div>`; return; }
  store.onRecovery?.(() => openModal({
    title: t('setNewPassword'), submitLabel: t('save'),
    body: `<div class="field"><label for="np">${t('newPassword')}</label><input id="np" name="pw" type="password" minlength="6" autocomplete="new-password" required><small class="err">${t('auth/weak-password')}</small></div>`,
    onSubmit: async (form) => {
      const pw = new FormData(form).get('pw');
      if (pw.length < 6) { $('#np', form).closest('.field').classList.add('invalid'); return false; }
      await store.updatePassword(pw); toast(t('passwordUpdated'));
    },
  }));
  store.onAuth((user) => {
    const was = S.user?.uid;
    S.user = user;
    S.evListSub?.(); S.evListSub = null;
    if (user) {
      S.eventsLoaded = false;
      S.evListSub = store.watchMyEvents((evs) => { S.events = evs; S.eventsLoaded = true; if (!location.hash.startsWith('#/e/')) renderEvents(); });
      if (was !== user.uid) route();
    } else route();
  });
})();
