/* HumSung – public app shell, router, shared components, auth */
(function () {
  const { $, $$, esc, icon } = { $: HS.$, $$: HS.$$, esc: HS.esc, icon: HS.icon };
  const S = HS.Store, A = HS.Art;
  const R = {};
  HS.route = (n, fn) => (R[n] = fn);
  HS.go = h => { if (location.hash === h) render(); else location.hash = h; };
  HS.user = () => S.currentUser();

  /* ---------- branding ---------- */
  HS.settings = () => (S.peek ? S.peek('settings', {}) : S.get('settings', {}));
  HS.brandHTML = function () {
    const st = HS.settings(), nm = st.platformName || 'HumSung';
    if (!String(st.logo || '').trim()) return '<img class="hs-logo hs-l" src="images/logo/humsung-logo.png" alt="HumSung – सम्बन्ध से शादी तक"><img class="hs-logo hs-d" src="images/logo/humsung-logo-white.png" alt="HumSung – सम्बन्ध से शादी तक">';
    const mark = st.logo ? '<img class="brand-logo" src="' + esc(st.logo) + '" alt="' + esc(nm) + ' logo">' : A.logoMark();
    const label = nm === 'HumSung' ? 'Hum<b>Sung</b>' : esc(nm);
    return mark + '<span class="bt"><span class="bn">' + label + '</span><span class="bsl" lang="hi">सम्बन्ध से शादी तक।</span></span>';
  };
  HS.applyBranding = function () {
    const st = HS.settings();
    if (st.primary) { document.documentElement.style.setProperty('--primary', st.primary); }
    document.title = (st.platformName || 'HumSung') + ' – Matrimony, Biodata & Wedding Vendors';
    const seo = S.get('seo', {}) || {};
    if (seo.title) document.title = seo.title;
    const nm = (n, v) => { if (!v) return; let m = document.querySelector('meta[name="' + n + '"]'); if (!m) { m = document.createElement('meta'); m.name = n; document.head.appendChild(m); } m.content = v; };
    nm('description', seo.desc); nm('keywords', seo.keywords); nm('robots', seo.robots === 'noindex' ? 'noindex, nofollow' : '');
    if (seo.canonical) { let l = document.querySelector('link[rel="canonical"]'); if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); } l.href = seo.canonical; }
    const lp = S.get('linkPreview', {});
    const ogImg = lp.image && lp.image.indexOf('gen:') !== 0 && lp.image.indexOf('data:') !== 0 ? lp.image : '';
    [['og:title', lp.title], ['og:description', lp.desc], ['og:url', lp.url], ['og:image', ogImg], ['og:image:secure_url', ogImg]].forEach(([p, v]) => { if (!v && p.indexOf('og:image') === 0) return; let m = document.querySelector('meta[property="' + p + '"]'); if (!m) { m = document.createElement('meta'); m.setAttribute('property', p); document.head.appendChild(m); } m.content = v || ''; });
    [['twitter:title', lp.title], ['twitter:description', lp.desc], ['twitter:image', ogImg]].forEach(([n, v]) => { if (!v && n === 'twitter:image') return; nm(n, v); });
    if (HS.refreshBrand) HS.refreshBrand();
  };

  /* ---------- authentication (Supabase Auth when connected, local fallback otherwise) ---------- */
  HS.Auth = {
    async login(idf, pass) {
      if (HS.SB && HS.SB.isEnabled()) {
        return HS.SB.auth.login(idf, pass);
      }
      const k = String(idf || '').trim().toLowerCase().replace(/\s/g, '');
      const u = S.users().find(x => x.pass && (x.email.toLowerCase() === k || String(x.mobile).replace(/\s/g, '') === k || String(x.mobile).replace(/[\s+]/g, '').slice(-10) === k.replace(/\D/g, '').slice(-10) && k.replace(/\D/g, '').length >= 10));
      if (!u) return { err: 'No account found with that email / mobile.' };
      if (u.status === 'Suspended') return { err: 'This account has been suspended by admin.' };
      if (u.pass !== btoa(pass)) return { err: 'Incorrect password.' };
      S.set('session', u.id); return { user: u };
    },
    async logout() {
      if (HS.SB && HS.SB.isEnabled()) {
        await HS.SB.auth.logout();
        return;
      }
      S.set('session', null);
    },
    async register(d) {
      if (HS.SB && HS.SB.isEnabled()) {
        return HS.SB.auth.register(d);
      }
      const us = S.users();
      if (us.some(u => u.email.toLowerCase() === d.email.toLowerCase())) return { err: 'This email is already registered.' };
      const u = {
        id: 'U' + Date.now().toString(36).toUpperCase(), name: d.name, gender: d.gender, dob: d.dob, mobile: d.mobile, email: d.email, pass: btoa(d.pass), city: d.city, religion: d.religion, caste: d.caste || 'Not specified',
        education: '', occupation: '', income: '', marital: 'Unmarried', height: '', about: '', pref: '', plan: 'free', createdAt: Date.now(), profileLive: false, status: 'Active', verified: false, online: true, views: 0, prefs: { showJoin: true, showOnline: true, showCaste: false, vis: 'everyone' }
      };
      us.push(u); S.set('users', us); S.set('session', u.id); S.notify('New user registered: ' + u.name, 'user', u.id); return { user: u };
    }
  };
  HS.photoLocked = function () {
    const v = HS.settings().visibility, u = HS.user();
    if (v === 'members') return !u; if (v === 'premium') return !u || u.plan === 'free'; return false;
  };
  HS.requireLogin = function (why) {
    if (HS.user()) return true;
    const m = HS.modal({
      size: 'sm', title: 'Sign in to continue',
      body: '<p class="muted small mb">' + esc(why || 'Please sign in to use this feature.') + '</p><form id="ql" novalidate class="grid" style="gap:12px">' + HS.field('idf', 'Email or mobile', { req: 1, type: 'text', ph: 'you@example.com or 10-digit mobile' }) + '<label class="field"><span>Password</span><input name="pass" type="password" required></label><div class="row end"><a href="#/forgot-password" data-close class="small bold" style="color:var(--primary)">Forgot password?</a></div><em class="err" id="ql-err" style="color:var(--bad);font-size:13px;font-style:normal"></em><button class="btn btn-primary btn-block" id="ql-btn">Sign in</button></form><p class="center small mt-s muted">New here? <a href="#/register" data-close style="color:var(--primary);font-weight:700">Create account</a></p>'
    });
    const f = m.$('#ql');
    function done(r) {
      const btn = m.$('#ql-btn'); if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
      if (!r || r.err) { m.$('#ql-err').textContent = (r && r.err) || 'Sign in failed'; return; }
      m.close(); HS.toast('Signed in as ' + ((r.user && r.user.name) || 'Member')); renderHeader(); render();
    }
    f.onsubmit = async e => {
      e.preventDefault();
      const d = HS.formData(f), btn = m.$('#ql-btn');
      if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
      try {
        done(await HS.Auth.login(d.idf, f.elements.pass ? f.elements.pass.value : d.pass));
      } catch (err) {
        done({ err: (err && err.message) || 'Sign in failed' });
      }
    };
    return false;
  };

  /* ---------- shared components ---------- */
  const C = HS.C = {};
  C.sent = () => new Set((S.peek ? S.peek('requests', []) : S.get('requests', [])).filter(r => r.dir === 'sent').map(r => r.pid));
  C.pcard = function (p, ctx) {
    ctx = ctx || {}; const sl = (S.peek ? S.peek('shortlist', []) : S.get('shortlist', [])).includes(p.id), sent = ctx.sent ? ctx.sent.has(p.id) : C.sent().has(p.id), lock = HS.photoLocked();
    const mar = HS.normalizeMarital ? HS.normalizeMarital(p.marital) : (p.marital || 'Unmarried');
    const cu = HS.user();
    const isSelf = !!(cu && (cu.profileId === p.id || (p.userId && p.userId === cu.id)));
    const recRow = isSelf ? '' : (ctx.recMode
      ? '<div class="act-rec"><button class="btn btn-sm btn-skip" data-act="skip" data-id="' + p.id + '">' + icon('x', 13) + 'Skip</button><button class="btn btn-sm btn-blk" data-act="block" data-id="' + p.id + '">' + icon('ban', 13) + 'Block</button></div>'
      : (ctx.hideSkip ? '' : '<div class="act-skip"><button class="btn btn-sm btn-skip" data-act="skip" data-id="' + p.id + '">' + icon('x', 13) + 'Skip</button></div>'));
    return '<article class="pcard" data-reveal><div class="ph ' + (lock ? 'blur-photo' : '') + '" data-act="view" data-id="' + p.id + '"><img src="' + HS.photo(p) + '" alt="' + esc(p.name) + ', ' + p.age + '" loading="lazy">' + (lock ? '<div class="lock-ov"><span>' + icon('lock', 14) + 'Sign in to view photo</span></div>' : '') + '<div class="tags">' + (p.featured ? '<span class="badge gold">' + icon('star', 12) + 'Featured</span>' : '') + (p.verified ? '<span class="badge ok">' + icon('verified', 12) + 'Verified</span>' : '') + '</div>' + (p.online ? '<div class="on-b"><i class="dot"></i>Online</div>' : '') + '<div class="nm">' + esc(p.name) + ', ' + p.age + '<span>' + icon('pin', 13) + esc(p.city) + '</span></div></div>' +
      '<div class="bd"><div>' + icon('sparkle', 15) + '<span>' + esc(p.religion) + ' · ' + esc(p.caste) + '</span></div><div>' + icon('grad', 15) + '<span>' + esc(p.education) + '</span></div><div>' + icon('brief', 15) + '<span>' + esc(p.occupation) + '</span></div><div>' + icon('heart', 15) + '<span>' + esc(mar) + '</span></div></div>' +
      '<div class="act"><button class="btn btn-ghost btn-sm" data-act="view" data-id="' + p.id + '">View Profile</button><button class="btn ' + (sent ? 'btn-ghost' : 'btn-primary') + ' btn-sm" data-act="interest" data-id="' + p.id + '">' + icon('heart', 14) + (sent ? 'Interest Sent' : 'Send Interest') + '</button><button class="btn btn-ghost btn-sm" data-act="msg" data-id="' + p.id + '">' + icon('msg', 14) + 'Message</button><button class="btn btn-ghost btn-sm ' + (sl ? 'sl-on' : '') + '" data-act="shortlist" data-id="' + p.id + '">' + icon('bookmark', 14, sl ? 'filled' : '') + (sl ? 'Shortlisted' : 'Shortlist') + '</button></div>' + recRow + '</article>';
  };
  C.orow = p => '<div class="orow" data-act="preview" data-id="' + p.id + '"><div class="av"><img src="' + HS.photo(p) + '" alt="' + esc(p.name) + '" loading="lazy" class="' + (HS.photoLocked() ? 'blur-photo' : '') + '"><i class="dot"></i></div><div class="info"><b>' + esc(p.name.split(' ')[0] + (p.name.split(' ')[1] ? ' ' + p.name.split(' ')[1][0] : '')) + ', ' + p.age + '</b><div>' + esc(p.city) + '</div><div>' + esc(HS.normalizeMarital ? HS.normalizeMarital(p.marital) : p.marital) + ', ' + esc(p.religion) + '</div></div><button class="btn btn-green" data-act="msg" data-id="' + p.id + '">Message</button></div>';
  C.ad = function (idx) {
    const ads = S.get('ads', []).filter(a => a.enabled && !a.hidden && a.slot !== 'top'); const ad = ads[idx % (ads.length || 1)]; if (!ad) return '';
    return '<a class="ad-slot" href="' + esc(ad.url || '#') + '" data-act="adclick" data-id="' + ad.id + '" data-native="1" target="_blank" rel="noopener sponsored"><img src="' + HS.adImg(ad) + '" alt="' + esc(ad.desc || 'Advertisement') + '" loading="lazy">' + (ad.label ? '<span class="ad-lab">AD</span>' : '') + '</a>';
  };
  const adLink = (a, cls) => (a.url ? '<a class="' + cls + '" href="' + esc(a.url) + '" data-act="adclick" data-id="' + a.id + '" data-native="1"' + (a.url.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener sponsored"') + '>' : '<div class="' + cls + '" data-act="adclick" data-id="' + a.id + '">');
  const adEnd = a => (a.url ? '</a>' : '</div>');
  /* homepage top banner: first enabled, visible ad in the "top" slot */
  C.topAd = function () {
    const a = S.get('ads', []).find(x => x.slot === 'top' && x.enabled && !x.hidden); if (!a) return '';
    return '<div class="container ad-top">' + adLink(a, 'ad-slot ad-wide') + '<img src="' + HS.adImg(a) + '" alt="' + esc(a.desc || 'Advertisement') + '">' + (a.label ? '<span class="ad-lab">AD</span>' : '') + adEnd(a) + '</div>';
  };
  /* homepage middle slider: up to 10 enabled, visible ads in the "slider" slot, in saved order */
  C.adSlider = function (compact) {
    const ads = S.get('ads', []).filter(x => x.slot !== 'top' && x.enabled && !x.hidden).slice(0, 10); if (!ads.length) return '';
    const wrapO = compact ? '' : '<section class="section ad-sec"><div class="container">', wrapC = compact ? '' : '</div></section>';
    let autoOn = true;
    try { if (sessionStorage.getItem('hs_ad_auto') === '0') autoOn = false; } catch (e) {}
    const pauseSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1"/><rect x="13.5" y="4" width="4.5" height="16" rx="1"/></svg>';
    const playSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    const playPauseCtrls = ads.length > 1
      ? '<div class="ad-pp-bar" role="group" aria-label="Slider playback">' +
          '<button type="button" class="ad-pp-btn' + (!autoOn ? ' on' : '') + '" data-auto="0" aria-label="Pause ads" aria-pressed="' + (!autoOn ? 'true' : 'false') + '" title="Pause">' + pauseSvg + '</button>' +
          '<button type="button" class="ad-pp-btn' + (autoOn ? ' on' : '') + '" data-auto="1" aria-label="Play ads" aria-pressed="' + (autoOn ? 'true' : 'false') + '" title="Play">' + playSvg + '</button>' +
        '</div>'
      : '';
    return wrapO + '<div class="ad-slider' + (compact ? ' compact' : '') + '" id="ad-slider" aria-roledescription="carousel" aria-label="Sponsored">' +
      '<div class="ad-stage">' +
        (ads.length > 1 ? '<button type="button" class="ad-nav prev" aria-label="Previous ad" data-ad="-1">' + HS.icon('left', 26) + '</button>' : '') +
        '<div class="ad-track">' + ads.map((a, i) => '<div class="ad-slide" aria-label="Ad ' + (i + 1) + ' of ' + ads.length + '">' + adLink(a, 'ad-cell') + '<img src="' + HS.adImg(a, compact) + '" alt="' + esc(a.desc || 'Advertisement') + '">' + (a.label ? '<span class="ad-lab">AD</span>' : '') + adEnd(a) + '</div>').join('') + '</div>' +
        (ads.length > 1 ? '<button type="button" class="ad-nav next" aria-label="Next ad" data-ad="1">' + HS.icon('right', 26) + '</button>' : '') +
        playPauseCtrls +
      '</div>' +
      (ads.length > 1 ? '<div class="ad-dots">' + ads.map((a, i) => '<button type="button" aria-label="Go to ad ' + (i + 1) + '" data-dot="' + i + '"' + (i === 0 ? ' class="on"' : '') + '></button>').join('') + '</div>' : '') +
    '</div>' + wrapC;
  };
  HS.mountAdSlider = function (root) {
    const sl = HS.$('#ad-slider', root); if (!sl) return; const tr = HS.$('.ad-track', sl), n = tr.children.length, dots = HS.$$('.ad-dots button', sl); let i = 0, timer, x0 = null;
    let autoPlay = true;
    try { if (sessionStorage.getItem('hs_ad_auto') === '0') autoPlay = false; } catch (e) {}
    const go = k => { i = (k + n) % n; tr.style.transform = 'translate3d(' + (-100 * i) + '%,0,0)'; dots.forEach((d, j) => d.classList.toggle('on', j === i)); };
    const stop = () => { clearInterval(timer); timer = null; };
    const play = () => { stop(); if (autoPlay && n > 1) timer = setInterval(() => { if (!sl.isConnected) return stop(); go(i + 1); }, 5000); };
    const ppBtns = HS.$$('.ad-pp-btn[data-auto]', sl);
    const syncBtns = () => {
      ppBtns.forEach(btn => {
        const isPlay = btn.dataset.auto === '1';
        const active = isPlay ? autoPlay : !autoPlay;
        btn.classList.toggle('on', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    };
    syncBtns();
    sl.addEventListener('click', e => {
      const pp = e.target.closest('.ad-pp-btn[data-auto]');
      if (pp) {
        e.preventDefault();
        e.stopPropagation();
        autoPlay = pp.dataset.auto === '1';
        try { sessionStorage.setItem('hs_ad_auto', autoPlay ? '1' : '0'); } catch (er) {}
        syncBtns();
        if (autoPlay) play(); else stop();
        return;
      }
      const b = e.target.closest('[data-ad]'), d = e.target.closest('[data-dot]');
      if (b) { e.preventDefault(); e.stopPropagation(); go(i + (+b.dataset.ad)); play(); }
      else if (d) { e.preventDefault(); go(+d.dataset.dot); play(); }
    });
    sl.addEventListener('mouseenter', stop); sl.addEventListener('mouseleave', play);
    sl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    sl.addEventListener('touchend', e => { if (x0 != null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; } play(); });
    play();
  };
  C.head = (title, sub, crumb) => '<div class="page-head"><div class="container">' + (crumb ? '<div class="crumbs">' + crumb + '</div>' : '') + '<h1 class="title-l">' + title + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></div>';
  C.gate = (t, d) => '<section class="section"><div class="container"><div class="card pad empty" style="max-width:560px;margin:0 auto">' + icon('lock') + '<h4>' + esc(t) + '</h4><p>' + esc(d) + '</p><div class="row gap wrap mt" style="justify-content:center"><a class="btn btn-primary" href="#/login">Sign in</a><a class="btn btn-ghost" href="#/register">Create account</a></div></div></div></section>';
  C.compat = function (p, u) {
    if (!u) return 0; let s = 62;
    if (u.religion === p.religion) s += 12; if (u.caste === p.caste) s += 6; if (u.city === p.city) s += 6; if (Math.abs((HS.ageFrom(u.dob) || 28) - p.age) <= 6) s += 8; if (u.education && u.education === p.education) s += 3;
    return Math.min(98, s);
  };

  /* ---------- actions ---------- */
  HS.sendInterest = function (pid) {
    if (!HS.requireLogin('Sign in to send interests.')) return false;
    const rs = S.get('requests', []); const ex = rs.find(r => r.pid === pid && r.dir === 'sent');
    if (ex) { HS.toast('You already sent an interest to this profile', 'info'); return false; }
    const rec = rs.find(r => r.pid === pid && r.dir === 'received' && r.status === 'pending');
    if (rec) { rec.status = 'accepted'; rec.mutual = true; S.set('requests', rs); HS.toast('It\'s a mutual match! 🎉'); return true; }
    rs.unshift({ id: 'R' + Date.now(), pid, dir: 'sent', status: 'pending', mutual: false, date: Date.now() }); S.set('requests', rs);
    HS.toast('Interest sent to ' + S.profile(pid).name.split(' ')[0]); return true;
  };
  HS.upgradeModal = function (why) {
    const plans = S.get('plans', []).filter(p => p.enabled && p.price > 0);
    HS.modal({ size: 'lg', title: 'Upgrade to keep chatting', body: '<p class="muted mb">' + esc(why || 'You have used all of today\'s free messages.') + '</p><div class="grid g2">' + plans.map(p => '<div class="plan ' + (p.badge === 'Most popular' ? 'hot' : '') + '" style="padding:20px"><h4>' + esc(p.name) + '</h4><div class="price" style="font-size:30px">' + HS.inr(p.price) + '<small>/month</small></div><p class="small muted">' + (p.dailyMsgs ? p.dailyMsgs + ' messages/day' : 'Unlimited messages') + '</p><a class="btn btn-primary btn-sm mt-s plan-cta" href="#/checkout/' + p.id + '" data-close>Choose ' + esc(p.name) + '</a></div>').join('') + '</div>' });
  };
  HS.openChat = function (pid) {
    if (!HS.requireLogin('Sign in to message members.')) return;
    const u = HS.user();
    const p = S.profile(pid);
    if (u && (u.profileId === pid || (p && p.userId && p.userId === u.id))) {
      return HS.toast('You cannot message your own profile', 'info');
    }
    HS.go('#/messages/' + pid);
  };
  HS.preview = function (id) {
    const p = S.profile(id); if (!p) return; const lock = HS.photoLocked();
    const m = HS.modal({
      size: 'sm', body: '<div class="center"><div style="position:relative;width:130px;margin:0 auto 12px"><img class="avatar ' + (lock ? 'blur-photo' : '') + '" style="width:130px;height:130px;border:4px solid var(--blush)" src="' + HS.photo(p) + '" alt="' + esc(p.name) + '">' + (p.online ? '<i class="dot" style="position:absolute;right:8px;bottom:8px;width:20px;height:20px;background:#46c452"></i>' : '') + '</div><h3 style="font-family:var(--f-head);font-size:24px">' + esc(p.name) + ', ' + p.age + '</h3><p class="muted small">' + (p.online ? '<span style="color:var(--ok);font-weight:700">● Online now</span>' : 'Last seen ' + HS.ago(Date.now() - p.lastActive * 60000)) + '</p></div><div class="kv mt" style="grid-template-columns:1fr 1fr"><div><span>Location</span>' + esc(p.city) + '</div><div><span>Marital status</span>' + esc(p.marital) + '</div><div><span>Religion</span>' + esc(p.religion) + '</div><div><span>Education</span>' + esc(p.education) + '</div></div><p class="small muted mt">' + esc(p.about) + '</p><div class="row gap mt wrap"><button class="btn btn-green grow" data-pm="msg">' + icon('msg', 16) + 'Message</button><button class="btn btn-ghost grow" data-pm="int">' + icon('heart', 16) + 'Send Interest</button></div><a class="btn btn-ghost btn-block mt-s" href="#/profile/' + p.id + '" data-close>View full profile</a>'
    });
    m.el.addEventListener('click', e => { const b = e.target.closest('[data-pm]'); if (!b) return; if (b.dataset.pm === 'msg') { m.close(); HS.openChat(id); } else if (HS.sendInterest(id)) { b.innerHTML = icon('check', 16) + 'Sent'; b.disabled = true; } });
  };

  const actions = {
    view: d => HS.go('#/profile/' + d.id),
    preview: d => HS.preview(d.id),
    msg: d => HS.openChat(d.id),
    interest: (d, el) => { if (HS.sendInterest(d.id)) { el.className = 'btn btn-ghost btn-sm'; el.innerHTML = icon('heart', 14) + 'Interest Sent'; } },
    shortlist: (d, el) => {
      if (!HS.requireLogin('Sign in to shortlist profiles.')) return;
      let sl = S.get('shortlist', []); const on = sl.includes(d.id); sl = on ? sl.filter(x => x !== d.id) : sl.concat(d.id); S.set('shortlist', sl);
      if (el.classList.contains('btn-sm') || el.classList.contains('btn')) el.innerHTML = icon('bookmark', 14, on ? '' : 'filled') + (on ? 'Shortlist' : 'Shortlisted'); else el.classList.toggle('on', !on);
      HS.toast(on ? 'Removed from shortlist' : 'Added to shortlist', on ? 'info' : 'ok');
      if (HS.onShortlist) HS.onShortlist();
    },
    skip: (d, el) => {
      if (!HS.requireLogin('Sign in to skip profiles.')) return;
      const sk = S.get('skipped', []).slice();
      if (!sk.includes(d.id)) { sk.push(d.id); S.set('skipped', sk); }
      const sl = S.get('shortlist', []);
      if (sl.includes(d.id)) S.set('shortlist', sl.filter(x => x !== d.id));
      HS.toast('Profile skipped — hidden from your matches', 'info');
      const card = el && el.closest && el.closest('.pcard');
      if (HS.onRecChange) HS.onRecChange();
      else if (card) card.remove();
    },
    block: async d => {
      if (!HS.requireLogin('Sign in to block profiles.')) return;
      const p = S.profile(d.id);
      const ok = await HS.confirm('Block ' + (p ? p.name : 'this profile') + '? Neither of you will be able to see each other\'s profile, requests, or messages.', 'Block user');
      if (!ok) return;
      const bl = S.get('blocked', []);
      if (!bl.includes(d.id)) { bl.push(d.id); S.set('blocked', bl); }
      const cs = S.get('chats', []).filter(c => c.pid !== d.id);
      S.setLocal('chats', cs);
      HS.toast('User blocked', 'info');
      if (HS.onRecChange) HS.onRecChange(); else render();
    },
    adclick: d => {
      if (HS.SB && HS.SB.isEnabled()) { HS.SB.rpc.adClick(d.id); }
      const ads = S.get('ads', []); const a = ads.find(x => x.id === d.id);
      if (a) { a.clicks = (a.clicks || 0) + 1; if (!Array.isArray(a.series) || a.series.length < 7) a.series = [0, 0, 0, 0, 0, 0, 0].map((z, i) => (a.series && a.series[i]) || 0); a.series[6]++; S.setLocal('ads', ads); }
    },
    logout: async () => { await HS.Auth.logout(); HS.toast('Signed out', 'info'); renderHeader(); HS.go('#/'); },
    burger: () => toggleDrawer(true), 'drawer-x': () => toggleDrawer(false),
    umenu: (d, el) => el.closest('.umenu').classList.toggle('open'),
    faq: (d, el, e) => { e && e.preventDefault && e.preventDefault(); HS.scrollToSec('faq'); },
    founder: () => HS.scrollToSec('founder'),
    uilang: () => { S.set('ui_lang', HS.uiLang() === 'hi' ? 'en' : 'hi'); const y = window.scrollY; render({ silent: true }); HS.I18N && HS.I18N.sync(document.body); try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } },
    'filters-toggle': () => { const f = $('.filters'); f && f.classList.toggle('open'); },
    reveal: () => { }
  };
  HS.pubActions = actions;

  /* ---------- shell ---------- */
  const NAV = [['#/', 'Home', 'home'], ['#/explore', 'Explore Profiles', 'search'], ['#/online', 'Online Members', 'users'], ['#/requests', 'Match Requests', 'heart'], ['#/biodata', 'Biodata Maker', 'file'], ['#/vendors', 'Search Event Vendors', 'store']];
  function active() { const h = location.hash.replace(/^#/, '') || '/'; return h.split('?')[0]; }
  function isOn(href) { const a = active(), t = href.replace('#', ''); if (t === '/') return a === '/'; return a === t || a.indexOf(t + '/') === 0 || (t === '/vendors' && /^\/vendor/.test(a) && a !== '/vendor-register' && a !== '/vendor-dashboard'); }
  /* ---------- tiny EN/हिंदी dictionary for the public header, hero & founder card ---------- */
  const DICT = {
    nav_t: ['Templates', 'टेम्पलेट'], nav_m: ['Find Matches', 'जीवनसाथी खोजें'], nav_f: ['FAQ', 'सवाल-जवाब'], nav_more: ['More', 'और'], login: ['Login', 'लॉगिन'], create: ['Create Free', 'मुफ़्त बनाएँ'],
    bar: ['Meet our founder –', 'हमारे संस्थापक से मिलें –'], barn: ['Anurag Shree', 'अनुराग श्री'],
    h_free: ['100% free · No sign-up', '100% मुफ़्त · साइन-अप नहीं'], h_lead: ['Fill in your details, pick a design you love and download a print-ready PDF. Free, in English or Hindi.', 'अपनी जानकारी भरें, पसंदीदा डिज़ाइन चुनें और प्रिंट के लिए तैयार PDF डाउनलोड करें। मुफ़्त – हिंदी या अंग्रेज़ी में।'],
    h_find: ['Find Jeevansathi', 'जीवनसाथी खोजें'], h_make: ['Create my biodata', 'मेरा बायोडाटा बनाएँ'], h_b1: ['No account needed', 'अकाउंट की ज़रूरत नहीं'], h_b2: ['Free PDF & image download', 'मुफ़्त PDF व इमेज डाउनलोड'], h_b3: ['English & हिंदी', 'English & हिंदी'],
    f_label: ["FOUNDER'S MESSAGE", 'संस्थापक का संदेश'], f_q1: ['At Humsung.org, we believe that marriage is not just a relationship, but a beautiful journey of trust, love and togetherness.', 'Humsung.org पर हम मानते हैं कि विवाह केवल एक रिश्ता नहीं, बल्कि विश्वास, प्रेम और साथ की एक सुंदर यात्रा है।'],
    f_q2: ['Our mission is to connect hearts, unite families and turn meaningful relationships into lifelong commitments.', 'हमारा उद्देश्य दिलों को जोड़ना, परिवारों को मिलाना और सार्थक रिश्तों को जीवन भर के बंधन में बदलना है।'], f_wish: ['With best wishes,', 'शुभकामनाओं सहित,'], f_role: ['Founder – Humsung.org', 'संस्थापक – Humsung.org']
  };
  HS.uiLang = () => (S.get('ui_lang', 'en') === 'hi' ? 'hi' : 'en');
  HS.t = k => (DICT[k] || [k, k])[HS.uiLang() === 'hi' ? 1 : 0];
  /* smooth-scroll to a section on the home page (accounts for the sticky header) and flash it */
  HS.scrollToSec = function (id) {
    const go = () => { const el = document.getElementById(id); if (!el) return; const hh = (document.getElementById('app-header') || {}).offsetHeight || 70; const y = el.getBoundingClientRect().top + window.scrollY - hh - 12; window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); const c = el.querySelector('.founder-card') || el; setTimeout(() => { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 2200); }, 450); };
    if (active() === '/') go(); else { HS.pendingScroll = id; location.hash = '#/'; }
  };
  function renderHeader() {
    const u = HS.user(), hi = HS.uiLang() === 'hi', t = HS.t;
    const more = [['#/explore', 'Explore Profiles'], ['#/online', 'Online Members'], ['#/requests', 'Match Requests'], ['#/biodata', 'Biodata Maker'], ['#/vendors', 'Search Event Vendors'], ['#/plans', 'Services & Pricing'], ['#/about', 'About Us'], ['#/contact', 'Contact Us']];
    const links = '<a href="#/biodata?step=3" class="' + (active() === '/biodata' ? 'on' : '') + '">' + t('nav_t') + '</a><a href="#/explore" class="' + (isOn('#/explore') ? 'on' : '') + '">' + t('nav_m') + '</a><a href="#/plans" class="' + (isOn('#/plans') || isOn('#/pricing') ? 'on' : '') + '">Pricing</a>' +
      '<div class="umenu moremenu"><button data-act="umenu" aria-haspopup="true">' + t('nav_more') + icon('down', 15) + '</button><div class="pop">' + more.map(m => '<a href="' + m[0] + '">' + m[1] + '</a>').join('') + '</div></div>';
    const lang = '<button class="lang-btn" data-act="uilang" aria-label="' + (hi ? 'Switch to English' : 'हिंदी में देखें') + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h8M9 4v4M7 8c0 4 3 7 6 8M13 8c-1 4-4 7-7 8M14 20l4-9 4 9M15.5 17h5"/></svg>' + (hi ? 'English' : 'हिंदी') + '</button>';
    const auth = u ? '<div class="umenu"><button class="umenu-btn" data-act="umenu" aria-haspopup="true" aria-label="' + esc(u.name || 'Account menu') + '" title="' + esc(u.name || 'Account') + '"><img class="avatar" width="34" height="34" src="' + HS.photo(u) + '" alt="' + esc(u.name || 'Profile') + '"><span class="uname">' + esc(u.name.split(' ')[0]) + '</span><span class="uchev" aria-hidden="true">' + icon('down', 16) + '</span></button><div class="pop"><a href="#/dashboard">' + icon('dash', 17) + 'My Dashboard</a><a href="#/dashboard/profile">' + icon('user', 17) + 'My Profile</a><a href="#/messages">' + icon('msg', 17) + 'Messages</a><a href="#/plans">' + icon('crown', 17) + 'Upgrade plan</a><button data-act="logout">' + icon('logout', 17) + 'Sign out</button></div></div>' : '<a class="login" href="#/login">' + t('login') + '</a><a class="btn btn-primary" href="#/register">' + t('create') + '</a>';
    $('#fbar').innerHTML = '<button type="button" data-act="founder" aria-label="' + esc(t('bar') + ' ' + t('barn')) + '"><span class="fb-ic">' + icon('heart', 14) + '</span><span class="fb-t">' + esc(t('bar')) + ' <b>' + esc(t('barn')) + '</b></span><span class="fb-ar">' + icon('right', 15) + '</span></button>';
    $('#app-header').innerHTML = '<div class="container hd"><a class="brand" href="#/" aria-label="Home">' + HS.brandHTML() + '</a><nav class="nav" aria-label="Main">' + links + '</nav><div class="hd-r">' + lang + auth + '</div><button class="icon-btn burger" data-act="burger" aria-label="Open menu">' + icon('menu', 22) + '</button></div>';
    $('#drawer').innerHTML = '<div class="row between mb"><a class="brand" href="#/">' + HS.brandHTML() + '</a><button class="icon-btn" data-act="drawer-x" aria-label="Close menu">' + icon('x', 20) + '</button></div>' + NAV.map(n => '<a class="dl ' + (isOn(n[0]) ? 'on' : '') + '" href="' + n[0] + '">' + icon(n[2], 19) + n[1] + '</a>').join('') + '<a class="dl ' + (isOn('#/plans') ? 'on' : '') + '" href="#/plans">' + icon('crown', 19) + 'Services &amp; Pricing</a><a class="dl ' + (isOn('#/about') ? 'on' : '') + '" href="#/about">' + icon('info', 19) + 'About Us</a><a class="dl ' + (isOn('#/contact') ? 'on' : '') + '" href="#/contact">' + icon('phone', 19) + 'Contact Us</a><div class="sep"></div>' + (u ? '<a class="dl" href="#/dashboard">' + icon('dash', 19) + 'My Dashboard</a><a class="dl" href="#/messages">' + icon('msg', 19) + 'Messages</a><button class="dl btn" style="justify-content:flex-start;border-radius:12px;font-weight:600;gap:12px;padding:13px 12px" data-act="logout">' + icon('logout', 19) + 'Sign out</button>' : '<a class="dl" href="#/login">' + icon('user', 19) + 'Login</a><a class="btn btn-primary mt-s" href="#/register">Create Free Account</a>');
    HS.I18N && HS.I18N.sync(document.body);
  }
  HS.renderHeader = renderHeader;
  function toggleDrawer(on) { $('#drawer').classList.toggle('in', on); $('#drawer-back').classList.toggle('in', on); document.body.classList.toggle('noscroll', on); }
  function footer() {
    const st = HS.settings();
    const b = HS.bizInfo ? HS.bizInfo() : { email: st.supportEmail || 'anuragshreelive@gmail.com', phone: st.supportPhone || '+91 9472128522', address: st.officeAddress || 'Araria, Bihar, India' };
    return '<footer class="footer"><div class="container"><div class="fgrid">' +
      '<div><a class="brand" href="#/">' + HS.brandHTML() + '</a><p class="small mt-s" style="color:#d9b5c5;max-width:320px">' + esc(st.tagline || '') + ' A trusted Indian matrimonial, free marriage biodata and wedding-vendor platform.</p>' +
      '<div class="f-contact"><a href="mailto:' + esc(b.email) + '">' + icon('mail', 14) + esc(b.email) + '</a><a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + icon('phone', 14) + esc(b.phone) + '</a>' +
        ['9472128522', '9801792207'].filter(n => !String(b.phone).replace(/\D/g, '').endsWith(n)).map(n => '<a href="tel:+91' + n + '">' + icon('phone', 14) + '+91 ' + n + '</a>').join('') +
        (b.email === 'anuragshreelive@gmail.com' ? '' : '<a href="mailto:anuragshreelive@gmail.com">' + icon('mail', 14) + 'anuragshreelive@gmail.com</a>') +
        '<a href="https://www.google.com/maps/search/?api=1&query=Araria%2C+Bihar" target="_blank" rel="noopener noreferrer">' + icon('pin', 14) + 'Araria, Bihar</a></div>' +
      '<span class="f-trust">' + icon('lock', 13) + '256-bit SSL · 7-Day Money-Back Guarantee</span></div>' +
      '<div><h5>Discover</h5><a href="#/explore">Explore Profiles</a><a href="#/online">Online Members</a><a href="#/requests">Match Requests</a><a href="#/plans">Services &amp; Pricing</a><a href="#/biodata">Free Biodata Maker</a></div>' +
      '<div><h5>Company &amp; Vendors</h5><a href="#/about">About Us</a><a href="#/contact">Contact Us</a><a href="#/vendors">Search Event Vendors</a><a href="#/vendor-register">Become a Vendor</a><a href="#/vendor-dashboard">Vendor Dashboard</a></div>' +
      '<div><h5>Legal &amp; Policies</h5><a href="#/privacy-policy">Privacy Policy</a><a href="#/terms">Terms &amp; Conditions</a><a href="#/refund-policy">Cancellation &amp; Refund Policy</a><a href="#/shipping-policy">Shipping &amp; Delivery Policy</a><a href="' + (HS.user() ? '#/dashboard' : '#/login') + '">' + (HS.user() ? 'My Dashboard' : 'Member Login') + '</a><a href="/admin/">Admin</a></div></div>' +
      '<div class="credit-bar"><div class="hr"></div><a class="cb-name" href="https://www.destinedindia.com" target="_blank" rel="noopener noreferrer" aria-label="Destined India (opens in a new tab)">Destined India</a></div>' +
      '<div class="copy"><span>© ' + new Date().getFullYear() + ' ' + esc(st.platformName || 'HumSung') + '.org</span><div class="copy-links"><a href="#/about">About Us</a><a href="#/plans">Pricing</a><a href="#/privacy-policy">Privacy Policy</a><a href="#/terms">Terms &amp; Conditions</a><a href="#/refund-policy">Cancellation &amp; Refund Policy</a><a href="#/shipping-policy">Shipping &amp; Delivery</a><a href="#/contact">Contact Us</a></div></div></div></footer>';
  }

  /* ---------- router ---------- */
  let token = 0;
  function normalizeShareHash(raw) {
    const s = String(raw || '').trim();
    if (!s) return '/';
    if (s.startsWith('#/')) return s.slice(1);
    if (s.startsWith('#')) return '/' + s.replace(/^#+/, '').replace(/^\/+/, '');
    if (s.startsWith('/')) return s;
    return '/' + s;
  }
  function resolveInitialShareRoute() {
    if (window.__HS_SHARE_TARGET__) {
      const t = normalizeShareHash(window.__HS_SHARE_TARGET__);
      window.__HS_SHARE_TARGET__ = null;
      return t;
    }
    const p = (location.pathname || '/').replace(/^\/+|\/+$/g, '');
    const parts = p.split('/').filter(Boolean);
    const head = (parts[0] || '').toLowerCase();
    const qs = new URLSearchParams(location.search || '');
    const shareSlug = (head === 's' || head === 'share')
      ? decodeURIComponent(parts[1] || '')
      : (qs.get('s') || qs.get('share') || '').trim();
    if (shareSlug) {
      const links = S.get('shareLinks', []) || [];
      const hit = links.find(x => x && ((x.slug && String(x.slug).toLowerCase() === shareSlug.toLowerCase()) || (x.id && String(x.id).toLowerCase() === shareSlug.toLowerCase())));
      if (hit && hit.target) return normalizeShareHash(hit.target);
      if (qs.get('to')) return normalizeShareHash(qs.get('to'));
      return '/';
    }
    if (qs.get('to')) return normalizeShareHash(qs.get('to'));
    if (head && head !== 'index.html' && head !== 'index.php') {
      if (head === 'profiles') return '/explore' + (location.search || '');
      if (R[head]) return '/' + parts.join('/') + (location.search || '');
    }
    return '';
  }
  function parse() {
    let h = location.hash.replace(/^#/, '');
    if (!h) {
      const resolved = resolveInitialShareRoute();
      if (resolved) {
        h = resolved;
        try {
          if (location.pathname !== '/' && history && history.replaceState) {
            history.replaceState(null, '', '/#' + (resolved.startsWith('/') ? resolved : '/' + resolved));
          }
        } catch (e) { }
      } else {
        h = '/';
      }
    }
    const i = h.indexOf('?'); const path = i < 0 ? h : h.slice(0, i); const q = {}; new URLSearchParams(i < 0 ? '' : h.slice(i + 1)).forEach((v, k) => (q[k] = v)); return { seg: path.split('/').filter(Boolean), q };
  }
  function render(opts) {
    const silent = Boolean(opts && opts.silent);
    const { seg, q } = parse(); const name = seg[0] || 'home'; const fn = R[name] || R['404']; const v = $('#view'); const my = ++token;
    const MEMBER = { explore: 1, online: 1, requests: 1, profile: 1, checkout: 1 };
    if (MEMBER[name] && !HS.user()) { location.replace('#/register?need=1&next=' + encodeURIComponent(location.hash.slice(1))); return; }
    if (!silent && name !== 'checkout') HS._paymentBusy = false;
    if (!silent) toggleDrawer(false);
    renderHeader();
    let out; try { out = fn(seg.slice(1), q) || { html: '' }; } catch (e) { console.error(e); out = { html: '<div class="container section"><div class="card pad empty"><h4>Something went wrong</h4><p>' + esc(e.message) + '</p></div></div>' }; }
    const savedY = silent ? window.scrollY : 0;
    const snap = y => { try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); } };
    function paint(o) {
      if (silent && v.offsetHeight > 0) v.style.minHeight = v.offsetHeight + 'px';
      v.innerHTML = o.html + footer();
      try { o.mount && o.mount(v, { silent }); } catch (e) { console.error(e); } HS.reveal(v); HS.countUp(v);
      HS.I18N && HS.I18N.sync(document.body);
      if (silent) {
        snap(savedY);
        requestAnimationFrame(() => {
          v.style.minHeight = '';
          snap(savedY);
        });
      } else if (HS.pendingScroll) {
        const id = HS.pendingScroll; HS.pendingScroll = null; setTimeout(() => HS.scrollToSec(id), 120);
      } else {
        snap(0);
      }
    }
    paint(out);
  }
  window.addEventListener('hashchange', () => render());
  HS.render = render;
  /* v12.2 – Plans visibility follows the auth state: re-render the current route right after login / register / logout */
  ['login', 'register', 'logout'].forEach(k => {
    const f = HS.Auth[k]; if (!f) return;
    HS.Auth[k] = async function () {
      const r = await f.apply(this, arguments);
      if (!r || !r.err) {
        setTimeout(() => {
          const n = parse().seg[0] || 'home';
          if (n === 'home') { renderHeader(); render(); } else renderHeader();
        }, 0);
      }
      return r;
    };
  });
  R['404'] = () => ({ html: C.head('Page not found', 'That page does not exist.') + '<section class="section"><div class="container center"><a class="btn btn-primary" href="#/">Back to home</a></div></section>' });

  document.addEventListener('click', e => { const um = $('.umenu.open'); if (um && !e.target.closest('.umenu')) um.classList.remove('open'); });

  HS.boot = async function () {
    if (window.__HS_SHARE_EXTERNAL__ && /^https?:\/\//i.test(String(window.__HS_SHARE_EXTERNAL__))) {
      window.location.replace(String(window.__HS_SHARE_EXTERNAL__));
      return;
    }
    S.init();
    if (HS.SB && HS.SB.init) {
      try { await HS.SB.init({ isAdmin: false }); } catch (e) { console.error(e); }
    }
    HS.applyBranding();
    document.body.insertAdjacentHTML('afterbegin', '<div id="fbar" class="fbar"></div><header id="app-header"></header><div id="drawer-back" class="drawer-back" data-act="drawer-x"></div><aside id="drawer" class="drawer" aria-label="Menu"></aside><main id="view"></main>');
    HS.actions(document.body, actions);
    render();
    HS.Joined && HS.Joined.start();
  };
})();
