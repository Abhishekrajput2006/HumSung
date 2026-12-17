/* HumSung – Member Display Priority (admin-controlled order) */
(function () {
  const S = HS.Store, KEY = 'member_order';
  const rawUsers = () => (S.peek ? S.peek('users', []) : S.users());
  const rawSaved = () => (S.peek ? S.peek(KEY, null) : S.get(KEY, null));
  const natural = () => rawUsers().map(u => u.id);
  const ineligible = u => !!u && (u.status === 'Suspended' || u.status === 'Inactive' || u.status === 'Blocked');
  function order() {
    const nat = natural(), saved = rawSaved();
    if (!Array.isArray(saved)) return nat;
    const set = new Set(nat), out = saved.filter(id => set.has(id)), have = new Set(out);
    nat.forEach(id => { if (!have.has(id)) out.push(id); });
    return out;
  }
  const custom = () => {
    const saved = rawSaved();
    if (!Array.isArray(saved)) return false;
    const o = order(), nat = natural();
    return o.some((id, i) => id !== nat[i]);
  };
  function rank(id) { const i = order().indexOf(id); return i < 0 ? 1e6 : i + 1; }
  function move(id, dir, visible) {
    const o = order(), vis = (visible && visible.length ? visible : o), vi = vis.indexOf(id), nb = vis[vi + dir];
    if (vi < 0 || nb === undefined) return false;
    const a = o.indexOf(id), b = o.indexOf(nb); o[a] = nb; o[b] = id; S.set(KEY, o); return true;
  }
  const reset = () => { try { S.set(KEY, null); } catch (e) { } };
  const userOf = p => rawUsers().find(u => u.profileId === p.id || (p.userId && u.id === p.userId));
  const isSkipped = p => {
    if (HS.AD || !p) return false;
    const sk = S.peek ? S.peek('skipped', []) : S.get('skipped', []);
    return Array.isArray(sk) && sk.includes(p.id);
  };
  const profileOk = p => !!p && !ineligible(userOf(p)) && (!!HS.AD || (!(S.isBlockedEither && S.isBlockedEither(p.id, p.userId)) && !isSkipped(p)));
  const profileRank = (p, i) => { const u = userOf(p); return u ? rank(u.id) : 1e5 + (i || 0); };
  /* sort profile cards by admin priority – only when the admin has changed the order, so default behaviour is untouched */
  function sortProfiles(list) {
    if (!custom()) return list;
    const o = order(), rMap = new Map();
    o.forEach((id, idx) => rMap.set(id, idx + 1));
    const m = new Map();
    rawUsers().forEach(u => {
      const r = rMap.has(u.id) ? rMap.get(u.id) : 1e6;
      if (u.profileId) m.set(u.profileId, r);
      m.set('u:' + u.id, r);
    });
    return list.map((p, i) => [p, m.has(p.id) ? m.get(p.id) : (p.userId && m.has('u:' + p.userId) ? m.get('u:' + p.userId) : 1e5 + i)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  }
  HS.Priority = { order, custom, rank, move, reset, ineligible, profileOk, profileRank, sortProfiles, natural };
})();
