// SmartPlanner data layer.
// Two interchangeable back ends with the same methods:
//   LocalStore    – demo mode, saved in this browser (localStorage)
//   FirebaseStore – shared live database (Firebase Auth + Firestore)

import { firebaseConfig } from './config.js';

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

/* ───────────────────────── Firebase store ───────────────────────── */
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

class FirebaseStore {
  constructor(config) { this.mode = 'live'; this.config = config; this.user = null; }

  async init() {
    const [{ initializeApp }, auth, fs] = await Promise.all([
      import(FB + 'firebase-app.js'),
      import(FB + 'firebase-auth.js'),
      import(FB + 'firebase-firestore.js'),
    ]);
    this.A = auth; this.F = fs;
    this.app = initializeApp(this.config);
    this.auth = auth.getAuth(this.app);
    try {
      // Keeps a copy on the phone: faster, works offline, uses less data.
      this.db = fs.initializeFirestore(this.app, {
        localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
      });
    } catch {
      this.db = fs.getFirestore(this.app);
    }
  }
  onAuth(cb) {
    this.A.onAuthStateChanged(this.auth, (u) => {
      this.user = u ? { uid: u.uid, name: u.displayName || this._pendingName || u.email.split('@')[0], email: u.email } : null;
      cb(this.user);
    });
  }
  async signUp(name, email, password) {
    this._pendingName = name;
    const cred = await this.A.createUserWithEmailAndPassword(this.auth, email.trim(), password);
    await this.A.updateProfile(cred.user, { displayName: name });
    this.user = { uid: cred.user.uid, name, email: cred.user.email };
    await this.F.setDoc(this.F.doc(this.db, 'users', cred.user.uid), { name, email: cred.user.email, createdAt: Date.now() });
  }
  async signIn(email, password) { await this.A.signInWithEmailAndPassword(this.auth, email.trim(), password); }
  async resetPassword(email) { await this.A.sendPasswordResetEmail(this.auth, email.trim()); }
  async signOut() { await this.A.signOut(this.auth); }

  _snapList(snap) { return snap.docs.map((d) => ({ ...d.data(), id: d.id })); }

  watchMyEvents(cb) {
    const { collection, query, where, onSnapshot } = this.F;
    const q = query(collection(this.db, 'events'), where('members', 'array-contains', this.user.uid));
    return onSnapshot(q, (s) => cb(this._snapList(s)), (e) => { console.error(e); cb([]); });
  }
  async createEvent(data) {
    const { collection, doc, setDoc } = this.F;
    const ref = doc(collection(this.db, 'events'));
    const code = makeJoinCode();
    await setDoc(ref, {
      ...data, ownerId: this.user.uid, members: [this.user.uid], joinCode: code,
      memberInfo: { [this.user.uid]: { name: this.user.name, email: this.user.email, role: 'owner', title: '' } },
      createdAt: Date.now(),
    });
    await setDoc(doc(this.db, 'joinCodes', code), { eventId: ref.id, ownerId: this.user.uid });
    return ref.id;
  }
  async updateEvent(id, patch) { await this.F.updateDoc(this.F.doc(this.db, 'events', id), patch); }
  async deleteEvent(id) {
    const { collection, getDocs, deleteDoc, doc, getDoc } = this.F;
    const evSnap = await getDoc(doc(this.db, 'events', id));
    for (const c of COLLECTIONS) {
      const s = await getDocs(collection(this.db, 'events', id, c));
      await Promise.all(s.docs.map((d) => deleteDoc(d.ref)));
    }
    if (evSnap.exists() && evSnap.data().joinCode) {
      try { await deleteDoc(doc(this.db, 'joinCodes', evSnap.data().joinCode)); } catch {}
    }
    await deleteDoc(doc(this.db, 'events', id));
  }
  async joinEvent(code) {
    const { doc, getDoc, updateDoc, arrayUnion } = this.F;
    const c = await getDoc(doc(this.db, 'joinCodes', code.trim().toUpperCase()));
    if (!c.exists()) throw new Error('join/not-found');
    const eventId = c.data().eventId;
    await updateDoc(doc(this.db, 'events', eventId), {
      members: arrayUnion(this.user.uid),
      [`memberInfo.${this.user.uid}`]: { name: this.user.name, email: this.user.email, role: 'member', title: '' },
    });
    return eventId;
  }
  watchEvent(id, cb) {
    return this.F.onSnapshot(this.F.doc(this.db, 'events', id),
      (s) => cb(s.exists() ? { ...s.data(), id: s.id } : null),
      () => cb(null));
  }
  watchColl(eventId, coll, cb) {
    return this.F.onSnapshot(this.F.collection(this.db, 'events', eventId, coll),
      (s) => cb(this._snapList(s)), (e) => { console.error(e); cb([]); });
  }
  async getColl(eventId, coll) {
    const s = await this.F.getDocs(this.F.collection(this.db, 'events', eventId, coll));
    return this._snapList(s);
  }
  async add(eventId, coll, data) {
    const r = await this.F.addDoc(this.F.collection(this.db, 'events', eventId, coll),
      { ...data, createdAt: Date.now(), createdBy: this.user?.name || '' });
    return r.id;
  }
  async update(eventId, coll, id, patch) {
    await this.F.updateDoc(this.F.doc(this.db, 'events', eventId, coll, id), { ...patch, updatedAt: Date.now() });
  }
  async remove(eventId, coll, id) { await this.F.deleteDoc(this.F.doc(this.db, 'events', eventId, coll, id)); }
}

export const store = firebaseConfig ? new FirebaseStore(firebaseConfig) : new LocalStore();
