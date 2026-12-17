/* HumSung – in-memory application state cache (100% backed by Supabase, zero localStorage) */
HS.Store = (function () {
  const mem = {};
  const SKIP_EXPORT = new Set(['session', 'ui_lang', 'bio_draft', 'vendorSession', 'usage', 'admin_session', 'admin_user', 'admins']);

  function clone(v) {
    if (v === undefined || v === null || typeof v !== 'object') return v;
    if (typeof structuredClone === 'function') {
      try { return structuredClone(v); } catch (e) { }
    }
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
  }

  function peek(k, d) {
    if (!(k in mem) || mem[k] == null) return d;
    const p = mem[k];
    if (Array.isArray(d) && !Array.isArray(p)) return d;
    if (d && typeof d === 'object' && !Array.isArray(d) && (typeof p !== 'object' || Array.isArray(p))) return d;
    return p;
  }

  function get(k, d) {
    if (!(k in mem) || mem[k] == null) return clone(d);
    const p = mem[k];
    if (Array.isArray(d) && !Array.isArray(p)) return clone(d);
    if (d && typeof d === 'object' && !Array.isArray(d) && (typeof p !== 'object' || Array.isArray(p))) return clone(d);
    return clone(p);
  }

  function setLocal(k, v) {
    mem[k] = clone(v);
    return mem[k];
  }

  let lastSyncPromise = Promise.resolve({ ok: true });

  function set(k, v) {
    const prev = k in mem ? clone(mem[k]) : null;
    const next = clone(v);
    mem[k] = next;
    if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled()) {
      lastSyncPromise = Promise.resolve(HS.SB.syncKey(k, clone(next), prev));
    } else {
      lastSyncPromise = Promise.resolve({ ok: true });
    }
    return clone(next);
  }

  function init() {
    const S = HS.Seed;
    if (!('profiles' in mem)) mem.profiles = [];
    if (!('requests' in mem)) mem.requests = [];
    if (!('leads' in mem)) mem.leads = [];
    if (!('vendors' in mem)) mem.vendors = [];
    if (!('biodatas' in mem)) mem.biodatas = [];
    if (!('ads' in mem)) mem.ads = [];
    if (!('payments' in mem)) mem.payments = [];
    if (!('users' in mem)) mem.users = [];
    if (!('notifications' in mem)) mem.notifications = [];
    if (!('chats' in mem)) mem.chats = [];
    if (!('shortlist' in mem)) mem.shortlist = [];
    if (!('blocked' in mem)) mem.blocked = [];
    if (!('blockedBy' in mem)) mem.blockedBy = [];
    if (!('blockedByUsers' in mem)) mem.blockedByUsers = [];
    if (!('skipped' in mem)) mem.skipped = [];
    if (!('enquiries' in mem)) mem.enquiries = [];
    if (!('subs' in mem)) mem.subs = [];
    if (!('reports' in mem)) mem.reports = [];
    if (!('actlog' in mem)) mem.actlog = [];
    if (!('plans' in mem)) mem.plans = S.plans();
    if (!('settings' in mem)) mem.settings = S.settings();
    if (!('linkPreview' in mem)) mem.linkPreview = S.linkPreview();
    if (!('popup' in mem)) mem.popup = S.popup();
    if (!('categories' in mem)) mem.categories = HS.Categories.slice();
  }

  function reset() {
    Object.keys(mem).forEach(k => delete mem[k]);
    init();
  }

  function exportAll() {
    const out = {};
    Object.keys(mem).forEach(k => {
      if (SKIP_EXPORT.has(k) || k.indexOf('mybio_') === 0 || k.indexOf('notif_read_') === 0) return;
      try { out[k] = JSON.stringify(mem[k]); } catch (e) { }
    });
    return out;
  }

  /* ---- helpers ---- */
  const today = () => new Date().toISOString().slice(0, 10);
  const users = () => get('users', []);
  function session() { return peek('session', null); }
  function currentUser() {
    const id = session();
    if (!id) return null;
    const us = peek('users', []);
    return us.find(u => u.id === id) || null;
  }
  function syncUserToProfileCache(u) {
    if (!u || !u.id) return;
    const ps = get('profiles', []);
    const idx = ps.findIndex(p => p.userId === u.id || (u.profileId && p.id === u.profileId));
    if (idx < 0) return;
    const cur = ps[idx];
    ps[idx] = Object.assign({}, cur, {
      name: u.name || cur.name,
      gender: u.gender || cur.gender,
      age: (u.dob && HS.ageFrom && HS.ageFrom(u.dob)) || cur.age,
      city: u.city != null ? u.city : cur.city,
      state: u.state || (u.city && HS.stateOf ? HS.stateOf(u.city) : cur.state),
      religion: u.religion != null ? u.religion : cur.religion,
      caste: u.caste != null ? u.caste : cur.caste,
      education: u.education != null ? u.education : cur.education,
      occupation: u.occupation != null ? u.occupation : cur.occupation,
      income: u.income != null ? u.income : cur.income,
      marital: u.marital != null ? (HS.normalizeMarital ? HS.normalizeMarital(u.marital) : u.marital) : cur.marital,
      height: u.height != null ? u.height : cur.height,
      about: u.about != null ? u.about : cur.about,
      pref: u.pref != null ? u.pref : cur.pref,
      photo: u.photo != null ? u.photo : cur.photo,
      isLive: u.profileLive !== false,
      online: !(u.prefs && u.prefs.showOnline === false),
    });
    setLocal('profiles', ps);
  }
  function updateUser(id, patch) {
    const us = users(); const u = us.find(x => x.id === id); if (!u) return null;
    Object.assign(u, patch);
    if (patch && patch.city && !patch.state && HS.stateOf) u.state = HS.stateOf(patch.city);
    syncUserToProfileCache(u);
    set('users', us);
    return u;
  }
  async function saveUser(id, patch) {
    const u = updateUser(id, patch);
    if (!u) return { ok: false, error: 'Account session not found. Please sign in again.' };
    const res = await lastSyncPromise;
    if (res && res.ok === false) return { ok: false, user: u, error: res.error || 'Could not save changes.' };
    return { ok: true, user: u };
  }
  function planOf(u) {
    const plans = peek('plans', []);
    return plans.find(p => p.id === (u && u.plan)) || plans[0] || { id: 'free', name: 'Free', dailyMsgs: 3 };
  }
  function msgLimit(u) { u = u || currentUser(); return planOf(u).dailyMsgs; }
  function msgUsed(u) { u = u || currentUser(); if (!u) return 0; const us = peek('usage', {}); const e = us[u.id]; return e && e.date === today() ? e.count : 0; }
  function msgLeft(u) { const l = msgLimit(u); return l === 0 ? Infinity : Math.max(0, l - msgUsed(u)); }
  function useMsg(u) { u = u || currentUser(); const us = get('usage', {}); const c = msgUsed(u) + 1; us[u.id] = { date: today(), count: c }; setLocal('usage', us); }
  function notify(text, kind, ref) {
    // When Supabase is connected, server creates persistent admin notifications atomically.
    if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && !(HS.AD && HS.AD.isAuthed && HS.AD.isAuthed())) return;
    const n = get('notifications', []);
    n.unshift({ id: 'N' + Date.now(), text, kind: kind || 'system', ref: ref || '', read: false, ts: Date.now() });
    set('notifications', n.slice(0, 60));
  }
  function profile(id) { return peek('profiles', []).find(p => p.id === id) || peek('peer_profiles', []).find(p => p.id === id); }
  function vendor(id) { return peek('vendors', []).find(v => v.id === id); }
  function completion(u) {
    if (!u) return 0;
    const f = ['name', 'gender', 'dob', 'mobile', 'email', 'city', 'religion', 'caste', 'education', 'occupation', 'income', 'marital', 'height', 'about', 'pref', 'photo'];
    return Math.round(f.filter(k => u[k] && String(u[k]).trim()).length / f.length * 100);
  }
  function isBlockedEither(pid, uid) {
    const blk = peek('blocked', []);
    const blkBy = peek('blockedBy', []);
    const blkByU = peek('blockedByUsers', []);
    if (pid && (blk.includes(pid) || blkBy.includes(pid))) return true;
    if (uid && blkByU.includes(uid)) return true;
    if (pid && !uid) {
      const p = profile(pid);
      if (p && p.userId && blkByU.includes(p.userId)) return true;
    }
    return false;
  }
  return { init, reset, get, peek, set, setLocal, exportAll, today, users, session, currentUser, updateUser, saveUser, lastSync: () => lastSyncPromise, planOf, msgLimit, msgUsed, msgLeft, useMsg, notify, profile, vendor, completion, isBlockedEither };
})();
