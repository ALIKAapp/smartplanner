// SmartPlanner data layer.
// Two interchangeable back ends with the same methods:
//   LocalStore    – demo mode, saved in this browser (localStorage)
//   SupabaseStore – shared live database (Supabase Auth + Postgres + Realtime)

import { supabaseConfig } from './config.js';

export const COLLECTIONS = ['guests', 'pledges', 'expenses', 'vendors', 'tasks', 'programme', 'meetings', 'reminders', 'activity'];

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
export const makeJoinCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
};

/* ───────────────────────── Demo (local) store ───────────────────────── */
class LocalStore {
  constructor() {
    this.mode = 'demo';
    this.KEY = 'smartplanner_demo_v1';
    this.listeners = new Set();
    this.user = null;
    window.addEventListener('storage', (e) => { if (e.key === this.KEY) this._emit(); });
  }
  _db() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || this._empty(); } catch { return this._empty(); }
  }
  _empty() { return { users: {}, events: {}, data: {}, session: null }; }
  _save(db) { localStorage.setItem(this.KEY, JSON.stringify(db)); this._emit(); }
  _emit() { this.listeners.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); }
  _listen(fn) { this.listeners.add(fn); fn(); return () => this.listeners.delete(fn); }

  async init() {}
  onAuth(cb) {
    const db = this._db();
    const s = db.session && db.users[db.session];
    this.user = s ? { uid: s.uid, name: s.name, email: s.email } : null;
    this._authCb = cb;
    cb(this.user);
  }
  async signUp(name, email, password) {
    const db = this._db();
    email = email.trim().toLowerCase();
    if (Object.values(db.users).some((u) => u.email === email)) throw new Error('auth/email-already-in-use');
    const u = { uid: uid(), name, email, password };
    db.users[u.uid] = u; db.session = u.uid; this._save(db);
    this.user = { uid: u.uid, name, email }; this._authCb?.(this.user);
  }
  async signIn(email, password) {
    const db = this._db();
    email = email.trim().toLowerCase();
    const u = Object.values(db.users).find((x) => x.email === email && x.password === password);
    if (!u) throw new Error('auth/invalid-credential');
    db.session = u.uid; this._save(db);
    this.user = { uid: u.uid, name: u.name, email: u.email }; this._authCb?.(this.user);
  }
  async resetPassword() { throw new Error('demo/no-reset'); }
  async signOut() { const db = this._db(); db.session = null; this._save(db); this.user = null; this._authCb?.(null); }

  watchMyEvents(cb) {
    return this._listen(() => {
      const db = this._db();
      cb(Object.values(db.events).filter((e) => e.members.includes(this.user?.uid)));
    });
  }
  async createEvent(data) {
    const db = this._db();
    const id = uid();
    const code = makeJoinCode();
    db.events[id] = {
      ...data, id, ownerId: this.user.uid, members: [this.user.uid], joinCode: code,
      memberInfo: { [this.user.uid]: { name: this.user.name, email: this.user.email, role: 'owner', title: '' } },
      createdAt: Date.now(),
    };
    db.data[id] = {};
    this._save(db);
    return id;
  }
  async updateEvent(id, patch) {
    const db = this._db();
    if (!db.events[id]) return;
    const ev = db.events[id];
    for (const [k, v] of Object.entries(patch)) {
      // supports Firestore-style "a.b.c" paths
      const parts = k.split('.');
      let o = ev;
      for (let i = 0; i < parts.length - 1; i++) { o[parts[i]] ??= {}; o = o[parts[i]]; }
      o[parts.at(-1)] = v;
    }
    this._save(db);
  }
  async deleteEvent(id) { const db = this._db(); delete db.events[id]; delete db.data[id]; this._save(db); }
  async joinEvent(code) {
    const db = this._db();
    const ev = Object.values(db.events).find((e) => e.joinCode === code.trim().toUpperCase());
    if (!ev) throw new Error('join/not-found');
    if (!ev.members.includes(this.user.uid)) {
      ev.members.push(this.user.uid);
      ev.memberInfo[this.user.uid] = { name: this.user.name, email: this.user.email, role: 'member', title: '' };
      this._save(db);
    }
    return ev.id;
  }
  watchEvent(id, cb) { return this._listen(() => cb(this._db().events[id] || null)); }
  watchColl(eventId, coll, cb) {
    return this._listen(() => {
      const d = this._db().data[eventId] || {};
      cb(Object.values(d[coll] || {}));
    });
  }
  async getColl(eventId, coll) { const d = this._db().data[eventId] || {}; return Object.values(d[coll] || {}); }
  async add(eventId, coll, data) {
    const db = this._db();
    db.data[eventId] ??= {};
    db.data[eventId][coll] ??= {};
    const id = uid();
    db.data[eventId][coll][id] = { ...data, id, createdAt: Date.now(), createdBy: this.user?.name || '' };
    this._save(db);
    return id;
  }
  async update(eventId, coll, id, patch) {
    const db = this._db();
    const c = db.data[eventId]?.[coll];
    if (!c || !c[id]) return;
    c[id] = { ...c[id], ...patch, updatedAt: Date.now() };
    this._save(db);
  }
  async remove(eventId, coll, id) {
    const db = this._db();
    delete db.data[eventId]?.[coll]?.[id];
    this._save(db);
  }
}


