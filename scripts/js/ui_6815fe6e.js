/* HumSung – shared UI helpers */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  HS.esc = esc;
  HS.$ = (s, r) => (r || document).querySelector(s);
  HS.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  HS.inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  HS.ago = ts => {
    const d = Date.now() - ts, m = Math.round(d / 60000);
    if (m < 1) return 'Just now'; if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60); if (h < 24) return h + ' hr ago';
    const dd = Math.round(h / 24); if (dd < 30) return dd + (dd === 1 ? ' day ago' : ' days ago');
    return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  HS.date = ts => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  HS.dateTime = ts => { const d = new Date(ts); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); };
  HS.time = ts => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  HS.isToday = ts => new Date(ts).toDateString() === new Date().toDateString();
  HS.ageFrom = dob => { if (!dob) return ''; const d = new Date(dob); if (isNaN(d)) return ''; const n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; };
  HS.initials = n => String(n || '?').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
  HS.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  HS.opts = (list, sel, ph) => (ph ? '<option value="">' + esc(ph) + '</option>' : '') + list.map(o => { const v = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('');
  HS.debounce = (fn, ms) => { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(() => fn.apply(c, a), ms || 200); }; };
  HS.normalizeMarital = v => { const s = String(v || '').trim(); return !s || /^never married$/i.test(s) ? 'Unmarried' : s; };
  HS.safeWebsite = raw => {
    const s = String(raw || '').trim();
    if (!s) return '';
    const candidate = /^https?:\/\//i.test(s) ? s : (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/|$|\?|#)/i.test(s) ? 'https://' + s : '');
    if (!candidate) return '';
    try { const u = new URL(candidate); return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : ''; } catch (e) { return ''; }
  };
  HS.shareBase = () => {
    const lp = HS.Store && HS.Store.get ? (HS.Store.get('linkPreview', {}) || {}) : {};
    const raw = String(lp.url || 'https://humsung.org').trim().replace(/\/+$/, '');
    return /^https?:\/\//i.test(raw) ? raw : 'https://humsung.org';
  };
  HS.copyShareLink = async (path, label) => {
    const p = String(path || '').trim();
    const url = /^https?:\/\//i.test(p) ? p : (HS.shareBase() + (p.startsWith('/') ? p : '/' + p));
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      HS.toast((label || 'Share link') + ' copied: ' + url);
    } catch (e) {
      HS.toast('Share URL: ' + url, 'info');
    }
    return url;
  };
  const DOB_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DOB_CHEV = '<svg class="dob-dd-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
  HS.dobPickerHTML = function (name, value, opts) {
    const o = opts || {};
    const nm = name || 'dob';
    const curY = new Date().getFullYear();
    let maxY = o.maxYear != null ? +o.maxYear : (curY - 18);
    let minY = o.minYear != null ? +o.minYear : Math.min(1945, curY - 75);
    let d = '', m = '', y = '';
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
      const pts = String(value).split('-'); y = String(+pts[0]); m = String(+pts[1]); d = String(+pts[2]);
      if (+y > maxY) maxY = +y;
      if (+y < minY) minY = +y;
    }
    const maxDay = (m && y) ? new Date(+y, +m, 0).getDate() : 31;
    const dayOpts = Array.from({ length: 31 }, (_, i) => {
      const v = i + 1;
      return '<button type="button" role="option" aria-selected="' + (String(v) === d ? 'true' : 'false') + '" class="dob-dd-opt' + (String(v) === d ? ' on' : '') + '" data-dob-part="d" data-val="' + v + '"' + (v > maxDay ? ' style="display:none"' : '') + '>' + v + '</button>';
    }).join('');
    const monOpts = DOB_MONTHS.map((lab, i) => {
      const v = i + 1;
      const sh = lab.slice(0, 3);
      return '<button type="button" role="option" aria-selected="' + (String(v) === m ? 'true' : 'false') + '" class="dob-dd-opt' + (String(v) === m ? ' on' : '') + '" data-dob-part="m" data-val="' + v + '">' + sh + '</button>';
    }).join('');
    const yrOpts = [];
    for (let yr = maxY; yr >= minY; yr--) {
      yrOpts.push('<button type="button" role="option" aria-selected="' + (String(yr) === y ? 'true' : 'false') + '" class="dob-dd-opt' + (String(yr) === y ? ' on' : '') + '" data-dob-part="y" data-val="' + yr + '">' + yr + '</button>');
    }
    const dayTxt = d ? d : 'Day';
    const monTxt = m ? DOB_MONTHS[+m - 1].slice(0, 3) : 'Month';
    const yrTxt = y ? y : 'Year';
    const iso = (d && m && y) ? (y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0')) : '';
    const age = iso ? HS.ageFrom(iso) : '';
    const disp = iso ? (d + ' ' + DOB_MONTHS[+m - 1] + ' ' + y + (age !== '' && age >= 0 ? ' · ' + age + ' yrs' : '')) : '';
    const controls = '<input type="hidden" name="' + esc(nm) + '" value="' + esc(iso) + '">' +
      '<div class="dob-dd" data-dob-picker="' + esc(nm) + '">' +
        '<div class="dob-dd-col" data-dob-col="d">' +
          '<button type="button" class="dob-dd-btn' + (d ? '' : ' is-ph') + '" data-dob-trig="d" aria-haspopup="listbox" aria-expanded="false" aria-label="Day"><span data-dob-val="d">' + esc(dayTxt) + '</span>' + DOB_CHEV + '</button>' +
          '<div class="dob-dd-menu" role="listbox" aria-label="Select day">' + dayOpts + '</div>' +
        '</div>' +
        '<div class="dob-dd-col" data-dob-col="m">' +
          '<button type="button" class="dob-dd-btn' + (m ? '' : ' is-ph') + '" data-dob-trig="m" aria-haspopup="listbox" aria-expanded="false" aria-label="Month"><span data-dob-val="m">' + esc(monTxt) + '</span>' + DOB_CHEV + '</button>' +
          '<div class="dob-dd-menu" role="listbox" aria-label="Select month">' + monOpts + '</div>' +
        '</div>' +
        '<div class="dob-dd-col" data-dob-col="y">' +
          '<button type="button" class="dob-dd-btn' + (y ? '' : ' is-ph') + '" data-dob-trig="y" aria-haspopup="listbox" aria-expanded="false" aria-label="Year"><span data-dob-val="y">' + esc(yrTxt) + '</span>' + DOB_CHEV + '</button>' +
          '<div class="dob-dd-menu" role="listbox" aria-label="Select year">' + yrOpts.join('') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="dob-picked' + (disp ? '' : ' empty') + '" data-dob-disp>' + esc(disp) + '</div>';
    if (o.bare) return controls;
    const label = o.label || 'Date of birth';
    const req = o.req !== undefined ? !!o.req : true;
    return '<div class="field dob-field' + (o.cls ? ' ' + o.cls : '') + '"><span>' + esc(label) + (req ? ' <i class="req">*</i>' : '') + '</span>' + controls + '<em class="err"></em></div>';
  };
  function closeAllDobMenus(except) {
    HS.$$('.dob-dd-col.open').forEach(col => {
      if (col === except) return;
      col.classList.remove('open', 'up');
      const trig = col.querySelector('.dob-dd-btn');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  }
  if (!window._hsDobGlobalBound) {
    window._hsDobGlobalBound = true;
    document.addEventListener('click', e => {
      if (!e.target.closest('.dob-dd-col')) closeAllDobMenus(null);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeAllDobMenus(null);
    });
  }
  HS.bindDobPicker = function (root) {
    HS.$$('[data-dob-picker]', root || document).forEach(w => {
      if (w.dataset.bound) return;
      w.dataset.bound = '1';
      const holder = w.parentElement;
      const field = w.closest('.field');
      const hidden = holder && holder.querySelector('input[type="hidden"][name="' + w.dataset.dobPicker + '"]') || (field && field.querySelector('input[type="hidden"]'));
      const disp = (holder && holder.querySelector('[data-dob-disp]')) || (field && field.querySelector('[data-dob-disp]'));
      const st = { d: 0, m: 0, y: 0 };
      if (hidden && /^\d{4}-\d{2}-\d{2}$/.test(hidden.value)) {
        const p = hidden.value.split('-'); st.y = +p[0]; st.m = +p[1]; st.d = +p[2];
      }
      function updateBtn(part) {
        const trig = w.querySelector('[data-dob-trig="' + part + '"]');
        const span = w.querySelector('[data-dob-val="' + part + '"]');
        if (!trig || !span) return;
        const val = st[part];
        if (!val) {
          span.textContent = part === 'd' ? 'Day' : part === 'm' ? 'Month' : 'Year';
          trig.classList.add('is-ph');
        } else {
          span.textContent = part === 'm' ? DOB_MONTHS[val - 1].slice(0, 3) : String(val);
          trig.classList.remove('is-ph');
        }
      }
      function sync(emit) {
        if (st.m && st.y) {
          const maxD = new Date(st.y, st.m, 0).getDate();
          HS.$$('[data-dob-part="d"]', w).forEach(b => {
            const v = +b.dataset.val;
            b.style.display = v <= maxD ? '' : 'none';
          });
          if (st.d > maxD) {
            st.d = maxD;
            HS.$$('[data-dob-part="d"]', w).forEach(b => {
              const on = +b.dataset.val === st.d;
              b.classList.toggle('on', on);
              b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            updateBtn('d');
          }
        }
        const prevVal = hidden ? hidden.value : '';
        if (st.d && st.m && st.y) {
          const iso = st.y + '-' + String(st.m).padStart(2, '0') + '-' + String(st.d).padStart(2, '0');
          if (hidden) hidden.value = iso;
          if (disp) {
            const age = HS.ageFrom(iso);
            disp.textContent = st.d + ' ' + DOB_MONTHS[st.m - 1] + ' ' + st.y + (age !== '' && age >= 0 ? ' · ' + age + ' yrs' : '');
            disp.classList.remove('empty');
          }
          if (field) field.classList.remove('bad');
          if (emit && hidden && hidden.value !== prevVal) {
            hidden.dispatchEvent(new Event('input', { bubbles: true }));
            hidden.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else {
          if (hidden) hidden.value = '';
          if (disp) { disp.textContent = ''; disp.classList.add('empty'); }
          if (emit && hidden && prevVal !== '') {
            hidden.dispatchEvent(new Event('input', { bubbles: true }));
            hidden.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      }
      w.addEventListener('click', e => {
        const trig = e.target.closest('.dob-dd-btn');
        if (trig) {
          e.preventDefault();
          const col = trig.closest('.dob-dd-col');
          const wasOpen = col.classList.contains('open');
          closeAllDobMenus(null);
          if (!wasOpen) {
            const rect = trig.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            col.classList.toggle('up', spaceBelow < 260 && spaceAbove > spaceBelow);
            col.classList.add('open');
            trig.setAttribute('aria-expanded', 'true');
            const menu = col.querySelector('.dob-dd-menu');
            const on = menu && menu.querySelector('.dob-dd-opt.on');
            if (menu && on) {
              menu.scrollTop = Math.max(0, on.offsetTop - (menu.clientHeight - on.offsetHeight) / 2);
            }
          }
          return;
        }
        const opt = e.target.closest('.dob-dd-opt');
        if (!opt) return;
        e.preventDefault();
        const part = opt.dataset.dobPart, val = +opt.dataset.val;
        st[part] = val;
        HS.$$('[data-dob-part="' + part + '"]', w).forEach(x => {
          const on = x === opt;
          x.classList.toggle('on', on);
          x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        updateBtn(part);
        closeAllDobMenus(null);
        sync(true);
      });
    });
  };

  /* photo resolution */
  HS.photo = function (e, size) {
    if (!e) return HS.Art.portrait('x', 'F');
    if (e.photo) return e.photo;
    if (e.photoSeed) return HS.Art.portrait(e.photoSeed, (e.data && e.data.gender === 'Female') || e.gender === 'F' ? 'F' : 'M');
    return HS.Art.portrait(e.seed || e.id, e.gender === 'F' || e.gender === 'Female' ? 'F' : 'M');
  };
  HS.adImg = function (ad, compact) {
    const A = HS.Art, s = ad.img || '';
    if (s.indexOf('gen:') !== 0) return s;
    const k = s.slice(4);
    if (k === 'strip') return A.strip([{ seed: 'a1', g: 'F', t: 'Ruchi S, 22', c: 'Business' }, { seed: 'a2', g: 'F', t: 'Soni K, 25', c: 'B.A' }, { seed: 'a3', g: 'F', t: 'Nisha K, 22', c: 'B.A' }, { seed: 'a4', g: 'F', t: 'Ayushi B, 21', c: 'B.Tech' }, { seed: 'a5', g: 'F', t: 'Aditi A, 20', c: 'Graduate' }, { seed: 'a6', g: 'F', t: 'Sweety B, 23', c: 'Graduate' }], 'strip');
    if (k === 'big') return A.banner({ w: 1600, h: 440, title: 'Flat 40% off Premium', sub: 'Festive offer · verified profiles · unlimited messages', tag: 'LIMITED TIME', c1: '#6B0F3A', c2: '#B5195F', seed: 'big' });
    const T = {
      b6: ['Trusted wedding vendors', 'Photography · Decor · Catering · Venues', 'VISIT DIRECTORY', '#16405f', '#2e8b8b'],
      b1: ['Flat 40% off', 'Premium membership · festive offer', 'LIMITED TIME', '#6B0F3A', '#B5195F'],
      b2: ['Plan your big day', 'Photographers · Planners · Caterers', 'EXPLORE VENDORS', '#233a5e', '#8b3d88'],
      b3: ['Biodata in minutes', 'Free PDF · English & Hindi', 'TRY FREE', '#1f4b4a', '#c9a24b'],
      b4: ['Second chances', 'Verified profiles you can trust', 'JOIN NOW', '#3b1d4a', '#b5195f'],
      b5: ['Real couples', 'Success stories from HumSung', 'READ STORIES', '#7a3a12', '#e8a33d'],
      b7: ['Bridal makeup & styling', 'HD & airbrush artists across cities', 'FIND ARTISTS', '#7a1243', '#d4457f'],
      b8: ['Grand wedding venues', 'Banquet halls, lawns & resorts', 'BROWSE VENUES', '#1d3557', '#457b9d'],
      b9: ['Verified matches near you', 'Filter by city, education & community', 'EXPLORE PROFILES', '#5A0B30', '#C0266C'],
      b10: ['Candid photography & films', 'Capture every wedding moment beautifully', 'BOOK STUDIOS', '#2a4d3e', '#c9a24b']
    }[k] || ['HumSung', '', '', '#6B0F3A', '#B5195F'];
    return A.banner({ w: compact ? 800 : 1200, h: compact ? 500 : 330, title: T[0], sub: T[1], tag: T[2], c1: T[3], c2: T[4], seed: k });
  };
  HS.lpImg = function (lp) {
    if (!lp.image || lp.image.indexOf('gen:') !== 0) return lp.image;
    return HS.Art.banner({ w: 1200, h: 630, title: 'HumSung.org', sub: 'Find Jeevansathi · Make Your Life Partner', tag: 'FREE BIODATA MAKER', c1: '#6B0F3A', c2: '#C0266C', seed: 'lp' });
  };
  HS.vimg = (v, i) => { const g = (v.gallery || [])[i || 0] || 'gen:1'; return g.indexOf('gen:') === 0 ? HS.Art.scene(v.category, g.slice(4)) : g; };

  /* toast */
  HS.toast = function (msg, type) {
    let w = document.getElementById('toasts');
    if (!w) { w = document.createElement('div'); w.id = 'toasts'; w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    const t = document.createElement('div'); t.className = 'toast ' + (type || 'ok');
    t.innerHTML = HS.icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'checkc', 18) + '<span>' + esc(msg) + '</span>';
    w.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, 3200);
  };

  /* modal */
  HS.modal = function (o) {
    const back = document.createElement('div'); back.className = 'modal-back';
    back.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true"><button class="modal-x" aria-label="Close" data-close>' + HS.icon('x', 20) + '</button>' + (o.title ? '<h3 class="modal-title">' + o.title + '</h3>' : '') + '<div class="modal-body">' + o.body + '</div></div>';
    document.body.appendChild(back); document.body.classList.add('noscroll');
    requestAnimationFrame(() => back.classList.add('in'));
    const api = {
      el: back, close() { back.classList.remove('in'); document.body.classList.toggle('noscroll', document.querySelectorAll('.modal-back.in').length > 1 ? true : false); setTimeout(() => { back.remove(); if (!document.querySelector('.modal-back')) document.body.classList.remove('noscroll'); }, 220); document.removeEventListener('keydown', esck); o.onClose && o.onClose(); },
      $: s => back.querySelector(s)
    };
    function esck(e) { if (e.key === 'Escape') api.close(); }
    document.addEventListener('keydown', esck);
    back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-close]')) api.close(); });
    o.onOpen && o.onOpen(api);
    return api;
  };
  HS.confirm = function (msg, okLabel) {
    return new Promise(res => {
      const m = HS.modal({ size: 'sm', title: 'Please confirm', body: '<p class="muted">' + esc(msg) + '</p><div class="row end gap mt"><button class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-primary" id="cf-ok">' + esc(okLabel || 'Confirm') + '</button></div>', onClose: () => res(false) });
      m.$('#cf-ok').onclick = () => { res(true); m.el.querySelector('[data-close]').click(); };
    });
  };

  /* delegated actions */
  HS.actions = function (root, map) {
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-act]'); if (!el || !root.contains(el)) return;
      const fn = map[el.dataset.act]; if (fn) { if (el.tagName === 'A' && !el.dataset.native) e.preventDefault(); fn(el.dataset, el, e); }
    });
  };

  /* scroll reveal + counters */
  HS.reveal = function (root) {
    HS.$$('[data-reveal]:not(.in)', root || document).forEach(e => e.classList.add('in'));
  };
  HS.countUp = function (root) {
    HS.$$('[data-count]', root || document).forEach(el => {
      const to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || ''; const t0 = performance.now(), dur = 900;
      function f(t) { const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = pre + v.toLocaleString('en-IN') + suf; if (p < 1) requestAnimationFrame(f); }
      requestAnimationFrame(f);
    });
  };

  /* image → Cloudflare R2 cloud upload ONLY (zero local or browser storage) */
  HS.readImage = function (file, max, bucket, opts) {
    if (HS.SB && HS.SB.uploadImage) {
      return HS.SB.uploadImage(file, max, bucket, opts);
    }
    return Promise.reject(new Error('Cloudflare R2 image upload service is not ready. Please reload and try again.'));
  };
  HS.csv = function (rows, name) {
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const blob = new Blob([rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  HS.skeleton = (n, cls) => Array.from({ length: n }, () => '<div class="skel-card ' + (cls || '') + '"><div class="skel sk-img"></div><div class="skel sk-l1"></div><div class="skel sk-l2"></div><div class="skel sk-l3"></div></div>').join('');
  HS.field = (name, label, o) => {
    o = o || {}; const t = o.type || 'text';
    let inp;
    if (t === 'select') inp = '<select name="' + name + '"' + (o.req ? ' required' : '') + '>' + HS.opts(o.list || [], o.value, o.ph || 'Select') + '</select>';
    else if (t === 'textarea') inp = '<textarea name="' + name + '" rows="' + (o.rows || 3) + '" placeholder="' + esc(o.ph || '') + '"' + (o.req ? ' required' : '') + '>' + esc(o.value || '') + '</textarea>';
    else inp = '<input type="' + t + '" name="' + name + '" value="' + esc(o.value || '') + '" placeholder="' + esc(o.ph || '') + '"' + (o.req ? ' required' : '') + (o.attrs ? ' ' + o.attrs : '') + '>';
    return '<label class="field' + (o.cls ? ' ' + o.cls : '') + '"><span>' + esc(label) + (o.req ? ' <i class="req">*</i>' : '') + '</span>' + inp + (o.hint ? '<small>' + esc(o.hint) + '</small>' : '') + '<em class="err"></em></label>';
  };
  HS.formData = f => { const o = {}; new FormData(f).forEach((v, k) => { if (!(v instanceof File)) o[k] = typeof v === 'string' ? v.trim() : v; }); return o; };
  /* shared with admin (app.js overrides these on the public site with identical behaviour) */
  HS.settings = HS.settings || (() => HS.Store.get('settings', {}));
  HS.memberCode = function (uOrId) {
    if (!uOrId) return '';
    const users = (HS.Store && HS.Store.users) ? HS.Store.users() : [];
    let u = null;
    if (typeof uOrId === 'object') {
      if (uOrId.memberCode && /^HS\d{2,}$/.test(String(uOrId.memberCode).trim())) return String(uOrId.memberCode).trim();
      if (uOrId.userId) u = users.find(x => x.id === uOrId.userId) || null;
      if (!u && uOrId.id) u = users.find(x => x.id === uOrId.id) || uOrId;
    } else {
      const s = String(uOrId).trim();
      if (/^HS\d{2,}$/.test(s)) return s;
      u = users.find(x => x.id === s || x.memberCode === s) || null;
    }
    if (u && u.memberCode && /^HS\d{2,}$/.test(String(u.memberCode).trim())) return String(u.memberCode).trim();
    if (u && u.prefs && u.prefs.memberCode && /^HS\d{2,}$/.test(String(u.prefs.memberCode).trim())) return String(u.prefs.memberCode).trim();
    if (u && u.id) {
      const idx = users.findIndex(x => x.id === u.id);
      if (idx >= 0) return 'HS' + String(idx + 1).padStart(2, '0');
    }
    return typeof uOrId === 'string' ? uOrId : (uOrId.memberCode || uOrId.id || '');
  };
  HS.waHref = function (phone, text) {
    const raw = String(phone || '').replace(/[^\d]/g, '');
    if (!raw || raw.length < 10) return '';
    let digits = raw;
    if (digits.length === 10) digits = '91' + digits;
    else if (digits.length === 11 && digits.charAt(0) === '0') digits = '91' + digits.slice(1);
    if (digits.length < 10 || digits.length > 15) return '';
    const msg = text ? '?text=' + encodeURIComponent(String(text)) : '';
    return 'https://wa.me/' + digits + msg;
  };
  HS.sortVendors = function (list) {
    const arr = Array.isArray(list) ? list.slice() : [];
    const order = (HS.Store && HS.Store.get) ? (HS.Store.get('vendor_order', []) || []) : [];
    const idxMap = {};
    if (Array.isArray(order)) {
      order.forEach((id, i) => { if (id) idxMap[String(id)] = i; });
    }
    return arr.sort((a, b) => {
      const ia = Object.prototype.hasOwnProperty.call(idxMap, String(a.id)) ? idxMap[String(a.id)] : 1e9;
      const ib = Object.prototype.hasOwnProperty.call(idxMap, String(b.id)) ? idxMap[String(b.id)] : 1e9;
      if (ia !== ib) return ia - ib;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (Number(b.rating) || 0) - (Number(a.rating) || 0);
    });
  };
  HS.brandHTML = HS.brandHTML || function () {
    const st = HS.settings(), nm = st.platformName || 'HumSung';
    if (!String(st.logo || '').trim()) return '<img class="hs-logo hs-l" src="images/logo/humsung-logo.png" alt="HumSung – सम्बन्ध से शादी तक"><img class="hs-logo hs-d" src="images/logo/humsung-logo-white.png" alt="HumSung – सम्बन्ध से शादी तक">';
    const logo = String(st.logo || '').trim();
    const mark = logo ? '<img class="brand-logo" src="' + esc(logo) + '" alt="' + esc(nm) + ' logo">' : HS.Art.logoMark();
    return mark + '<span class="bt"><span class="bn">' + (nm === 'HumSung' ? 'Hum<b>Sung</b>' : esc(nm)) + '</span><span class="bsl" lang="hi">सम्बन्ध से शादी तक।</span></span>';
  };
  HS.refreshBrand = function () {
    const html = HS.brandHTML();
    HS.$$('.brand').forEach(el => { el.innerHTML = html; });
    const st = HS.settings();
    const logo = String(st.logo || '').trim();
    if (logo && (/^https?:\/\//i.test(logo) || /^data:image\//i.test(logo))) {
      let fav = document.querySelector('link[rel="icon"]');
      if (!fav) { fav = document.createElement('link'); fav.rel = 'icon'; document.head.appendChild(fav); }
      fav.href = logo;
    }
  };
  HS.validate = function (f, rules) {
    let ok = true; HS.$$('.field', f).forEach(l => l.classList.remove('bad'));
    Object.keys(rules).forEach(k => { const el = f.elements[k]; if (!el) return; const msg = rules[k](el.value.trim(), el), lab = el.closest('.field'); if (msg) { ok = false; if (lab) { lab.classList.add('bad'); HS.$('.err', lab).textContent = msg; } } });
    if (!ok) { const b = HS.$('.field.bad input,.field.bad select,.field.bad textarea', f); b && b.focus(); }
    return ok;
  };
})();

/* ===== Opening popup (shared by site + admin preview) ===== */
(function () {
  HS.popupImg = function (img) { if (!img) return ''; return img.indexOf('gen:') === 0 ? HS.Art.banner({ w: 1200, h: 630, title: 'Special offer', sub: 'Premium membership · limited time', tag: 'EXPLORE PLANS', c1: '#6B0F3A', c2: '#C0266C', seed: 'pop' }) : img; };
  function safePopupUrl(raw) {
    const u = String(raw || '').trim();
    if (!u) return '';
    if (u.charAt(0) === '#') return u;
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return 'https://' + u;
    return '';
  }
  HS.showPopup = function (p, opt) {
    opt = opt || {}; document.querySelectorAll('.pop-back').forEach(x => x.remove());
    const back = document.createElement('div'); back.className = 'pop-back' + (opt.preview ? ' is-preview' : ''); back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
    const img = HS.popupImg(p.image);
    const dest = safePopupUrl(p.url);
    const isExt = dest && dest.charAt(0) !== '#';
    const ctaHtml = p.cta
      ? '<a class="btn btn-primary btn-lg" data-pop-cta href="' + HS.esc(dest || '#') + '"' + (isExt && !opt.preview ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + HS.esc(p.cta) + '</a>'
      : '';
    back.innerHTML = '<div class="pop-card">' +
      '<button type="button" class="pop-x" aria-label="Close popup" data-pop-close>' + HS.icon('x', 20) + '</button>' +
      (img ? '<div class="pop-img"><img src="' + img + '" alt="' + HS.esc(p.heading || 'HumSung') + '"></div>' : '') +
      '<div class="pop-body"><span class="eyebrow">' + (opt.preview ? 'Preview' : 'HumSung') + '</span>' +
      (p.heading ? '<h3>' + HS.esc(p.heading) + '</h3>' : '') +
      (p.desc ? '<p>' + HS.esc(p.desc) + '</p>' : '') +
      ctaHtml +
      '<button type="button" class="pop-skip" data-pop-close>No, thanks</button></div></div>';
    document.body.appendChild(back); document.body.classList.add('noscroll');
    requestAnimationFrame(() => requestAnimationFrame(() => back.classList.add('in')));
    let done = false;
    const close = () => { if (done) return; done = true; back.classList.remove('in'); back.classList.add('out'); document.removeEventListener('keydown', esc); setTimeout(() => { back.remove(); if (!document.querySelector('.modal-back,.pop-back')) document.body.classList.remove('noscroll'); }, 320); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    back.addEventListener('click', e => {
      if (e.target === back || e.target.closest('[data-pop-close]')) return close();
      const c = e.target.closest('[data-pop-cta]'); if (!c) return;
      if (opt.preview || !dest || dest.charAt(0) === '#') {
        e.preventDefault();
        close();
        if (!opt.preview && dest && dest.charAt(0) === '#') HS.go(dest);
      } else {
        close();
      }
    });
    return { el: back, close };
  };
  let popupSeen = false;
  let popupDay = '';
  let popupTimer = null;
  HS.resetPopupSeen = function () { popupSeen = false; popupDay = ''; };
  HS.popupDue = function (p) {
    if (!p || !p.enabled) return false;
    if (!(String(p.heading || '').trim() || String(p.image || '').trim() || String(p.desc || '').trim())) return false;
    if (p.frequency === 'always') return true;
    if (p.frequency === 'daily') return popupDay !== new Date().toDateString();
    return !popupSeen;
  };
  function isHomeHash() {
    const seg0 = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return !seg0 || seg0 === 'home';
  }
  HS.homePopup = function () {
    const p = HS.Store.get('popup');
    if (!isHomeHash() || !HS.popupDue(p)) return;
    if (document.querySelector('.pop-back') || document.querySelector('.modal-back.in')) return;
    clearTimeout(popupTimer);
    popupTimer = setTimeout(() => {
      popupTimer = null;
      if (!isHomeHash()) return;
      if (document.querySelector('.pop-back') || document.querySelector('.modal-back.in')) return;
      const latest = HS.Store.get('popup');
      if (!HS.popupDue(latest)) return;
      popupSeen = true;
      popupDay = new Date().toDateString();
      HS.showPopup(latest);
    }, 900);
  };

  /* ---------- Hobbies & Interests categorized emoji picker (up to 10, with manual Others) ---------- */
  const HOBBY_MAX = 10;
  HS.HOBBY_MAX = HOBBY_MAX;
  function hobbyEmojiMap() {
    const map = new Map();
    const cats = (HS.Lists && HS.Lists.hobbyCategories) || [];
    cats.forEach(c => (c.items || []).forEach(it => map.set(it.label.toLowerCase(), it.emoji)));
    return map;
  }
  HS.hobbyEmoji = function (label) {
    const k = String(label || '').trim().toLowerCase();
    return hobbyEmojiMap().get(k) || '✨';
  };
  HS.parseHobbies = function (val) {
    const seen = new Set();
    const out = [];
    String(val || '').split(',').forEach(s => {
      const t = s.trim();
      if (!t || /^others$/i.test(t)) return;
      const k = t.toLowerCase();
      if (seen.has(k) || out.length >= HOBBY_MAX) return;
      seen.add(k);
      out.push(t);
    });
    return out;
  };
  HS.renderHobbiesBox = function (val, nameAttr) {
    const items = HS.parseHobbies(val);
    const nm = HS.esc(nameAttr || 'hobbies');
    const tags = items.length
      ? '<div class="hb-sel-tags">' + items.map(h =>
          '<span class="hb-sel-tag"><span class="hb-sel-ico">' + HS.hobbyEmoji(h) + '</span><span>' + HS.esc(h) + '</span>' +
          '<button type="button" class="hb-sel-rm" data-hb-rm="' + HS.esc(h) + '" aria-label="Remove ' + HS.esc(h) + '">&times;</button></span>'
        ).join('') + '</div>'
      : '<div class="hb-empty-hint">Pick up to ' + HOBBY_MAX + ' hobbies &amp; interests with categories</div>';
    return '<input type="hidden" name="' + nm + '" value="' + HS.esc(items.join(', ')) + '">' +
      '<div class="hb-field-box" data-hb-box="' + nm + '">' +
        tags +
        '<div class="hb-field-foot">' +
          '<button type="button" class="hb-open-btn" data-hb-open="' + nm + '">' +
            '<span>' + (items.length ? 'Edit Hobbies &amp; Interests' : '+ Choose Hobbies &amp; Interests') + '</span>' +
            '<span class="hb-cnt-pill">' + items.length + '/' + HOBBY_MAX + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';
  };
  HS.openHobbiesPicker = function (currentVal, onDone) {
    const cats = (HS.Lists && HS.Lists.hobbyCategories) || [];
    const knownSet = new Set();
    cats.forEach(c => (c.items || []).forEach(it => knownSet.add(it.label.toLowerCase())));
    let selected = HS.parseHobbies(currentVal);
    const expanded = new Set();
    let otherOpen = selected.some(h => !knownSet.has(h.toLowerCase()));
    const hasSel = lbl => selected.some(x => x.toLowerCase() === lbl.toLowerCase());
    const customItems = () => selected.filter(h => !knownSet.has(h.toLowerCase()));

    const back = document.createElement('div');
    back.className = 'hb-overlay';
    back.setAttribute('role', 'dialog');
    back.setAttribute('aria-modal', 'true');
    back.setAttribute('aria-label', 'Add Hobbies & Interests');
    back.innerHTML =
      '<div class="hb-sheet">' +
        '<div class="hb-head">' +
          '<button type="button" class="hb-close" data-hb-close aria-label="Close">&times;</button>' +
          '<h2>Add interests</h2>' +
          '<p>Pick up to ' + HOBBY_MAX + ' to show what you\'re into and stand out to the right people.</p>' +
        '</div>' +
        '<div class="hb-body" id="hb-body"></div>' +
        '<div class="hb-foot">' +
          '<button type="button" class="hb-cta" id="hb-cta">Continue with ' + selected.length + '/' + HOBBY_MAX + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(back);
    requestAnimationFrame(() => back.classList.add('in'));

    const body = HS.$('#hb-body', back);
    const cta = HS.$('#hb-cta', back);
    const close = () => {
      document.removeEventListener('keydown', onKey);
      back.classList.remove('in');
      setTimeout(() => back.remove(), 180);
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);

    function syncCta() {
      if (cta) cta.textContent = 'Continue with ' + selected.length + '/' + HOBBY_MAX;
    }

    function addCustomFromInput(silentEmpty) {
      const inp = HS.$('#hb-other-inp', back);
      if (!inp) return false;
      const raw = inp.value.trim();
      if (!raw) {
        if (!silentEmpty) HS.toast('Please type a hobby or interest', 'info');
        return false;
      }
      const parts = raw.split(',').map(s => s.trim()).filter(Boolean);
      let added = 0;
      for (const p of parts) {
        if (/^others$/i.test(p)) continue;
        if (hasSel(p)) continue;
        if (selected.length >= HOBBY_MAX) {
          HS.toast('You can select up to ' + HOBBY_MAX + ' hobbies & interests', 'info');
          break;
        }
        selected.push(p);
        added++;
      }
      inp.value = '';
      if (added) { paint(); syncCta(); }
      return added > 0;
    }

    function paint() {
      const prevScroll = body.scrollTop;
      const prevOtherVal = (HS.$('#hb-other-inp', back) || {}).value || '';
      const customs = customItems();
      const catsHtml = cats.map((cat, idx) => {
        const isExp = expanded.has(idx);
        const list = cat.items || [];
        const shown = isExp ? list : list.slice(0, 6);
        const hasMore = list.length > 6;
        return '<section class="hb-cat">' +
          '<h3>' + HS.esc(cat.title) + '</h3>' +
          '<div class="hb-grid">' +
            shown.map(it => {
              const on = hasSel(it.label);
              return '<button type="button" class="hb-pill' + (on ? ' on' : '') + '" data-hb-pick="' + HS.esc(it.label) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                '<span class="hb-ico" aria-hidden="true">' + it.emoji + '</span>' +
                '<span class="hb-lbl">' + HS.esc(it.label) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          (hasMore ? '<div class="hb-more-wrap"><button type="button" class="hb-more" data-hb-more="' + idx + '">' + (isExp ? 'Show less' : 'Show more') + '</button></div>' : '') +
        '</section>';
      }).join('');

      const otherHtml = '<section class="hb-cat hb-cat-other">' +
        '<h3>Others</h3>' +
        '<div class="hb-grid">' +
          customs.map(c =>
            '<button type="button" class="hb-pill on" data-hb-pick="' + HS.esc(c) + '" aria-pressed="true">' +
              '<span class="hb-ico" aria-hidden="true">✨</span>' +
              '<span class="hb-lbl">' + HS.esc(c) + '</span>' +
              '<span class="hb-x" aria-hidden="true">&times;</span>' +
            '</button>'
          ).join('') +
          '<button type="button" class="hb-pill' + (otherOpen ? ' on-soft' : '') + '" data-hb-other-tg>' +
            '<span class="hb-ico" aria-hidden="true">✏️</span>' +
            '<span class="hb-lbl">Others</span>' +
          '</button>' +
        '</div>' +
        (otherOpen
          ? '<div class="hb-other-row">' +
              '<input type="text" id="hb-other-inp" class="hb-other-inp" maxlength="60" value="' + HS.esc(prevOtherVal) + '" placeholder="Type your hobby or interest manually…">' +
              '<button type="button" class="hb-other-add" id="hb-other-add">+ Add</button>' +
            '</div>'
          : '') +
      '</section>';

      body.innerHTML = catsHtml + otherHtml;
      body.scrollTop = prevScroll;
      syncCta();
    }

    paint();

    back.addEventListener('click', e => {
      if (e.target === back || e.target.closest('[data-hb-close]')) { close(); return; }
      const more = e.target.closest('[data-hb-more]');
      if (more) {
        const idx = +more.dataset.hbMore;
        if (expanded.has(idx)) expanded.delete(idx); else expanded.add(idx);
        paint();
        return;
      }
      if (e.target.closest('[data-hb-other-tg]')) {
        otherOpen = !otherOpen;
        paint();
        if (otherOpen) {
          const inp = HS.$('#hb-other-inp', back);
          if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
        }
        return;
      }
      if (e.target.closest('#hb-other-add')) {
        addCustomFromInput(false);
        const inp = HS.$('#hb-other-inp', back);
        if (inp) inp.focus();
        return;
      }
      const pick = e.target.closest('[data-hb-pick]');
      if (pick) {
        const lbl = pick.dataset.hbPick;
        const ix = selected.findIndex(x => x.toLowerCase() === lbl.toLowerCase());
        if (ix >= 0) {
          selected.splice(ix, 1);
        } else {
          if (selected.length >= HOBBY_MAX) {
            HS.toast('You can select up to ' + HOBBY_MAX + ' hobbies & interests', 'info');
            return;
          }
          selected.push(lbl);
        }
        paint();
        return;
      }
      if (e.target.closest('#hb-cta')) {
        addCustomFromInput(true);
        const out = selected.join(', ');
        close();
        if (typeof onDone === 'function') onDone(out, selected.slice());
      }
    });

    back.addEventListener('keydown', e => {
      if (e.target && e.target.id === 'hb-other-inp' && e.key === 'Enter') {
        e.preventDefault();
        addCustomFromInput(false);
      }
    });
  };
})();
