/* HumSung – User dashboard */
(function () {
  const { $, $$, esc, icon, opts } = { $: HS.$, $$: HS.$$, esc: HS.esc, icon: HS.icon, opts: HS.opts };
  const S = HS.Store, A = HS.Art, C = HS.C, L = HS.Lists;
  const SECTIONS = [['explore', 'Explore Profiles', 'search'], ['overview', 'Overview', 'dash'], ['profile', 'My Profile', 'user'], ['editprofile', 'Edit Matrimonial Profile', 'edit', '#/dashboard/profile'], ['find', 'Find Jeevansathi', 'search', '#/find'], ['recommended', 'Recommended Matches', 'heart'], ['online', 'Online Members', 'users', '#/online'], ['received', 'Match Requests', 'inbox'], ['sent', 'Interests Sent', 'send'], ['matches', 'My Matches', 'heart'], ['shortlist', 'Shortlisted', 'bookmark'], ['messages', 'Messages', 'msg'], ['biodata', 'My Biodata', 'file'], ['vendordir', 'Vendor Directory', 'tag', '#/vendors'], ['notifications', 'Notifications', 'bell'], ['subscription', 'Subscription', 'crown'], ['payments', 'Payment History', 'card'], ['privacy', 'Privacy Settings', 'lock'], ['settings', 'Account Settings', 'gear'], ['logout', 'Logout', 'logout', '#', 'logout']];

  /* derived notifications: requests, chats, plan expiry (read state persisted) */
  function notifs() {
    const u = HS.user(); if (!u) return []; const rd = S.get('notif_read_' + u.id, {}), out = [];
    S.get('requests', []).filter(r => S.profile(r.pid)).forEach(r => { const p = S.profile(r.pid); out.push({ id: 'r' + r.id, t: r.date, ic: r.dir === 'received' ? 'inbox' : 'send', txt: r.dir === 'received' ? '<b>' + esc(p.name) + '</b> sent you an interest' + (r.status !== 'pending' ? ' (' + r.status + ')' : '') : 'Your interest to <b>' + esc(p.name) + '</b> is ' + esc(r.status || 'pending'), href: '#/dashboard/' + (r.dir === 'received' ? 'received' : 'sent') }); });
    S.get('chats', []).filter(c => S.profile(c.pid) && c.msgs.length).forEach(c => { const m = c.msgs[c.msgs.length - 1]; if (m.from !== 'me' && m.from !== 'u') out.push({ id: 'c' + c.pid + '_' + m.ts, t: m.ts || 0, ic: 'msg', txt: 'New message from <b>' + esc(S.profile(c.pid).name) + '</b>', href: '#/messages/' + c.pid }); });
    if (u.planExp && S.planOf(u).price && u.planExp - Date.now() < 7 * 864e5) out.push({ id: 'plan' + u.planExp, t: Date.now(), ic: 'crown', txt: 'Your ' + esc(S.planOf(u).name) + ' plan ends on ' + HS.date(u.planExp), href: '#/dashboard/subscription' });
    const isVendor = S.get('vendors', []).some(v => v.ownerId === u.id);
    S.get('broadcasts', []).forEach(b => {
      const aud = String(b.audience || 'all').toLowerCase();
      const ok = !aud || aud === 'all' || aud === 'all members'
        || (aud === 'free members' && (!u.plan || u.plan === 'free'))
        || (aud === 'premium members' && u.plan && u.plan !== 'free')
        || (aud === 'vendors' && isVendor);
      if (ok) out.push({ id: b.id, t: b.ts || 0, ic: 'bell', txt: esc(b.text || ''), href: '#/dashboard/notifications' });
    });
    out.forEach(n => (n.read = !!rd[n.id])); return out.sort((x, y) => y.t - x.t);
  }
  HS.route('dashboard', a => {
    const u = HS.user();
    if (!u) return { html: C.head('My dashboard', '') + C.gate('Sign in to open your dashboard', 'Create a free account or sign in to continue.') };
    const sec = SECTIONS.find(s => s[0] === a[0]) ? a[0] : 'explore';
    const rs = S.get('requests', []).filter(r => S.profile(r.pid) && !(S.isBlockedEither && S.isBlockedEither(r.pid))), cnt = { notifications: notifs().filter(n => !n.read).length, received: rs.filter(r => r.dir === 'received').length, sent: rs.filter(r => r.dir === 'sent').length, matches: rs.filter(r => r.mutual).length, shortlist: S.get('shortlist', []).length };
    const side = '<aside class="dside"><div class="me"><img src="' + HS.photo(u) + '" alt=""><div><b>' + esc(u.name) + '</b><div class="tiny muted">' + esc(HS.memberCode(u)) + ' · ' + esc(S.planOf(u).name) + ' plan</div></div></div>' + SECTIONS.map(s => '<a href="' + (s[3] || '#/dashboard/' + s[0]) + '"' + (s[4] ? ' data-act="' + s[4] + '"' : '') + ' class="' + (s[0] === sec ? 'on' : '') + '">' + icon(s[2], 18) + s[1] + (cnt[s[0]] ? '<span class="count">' + cnt[s[0]] + '</span>' : '') + '</a>').join('') + '</aside>';
    return {
      html: C.head('Welcome, ' + esc(u.name.split(' ')[0]), 'Your matrimonial dashboard', '<a href="#/">Home</a> / Dashboard') + '<section class="section" style="padding-top:26px"><div class="container"><div class="dash">' + side + '<div id="dsec"></div></div></div></section>',
      mount(v) {
        const root = $('#dsec', v); const fn = { explore: exploreView, overview, profile, biodata, received: () => reqView('received'), sent: () => reqView('sent'), matches: () => reqView('mutual'), messages, shortlist, subscription, settings, recommended, notifications: notifView, payments: payView, privacy }[sec];
        function reqView(t) { root.innerHTML = '<div id="rp"></div>'; HS.reqPanel($('#rp', root), t, true); HS.onReqChange = () => { }; }
        HS.onShortlist = () => { if (sec === 'shortlist' && root.isConnected) shortlist(); };
        HS.onRecChange = () => { if (!root.isConnected) return; if (sec === 'recommended') recommended(); else if (sec === 'explore') exploreView(); else if (sec === 'overview') overview(); };
        fn(); HS.reveal(root);

        /* ---- explore profiles (default post-login dashboard view) ---- */
        function exploreView() {
          const cu = HS.user();
          const st = { q: '', gender: cu.gender === 'F' ? 'M' : (cu.gender === 'M' ? 'F' : ''), religion: '', marital: '', city: '', caste: '', limit: 12 };
          root.innerHTML = '<div class="grid" style="gap:18px"><div class="card pad"><div class="row between wrap gap mb"><div><h3>Explore Profiles</h3><p class="muted small">Browse verified members matching your preferences.</p></div><a class="btn btn-ghost btn-sm" href="#/explore">Full filter view</a></div>' +
            '<div class="grid g4" style="gap:10px"><label class="search-box" style="grid-column:span 2">' + icon('search', 16) + '<input class="input" id="dx-q" placeholder="Search name, city, caste, job…"></label><label class="field"><select id="dx-gender">' + opts([{ v: '', l: 'All profiles' }, { v: 'F', l: 'Brides' }, { v: 'M', l: 'Grooms' }], st.gender) + '</select></label><label class="field"><select id="dx-rel">' + opts(L.religions, '', 'Any religion') + '</select></label><label class="field"><select id="dx-mar">' + opts(L.marital, '', 'Any marital status') + '</select></label><label class="field"><select id="dx-city">' + opts(L.bihar, '', 'Any location') + '</select></label><label class="field"><input class="input" id="dx-caste" placeholder="Type caste…"></label></div></div>' +
            '<div class="row between wrap gap-s"><b id="dx-count"></b><a class="small bold" style="color:var(--primary)" href="#/dashboard/recommended">View Recommended Matches ' + icon('right', 14) + '</a></div>' +
            '<div class="grid auto" id="dx-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))"></div><div class="center"><button class="btn btn-ghost hide" id="dx-more">Load more profiles</button></div></div>';
          function draw() {
            const sent = C.sent();
            const t = st.q.toLowerCase(), ct = st.city.toLowerCase(), cs = st.caste.trim().toLowerCase();
            let ps = S.get('profiles', []).filter(p => {
              if (!HS.Priority.profileOk(p)) return false;
              if (cu && (p.userId === cu.id || p.id === cu.profileId)) return false;
              const mar = HS.normalizeMarital ? HS.normalizeMarital(p.marital) : p.marital;
              return (!t || (p.name + ' ' + p.city + ' ' + p.caste + ' ' + p.occupation + ' ' + p.education).toLowerCase().includes(t))
                && (!st.gender || p.gender === st.gender)
                && (!st.religion || p.religion === st.religion)
                && (!st.marital || mar === st.marital)
                && (!ct || (p.city || '').toLowerCase().includes(ct))
                && (!cs || (p.caste || '').toLowerCase().includes(cs));
            });
            ps.sort((a, b) => C.compat(b, cu) - C.compat(a, cu) || (b.featured - a.featured) || (b.online - a.online));
            ps = HS.Priority.sortProfiles(ps);
            $('#dx-count', root).textContent = ps.length + (ps.length === 1 ? ' profile' : ' profiles') + ' available';
            $('#dx-grid', root).innerHTML = ps.length ? ps.slice(0, st.limit).map(p => C.pcard(p, { sent })).join('') : '<div class="card empty" style="grid-column:1/-1">' + icon('search') + '<h4>No matching profiles</h4><p>Try clearing a filter to see more members.</p></div>';
            $('#dx-more', root).classList.toggle('hide', ps.length <= st.limit);
            HS.reveal(root);
          }
          $('#dx-q', root).oninput = HS.debounce(e => { st.q = e.target.value; st.limit = 12; draw(); }, 150);
          $('#dx-caste', root).oninput = HS.debounce(e => { st.caste = e.target.value; st.limit = 12; draw(); }, 150);
          $('#dx-city', root).onchange = e => { st.city = e.target.value; st.limit = 12; draw(); };
          $('#dx-gender', root).onchange = e => { st.gender = e.target.value; st.limit = 12; draw(); };
          $('#dx-rel', root).onchange = e => { st.religion = e.target.value; st.limit = 12; draw(); };
          $('#dx-mar', root).onchange = e => { st.marital = e.target.value; st.limit = 12; draw(); };
          $('#dx-more', root).onclick = () => { st.limit += 12; draw(); };
          draw();
        }

        /* ---- overview ---- */
        function overview() {
          const cu = HS.user(), pct = S.completion(cu), miss = [['about', 'Write an About-me'], ['pref', 'Add partner preferences'], ['photo', 'Upload a photo'], ['education', 'Add education'], ['occupation', 'Add occupation'], ['income', 'Add income']].filter(m => !cu[m[0]]);
          const pl = S.planOf(cu), left = S.msgLeft(cu), sent = C.sent();
          const act = rs.slice().sort((x, y) => y.date - x.date).slice(0, 5).map(r => { const p = S.profile(r.pid); return { t: r.date, ic: r.dir === 'received' ? 'inbox' : 'send', txt: r.dir === 'received' ? '<b>' + esc(p.name) + '</b> sent you an interest' + (r.status !== 'pending' ? ' (' + r.status + ')' : '') : 'You sent an interest to <b>' + esc(p.name) + '</b>' + (r.status === 'accepted' ? ' – accepted' : '') }; });
          const sug = S.get('profiles', []).filter(p => HS.Priority.profileOk(p) && p.gender !== cu.gender && !sent.has(p.id)).sort((x, y) => C.compat(y, cu) - C.compat(x, cu)).slice(0, 3);
          root.innerHTML = '<div class="grid" style="gap:20px"><div class="card pad row gap wrap" style="gap:22px"><div class="ring" style="--p:' + pct + '"><b>' + pct + '%</b></div><div class="grow" style="min-width:220px"><h3>Profile completion</h3><p class="muted small mb">' + (pct >= 100 ? 'Your profile is complete – great!' : 'A complete profile gets up to 3× more interests.') + '</p>' + (miss.length ? '<div class="row wrap gap-s">' + miss.map(m => '<a class="chip" href="#/dashboard/profile">' + icon('plus', 13) + m[1] + '</a>').join('') + '</div>' : '') + '</div><a class="btn btn-primary" href="#/dashboard/profile">Edit profile</a></div>' +
            '<div class="grid g3">' + [['eye', cu.views || 0, 'Profile views', '#/dashboard/profile'], ['inbox', cnt.received, 'Interests received', '#/dashboard/received'], ['send', cnt.sent, 'Interests sent', '#/dashboard/sent'], ['heart', cnt.matches, 'Mutual matches', '#/dashboard/matches'], ['bookmark', cnt.shortlist, 'Shortlisted', '#/dashboard/shortlist'], ['msg', left === Infinity ? '∞' : left, 'Messages left today', '#/messages']].map(s => '<a class="stat" href="' + s[3] + '" data-reveal><div class="ib">' + icon(s[0], 22) + '</div><div><b>' + s[1] + '</b><span>' + s[2] + '</span></div></a>').join('') + '</div>' +
            '<div class="grid g2"><div class="card pad"><h4 class="mb">Recent activity</h4>' + (act.length ? act.map(x => '<div class="act-item"><div class="ib">' + icon(x.ic, 16) + '</div><div><div class="small">' + x.txt + '</div><div class="tiny muted">' + HS.ago(x.t) + '</div></div></div>').join('') : '<p class="muted small">No activity yet.</p>') + '</div><div class="card pad" style="background:linear-gradient(135deg,var(--burgundy),#8a1650);color:#fff;border:0"><span class="badge gold">' + icon('crown', 12) + esc(pl.name) + ' plan</span><h3 style="font-family:var(--f-head);margin:14px 0 6px">' + (pl.price ? 'Thanks for being a member' : 'Unlock more with Premium') + '</h3><p style="color:#f0cfdc" class="small">' + (pl.dailyMsgs ? 'You have ' + pl.dailyMsgs + ' messages per day. Upgrade for more daily messages, contact details and profile boost.' : 'You enjoy unlimited messaging and top visibility.') + '</p><a class="btn btn-gold mt" href="#/plans">' + (pl.price && !pl.dailyMsgs ? 'Manage plan' : 'See plans') + '</a></div></div>' +
            '<div><div class="row between mb"><h4>Suggested matches for you</h4><a class="small bold" style="color:var(--primary)" href="#/explore">View more</a></div><div class="grid g3">' + sug.map(p => C.pcard(p, { sent })).join('') + '</div></div></div>';
        }

        /* ---- profile ---- */
        function profile() {
          const cu = HS.user(), F = HS.field;
          const withVal = (list, val) => (val && !list.includes(val) ? [val].concat(list) : list);
          const curMarital = HS.normalizeMarital ? HS.normalizeMarital(cu.marital) : (cu.marital || 'Unmarried');
          const stdEdus = L.education.filter(e => e !== 'Others');
          const isCustomEdu = !!(cu.education && !stdEdus.includes(cu.education));
          const eduSel = isCustomEdu ? 'Others' : (cu.education || '');
          const eduOtherVal = isCustomEdu ? cu.education : '';
          root.innerHTML = '<div class="card pad"><div class="row between wrap gap mb"><div><h3>My profile</h3><p class="muted small">Edit your matrimonial profile details.</p></div><div class="row gap-s wrap"><span class="badge gray">ID: ' + esc(HS.memberCode(cu)) + '</span><span class="badge ' + (cu.profileLive ? 'ok' : 'warn') + '" id="live-b">' + (cu.profileLive ? 'Profile live' : 'Draft – not visible') + '</span><div class="ring" style="--p:' + S.completion(cu) + ';width:56px;height:56px" id="pr-ring"><b style="width:44px;height:44px;font-size:13px">' + S.completion(cu) + '%</b></div></div></div><form id="pf" novalidate class="form-grid"><div class="full photo-pick"><img id="pp" src="' + HS.photo(cu) + '" alt=""><div><label class="btn btn-ghost btn-sm" for="pp-f" id="pp-lbl">' + icon('upload', 15) + '<span>Change photo</span></label><input type="file" id="pp-f" accept="image/*" class="hide"></div></div>' +
            F('name', 'Full name', { req: 1, value: cu.name }) + F('gender', 'Gender', { type: 'select', list: [{ v: 'F', l: 'Female' }, { v: 'M', l: 'Male' }], value: cu.gender }) + HS.dobPickerHTML('dob', cu.dob, { label: 'Date of birth', req: false }) + F('mobile', 'Mobile', { value: cu.mobile }) + F('email', 'Email', { value: cu.email, type: 'email', attrs: 'readonly', hint: 'Registered login email' }) + F('city', 'Location (City)', { value: cu.city, ph: 'Enter your city or town' }) + F('religion', 'Religion', { type: 'select', list: withVal(L.religions, cu.religion), value: cu.religion }) + F('caste', 'Caste', { value: cu.caste, ph: 'Enter your caste / community' }) + F('marital', 'Marital status', { type: 'select', list: withVal(L.marital, curMarital), value: curMarital }) + F('height', 'Height', { type: 'select', list: withVal(L.heights || [], cu.height), value: cu.height, ph: 'Select height' }) + F('education', 'Highest Education Qualification', { type: 'select', list: L.education, value: eduSel, ph: 'Select highest qualification' }) + '<div id="edu-other-wrap"' + (isCustomEdu ? '' : ' hidden') + '>' + F('educationOther', 'Specify your qualification', { value: eduOtherVal, ph: 'Enter your degree or qualification' }) + '</div>' + F('occupation', 'Occupation', { value: cu.occupation }) + F('income', 'Annual Income', { type: 'select', list: withVal(L.incomes || [], cu.income), value: cu.income, ph: '-- Select Annual Income --' }) + F('about', 'About me', { type: 'textarea', value: cu.about, cls: 'full' }) + F('pref', 'Partner preferences', { type: 'textarea', value: cu.pref, cls: 'full' }) + '<div class="full row gap wrap"><button class="btn btn-primary" id="pf-save">' + icon('check', 16) + 'Save profile</button><button type="button" class="btn btn-ghost" id="pub">' + (cu.profileLive ? 'Hide profile' : 'Publish profile') + '</button></div></form></div>';
          HS.bindDobPicker(root);
          const f = $('#pf', root);
          const eduSelEl = f.elements.education;
          const eduWrap = $('#edu-other-wrap', root);
          if (eduSelEl && eduWrap) {
            eduSelEl.onchange = () => {
              const show = eduSelEl.value === 'Others';
              eduWrap.hidden = !show;
              if (show && f.elements.educationOther) f.elements.educationOther.focus();
            };
          }
          const syncChrome = updated => {
            const pct = S.completion(updated);
            const ring = $('#pr-ring', root);
            if (ring) { ring.style.setProperty('--p', pct); const b = $('b', ring); if (b) b.textContent = pct + '%'; }
            const sideImg = $('.dside .me img', v);
            if (sideImg) sideImg.src = HS.photo(updated);
            const sideName = $('.dside .me b', v);
            if (sideName) sideName.textContent = updated.name;
            HS.renderHeader && HS.renderHeader();
          };
          $('#pp-f', root).onchange = async e => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const lbl = $('#pp-lbl', root), lblSpan = lbl && $('span', lbl), inp = e.target;
            inp.disabled = true;
            if (lblSpan) lblSpan.textContent = 'Uploading…';
            try {
              const s = await HS.readImage(file, 520, 'avatars');
              const res = await S.saveUser(cu.id, { photo: s });
              if (!res.ok) throw new Error(res.error || 'Could not save photo');
              $('#pp', root).src = s;
              syncChrome(res.user);
              HS.toast('Photo updated');
            } catch (er) {
              HS.toast((er && er.message) || 'Could not upload photo', 'error');
            } finally {
              inp.disabled = false;
              inp.value = '';
              if (lblSpan) lblSpan.textContent = 'Change photo';
            }
          };
          f.onsubmit = async e => {
            e.preventDefault();
            if (!HS.validate(f, { name: x => x.length < 3 && 'Enter your full name', dob: x => x && HS.ageFrom(x) < 18 ? 'You must be 18 or older' : '' })) return;
            const btn = $('#pf-save', root);
            const fd = HS.formData(f);
            if (fd.education === 'Others') {
              const customEdu = String(fd.educationOther || '').trim();
              if (!customEdu) { HS.toast('Please enter your education details', 'error'); f.elements.educationOther && f.elements.educationOther.focus(); return; }
              fd.education = customEdu;
            }
            delete fd.educationOther;
            delete fd.email;
            if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
            const res = await S.saveUser(cu.id, fd);
            if (btn) { btn.disabled = false; btn.innerHTML = icon('check', 16) + 'Save profile'; }
            if (!res.ok) return HS.toast(res.error || 'Could not save profile', 'error');
            syncChrome(res.user);
            HS.toast('Profile saved');
            profile();
          };
          $('#pub', root).onclick = async () => {
            const btn = $('#pub', root);
            const nextLive = !cu.profileLive;
            if (btn) btn.disabled = true;
            const res = await S.saveUser(cu.id, { profileLive: nextLive });
            if (btn) btn.disabled = false;
            if (!res.ok) return HS.toast(res.error || 'Could not update visibility', 'error');
            HS.toast(nextLive ? 'Profile published' : 'Profile hidden');
            profile();
          };
        }

        /* ---- biodata ---- */
        function biodata() {
          const cu = HS.user(), id = S.get('mybio_' + cu.id), bsAll = S.get('biodatas', []), rec = (id && bsAll.find(b => b.id === id)) || bsAll.find(b => b.ownerId === cu.id);
          if (!rec) { root.innerHTML = '<div class="card empty">' + icon('file') + '<h4>No biodata yet</h4><p>Create a biodata in minutes, download the PDF and turn it into your profile.</p><a class="btn btn-primary mt-s" href="#/biodata">Create biodata</a></div>'; return; }
          root.innerHTML = '<div class="card pad"><div class="row between wrap gap mb"><div><h3>My biodata</h3><p class="muted small">' + esc(rec.template) + ' template · ' + rec.lang + ' · downloaded ' + rec.downloads + '×</p></div><div class="row gap-s wrap"><a class="btn btn-ghost btn-sm" href="#/biodata?edit=' + rec.id + '">' + icon('edit', 15) + 'Edit</a><button class="btn btn-primary btn-sm" id="bd-dl">' + icon('download', 15) + 'Download PDF</button></div></div><div class="paper-wrap" id="pw"><div class="paper-fit" id="pf2"></div></div></div>';
          $('#pf2', root).innerHTML = HS.bioHTML(rec.data, rec.lang === 'Hindi' ? 'hi' : 'en', rec.template, false, rec.layout); setTimeout(() => HS.fitPaper($('#pw', root)), 30);
          $('#bd-dl', root).onclick = () => HS.downloadBio(rec.data, rec.lang === 'Hindi' ? 'hi' : 'en', rec.template, () => { if (HS.SB && HS.SB.isEnabled()) HS.SB.rpc.biodataDownload(rec.id); const bs = S.get('biodatas', []); const found = bs.find(b => b.id === rec.id); if (found) found.downloads++; S.setLocal('biodatas', bs); }, rec.layout);
        }

        /* ---- messages ---- */
        function messages() {
          const cu = HS.user(), cs = S.get('chats', []).filter(c => { const p = S.profile(c.pid); return p && !(S.isBlockedEither && S.isBlockedEither(p.id, p.userId)); }), l = S.msgLimit(cu), left = S.msgLeft(cu);
          root.innerHTML = '<div class="grid" style="gap:18px"><div class="card pad row between wrap gap"><div class="row gap">' + icon('msg', 26) + '<div><b>' + (l ? left + ' of ' + l + ' messages left today' : 'Unlimited messages') + '</b><div class="small muted">' + esc(S.planOf(cu).name) + ' plan</div></div></div><a class="btn btn-primary btn-sm" href="#/messages">Open messages</a></div><div class="card" id="dm-list">' + (cs.length ? cs.map(c => { const p = S.profile(c.pid), m = c.msgs[c.msgs.length - 1]; return '<div class="dash-chat-row"><a class="citem" href="#/messages/' + p.id + '"><div class="av"><img src="' + HS.photo(p) + '" alt=""><i class="dot ' + (p.online ? '' : 'off') + '"></i></div><div class="grow"><b>' + esc(p.name) + '</b><p>' + (m ? esc(m.text) : 'No messages yet') + '</p></div>' + (m ? '<span class="tiny muted">' + HS.ago(m.ts) + '</span>' : '') + '</a><button type="button" class="chat-del-btn" data-dm-del="' + esc(c.pid) + '" title="Delete chat" aria-label="Delete chat with ' + esc(p.name) + '">' + icon('trash', 16) + '</button></div>'; }).join('') : '<div class="empty">' + icon('msg') + '<h4>No conversations yet</h4></div>') + '</div></div>';
          const listEl = $('#dm-list', root);
          if (listEl) listEl.onclick = async e => {
            const btn = e.target.closest('[data-dm-del]');
            if (!btn) return;
            e.preventDefault(); e.stopPropagation();
            const pid = btn.dataset.dmDel, tp = S.profile(pid);
            if (!(await HS.confirm('Delete chat with ' + (tp ? tp.name : 'this member') + '? You will no longer see this chat.', 'Delete chat'))) return;
            const all = S.get('chats', []), found = all.find(x => x.pid === pid);
            S.setLocal('chats', all.filter(x => x.pid !== pid));
            if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && HS.SB.deleteChat) {
              await HS.SB.deleteChat(found && found.convId, pid);
            }
            HS.toast('Chat deleted', 'info');
            messages();
          };
        }

        /* ---- shortlist ---- */
        function shortlist() {
          const ids = S.get('shortlist', []), ps = ids.map(S.profile).filter(Boolean), sent = C.sent();
          root.innerHTML = ps.length ? '<div class="grid auto" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">' + ps.map(p => C.pcard(p, { sent })).join('') + '</div>' : '<div class="card empty">' + icon('bookmark') + '<h4>No shortlisted profiles</h4><p>Tap “Shortlist” on any profile to save it here.</p><a class="btn btn-primary btn-sm mt-s" href="#/explore">Explore profiles</a></div>';
          HS.reveal(root);
        }

        /* ---- subscription ---- */
        function payBadge(st) {
          const cls = { Success: 'ok', Pending: 'warn', Failed: 'bad', Refunded: 'gray' }[st] || 'gray';
          return '<span class="badge ' + cls + '">' + esc(st || 'Pending') + '</span>';
        }
        function bindVerifyPending(container) {
          container.addEventListener('click', async e => {
            const btn = e.target.closest('[data-vrzp]');
            if (!btn || !(HS.SB && HS.SB.isEnabled())) return;
            const orderId = btn.dataset.vrzp;
            btn.disabled = true; btn.textContent = 'Checking…';
            const res = await HS.SB.rpc.razorpayRecheck(orderId);
            if (res && res.err) {
              HS.toast(res.err, 'error');
              btn.disabled = false; btn.textContent = 'Verify';
              return;
            }
            const d = res && res.data;
            if (d && d.status === 'Success') HS.toast('Payment verified & subscription active!');
            else if (d && d.status === 'Failed') HS.toast('Payment failed or was cancelled.', 'error');
            else HS.toast('Payment is still awaiting confirmation.', 'info');
            HS.render();
          });
        }
        function subscription() {
          const cu = HS.user(), pl = S.planOf(cu), pays = S.get('payments', []).filter(p => p.user === cu.id), plans = S.get('plans', []).filter(p => p.enabled && p.price > 0 && p.id !== cu.plan);
          const activeSub = S.get('subs', []).find(s => s.user === cu.id && s.status === 'Active');
          root.innerHTML = '<div class="grid" style="gap:18px"><div class="card pad"><div class="row between wrap gap"><div><div class="row gap-s wrap"><span class="badge gold">' + icon('crown', 12) + 'Current plan</span>' + (activeSub && activeSub.autopay ? '<span class="badge ok">' + icon('refresh', 12) + 'AutoPay Active</span>' : '') + '</div><h2 style="font-family:var(--f-head);margin:8px 0 2px">' + esc(pl.name) + '</h2><p class="muted small">' + (pl.dailyMsgs ? S.msgUsed(cu) + ' of ' + pl.dailyMsgs + ' messages used today' : 'Unlimited messages') + (cu.planExp && pl.price ? ' · valid until ' + HS.date(cu.planExp) : '') + '</p></div><div class="row gap-s wrap sub-upgrade-wrap">' + plans.map(p => '<a class="btn btn-primary btn-sm" href="#/checkout/' + p.id + '">Upgrade to ' + esc(p.name) + '</a>').join('') + (pl.price ? '<button class="btn btn-danger btn-sm" id="cancel-sub">' + (activeSub && activeSub.autopay ? 'Cancel AutoPay & plan' : 'Cancel plan') + '</button>' : '') + '</div></div>' + (pl.dailyMsgs ? '<div class="progress mt"><i style="width:' + Math.min(100, S.msgUsed(cu) / pl.dailyMsgs * 100) + '%"></i></div>' : '') + '<ul class="small mt" style="list-style:none;display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' + pl.features.map(f => '<li class="row gap-s">' + icon('checkc', 16) + esc(f) + '</li>').join('') + '</ul></div><div class="card pad"><div class="row between mb"><h4>Payment history</h4></div>' + (pays.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Receipt</th><th>Plan</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>' + pays.map(p => '<tr><td>' + esc(p.ref || p.id) + '</td><td>' + esc(p.plan) + '</td><td>' + HS.inr(p.amount) + '</td><td>' + HS.date(p.date) + '</td><td>' + payBadge(p.status) + (p.status === 'Pending' && /^order_[A-Za-z0-9]{6,40}$/.test(p.ref || '') ? ' <button class="btn btn-ghost btn-xs" data-vrzp="' + esc(p.ref) + '">Verify</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">No payments yet.</p>') + '</div></div>';
          bindVerifyPending(root);
          const c = $('#cancel-sub', root); if (c) c.onclick = async () => {
            if (await HS.confirm('Cancel your subscription and return to the Free plan?', 'Cancel plan')) {
              if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && HS.SB.rpc && HS.SB.rpc.cancelSubscription) {
                const res = await HS.SB.rpc.cancelSubscription();
                if (res && res.err) { HS.toast(res.err, 'error'); return; }
              } else {
                S.updateUser(cu.id, { plan: 'free', planExp: null });
              }
              HS.toast('Subscription cancelled', 'info');
              HS.render();
            }
          };
        }

        /* ---- recommended ---- */
        function recommended() {
          const cu = HS.user(), sent = C.sent(), skipped = S.get('skipped', []);
          const ps = S.get('profiles', []).filter(p => HS.Priority.profileOk(p) && p.gender !== cu.gender && !sent.has(p.id) && !skipped.includes(p.id) && p.userId !== cu.id && p.id !== cu.profileId).sort((x, y) => C.compat(y, cu) - C.compat(x, cu)).slice(0, 12);
          root.innerHTML = ps.length ? '<p class="muted small mb">Ranked by how well they fit your details and partner preferences. Use <b>Skip</b> to hide a profile from recommendations, or <b>Block</b> to hide each other completely.</p><div class="grid auto" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">' + ps.map(p => C.pcard(p, { sent, recMode: true })).join('') + '</div>' : '<div class="card empty">' + icon('heart') + '<h4>No recommendations right now</h4><p>Check back soon for new matching profiles.</p></div>';
          HS.reveal(root);
        }
        /* ---- notifications ---- */
        function notifView() {
          const u = HS.user(), key = 'notif_read_' + u.id, list = notifs();
          root.innerHTML = '<div class="card pad"><div class="row between wrap gap mb"><h4>Notifications</h4>' + (list.some(n => !n.read) ? '<button class="btn btn-ghost btn-sm" id="nf-all">Mark all as read</button>' : '') + '</div>' + (list.length ? list.map(n => '<a class="act-item" href="' + n.href + '" data-nf="' + n.id + '" style="' + (n.read ? 'opacity:.65' : 'font-weight:600') + '"><div class="ib">' + icon(n.ic, 16) + '</div><div><div class="small">' + n.txt + (n.read ? '' : ' <span class="badge gold">New</span>') + '</div><div class="tiny muted">' + HS.ago(n.t) + '</div></div></a>').join('') : '<p class="muted small">You have no notifications yet.</p>') + '</div>';
          const mark = ids => { const rd = S.get(key, {}); ids.forEach(i => (rd[i] = 1)); S.set(key, rd); };
          root.onclick = e => { const n = e.target.closest('[data-nf]'); if (n) mark([n.dataset.nf]); if (e.target.closest('#nf-all')) { mark(list.map(x => x.id)); HS.toast('All notifications marked as read'); HS.render(); } };
        }
        /* ---- payment history ---- */
        function payView() {
          const cu = HS.user(), ps = S.get('payments', []).filter(p => p.user === cu.id);
          root.innerHTML = '<div class="card pad"><h4 class="mb">Payment history</h4>' + (ps.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Plan</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead><tbody>' + ps.map(p => '<tr><td>' + esc(p.ref || p.id) + '</td><td>' + esc(p.plan) + '</td><td>₹' + (+p.amount || 0).toLocaleString('en-IN') + '</td><td>' + esc(p.method || '-') + '</td><td>' + payBadge(p.status) + (p.status === 'Pending' && /^order_[A-Za-z0-9]{6,40}$/.test(p.ref || '') ? ' <button class="btn btn-ghost btn-xs" data-vrzp="' + esc(p.ref) + '">Verify</button>' : '') + '</td><td>' + HS.date(p.date) + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">No payments yet. <a href="#/plans" style="color:var(--primary)">See plans</a></p>') + '</div>';
          bindVerifyPending(root);
        }
        /* ---- privacy ---- */
        function privacy() {
          const cu = HS.user();
          const pr = Object.assign({ vis: 'everyone', showOnline: true, showPhoto: true, showContact: true, showJoin: true, showCaste: false }, cu.prefs || {});
          const tg = (k, t, d, def) => '<div class="row between gap" style="padding:12px 0;border-bottom:1px solid var(--line)"><div><b class="small">' + t + '</b><div class="tiny muted">' + d + '</div></div><label class="switch"><input type="checkbox" data-pv="' + k + '"' + ((pr[k] === undefined ? def : pr[k]) ? ' checked' : '') + '><i></i></label></div>';
          root.innerHTML = '<div class="card pad"><h4 class="mb">Privacy settings</h4><label class="field" style="max-width:340px"><span>Who can see my profile</span><select id="pvis">' + opts([{ v: 'everyone', l: 'Everyone' }, { v: 'members', l: 'Registered members only' }, { v: 'premium', l: 'Premium members only' }], pr.vis || 'everyone') + '</select></label>' + tg('showOnline', 'Show me in Online Members', 'Appear as online to other members', true) + tg('showPhoto', 'Show my photo to everyone', 'Otherwise only members you accept can see it', true) + tg('showContact', 'Hide contact details until I accept', 'Phone and email stay hidden until an interest is accepted', true) + tg('showJoin', 'Show me in “Recently Joined” notifications', 'On by default. Visitors may briefly see your name, city and photo on the public site.', true) + tg('showCaste', 'Also show my caste in that notification', 'Off by default. Only used if the option above is on.', false) + '</div>';
          root.onchange = async e => {
            const t = e.target;
            if (t.id === 'pvis') pr.vis = t.value;
            else if (t.dataset.pv) pr[t.dataset.pv] = t.checked;
            else return;
            const res = await S.saveUser(cu.id, { prefs: Object.assign({}, pr) });
            if (res.ok) HS.toast('Privacy updated');
          };
        }

        /* ---- settings ---- */
        function settings() {
          const cu = HS.user();
          const pr = Object.assign({ email: true, sms: false, match: true, vis: 'everyone' }, cu.prefs || {});
          const tg = (k, t, d) => '<div class="row between gap" style="padding:12px 0;border-bottom:1px solid var(--line)"><div><b class="small">' + t + '</b><div class="tiny muted">' + d + '</div></div><label class="switch"><input type="checkbox" data-pref="' + k + '"' + (pr[k] ? ' checked' : '') + '><i></i></label></div>';
          root.innerHTML = '<div class="grid" style="gap:18px"><div class="card pad"><h4 class="mb">Notifications</h4>' + tg('email', 'Email notifications', 'Receive updates about match requests and messages') + tg('sms', 'SMS alerts', 'Get notified by SMS for important activity') + tg('match', 'New match suggestions', 'Weekly digest of suggested profiles') + '</div><div class="card pad"><h4 class="mb">Privacy</h4><label class="field" style="max-width:340px"><span>Who can see my profile</span><select id="vis">' + opts([{ v: 'everyone', l: 'Everyone' }, { v: 'members', l: 'Registered members only' }, { v: 'premium', l: 'Premium members only' }], pr.vis || 'everyone') + '</select></label></div><div class="card pad"><h4 class="mb">Change password</h4><form id="pwf" novalidate class="form-grid" style="max-width:640px">' + HS.field('cur', 'Current password', { type: 'password' }) + HS.field('nw', 'New password', { type: 'password', hint: 'Min 8 characters' }) + '<button class="btn btn-primary full" id="pw-btn" style="justify-self:start">Update password</button></form></div><div class="card pad" style="border-color:#f3c6c9"><h4 class="mb" style="color:var(--bad)">Danger zone</h4><p class="muted small mb">Deleting removes your account and its data permanently.</p><button class="btn btn-danger btn-sm" id="del-acc">' + icon('trash', 15) + 'Delete account</button></div></div>';
          root.onchange = async e => {
            const t = e.target;
            if (t.dataset.pref) {
              pr[t.dataset.pref] = t.checked;
              const res = await S.saveUser(cu.id, { prefs: Object.assign({}, pr) });
              if (res.ok) HS.toast('Preference saved');
            } else if (t.id === 'vis') {
              pr.vis = t.value;
              const res = await S.saveUser(cu.id, { prefs: Object.assign({}, pr) });
              if (res.ok) HS.toast('Privacy updated');
            }
          };
          $('#pwf', root).onsubmit = async e => {
            e.preventDefault(); const f = e.target, btn = $('#pw-btn', root);
            if (HS.SB && HS.SB.isEnabled()) {
              if (!HS.validate(f, { cur: x => (!x ? 'Enter your current password' : ''), nw: x => (x.length < 8 ? 'At least 8 characters' : '') })) return;
              if (btn) { btn.disabled = true; btn.textContent = 'Updating…'; }
              const res = await HS.SB.auth.updatePassword(f.nw.value, f.cur.value);
              if (btn) { btn.disabled = false; btn.textContent = 'Update password'; }
              if (res && res.err) return HS.toast(res.err, 'error');
              f.reset(); HS.toast('Password updated'); return;
            }
            if (!HS.validate(f, { cur: x => (btoa(x) === cu.pass ? '' : 'Current password is incorrect'), nw: x => (x.length < 8 ? 'At least 8 characters' : '') })) return;
            S.updateUser(cu.id, { pass: btoa(f.nw.value) }); f.reset(); HS.toast('Password updated');
          };
          $('#del-acc', root).onclick = async () => {
            if (await HS.confirm('Delete your account? This cannot be undone.', 'Delete')) {
              if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && HS.SB.auth && HS.SB.auth.deleteAccount) {
                const res = await HS.SB.auth.deleteAccount();
                if (res && res.err) { HS.toast(res.err, 'error'); return; }
                HS.renderHeader && HS.renderHeader();
              } else {
                S.set('users', S.users().filter(x => x.id !== cu.id));
                await HS.Auth.logout();
              }
              HS.toast('Account deleted', 'info');
              HS.go('#/');
            }
          };
        }
      }
    };
  });
})();
