/* HumSung – Home, Explore, Profile, Online */
(function () {
  const { $, $$, esc, icon, opts } = { $: HS.$, $$: HS.$$, esc: HS.esc, icon: HS.icon, opts: HS.opts };
  const S = HS.Store, A = HS.Art, C = HS.C, L = HS.Lists;

  /* ============ HOME ============ */
  HS.route('home', () => {
    const P = S.get('profiles', []), plans = S.get('plans', []).filter(p => p.enabled), vend = S.get('vendors', []).filter(v => v.status === 'approved'), cats = S.get('categories', []).filter(c => c.enabled);
    const U = HS.user(), teaser = '<section class="section teaser"><div class="container"><div class="tz-card" data-reveal><div class="tz-ic">' + icon('lock', 30) + '</div><div><span class="eyebrow">Members only</span><h2 class="title-l">Create your free account to discover profiles and find your life partner.</h2><p class="muted">Matrimonial profiles, online members and match requests are shown to registered members only.</p></div><div class="row gap wrap"><a class="btn btn-primary btn-lg" href="#/register">Create Free Account</a><a class="btn btn-ghost btn-lg" href="#/login">Already a member? Login</a></div></div></div></section>';
    const sent = C.sent(), featured = P.filter(p => p.featured).slice(0, 6), recent = P.slice().sort((a, b) => a.joinedDays - b.joinedDays).slice(0, 10), online = P.filter(p => p.online).slice(0, 6);
    const stories = [['Rhea & Kunal', 'Pune', 'assets/couples/couple_story_1.jpg', 'We both had a second chance in mind. HumSung helped us connect on values, not just biodata.'], ['Zainab & Imran', 'Hyderabad', 'assets/couples/couple_story_2.jpg', 'Our families met after two weeks of chats. The verified profiles gave everyone confidence.'], ['Harleen & Vikram', 'Chandigarh', 'assets/couples/couple_story_3.jpg', 'Starting again felt scary until we found someone who understood. Grateful for this platform.']];
    const slider = C.adSlider(true);
    const HP = S.get('homepage', {}) || {}, FO = S.get('founder', {}) || {}, T = k => (HS.uiLang() !== 'hi' && HP[k]) || HS.t(k);
    /* v12.4 – order: top ad -> slider -> CTA buttons -> Search Vendor -> intro text + supporting points */
    const cta = '<div class="hero-cta"><a class="btn btn-primary btn-lg" href="#/find">' + T('h_find') + icon('right', 17) + '</a><a class="btn btn-ghost btn-lg h2-outline" href="#/biodata">' + icon('edit', 17) + T('h_make') + '</a></div>';
    const heroAd = '<section class="hero2 hero2-ad"><div class="container"><h1 class="sr-only">HumSung – free marriage biodata maker and matrimony</h1>' + (slider ? '<div class="hero2-r">' + slider + '</div>' : '') + cta + '</div></section>';
    const heroIntro = '<section class="hero2 hero2-intro"><div class="container"><div class="hero2-l">' +
      '<p class="h2-lead">' + T('h_lead') + '</p>' +
      '<ul class="h2-ben"><li>' + icon('checkc', 16) + T('h_b1') + '</li><li>' + icon('checkc', 16) + T('h_b2') + '</li><li>' + icon('checkc', 16) + T('h_b3') + '</li></ul></div></div></section>';
    const sec = (cls, eb, title, sub, body, more) => '<section class="section ' + cls + '"><div class="container"><div class="sec-head" data-reveal><div><span class="eyebrow">' + eb + '</span><h2 class="title-l">' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (more || '') + '</div>' + body + '</div></section>';
    const hiUI = HS.uiLang() === 'hi';
    const foPick = (field, key) => (hiUI ? HS.t(key) : (FO[field] || HS.t(key)));
    const rawFoPhoto = String(FO.photo || '').trim();
    const founderPhoto = rawFoPhoto
      ? (/^\.\.\/assets\//i.test(rawFoPhoto) ? rawFoPhoto.replace(/^\.\./, '') : rawFoPhoto)
      : 'assets/founder.jpg';
    return {
      html: C.topAd() + heroAd + HS.vdirHTML() + heroIntro +
        '<section class="section founder" id="founder"><div class="container"><div class="founder-card" data-reveal><div class="f-msg"><svg class="f-qm" width="46" height="40" viewBox="0 0 46 40" aria-hidden="true"><path fill="currentColor" d="M0 22C0 9 7 2 19 0l1.5 5C14 7 11 11 11 15h8v21H0V22zm26 0C26 9 33 2 45 0l1.5 5C40 7 37 11 37 15h8v21H26V22z"/></svg><span class="f-lab">' + esc(foPick('heading', 'f_label')) + '</span><p class="f-q">' + esc(foPick('q1', 'f_q1')) + '</p><p class="f-q">' + esc(foPick('q2', 'f_q2')) + '</p><div class="f-sign"><span>' + esc(foPick('wish', 'f_wish')) + '</span><b class="f-name">' + esc(hiUI ? HS.t('barn') : (FO.name || 'Anurag Shree')) + '</b><em>' + esc(foPick('role', 'f_role')) + '</em></div><div class="f-tag"><span>सम्बन्ध से शादी तक <span class="f-heart">❤️</span></span></div><a class="f-ig f-ig-row" href="https://www.instagram.com/anuragshreeg?lqvp=MWN6c2FrbGJ2d3E1dQ==" target="_blank" rel="noopener noreferrer" aria-label="Follow Anurag Shree on Instagram" title="Instagram"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg></a></div><div class="f-photo"><img src="' + esc(founderPhoto) + '" alt="' + esc((FO.name || 'Anurag Shree') + ', Founder of Humsung.org') + '" decoding="async"></div></div></div></section>' +
        sec('', 'Simple &amp; safe', 'How HumSung works', 'From first hello to family meeting in four easy steps.', '<div class="steps">' + [['user', 'Create your profile', 'Register free in a minute, or build a biodata first and turn it into a profile later.'], ['search', 'Search &amp; discover', 'Filter by age, city, religion, caste, education and marital status.'], ['heart', 'Send interest', 'Shortlist favourites and send interest. Accept or decline requests at your pace.'], ['msg', 'Connect &amp; meet', 'Chat with verified members and involve families when you are ready.']].map((s, i) => '<div class="step" data-reveal data-delay="' + i * 90 + '"><span class="n">0' + (i + 1) + '</span><div class="ib">' + icon(s[0], 24) + '</div><h4>' + s[1] + '</h4><p class="muted small mt-s">' + s[2] + '</p></div>').join('') + '</div>') +
        '<section class="section dark"><div class="container"><div class="grid g2" style="align-items:center;gap:44px"><div data-reveal><span class="eyebrow">Free tool</span><h2 class="title-l" style="margin:8px 0 14px">Marriage biodata in minutes</h2><p style="color:#f0cfdc">Pick a beautiful template, fill in your details in English or Hindi and download a print-ready PDF. No sign-up needed – and you can turn it into a matrimonial profile with one click.</p><ul style="list-style:none;display:grid;gap:10px;margin:20px 0">' + [HS.Bio.TEMPLATES.length + ' elegant templates', 'English &amp; Hindi biodata', 'Live preview while you type', 'Instant PDF download'].map(t => '<li class="row gap-s">' + icon('checkc', 20) + t + '</li>').join('') + '</ul><a class="btn btn-gold btn-lg" href="#/biodata">' + icon('file', 18) + 'Create my biodata</a></div><div data-reveal data-delay="150" style="display:grid;place-items:center"><div style="background:#fff;color:#2a1620;border-radius:18px;padding:22px;width:min(100%,360px);box-shadow:var(--shadow-l);transform:rotate(2deg);border:3px double #C9A24B"><div class="center" style="border-bottom:2px solid var(--primary);padding-bottom:10px;margin-bottom:12px"><small style="letter-spacing:.3em;color:#C9A24B;font-weight:700">|| SHREE GANESH ||</small><h3 style="font-family:var(--f-head);color:var(--burgundy)">Marriage Biodata</h3></div><div class="row gap"><div class="grow small" style="display:grid;gap:6px"><div><b>Name:</b> ……………</div><div><b>Age:</b> ……………</div><div><b>Height:</b> ……………</div><div><b>Education:</b> ……………</div><div><b>Location:</b> ……………</div></div><div style="width:92px;height:110px;border-radius:10px;border:2px dashed #C9A24B;display:grid;place-items:center;text-align:center;font-size:11px;color:#9a7a2a;padding:6px">Upload Photograph</div></div><div class="skel" style="height:10px;margin-top:14px;opacity:.5"></div><div class="skel" style="height:10px;margin-top:8px;width:75%;opacity:.5"></div></div></div></div></div></section>' +
        sec('', 'Real couples', 'Success stories', '', '<div class="grid g3">' + stories.map((s, i) => '<article class="story" data-reveal data-delay="' + i * 100 + '"><img src="' + s[2] + '" alt="' + s[0] + '" loading="lazy"><div class="bd"><h4>' + s[0] + '</h4><span class="small muted">' + icon('pin', 13) + ' ' + s[1] + '</span><q>' + s[3] + '</q><span class="badge gold">' + icon('heart', 12) + 'Married 2026</span></div></article>').join('') + '</div>') +
        (HS.user() ? sec('alt', 'Membership', 'Choose your plan', 'Start free. Upgrade for more daily messages and visibility.', plansHTML(plans)) : '') +
        '<section class="section" id="faq"><div class="container" style="max-width:820px"><div class="sec-head" style="justify-content:center;text-align:center"><div><span class="eyebrow">FAQ</span><h2 class="title-l">Questions, answered</h2></div></div><div class="faq">' + [['Is HumSung really free to start?', 'Yes. You can create a profile, browse members and make a biodata for free. Premium plans add more daily messages and visibility.'], ['Are the profiles verified?', 'Members with a verified badge have completed our verification process, including document and manual checks.'], ['Can I use HumSung for a second marriage?', 'Absolutely. Divorced, widowed and awaiting-divorce members are welcomed with filters made for respectful discovery.'], ['How does the biodata maker work?', 'Fill in your details, choose English or Hindi and a template, preview it live and download a PDF. You can then create a matrimonial profile from the same information.']].map((f, i) => '<details data-reveal' + (i === 0 ? ' open' : '') + '><summary>' + f[0] + icon('down', 20) + '</summary><p>' + f[1] + '</p></details>').join('') + '</div></div></section>',
      mount(v) {
        const foImg = $('.f-photo img', v);
        if (foImg) {
          const fallbackFo = () => {
            if (foImg.dataset.fbDone) return;
            foImg.dataset.fbDone = '1';
            foImg.src = 'assets/founder.jpg';
          };
          foImg.addEventListener('error', fallbackFo);
          if (foImg.complete && foImg.naturalWidth === 0) fallbackFo();
        }
        const hs_ = $('#hero-search', v); if (hs_) hs_.onsubmit = e => { e.preventDefault(); const d = HS.formData(e.target), [a, b] = d.age.split('-'); HS.go('#/explore?gender=' + d.gender + '&min=' + a + '&max=' + b + (d.religion ? '&religion=' + encodeURIComponent(d.religion) : '') + (d.city ? '&city=' + encodeURIComponent(d.city) : '')); };
        HS.mountAdSlider(v); HS.mountVdir(v);
        HS.homePopup && HS.homePopup();
      }
    };
  });
  const catLbl = k => (S.get('categories', []).find(c => c.key === k) || {}).label || k;
  const stars = r => { const f = Math.round(r); return '<span class="vr-stars" aria-label="' + r + ' out of 5">' + '★★★★★'.slice(0, f) + '<i>' + '★★★★★'.slice(f) + '</i></span>'; };
  const tel = p => String(p || '').replace(/[^\d+]/g, '');
  const waDigits = p => {
    let d = String(p || '').replace(/\D/g, '');
    if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    if (d.length === 10) d = '91' + d;
    return d.length >= 10 ? d : '';
  };
  HS.vendorPhone = v => String((v && (v.phone || v.whatsapp)) || '').trim();
  HS.vendorWhatsapp = v => String((v && (v.whatsapp || v.phone)) || '').trim();
  HS.vendorWebsite = v => (HS.safeWebsite ? HS.safeWebsite(v && v.website) : '');
  const shortWeb = u => String(u || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
  HS.vendorTelHref = v => { const n = tel(HS.vendorPhone(v)); return n ? 'tel:' + n : ''; };
  HS.vendorWaHref = v => {
    const d = waDigits(HS.vendorWhatsapp(v));
    if (!d) return '';
    const msg = 'Hello ' + (v.name || '') + ', I found your business on HumSung.org and would like to enquire about your ' + catLbl(v.category).toLowerCase() + ' services.';
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(msg);
  };
  HS.vendorContactBtns = (v, extraCls) => {
    const tHref = HS.vendorTelHref(v), wHref = HS.vendorWaHref(v), web = HS.vendorWebsite(v);
    const callBtn = tHref
      ? '<a class="btn vr-call" href="' + esc(tHref) + '" data-act="vcall" data-id="' + v.id + '" data-native="1" aria-label="Call ' + esc(v.name) + '">' + icon('phone', 17) + '<span>Call</span></a>'
      : '<button type="button" class="btn vr-call" data-act="vcall" data-id="' + v.id + '">' + icon('phone', 17) + '<span>Call</span></button>';
    const waBtn = wHref
      ? '<a class="btn vr-wa" href="' + esc(wHref) + '" target="_blank" rel="noopener noreferrer" data-act="vwa" data-id="' + v.id + '" data-native="1" aria-label="WhatsApp ' + esc(v.name) + '">' + icon('wa', 17) + '<span>WhatsApp</span></a>'
      : '<button type="button" class="btn vr-wa" data-act="vwa" data-id="' + v.id + '">' + icon('wa', 17) + '<span>WhatsApp</span></button>';
    const webBtn = web
      ? '<a class="btn vr-web-btn" href="' + esc(web) + '" target="_blank" rel="noopener noreferrer" data-native="1" aria-label="Visit website of ' + esc(v.name) + '">' + icon('globe', 16) + '<span>Website</span></a>'
      : '';
    return '<div class="vr-act' + (extraCls ? ' ' + extraCls : '') + '">' + callBtn + waBtn + webBtn + '</div>';
  };
  function vcard(v) {
    const c = catLbl(v.category), web = HS.vendorWebsite(v);
    return '<article class="vcard" data-reveal><div class="vi"><img src="' + HS.vimg(v) + '" alt="' + esc(v.name) + '" loading="lazy"><span class="badge gold">' + (v.featured ? icon('star', 12) + 'Featured' : esc(c)) + '</span><span class="vloc">' + icon('pin', 13) + esc(v.city) + '</span></div><div class="bd"><div class="row between gap-s"><h4>' + esc(v.name) + '</h4><span class="badge gold" style="flex:none">' + icon('star', 12, 'filled') + v.rating + '</span></div><div class="vcat">' + icon('tag', 14) + ' ' + esc(c) + '</div>' +
      (v.owner || web ? '<div class="vr-owner-row">' + (v.owner ? '<span>' + icon('user', 13) + ' <b>' + esc(v.owner) + '</b></span>' : '') + (web ? '<a class="vr-web-link" href="' + esc(web) + '" target="_blank" rel="noopener noreferrer" data-native="1">' + icon('globe', 13) + esc(shortWeb(web)) + '</a>' : '') + '</div>' : '') +
      '<p>' + esc(v.desc) + '</p><div><span class="muted tiny">Starting at</span> <b style="color:var(--primary);font-size:18px">' + HS.inr(v.price) + '</b> <span class="tiny muted">' + esc(v.unit) + '</span></div></div><div class="ft vcard-ft"><a class="btn btn-ghost btn-sm" href="#/vendor/' + v.id + '">View Profile</a>' + HS.vendorContactBtns(v, 'vcard-act') + '</div></article>';
  }
  HS.vcard = vcard;

  /* ============ EVENT VENDOR DIRECTORY (home) ============ */
  HS.vrow = v => {
    return '<article class="vrow2" data-vid="' + v.id + '"><div class="vr-main"><a href="#/vendor/' + v.id + '" aria-label="View ' + esc(v.name) + '"><img class="vr-img" src="' + HS.vimg(v, 0) + '" alt="' + esc(v.name) + '" loading="lazy"></a><div class="vr-info">' +
      '<div class="vr-cat">' + icon('tag', 14) + esc(catLbl(v.category)) + '</div>' +
      '<div class="vr-loc">' + icon('pin', 14) + esc(v.city) + '</div>' +
      '<h3><a href="#/vendor/' + v.id + '" style="color:inherit;text-decoration:none">' + esc(v.name) + '</a></h3>' +
      '<div class="vr-rate">' + stars(v.rating) + '<b>' + Number(v.rating).toFixed(1) + '</b><span>(' + v.reviews + ' reviews)</span></div>' +
      (v.verified !== false ? '<div class="vr-ver" title="Verified">' + icon('verified', 17) + '<em>Verified</em></div>' : '') +
      (v.owner ? '<div class="vr-meta"><span class="vr-owner">' + icon('user', 13) + ' Owner: <b>' + esc(v.owner) + '</b></span></div>' : '') +
      '</div></div>' + HS.vendorContactBtns(v) + '</article>';
  };
  HS.vdirHTML = function () {
    const V = S.get('vendors', []).filter(v => v.status === 'approved'), cities = L.bihar, cats = S.get('categories', []).filter(c => c.enabled);
    return '<section class="section vdir" id="vdir"><div class="container"><div class="vdir-head" data-reveal><span class="eyebrow">Search Vendor</span><h2 class="title-l">Find Our Trusted Vendors</h2><a class="btn btn-gold btn-sm" style="margin-top:14px" href="#/vendor-register">' + icon('store', 15) + 'Onboard your Business &amp; Services</a></div>' +
      '<form class="vdir-filters" id="vd-f" novalidate><label class="field"><span>' + icon('pin', 15) + 'Select Location <small>(जिला/शहर)</small></span><select name="city" id="vd-city"><option value="">All locations</option>' + cities.map(c => '<option>' + esc(c) + '</option>').join('') + '</select></label>' +
      '<label class="field"><span>' + icon('tag', 15) + 'Select Vendor Category <small>(सेवा का प्रकार)</small></span><select name="cat" id="vd-cat"><option value="">All categories</option>' + cats.map(c => '<option value="' + c.key + '">' + esc(c.label) + '</option>').join('') + '</select></label>' +
      '<button class="btn btn-primary btn-lg" id="vd-go">' + icon('search', 18) + 'Search Vendor</button></form><div class="vdir-bar"><span id="vd-count" aria-live="polite"></span><a href="#/vendors" class="small bold" style="color:var(--primary)">Open full vendor search ' + icon('right', 14) + '</a></div><div class="vdir-list" id="vd-list"></div><div class="center mt"><button type="button" class="btn btn-ghost" id="vd-more" aria-expanded="false" hidden></button></div></div></section>';
  };
  HS.mountVdir = function (root) {
    const f = $('#vd-f', root); if (!f) return; let open = false; const DEF = 3;
    function draw() {
      const city = f.city.value, cat = f.cat.value;
      const r = HS.sortVendors(S.get('vendors', []).filter(v => v.status === 'approved' && (!city || v.city === city) && (!cat || v.category === cat)));
      $('#vd-count', root).textContent = r.length + ' vendor' + (r.length === 1 ? '' : 's') + ' found' + (cat ? ' · ' + catLbl(cat) : '') + (city ? ' · ' + city : '');
      $('#vd-list', root).innerHTML = r.length ? (open ? r : r.slice(0, DEF)).map(HS.vrow).join('') : '<div class="card empty">' + icon('store') + '<h4>No vendors found</h4><p>Try another location or category.</p></div>';
      const m = $('#vd-more', root); m.hidden = r.length <= DEF; m.setAttribute('aria-expanded', open ? 'true' : 'false'); m.textContent = open ? 'Show Less' : 'View All Vendors (' + r.length + ')';
    }
    f.onsubmit = e => { e.preventDefault(); open = false; draw(); };
    f.city.onchange = f.cat.onchange = () => { open = false; draw(); };
    $('#vd-more', root).onclick = () => { open = !open; draw(); if (!open) { const l = $('#vd-list', root); if (l) l.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
    $('#vd-list', root).onclick = e => { if (e.target.closest('a,button')) return; const r = e.target.closest('[data-vid]'); if (r) HS.go('#/vendor/' + r.dataset.vid); };
    draw();
  };
  const track = (id, k) => {
    if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && HS.SB.rpc && HS.SB.rpc.vendorEvent) {
      HS.SB.rpc.vendorEvent(id, k === 'calls' ? 'call' : 'wa');
    }
    const vs = S.get('vendors', []), v = vs.find(x => x.id === id);
    if (v) { v[k] = (v[k] || 0) + 1; S.setLocal('vendors', vs); }
  };
  HS.pubActions.vcall = (d, el, e) => {
    const v = S.vendor(d.id); if (!v) return;
    if (!HS.vendorTelHref(v)) {
      if (e) e.preventDefault();
      HS.toast('Mobile number not available for this vendor', 'error');
      return;
    }
    track(v.id, 'calls');
  };
  HS.pubActions.vwa = (d, el, e) => {
    const v = S.vendor(d.id); if (!v) return;
    if (!HS.vendorWaHref(v)) {
      if (e) e.preventDefault();
      HS.toast('WhatsApp number not available for this vendor', 'error');
      return;
    }
    track(v.id, 'waClicks');
  };
  function plansHTML(plans, cta) {
    return '<div class="plans">' + plans.map((p, i) => '<div class="plan ' + (p.badge === 'Most popular' ? 'hot' : '') + '" data-reveal data-delay="' + i * 100 + '">' + (p.badge ? '<span class="ribbon">' + p.badge + '</span>' : '') + '<h3>' + esc(p.name) + '</h3><div class="price">' + (p.price ? HS.inr(p.price) : 'Free') + (p.price ? '<small> /month</small>' : '') + '</div><p class="muted small">' + (p.dailyMsgs ? p.dailyMsgs + ' messages per day' : 'Unlimited messages') + ' · ' + esc(p.visibility) + ' visibility</p><ul>' + p.features.map(f => '<li>' + icon('checkc', 17) + esc(f) + '</li>').join('') + '</ul><a class="btn ' + (p.badge === 'Most popular' ? 'btn-primary' : 'btn-ghost') + ' btn-block plan-cta" href="' + (p.price ? '#/checkout/' + p.id : '#/register') + '">' + (p.price ? 'Choose ' + esc(p.name) : 'Get started free') + '</a></div>').join('') + '</div>';
  }
  HS.plansHTML = plansHTML;

  /* ============ EXPLORE ============ */
  HS.route('explore', (a, q) => {
    const u = HS.user(), tabs = [['recommended', 'Recommended', 'sparkle'], ['recent', 'Recently joined', 'clock'], ['featured', 'Featured', 'star'], ['online', 'Online', 'users'], ['nearby', 'Nearby', 'pin']];
    const st = { tab: q.tab || 'recommended', q: q.q || '', gender: q.gender || (u ? (u.gender === 'F' ? 'M' : 'F') : ''), min: q.min || 18, max: q.max || 60, city: q.city || '', religion: q.religion || '', caste: q.caste || '', edu: q.education || '', marital: q.marital || '', limit: 12 };
    const locList = st.city && !L.bihar.includes(st.city) ? [st.city].concat(L.bihar) : L.bihar;
    const filters = '<aside class="filters" id="fl"><h4>' + icon('filter', 18) + 'Filter profiles</h4><label class="search-box">' + icon('search', 16) + '<input class="input" id="f-q" placeholder="Search name, city, job…" value="' + esc(st.q) + '"></label><label class="field"><span>Show</span><select id="f-gender">' + opts([{ v: '', l: 'All profiles' }, { v: 'F', l: 'Brides' }, { v: 'M', l: 'Grooms' }], st.gender) + '</select></label><div class="rangerow"><label class="field"><span>Age from</span><input id="f-min" type="number" min="18" max="70" value="' + st.min + '"></label><label class="field"><span>Age to</span><input id="f-max" type="number" min="18" max="70" value="' + st.max + '"></label></div><label class="field"><span>Location</span><select id="f-city">' + opts(locList, st.city, 'Any location') + '</select></label><label class="field"><span>Religion</span><select id="f-religion">' + opts(L.religions, st.religion, 'Any religion') + '</select></label><label class="field"><span>Caste</span><input id="f-caste" type="text" placeholder="Type caste / community…" value="' + esc(st.caste) + '"></label><label class="field"><span>Education</span><select id="f-edu">' + opts(L.education, st.edu, 'Any education') + '</select></label><label class="field"><span>Marital status</span><select id="f-marital">' + opts(L.marital, st.marital, 'Any status') + '</select></label><button class="btn btn-ghost btn-sm" id="f-reset">' + icon('refresh', 15) + 'Reset filters</button></aside>';
    const html = C.head('Explore profiles', 'Discover verified members – search, filter and shortlist your favourites.', '<a href="#/">Home</a> / Explore') + '<section class="section" style="padding-top:28px"><div class="container"><div class="tabs mb" id="ex-tabs">' + tabs.map(t => '<button class="tab ' + (t[0] === st.tab ? 'on' : '') + '" data-tab="' + t[0] + '">' + icon(t[2], 17) + t[1] + '</button>').join('') + '</div><div class="explore">' + filters + '<div><div class="result-bar"><div><b id="ex-count"></b> <span class="muted small" id="ex-note"></span></div><div class="row gap-s"><button class="btn btn-ghost btn-sm fbtn" data-act="filters-toggle">' + icon('filter', 15) + 'Filters</button><select class="input" style="width:auto;padding:8px 12px" id="f-sort"><option value="rel">Best match</option><option value="new">Newest</option><option value="age">Age: low to high</option></select></div></div><div class="grid auto" id="ex-grid"></div><div class="center mt"><button class="btn btn-ghost hide" id="ex-more">Load more profiles</button></div></div></div></div></section>';
    return {
      skel: C.head('Explore profiles', 'Discover verified members – search, filter and shortlist your favourites.') + '<section class="section"><div class="container"><div class="grid auto">' + HS.skeleton(6) + '</div></div></section>', html,
      mount(v) {
        function list() {
          const P = S.get('profiles', []).filter(p => HS.Priority.profileOk(p) && (!u || (p.userId !== u.id && p.id !== u.profileId)));
          const cq = st.caste.trim().toLowerCase(), cityQ = st.city.trim().toLowerCase();
          let r = P.filter(p => { const t = st.q.toLowerCase(); const mar = HS.normalizeMarital ? HS.normalizeMarital(p.marital) : p.marital; return (!t || (p.name + ' ' + p.city + ' ' + p.occupation + ' ' + p.education + ' ' + p.caste).toLowerCase().includes(t)) && (!st.gender || p.gender === st.gender) && p.age >= +st.min && p.age <= +st.max && (!cityQ || (p.city || '').toLowerCase().includes(cityQ)) && (!st.religion || p.religion === st.religion) && (!cq || (p.caste || '').toLowerCase().includes(cq)) && (!st.edu || p.education === st.edu) && (!st.marital || mar === st.marital); });
          const sort = $('#f-sort', v).value; let note = '';
          if (st.tab === 'recent') r = r.filter(p => p.joinedDays <= 30).sort((a, b) => a.joinedDays - b.joinedDays);
          if (st.tab === 'featured') r = r.filter(p => p.featured);
          if (st.tab === 'online') r = r.filter(p => p.online);
          if (st.tab === 'nearby') { const c = st.city || (u && u.city) || 'Patna'; r = r.filter(p => (p.city || '').toLowerCase().includes(c.toLowerCase())); note = '· near ' + c + (st.city ? '' : (u ? ' (your city)' : ' – pick a district in filters')); }
          if (sort === 'new') r.sort((a, b) => a.joinedDays - b.joinedDays); else if (sort === 'age') r.sort((a, b) => a.age - b.age); else if (st.tab === 'recommended') r.sort((a, b) => (u ? C.compat(b, u) - C.compat(a, u) : 0) || (b.featured - a.featured) || (b.online - a.online));
          if (sort === 'rel') r = HS.Priority.sortProfiles(r); /* admin-defined display priority */
          return { r, note };
        }
        function apply(reset) {
          if (reset) st.limit = 12; const { r, note } = list(), sent = C.sent();
          $('#ex-count', v).textContent = r.length + (r.length === 1 ? ' profile' : ' profiles'); $('#ex-note', v).textContent = note;
          $('#ex-grid', v).innerHTML = r.length ? r.slice(0, st.limit).map(p => C.pcard(p, { sent })).join('') : '<div class="card empty" style="grid-column:1/-1">' + icon('search') + '<h4>No profiles match</h4><p>Try widening the age range or clearing a filter.</p></div>';
          $('#ex-more', v).classList.toggle('hide', r.length <= st.limit); HS.reveal(v);
        }
        HS.onRecChange = () => { if (v.isConnected) apply(); };
        const bind = (id, key) => { const el = $(id, v); el.addEventListener(el.tagName === 'SELECT' || el.type === 'number' ? 'change' : 'input', HS.debounce(() => { st[key] = el.value; apply(true); }, 160)); };
        bind('#f-q', 'q'); bind('#f-gender', 'gender'); bind('#f-min', 'min'); bind('#f-max', 'max'); bind('#f-city', 'city'); bind('#f-religion', 'religion'); bind('#f-caste', 'caste'); bind('#f-edu', 'edu'); bind('#f-marital', 'marital');
        $('#f-sort', v).onchange = () => apply(true);
        $('#ex-more', v).onclick = () => { st.limit += 12; apply(); };
        $('#ex-tabs', v).onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; st.tab = b.dataset.tab; $$('.tab', v).forEach(t => t.classList.toggle('on', t === b)); apply(true); };
        $('#f-reset', v).onclick = () => { Object.assign(st, { q: '', gender: u ? (u.gender === 'F' ? 'M' : 'F') : '', min: 18, max: 60, city: '', religion: '', caste: '', edu: '', marital: '' }); $('#f-q', v).value = ''; $('#f-gender', v).value = st.gender; $('#f-min', v).value = 18; $('#f-max', v).value = 60; ['city', 'religion', 'caste', 'edu', 'marital'].forEach(k => ($('#f-' + k, v).value = '')); apply(true); HS.toast('Filters reset', 'info'); };
        apply(true);
      }
    };
  });

  /* ============ PROFILE DETAIL ============ */
  HS.route('profile', a => {
    const p = S.profile(a[0]);
    const skList = S.get('skipped', []);
    if (!p || (S.isBlockedEither && S.isBlockedEither(p.id, p.userId)) || (Array.isArray(skList) && skList.includes(p.id))) {
      return { html: C.head('Profile not available', 'This profile is unavailable or no longer visible.') + '<div class="container section center"><a class="btn btn-primary" href="#/explore">Explore profiles</a></div>' };
    }
    const u = HS.user(), lock = HS.photoLocked(), sl = S.get('shortlist', []).includes(p.id), sent = C.sent().has(p.id), plan = u ? S.planOf(u) : null, canContact = plan && plan.contact, pct = C.compat(p, u);
    const mar = HS.normalizeMarital ? HS.normalizeMarital(p.marital) : (p.marital || 'Unmarried');
    const kv = (k, v) => '<div><span>' + k + '</span>' + esc(v) + '</div>';
    const sim = S.get('profiles', []).filter(x => HS.Priority.profileOk(x) && x.id !== p.id && x.gender === p.gender && (x.religion === p.religion || x.city === p.city)).slice(0, 4);
    const isSelf = u && (u.profileId === p.id || (p.userId && p.userId === u.id));
    const html = C.head(esc(p.name) + ', ' + p.age, esc(p.occupation) + ' · ' + esc(p.city), '<a href="#/">Home</a> / <a href="#/explore">Explore</a> / Profile') + '<section class="section" style="padding-top:34px"><div class="container"><div class="pf-top"><div><div class="pf-photo ' + (lock ? 'blur-photo' : '') + '"><img src="' + HS.photo(p) + '" alt="' + esc(p.name) + '">' + (lock ? '<div class="lock-ov"><span>' + icon('lock', 14) + 'Sign in to view photo</span></div>' : '') + (p.online ? '<div class="on-b" style="position:absolute;right:14px;top:14px;background:#fff;padding:5px 12px;border-radius:99px;font-size:12px;font-weight:700;display:flex;gap:6px;align-items:center;color:#12663f"><i class="dot" style="width:9px;height:9px;border:0"></i>Online now</div>' : '') + '</div><div class="row gap mt wrap"><button class="btn btn-primary grow" data-act="interest" data-id="' + p.id + '">' + icon('heart', 16) + (sent ? 'Interest Sent' : 'Send Interest') + '</button><button class="btn btn-green grow" data-act="msg" data-id="' + p.id + '">' + icon('msg', 16) + 'Message</button><button class="icon-btn ' + (sl ? 'on' : '') + '" data-act="shortlist" data-id="' + p.id + '" aria-label="Shortlist">' + icon('bookmark', 18) + '</button></div><div class="row gap-s mt-s wrap"><button type="button" class="btn btn-ghost btn-sm grow" id="pf-share">' + icon('share', 15) + 'Share Profile Link</button>' + (!isSelf && u ? '<button type="button" class="btn btn-sm btn-blk" data-act="block" data-id="' + p.id + '">' + icon('ban', 14) + 'Block</button>' : '') + '</div></div>' +
      '<div class="grid" style="gap:22px"><div class="card pad"><div class="row wrap between gap mb"><div><h2 style="font-family:var(--f-head);font-size:30px">' + esc(p.name) + ', ' + p.age + '</h2><p class="muted"><span class="badge gray">ID: ' + esc(HS.memberCode(p)) + '</span> ' + (p.verified ? '<span class="badge ok">' + icon('verified', 13) + 'Verified</span> ' : '') + 'Member since ' + HS.date(p.createdAt) + '</p></div>' + (u ? '<span class="match-pct">' + icon('sparkle', 16) + pct + '% match with you</span>' : '<a class="btn btn-ghost btn-sm" href="#/login">Sign in to see match %</a>') + '</div><p>' + esc(p.about) + '</p><div class="sep"></div><h4 class="mb">Basic details</h4><div class="kv">' + kv('Member ID', HS.memberCode(p)) + kv('Age / Height', p.age + ' yrs · ' + p.height) + kv('Marital status', mar) + kv('Religion / Caste', p.religion + ' · ' + p.caste) + kv('Mother tongue', p.motherTongue || p.tongue || '') + kv('Location', p.city + ', ' + p.state) + kv('Diet', p.diet) + '</div></div>' +
      '<div class="grid g2"><div class="card pad"><h4 class="mb">' + icon('grad', 18) + ' Education &amp; career</h4><div class="kv" style="grid-template-columns:1fr">' + kv('Education', p.education) + kv('Occupation', p.occupation) + kv('Annual income', p.income) + '</div></div><div class="card pad"><h4 class="mb">' + icon('users', 18) + ' Family details</h4><div class="kv" style="grid-template-columns:1fr">' + kv("Father's name", p.father) + kv("Mother's name", p.mother) + kv('Siblings', p.siblings) + kv('Family background', p.family) + '</div></div></div>' +
      '<div class="card pad"><h4 class="mb">' + icon('heart', 18) + ' Partner preferences</h4><p>' + esc(p.pref) + '</p></div>' +
      '<div class="card pad"><h4 class="mb">' + icon('phone', 18) + ' Contact details</h4>' + (canContact ? (function () { const mUser = S.users().find(x => (p.userId && x.id === p.userId) || x.profileId === p.id); const mob = (mUser && mUser.mobile) || p.mobile || ''; return mob ? '<div class="row gap wrap"><span class="badge ok">Visible with your plan</span><span><b>' + esc(mob) + '</b></span></div>' : '<div class="row between gap wrap"><p class="muted small">Phone number not shared on profile. Connect directly via Messages.</p><button class="btn btn-green btn-sm" data-act="msg" data-id="' + p.id + '">' + icon('msg', 15) + 'Message now</button></div>'; })() : '<div class="row between gap wrap"><p class="muted small">' + icon('lock', 15) + ' Contact details are visible to Premium members.</p><a class="btn btn-gold btn-sm" href="#/plans">' + icon('crown', 15) + 'Upgrade to view</a></div>') + '</div></div></div>' +
      '<h3 class="title-l mt" style="margin:50px 0 20px;font-size:28px">Similar profiles</h3><div class="grid auto">' + sim.map(x => C.pcard(x)).join('') + '</div></div></section>';
    return {
      html,
      mount(vw) {
        const sh = $('#pf-share', vw);
        if (sh) sh.onclick = () => HS.copyShareLink('/profile/' + encodeURIComponent(p.id), 'Profile link');
      }
    };
  });

  /* ============ ONLINE MEMBERS ============ */
  HS.route('online', (a, q) => {
    const st = { q: '', marital: '', religion: '', min: 18, max: 60, gender: '' };
    const html = C.head('Online members', 'Members who are active on HumSung right now.', '<a href="#/">Home</a> / Online members') + '<section class="section" style="padding-top:28px"><div class="container" style="max-width:920px"><div class="card pad-s mb" style="padding:16px"><div class="grid g4" style="gap:12px"><label class="search-box" style="grid-column:span 2">' + icon('search', 16) + '<input class="input" id="o-q" placeholder="Search by name, city or religion"></label><label class="field"><select id="o-marital">' + opts(L.marital, '', 'All marital status') + '</select></label><label class="field"><select id="o-religion">' + opts(L.religions, '', 'All religions') + '</select></label></div><div class="row gap wrap mt-s"><div class="chips" id="o-gender"><button class="chip on" data-g="">All</button><button class="chip" data-g="F">Female</button><button class="chip" data-g="M">Male</button></div><label class="row gap-s small muted" style="margin-left:auto">Age <input class="input" id="o-min" type="number" value="18" min="18" max="70" style="width:70px;padding:7px 10px"> – <input class="input" id="o-max" type="number" value="60" min="18" max="70" style="width:70px;padding:7px 10px"></label></div></div><div class="row between mb"><h2 style="font-size:24px">New and online (<span id="o-count">0</span>)</h2><span class="small muted row gap-s"><i class="dot"></i> Active now</span></div><div class="olist" id="o-list"></div></div></section>';
    return {
      skel: C.head('Online members', '') + '<section class="section"><div class="container" style="max-width:920px"><div class="grid" style="gap:12px">' + HS.skeleton(3, 'h') + '</div></div></section>', html,
      mount(v) {
        const P = S.get('profiles', []).filter(p => p.online && HS.Priority.profileOk(p));
        function apply() {
          const t = st.q.toLowerCase(); let r = P.filter(p => { const mar = HS.normalizeMarital ? HS.normalizeMarital(p.marital) : p.marital; return (!t || (p.name + p.city + p.religion + mar).toLowerCase().includes(t)) && (!st.marital || mar === st.marital) && (!st.religion || p.religion === st.religion) && (!st.gender || p.gender === st.gender) && p.age >= +st.min && p.age <= +st.max; }); r = HS.Priority.sortProfiles(r);
          $('#o-count', v).textContent = String(r.length);
          $('#o-list', v).innerHTML = r.length ? r.map(C.orow).join('') : '<div class="empty">' + icon('users') + '<h4>No members found</h4><p>Try clearing a filter.</p></div>';
        }
        $('#o-q', v).oninput = HS.debounce(e => { st.q = e.target.value; apply(); }, 150);
        [['o-marital', 'marital'], ['o-religion', 'religion'], ['o-min', 'min'], ['o-max', 'max']].forEach(([id, k]) => $('#' + id, v).onchange = e => { st[k] = e.target.value; apply(); });
        $('#o-gender', v).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; st.gender = b.dataset.g; $$('.chip', v).forEach(c => c.classList.toggle('on', c === b)); apply(); };
        apply();
      }
    };
  });
})();
