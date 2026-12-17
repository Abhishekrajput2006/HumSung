/* HumSung – "Recently Joined" popup (shared by the public site and the admin preview) */
(function () {
  const S = HS.Store, esc = s => HS.esc(s);
  const DEF = { enabled: true, duration: 5, interval: 25, photos: true, windowDays: 30 };
  const cfg = () => Object.assign({}, DEF, S.get('joined_popup', {}) || {});
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  function eligible() {
    const c = cfg(), lim = Date.now() - c.windowDays * 864e5, out = [];
    S.users().forEach(u => {
      if (HS.Priority.ineligible(u)) return;
      const pr = u.prefs || {};
      if (pr.showJoin === false || (pr.vis && pr.vis !== 'everyone') || !(u.createdAt >= lim)) return;
      out.push({ id: u.id, name: u.name, city: u.city || '', caste: pr.showCaste === true ? (u.caste || '') : '', photo: u.photo || '', t: u.createdAt, src: 'Registered member' });
    });
    return out.sort((a, b) => b.t - a.t);
  }
  function card(m, c, cls) {
    c = c || cfg();
    const av = c.photos && m.photo ? '<img src="' + esc(m.photo) + '" alt="" width="46" height="46">' : '<span class="jp-ini" aria-hidden="true">' + esc(initials(m.name)) + '</span>';
    return '<div class="jp ' + (cls || '') + '" role="status" aria-live="polite"><button type="button" class="jp-x" aria-label="Dismiss">×</button><div class="jp-lab"><span>Recently Joined</span></div><div class="jp-row">' + av + '<div class="jp-tx"><b>' + esc(m.name) + '</b>' + (m.city ? '<span>' + esc(m.city) + '</span>' : '') + (m.caste ? '<span>Caste: ' + esc(m.caste) + '</span>' : '') + '</div></div></div>';
  }
  function covers() {
    const w = Math.min(300, innerWidth - (innerWidth <= 560 ? 20 : 32)), m = innerWidth <= 560 ? 10 : 16, r = { left: innerWidth - m - w, right: innerWidth - m, top: innerHeight - m - 96, bottom: innerHeight - m };
    return Array.from(document.querySelectorAll('#app-header, .hero-cta a, .btn-lg, .fd-foot .btn, .ad-stage, .ad-nav, .umenu')).some(e => { const q = e.getBoundingClientRect(); return q.width && q.height && !(q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom); });
  }
  const BLOCK = /^#\/(find|biodata|checkout|messages|login|register|vendor-register)/;
  function start() {
    if (HS.Joined._on) return; HS.Joined._on = true; let last = null, host = null, tm, jpIdx = 0;
    const hide = () => { if (!host) return; const h = host; host = null; h.classList.add('out'); setTimeout(() => h.remove(), 400); };
    function tick() {
      const c = cfg(); let next = 4000;
      const busy = document.hidden || BLOCK.test(location.hash) || document.querySelector('.modal-back') || document.querySelector('.jp-host') || covers();
      const list = !busy && c.enabled ? eligible() : [];
      if (list.length) {
        const filtered = list.length > 1 ? list.filter(m => m && m.id !== last) : list;
        const pool = filtered.length ? filtered : list;
        const m = pool[jpIdx % pool.length];
        if (!m) { tm = setTimeout(tick, 5000); return; }
        jpIdx++; last = m.id;
        host = document.createElement('div'); host.className = 'jp-host'; host.innerHTML = card(m, c); document.body.appendChild(host);
        requestAnimationFrame(() => requestAnimationFrame(() => host && host.classList.add('in')));
        host.querySelector('.jp-x').onclick = hide;
        setTimeout(hide, Math.max(2, +c.duration || 5) * 1000);
        next = (Math.max(2, +c.duration || 5) + Math.max(5, +c.interval || 25)) * 1000;
      } else next = 5000;
      tm = setTimeout(tick, next);
    }
    tm = setTimeout(tick, 4500);
    window.addEventListener('hashchange', () => { if (host && BLOCK.test(location.hash)) hide(); });
  }
  HS.Joined = { DEF, cfg, eligible, card, start, initials };
})();