/* ───────────────────────── Supabase store ───────────────────────── */
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const authCode = (err) => {
  const m = String(err?.message || err || '').toLowerCase();
  if (m.includes('invalid login')) return 'auth/invalid-credential';
  if (m.includes('already registered') || m.includes('already been registered')) return 'auth/email-already-in-use';
  if (m.includes('password should be') || m.includes('weak')) return 'auth/weak-password';
  if (m.includes('rate limit') || m.includes('too many')) return 'auth/too-many-requests';
  if (m.includes('not confirmed')) return 'auth/check-email';
  if (m.includes('invalid') && m.includes('email')) return 'auth/invalid-email';
  if (m.includes('join/not-found')) return 'join/not-found';
  return m || 'genericError';
};
const fail = (err) => { const e = new Error(authCode(err)); e.code = authCode(err); throw e; };

class SupabaseStore {
  constructor(cfg) { this.mode = 'live'; this.cfg = cfg; this.user = null; this.itemCache = {}; }

  async init() {
    const { createClient } = await import(SUPABASE_JS);
    this.sb = createClient(this.cfg.url, this.cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  }
  _toUser(u) { return u ? { uid: u.id, name: u.user_metadata?.name || u.email.split('@')[0], email: u.email } : null; }
  onAuth(cb) {
    this.sb.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') this._recoveryCb?.();
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') { this.user = this._toUser(session?.user); return; }
      const next = this._toUser(session?.user);
      if (event !== 'INITIAL_SESSION' && next?.uid === this.user?.uid) return;
      this.user = next;
      setTimeout(() => cb(this.user), 0);
    });
  }
  onRecovery(cb) { this._recoveryCb = cb; }
  async signUp(name, email, password) {
    const { data, error } = await this.sb.auth.signUp({
      email: email.trim(), password,
      options: { data: { name }, emailRedirectTo: location.origin + location.pathname },
    });
    if (error) fail(error);
    if (!data.session) fail('not confirmed');
  }
  async signIn(email, password) {
    const { error } = await this.sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) fail(error);
  }
  async resetPassword(email) {
    const { error } = await this.sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + location.pathname });
    if (error) fail(error);
  }
  async updatePassword(password) {
    const { error } = await this.sb.auth.updateUser({ password });
    if (error) fail(error);
  }
  async signOut() { await this.sb.auth.signOut(); }

  _toEvent(row) {
    const members = row.event_members || [];
    return {
      ...(row.data || {}), id: row.id, ownerId: row.owner_id, joinCode: row.join_code,
      createdAt: Date.parse(row.created_at),
      members: members.map((m) => m.user_id),
      memberInfo: Object.fromEntries(members.map((m) => [m.user_id, { name: m.name, email: m.email, role: m.role, title: m.title || '' }])),
    };
  }
  _toItem(row) { return { ...(row.data || {}), id: row.id, createdAt: (row.data && row.data.createdAt) || Date.parse(row.created_at), createdBy: row.created_by || '' }; }
  _debounce(fn, ms = 150) { let tm; return () => { clearTimeout(tm); tm = setTimeout(fn, ms); }; }

  watchMyEvents(cb) {
    let alive = true;
    const load = async () => {
      const { data, error } = await this.sb.from('events').select('*, event_members(*)').order('created_at');
      if (!alive) return;
      if (error) { console.error(error); cb([]); return; }
      cb(data.map((r) => this._toEvent(r)));
    };
    const reload = this._debounce(load);
    const ch = this.sb.channel('my-events-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'event_members', filter: `user_id=eq.${this.user.uid}` }, reload)
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'event_members' }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, reload)
      .subscribe((status) => { if (status === 'SUBSCRIBED') load(); });
    load();
    return () => { alive = false; this.sb.removeChannel(ch); };
  }
  async createEvent(data) {
    const { data: id, error } = await this.sb.rpc('sp_create_event', { p_data: data });
    if (error) fail(error);
    return id;
  }
  async updateEvent(id, patch) {
    const plain = {};
    for (const [k, v] of Object.entries(patch)) {
      const m = k.match(/^memberInfo\.([^.]+)\.(title|role)$/);
      if (m) {
        const { error } = await this.sb.from('event_members').update({ [m[2]]: v }).eq('event_id', id).eq('user_id', m[1]);
        if (error) fail(error);
      } else if (k === 'members') {
        const { data: cur } = await this.sb.from('event_members').select('user_id').eq('event_id', id);
        const gone = (cur || []).map((r) => r.user_id).filter((u) => !v.includes(u));
        if (gone.length) {
          const { error } = await this.sb.from('event_members').delete().eq('event_id', id).in('user_id', gone);
          if (error) fail(error);
        }
      } else if (k !== 'memberInfo') plain[k] = v;
    }
    if (Object.keys(plain).length) {
      const { error } = await this.sb.rpc('sp_patch_event', { p_id: id, p_patch: plain });
      if (error) fail(error);
    }
  }
  async deleteEvent(id) {
    const { error } = await this.sb.from('events').delete().eq('id', id);
    if (error) fail(error);
  }
  async joinEvent(code) {
    const { data, error } = await this.sb.rpc('sp_join_event', { p_code: code });
    if (error) fail(error);
    return data;
  }
  watchEvent(id, cb) {
    let alive = true;
    const load = async () => {
      const { data, error } = await this.sb.from('events').select('*, event_members(*)').eq('id', id).maybeSingle();
      if (!alive) return;
      if (error) console.error(error);
      cb(data ? this._toEvent(data) : null);
    };
    const reload = this._debounce(load);
    const ch = this.sb.channel('event-' + id + '-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events', filter: `id=eq.${id}` }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'event_members', filter: `event_id=eq.${id}` }, reload)
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'event_members' }, reload)
      .subscribe((status) => { if (status === 'SUBSCRIBED') reload(); });
    load();
    return () => { alive = false; this.sb.removeChannel(ch); };
  }

  // All lists of one event share a single cache + live channel.
  _itemsFor(eventId) {
    let c = this.itemCache[eventId];
    if (c) return c;
    c = this.itemCache[eventId] = { rows: new Map(), cbs: new Map(), loaded: false };
    const notify = (colls) => {
      for (const [coll, set] of c.cbs) {
        if (colls && !colls.has(coll)) continue;
        const list = [...c.rows.values()].filter((r) => r.coll === coll).map((r) => this._toItem(r));
        set.forEach((fn) => fn(list));
      }
    };
    c.notify = notify;
    c.load = async () => {
      const all = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await this.sb.from('items').select('*').eq('event_id', eventId).order('created_at').range(from, from + 999);
        if (error) { console.error(error); break; }
        all.push(...data);
        if (data.length < 1000) break;
      }
      c.rows = new Map(all.map((r) => [r.id, r]));
      c.loaded = true;
      notify();
    };
    c.channel = this.sb.channel('items-' + eventId + '-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'items', filter: `event_id=eq.${eventId}` }, (p) => { c.rows.set(p.new.id, p.new); notify(new Set([p.new.coll])); })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'items', filter: `event_id=eq.${eventId}` }, (p) => { c.rows.set(p.new.id, p.new); notify(new Set([p.new.coll])); })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'items' }, (p) => {
        const old = c.rows.get(p.old?.id); if (!old) return;
        c.rows.delete(old.id); notify(new Set([old.coll]));
      })
      .subscribe((status) => { if (status === 'SUBSCRIBED' && c.loaded) c.load(); });
    c.load();
    return c;
  }
  watchColl(eventId, coll, cb) {
    const c = this._itemsFor(eventId);
    if (!c.cbs.has(coll)) c.cbs.set(coll, new Set());
    c.cbs.get(coll).add(cb);
    if (c.loaded) c.notify(new Set([coll]));
    return () => {
      c.cbs.get(coll)?.delete(cb);
      if ([...c.cbs.values()].every((s) => s.size === 0)) { this.sb.removeChannel(c.channel); delete this.itemCache[eventId]; }
    };
  }
  async getColl(eventId, coll) {
    const { data } = await this.sb.from('items').select('*').eq('event_id', eventId).eq('coll', coll);
    return (data || []).map((r) => this._toItem(r));
  }
  // Apply our own writes to the cache immediately so the screen updates without waiting for the live echo.
  _local(eventId, row, del = false) {
    const c = this.itemCache[eventId]; if (!c) return;
    if (del) { const old = c.rows.get(row.id); if (old) { c.rows.delete(row.id); c.notify(new Set([old.coll])); } return; }
    c.rows.set(row.id, row); c.notify(new Set([row.coll]));
  }
  async add(eventId, coll, data) {
    const { data: row, error } = await this.sb.from('items')
      .insert({ event_id: eventId, coll, data: { ...data, createdAt: Date.now() }, created_by: this.user?.name || '' })
      .select().single();
    if (error) fail(error);
    this._local(eventId, row);
    return row.id;
  }
  async update(eventId, coll, id, patch) {
    const { error } = await this.sb.rpc('sp_patch_item', { p_id: id, p_patch: { ...patch, updatedAt: Date.now() } });
    if (error) fail(error);
    const c = this.itemCache[eventId], old = c?.rows.get(id);
    if (old) this._local(eventId, { ...old, data: { ...old.data, ...patch } });
  }
  async remove(eventId, coll, id) {
    const { error } = await this.sb.from('items').delete().eq('id', id);
    if (error) fail(error);
    this._local(eventId, { id }, true);
  }
}

export const store = supabaseConfig ? new SupabaseStore(supabaseConfig) : new LocalStore();
