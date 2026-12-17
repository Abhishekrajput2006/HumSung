/* HumSung – Match requests, Messages, Plans, Checkout, Auth */
(function () {
  const { $, $$, esc, icon, opts } = { $: HS.$, $$: HS.$$, esc: HS.esc, icon: HS.icon, opts: HS.opts };
  const S = HS.Store, A = HS.Art, C = HS.C, L = HS.Lists;

  /* ============ REQUESTS (shared with dashboard) ============ */
  function rcard(r) {
    const p = S.profile(r.pid); if (!p) return '';
    const bmap = { pending: ['warn', 'Pending'], accepted: ['ok', 'Accepted'], declined: ['bad', 'Declined'] }[r.status];
    const id = 'data-id="' + r.id + '"';
    let btns = '';
    if (r.dir === 'received') {
      if (r.status === 'pending') btns = '<button class="btn btn-primary btn-sm" data-r="accept" ' + id + '>' + icon('check', 15) + 'Accept</button><button class="btn btn-danger btn-sm" data-r="decline" ' + id + '>' + icon('x', 15) + 'Decline</button>';
      else if (r.status === 'accepted') btns = '<button class="btn btn-green btn-sm" data-act="msg" data-id="' + p.id + '">' + icon('msg', 15) + 'Message</button><button class="btn btn-ghost btn-sm" data-r="reset" ' + id + '>Undo</button>';
      else btns = '<button class="btn btn-primary btn-sm" data-r="accept" ' + id + '>' + icon('check', 15) + 'Accept instead</button>';
    } else {
      if (r.status === 'pending') btns = '<button class="btn btn-ghost btn-sm" data-r="withdraw" ' + id + '>Withdraw</button>';
      else if (r.status === 'accepted') btns = '<button class="btn btn-green btn-sm" data-act="msg" data-id="' + p.id + '">' + icon('msg', 15) + 'Message</button>' + (r.mutual ? '' : '<button class="btn btn-primary btn-sm" data-r="mutual" ' + id + '>' + icon('heart', 14) + 'Confirm match</button>');
      else btns = '<button class="btn btn-primary btn-sm" data-r="resend" ' + id + '>Send again</button>';
    }
    return '<article class="rcard" data-reveal><div class="top"><img src="' + HS.photo(p) + '" alt="' + esc(p.name) + '" class="' + (HS.photoLocked() ? 'blur-photo' : '') + '"><div class="grow"><b>' + esc(p.name) + ', ' + p.age + '</b><div class="meta"><span>' + icon('pin', 13) + esc(p.city) + '</span><span>' + icon('brief', 13) + esc(p.occupation) + '</span></div></div></div><div class="row between wrap gap-s"><span class="small muted">' + icon('cal', 14) + ' ' + (r.dir === 'received' ? 'Received ' : 'Sent ') + HS.date(r.date) + '</span><span class="row gap-s"><span class="badge ' + bmap[0] + '">' + bmap[1] + '</span>' + (r.mutual ? '<span class="badge gold">' + icon('heart', 11, 'filled') + 'Mutual</span>' : '') + '</span></div><div class="btns">' + btns + '<a class="btn btn-ghost btn-sm" href="#/profile/' + p.id + '">View Profile</a></div></article>';
  }
  HS.reqPanel = function (root, tab, fixed) {
    const defs = [['received', 'Received Requests', r => r.dir === 'received'], ['sent', 'Sent Requests', r => r.dir === 'sent'], ['accepted', 'Accepted', r => r.status === 'accepted'], ['mutual', 'Mutual Matches', r => r.mutual]];
    function draw() {
      const rs = S.get('requests', []).filter(r => S.profile(r.pid)).sort((a, b) => b.date - a.date), cur = defs.find(d => d[0] === tab) || defs[0];
      const list = rs.filter(cur[2]);
      root.innerHTML = (fixed ? '' : '<div class="tabs mb">' + defs.map(d => '<button class="tab ' + (d[0] === tab ? 'on' : '') + '" data-tab="' + d[0] + '">' + d[1] + '<span class="count">' + rs.filter(d[2]).length + '</span></button>').join('') + '</div>') +
        (list.length ? '<div class="req-grid">' + list.map(rcard).join('') + '</div>' : '<div class="card empty">' + icon('heart') + '<h4>Nothing here yet</h4><p>' + (tab === 'mutual' ? 'Accept a received request to create a mutual match.' : 'Send or receive interests to see them here.') + '</p><a class="btn btn-primary btn-sm mt-s" href="#/explore">Explore profiles</a></div>');
      HS.reveal(root);
    }
    root.onclick = e => {
      const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); return; }
      const b = e.target.closest('[data-r]'); if (!b) return;
      const rs = S.get('requests', []), r = rs.find(x => x.id === b.dataset.id); if (!r) return; const nm = S.profile(r.pid).name.split(' ')[0], k = b.dataset.r;
      if (k === 'accept') { r.status = 'accepted'; r.mutual = true; HS.toast('You accepted ' + nm + '\'s request – it\'s a mutual match!'); }
      else if (k === 'decline') { r.status = 'declined'; r.mutual = false; HS.toast('Request from ' + nm + ' declined', 'info'); }
      else if (k === 'reset') { r.status = 'pending'; r.mutual = false; HS.toast('Moved back to pending', 'info'); }
      else if (k === 'withdraw') { rs.splice(rs.indexOf(r), 1); HS.toast('Interest withdrawn', 'info'); }
      else if (k === 'mutual') { r.mutual = true; HS.toast('Mutual match confirmed with ' + nm); }
      else if (k === 'resend') { r.status = 'pending'; r.date = Date.now(); HS.toast('Interest sent again'); }
      S.set('requests', rs); draw(); if (HS.onReqChange) HS.onReqChange();
    };
    draw();
  };
  HS.route('requests', (a, q) => {
    if (!HS.user()) return { html: C.head('Match requests', 'Manage interests you have received and sent.') + C.gate('Sign in to manage match requests', 'Sign in to view and respond to your match requests.') };
    return { html: C.head('Match requests', 'Accept, decline and track every interest in one place.', '<a href="#/">Home</a> / Match requests') + '<section class="section" style="padding-top:26px"><div class="container"><div id="req-root"></div></div></section>', mount(v) { HS.reqPanel($('#req-root', v), q.tab || 'received'); } };
  });

  /* ============ MESSAGES ============ */
  const REPLIES = ['That sounds lovely! Tell me more about your family.', 'Thank you for reaching out 🙂 What do you enjoy doing on weekends?', 'I would like that. Can we speak about our expectations openly?', 'Sure! My parents would be happy to connect with your family too.', 'Good to know. Are you open to relocating after marriage?', 'Haha, that made me smile. Let us talk more this week.'];
  HS.route('messages', a => {
    const u = HS.user(); if (!u) return { html: C.head('Messages', 'Chat with members you connect with.') + C.gate('Sign in to view your messages', 'Free members get a few messages per day.') };
    let chats = S.get('chats', []), cur = a[0] && S.profile(a[0]) ? a[0] : null;
    if (cur && !chats.find(c => c.pid === cur)) { chats.unshift({ pid: cur, msgs: [] }); S.setLocal('chats', chats); }
    const html = '<section class="section" style="padding:26px 0 40px"><div class="container"><div class="msgs ' + (cur ? 'show-chat' : '') + '" id="msgs"></div></div></section>';
    return {
      html, mount(v) {
        const root = $('#msgs', v);
        const last = c => c.msgs.length ? c.msgs[c.msgs.length - 1].ts : 0;
        const blk = () => S.get('blocked', []);
        function getSortedChats() {
          const list = S.get('chats', []).filter(c => { const p = S.profile(c.pid); return p && !(S.isBlockedEither && S.isBlockedEither(p.id, p.userId)); });
          if (cur && S.profile(cur) && !(S.isBlockedEither && S.isBlockedEither(cur)) && !list.some(x => x.pid === cur)) {
            list.unshift({ pid: cur, msgs: [] });
          }
          return list.sort((x, y) => last(y) - last(x) || 0);
        }
        function limitBar() {
          const cu = HS.user() || u;
          const l = S.msgLimit(cu), left = S.msgLeft(cu), pl = S.planOf(cu);
          if (l === 0) return '<div class="limit-bar ok"><span>' + icon('crown', 14) + ' ' + esc(pl.name) + ': unlimited messages</span></div>';
          return '<div class="limit-bar ' + (left > 0 ? 'ok' : '') + '"><span>' + icon('msg', 14) + ' <b>' + left + ' of ' + l + '</b> messages left today · ' + esc(pl.name) + ' plan</span><a href="#/plans" style="font-weight:700;text-decoration:underline">Upgrade</a></div>';
        }
        function renderListItems(list, filterText) {
          const qStr = (filterText || '').trim().toLowerCase();
          return list.length ? list.map(x => {
            const q = S.profile(x.pid), m = x.msgs[x.msgs.length - 1];
            const nmLow = (q.name || '').toLowerCase();
            const hide = !!qStr && !nmLow.includes(qStr);
            return '<div class="citem-wrap" data-n="' + esc(nmLow) + '"' + (hide ? ' hidden' : '') + '><div class="citem ' + (x.pid === cur ? 'on' : '') + '" data-c="' + esc(x.pid) + '"><div class="av"><img src="' + HS.photo(q) + '" alt=""><i class="dot ' + (q.online ? '' : 'off') + '"></i></div><div class="grow"><b>' + esc(q.name) + '</b><p>' + (m ? (m.from === 'me' ? 'You: ' : '') + esc(m.text) : 'Say hello 👋') + '</p></div>' + (m ? '<span class="tiny muted">' + HS.time(m.ts) + '</span>' : '') + '</div><button type="button" class="chat-del-btn" data-del-chat="' + esc(x.pid) + '" title="Delete chat" aria-label="Delete chat with ' + esc(q.name) + '">' + icon('trash', 15) + '</button></div>';
          }).join('') : '<div class="empty"><h4>No conversations</h4><p class="small">Open a profile and tap Message.</p><a class="btn btn-primary btn-sm mt-s" href="#/online">Online members</a></div>';
        }
        function renderBubbles(c, p) {
          const msgs = (c && Array.isArray(c.msgs)) ? c.msgs : [];
          return msgs.length ? msgs.map((m, i) => '<div class="bub ' + (m.from === 'me' ? 'me' : 'them') + '">' + esc(m.text) + '<small>' + HS.time(m.ts) + (m.from === 'me' ? (m.pending ? ' · Sending…' : (msgs.slice(i + 1).some(z => z.from === 'them') ? ' · ✓✓ Seen' : ' · ✓ Delivered')) : '') + '</small></div>').join('') : '<div class="empty" style="margin:auto"><h4>Start the conversation</h4><p class="small">Introduce yourself to ' + esc(p.name.split(' ')[0]) + '.</p></div>';
        }
        function draw() {
          chats = getSortedChats();
          if (cur && S.isBlockedEither && S.isBlockedEither(cur)) cur = null;
          const c = chats.find(x => x.pid === cur), p = cur && S.profile(cur);
          root.classList.toggle('show-chat', !!cur);
          root.innerHTML = '<div class="clist"><h3>Messages</h3>' + (chats.length ? '<input type="search" id="cq" placeholder="Search conversations" aria-label="Search conversations" style="width:100%;margin:0 0 8px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;font:inherit">' : '') + '<div id="clist-items">' + renderListItems(chats, '') + '</div></div>' +
            (p ? '<div class="chat"><div class="chat-h"><button class="icon-btn back-m" data-back aria-label="Back">' + icon('left', 18) + '</button><div class="chat-menu"><button type="button" class="icon-btn chat-dots" data-chat-menu aria-haspopup="true" aria-expanded="false" aria-label="Chat options" title="Options">' + icon('morev', 18) + '</button><div class="chat-pop" role="menu"><a class="chat-opt" role="menuitem" href="#/profile/' + esc(p.id) + '">' + icon('user', 16) + 'View Profile</a><button type="button" class="chat-opt" role="menuitem" data-blk>' + icon('ban', 16) + (blk().includes(p.id) ? 'Unblock' : 'Block') + '</button><button type="button" class="chat-opt danger" role="menuitem" data-del-chat="' + esc(p.id) + '">' + icon('trash', 16) + 'Delete chat</button><button type="button" class="chat-opt danger" role="menuitem" data-rep>' + icon('flag', 16) + 'Report</button></div></div><img class="chat-av" src="' + HS.photo(p) + '" alt=""><div class="chat-meta"><b class="chat-name">' + esc(p.name) + '</b><div class="chat-seen ' + (p.online ? 'on' : '') + '">' + (p.online ? '● Online' : 'Last seen ' + HS.ago(Date.now() - p.lastActive * 60000)) + '</div></div></div><div id="limit-wrap">' + limitBar() + '</div><div class="chat-b" id="chat-b">' + renderBubbles(c, p) + '</div><div class="chat-f">' + (blk().includes(p.id) ? '<p class="small muted" style="padding:6px 4px">You blocked this member. Unblock to send messages.</p>' : '') + '<form id="cf"' + (blk().includes(p.id) ? ' hidden' : '') + '><input name="t" autocomplete="off" placeholder="Type a message…" aria-label="Message"><button class="btn btn-primary" aria-label="Send">' + icon('send', 17) + '<span class="hide-s">Send</span></button></form></div></div><aside class="info"><img src="' + HS.photo(p) + '" alt=""><h4>' + esc(p.name) + '</h4><p class="small muted">' + esc(p.occupation) + '</p><div class="kvl"><div>' + icon('pin') + esc(p.city) + '</div><div>' + icon('sparkle') + esc(p.religion) + ' · ' + esc(p.caste) + '</div><div>' + icon('grad') + esc(p.education) + '</div><div>' + icon('heart') + esc(HS.normalizeMarital ? HS.normalizeMarital(p.marital) : p.marital) + '</div></div><a class="btn btn-primary btn-sm btn-block mt" href="#/profile/' + p.id + '">View full profile</a></aside>' : '<div class="chat" style="place-items:center;display:grid"><div class="empty">' + icon('msg') + '<h4>Select a conversation</h4><p class="small">Pick a chat on the left.</p></div></div>');
          const b = $('#chat-b', root); if (b) b.scrollTop = b.scrollHeight;
        }
        /* In-place live refresh that preserves the message input & cursor focus */
        function updateLive(forceScroll) {
          if (!root.isConnected) return;
          chats = getSortedChats();
          const listWrap = $('#clist-items', root);
          const qInp = $('#cq', root);
          if (listWrap) {
            listWrap.innerHTML = renderListItems(chats, qInp ? qInp.value : '');
          } else {
            draw();
            return;
          }
          const lw = $('#limit-wrap', root);
          if (lw) lw.innerHTML = limitBar();
          if (cur) {
            const p = S.profile(cur);
            const c = chats.find(x => x.pid === cur);
            const b = $('#chat-b', root);
            if (p && b) {
              const nearBottom = forceScroll || (b.scrollHeight - b.scrollTop - b.clientHeight < 90);
              b.innerHTML = renderBubbles(c, p);
              if (nearBottom) b.scrollTop = b.scrollHeight;
            }
          }
        }
        HS.onChatsUpdate = () => {
          if (!root.isConnected) { HS.onChatsUpdate = null; return; }
          updateLive(false);
        };

        const closeChatMenu = () => {
          $$('.chat-menu.open', root).forEach(m => {
            m.classList.remove('open');
            const btn = m.querySelector('[data-chat-menu]');
            if (btn) btn.setAttribute('aria-expanded', 'false');
          });
        };
        const onDocClick = e => {
          if (!root.isConnected) { document.removeEventListener('click', onDocClick); return; }
          if (!e.target.closest('.chat-menu')) closeChatMenu();
        };
        document.addEventListener('click', onDocClick);

        root.oninput = e => { if (e.target.id !== 'cq') return; const t = e.target.value.trim().toLowerCase(); $$('.citem-wrap', root).forEach(x => (x.hidden = !!t && !(x.dataset.n || '').includes(t))); };
        root.addEventListener('click', async e => {
          const delBtn = e.target.closest('[data-del-chat]');
          if (delBtn) {
            e.stopPropagation();
            closeChatMenu();
            const targetPid = delBtn.dataset.delChat;
            const tp = S.profile(targetPid);
            if (!(await HS.confirm('Delete chat with ' + (tp ? tp.name : 'this member') + '? You will no longer see this chat.', 'Delete chat'))) return;
            const cs = S.get('chats', []);
            const found = cs.find(x => x.pid === targetPid);
            S.setLocal('chats', cs.filter(x => x.pid !== targetPid));
            if (cur === targetPid) { cur = null; history.replaceState(null, '', '#/messages'); }
            if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && HS.SB.deleteChat) {
              const res = await HS.SB.deleteChat(found && found.convId, targetPid);
              if (res && !res.ok) HS.toast(res.error || 'Could not delete chat on server', 'error');
            }
            HS.toast('Chat deleted', 'info');
            draw();
            return;
          }
          const menuBtn = e.target.closest('[data-chat-menu]');
          if (menuBtn) {
            e.stopPropagation();
            const wrap = menuBtn.closest('.chat-menu');
            const open = wrap.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            return;
          }
          if (e.target.closest('[data-blk]')) { closeChatMenu(); const b = blk(), i = b.indexOf(cur); if (i < 0) { if (!(await HS.confirm('Block this member? Neither of you will be able to see each other\'s profile or messages.', 'Block'))) return; b.push(cur); S.set('blocked', b); S.setLocal('chats', S.get('chats', []).filter(x => x.pid !== cur)); cur = null; history.replaceState(null, '', '#/messages'); HS.toast('Member blocked', 'info'); } else { b.splice(i, 1); S.set('blocked', b); HS.toast('Member unblocked'); } draw(); }
          if (e.target.closest('[data-rep]')) { closeChatMenu(); const pp = S.profile(cur); if (!pp) return; const m = HS.modal({ title: 'Report ' + pp.name, body: '<form id="rf" novalidate><label class="field"><span>Reason</span><select name="r"><option>Fake profile</option><option>Abusive language</option><option>Asked for money</option><option>Spam</option><option>Other</option></select></label><button class="btn btn-primary mt">Submit report</button></form>' }); const f = m.el ? m.el.querySelector('#rf') : document.querySelector('#rf'); f.onsubmit = ev => { ev.preventDefault(); const rs = S.get('reports', []); rs.unshift({ id: 'R' + Date.now(), subject: f.r.value, type: 'user', against: pp.name, by: u.name, status: 'open', t: Date.now(), note: '' }); S.set('reports', rs); if (m.close) m.close(); HS.toast('Report submitted. Thank you.'); }; }
        });
        root.onclick = e => { if (e.target.closest('[data-del-chat]')) return; const c = e.target.closest('[data-c]'); if (c) { cur = c.dataset.c; history.replaceState(null, '', '#/messages/' + cur); draw(); } if (e.target.closest('[data-back]')) { cur = null; history.replaceState(null, '', '#/messages'); draw(); } };
        root.onsubmit = async e => {
          e.preventDefault();
          const inp = e.target.t, txt = inp ? inp.value.trim() : '';
          if (!txt || !cur) return;
          const cu = HS.user() || u;
          if (S.msgLeft(cu) <= 0) return HS.upgradeModal('You have used all ' + S.msgLimit(cu) + ' messages for today on the ' + S.planOf(cu).name + ' plan.');
          const pid = cur;
          const tempId = 'tmp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
          const cs = S.get('chats', []);
          let c = cs.find(x => x.pid === pid);
          if (!c) { c = { pid, msgs: [] }; cs.unshift(c); }
          c.msgs.push({ tempId, from: 'me', text: txt, ts: Date.now(), pending: true });
          S.setLocal('chats', cs);
          inp.value = '';
          updateLive(true);
          inp.focus();

          if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled()) {
            const res = await HS.SB.sendMessage(pid, txt);
            const csNow = S.get('chats', []);
            const cNow = csNow.find(x => x.pid === pid);
            if (!res || !res.ok) {
              if (cNow) {
                cNow.msgs = cNow.msgs.filter(m => m.tempId !== tempId);
                S.setLocal('chats', csNow);
              }
              if (inp && !inp.value) inp.value = txt;
              updateLive(false);
              if (res && res.status === 429) {
                return HS.upgradeModal(res.error || 'Daily message limit reached.');
              }
              return HS.toast((res && res.error) || 'Could not send message. Please try again.', 'error');
            }
            if (cNow) {
              if (res.convId) cNow.convId = res.convId;
              const idx = cNow.msgs.findIndex(m => m.tempId === tempId);
              const saved = {
                id: (res.message && res.message.id) || ('m_' + Date.now()),
                from: 'me',
                text: (res.message && res.message.body) || txt,
                ts: (res.message && res.message.created_at) ? new Date(res.message.created_at).getTime() : Date.now(),
              };
              if (idx >= 0) cNow.msgs[idx] = saved;
              else if (!cNow.msgs.some(m => m.id === saved.id)) cNow.msgs.push(saved);
              S.setLocal('chats', csNow);
            }
            if (typeof res.used === 'number') {
              const uMap = S.get('usage', {});
              uMap[cu.id] = { date: S.today(), count: res.used };
              S.setLocal('usage', uMap);
            } else {
              S.useMsg(cu);
            }
            updateLive(true);
          } else {
            const c2 = S.get('chats', []);
            const th = c2.find(x => x.pid === pid);
            if (th) {
              const idx = th.msgs.findIndex(m => m.tempId === tempId);
              if (idx >= 0) th.msgs[idx] = { id: 'l_' + Date.now(), from: 'me', text: txt, ts: Date.now() };
              S.set('chats', c2);
            }
            S.useMsg(cu);
            updateLive(true);
            const b = $('#chat-b', root); const ty = document.createElement('div'); ty.className = 'typing'; ty.innerHTML = '<i></i><i></i><i></i>'; setTimeout(() => { if (b && b.isConnected) { b.appendChild(ty); b.scrollTop = b.scrollHeight; } }, 500);
            setTimeout(() => { const cs2 = S.get('chats', []), th2 = cs2.find(x => x.pid === pid); if (!th2) return; th2.msgs.push({ from: 'them', text: REPLIES[Math.floor(Math.random() * REPLIES.length)], ts: Date.now() }); S.set('chats', cs2); if (cur === pid && root.isConnected) updateLive(true); }, 1900);
          }
        };
        draw();
      }
    };
  });

  /* ============ PLANS / SERVICES & PRICING + CHECKOUT ============ */
  function plansPage() {
    const plans = S.get('plans', []).filter(p => p.enabled), u = HS.user(), cur = u && S.planOf(u);
    const rows = [['Daily messages', p => p.dailyMsgs ? p.dailyMsgs : 'Unlimited'], ['Profile visibility', p => p.visibility], ['View contact details', p => p.contact ? '✓' : '—'], ['Send interests', p => p.price ? 'Unlimited' : 'Limited'], ['Match features', p => p.price ? 'Advanced filters + match %' : 'Basic filters'], ['Additional benefits', p => p.features[p.features.length - 1]]];
    return {
      html: C.head('Services & Pricing', 'Clear digital services, transparent INR membership plans, instant online activation, and a 7-Day Money-Back Guarantee.', '<a href="#/">Home</a> / Services &amp; Pricing') +
        '<section class="section" style="padding-top:34px"><div class="container">' +
        (u ? '<div class="card pad mb row between wrap gap"><div class="row gap">' + icon('crown', 26) + '<div><b>Your current plan: ' + esc(cur.name) + '</b><div class="small muted">' + (cur.dailyMsgs ? S.msgLeft(u) + ' of ' + cur.dailyMsgs + ' messages left today' : 'Unlimited messages') + '</div></div></div><a class="btn btn-ghost btn-sm" href="#/dashboard/subscription">Manage subscription</a></div>' : '') +
        '<div class="sec-head" style="margin-bottom:18px"><div><span class="eyebrow">Our Digital Services</span><h2 style="font-size:28px">What HumSung Offers</h2><p>All services on HumSung.org are delivered digitally online with zero shipping fees and transparent Indian Rupee (INR) pricing.</p></div></div>' +
        '<div class="svc-grid mb">' +
          '<div class="svc-card"><div class="svc-ic">' + icon('heart', 22) + '</div><h4>Matrimonial Matchmaking</h4><p>Create a verified profile, search by community, city, education and profession, send interests, and unlock member contacts with optional Premium plans.</p><b class="small" style="color:var(--primary)">Free – ₹1,999 / month (INR)</b></div>' +
          '<div class="svc-card"><div class="svc-ic">' + icon('file', 22) + '</div><h4>Marriage Biodata Maker</h4><p>18+ professional English &amp; Hindi biodata templates with instant print-ready PDF download and live customization.</p><b class="small" style="color:var(--ok)">100% Free Forever</b></div>' +
          '<div class="svc-card"><div class="svc-ic">' + icon('store', 22) + '</div><h4>Wedding Vendor Directory</h4><p>Browse verified photographers, caterers, makeup artists, banquet halls, planners, and decorators across cities with direct enquiry.</p><b class="small" style="color:var(--ok)">Free for Families to Browse</b></div>' +
        '</div>' +
        '<div class="sec-head" style="margin:42px 0 22px"><div><span class="eyebrow">Transparent INR Pricing</span><h2 style="font-size:28px">Matrimonial Membership Plans</h2><p>All prices are in Indian Rupees (INR), inclusive of applicable taxes. Multi-month discounts available at checkout (3 months – 10% off, 6 months – 20% off). No automatic hidden renewals.</p></div></div>' +
        HS.plansHTML(plans) +
        '<div class="mbg-banner" style="margin-top:34px"><div class="mbg-ic">' + icon('shield', 28) + '</div><div><h3>100% 7-Day Money-Back Guarantee &amp; Instant Activation</h3><p>Paid memberships activate instantly (0–5 minutes) via 256-bit SSL secured checkout (UPI, Cards, Net Banking). Not satisfied? Request a full refund within 7 days — processed back to your original payment method within 5–7 business days. <a href="#/refund-policy">Read Cancellation &amp; Refund Policy</a> · <a href="#/shipping-policy">Digital Delivery Policy</a> · <a href="#/terms">Terms &amp; Conditions</a></p></div></div>' +
        '<h3 class="title-l mt" style="margin:44px 0 18px;font-size:26px">Compare Membership Plans</h3><div class="tbl-wrap"><table class="tbl cmp"><thead><tr><th>Feature</th>' + plans.map(p => '<th>' + esc(p.name) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr><td><b>' + r[0] + '</b></td>' + plans.map(p => '<td>' + esc(r[1](p)) + '</td>').join('') + '</tr>').join('') + '<tr><td><b>Price (INR, incl. taxes)</b></td>' + plans.map(p => '<td><b>' + (p.price ? HS.inr(p.price) + '/mo' : 'Free') + '</b></td>').join('') + '</tr><tr><td><b>Delivery / Activation</b></td>' + plans.map(() => '<td>Instant (Digital)</td>').join('') + '</tr><tr><td><b>Money-Back Guarantee</b></td>' + plans.map(p => '<td>' + (p.price ? '7-Day Full Refund' : 'Free Plan') + '</td>').join('') + '</tr></tbody></table></div></div></section>'
    };
  }
  HS.route('plans', plansPage);
  HS.route('pricing', plansPage);
  const DUR = [{ m: 1, off: 0, l: '1 month' }, { m: 3, off: 10, l: '3 months · save 10%' }, { m: 6, off: 20, l: '6 months · save 20%' }];
  let rzpSdkPromise = null;
  function loadRazorpaySdk() {
    if (window.Razorpay) return Promise.resolve(window.Razorpay);
    if (rzpSdkPromise) return rzpSdkPromise;
    rzpSdkPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-rzp-sdk="1"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Razorpay));
        existing.addEventListener('error', () => { rzpSdkPromise = null; reject(new Error('Could not load Razorpay checkout.')); });
        return;
      }
      const sc = document.createElement('script');
      sc.src = 'https://checkout.razorpay.com/v1/checkout.js';
      sc.async = true;
      sc.dataset.rzpSdk = '1';
      sc.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error('Razorpay checkout failed to initialize.')));
      sc.onerror = () => { rzpSdkPromise = null; reject(new Error('Could not load Razorpay checkout. Please check your internet connection.')); };
      document.head.appendChild(sc);
    });
    return rzpSdkPromise;
  }

  HS.route('checkout', a => {
    const plan = S.get('plans', []).find(p => p.id === a[0] && p.enabled && p.price > 0); const u = HS.user();
    if (!plan) return { html: C.head('Checkout', '') + '<div class="container section center"><p class="muted mb">That plan is not available.</p><a class="btn btn-primary" href="#/plans">View plans</a></div>' };
    if (!u) return { html: C.head('Checkout', 'Complete your membership upgrade') + C.gate('Sign in to continue', 'You need an account to choose a plan.') };
    return {
      html: C.head('Checkout', 'Review your membership plan and complete your payment securely with Razorpay.', '<a href="#/plans">Plans</a> / Checkout') + '<section class="section"><div class="container" id="co-root"></div></section>',
      mount(v) {
        const root = $('#co-root', v); let dur = 1, payMode = 'onetime', submitting = false, lastOrderId = '', ackChecked = false;
        const total = () => { const d = DUR.find(x => x.m === dur); return Math.round(plan.price * dur * (1 - d.off / 100)); };
        const brandName = () => (HS.settings && HS.settings().platformName) || 'HumSung';
        const lockScroll = y => {
          try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); }
        };

        // Preload Razorpay SDK in the background so checkout opens immediately on click
        loadRazorpaySdk().catch(() => {});

        function setNotice(errMsg) {
          const box = $('#co-notice', root);
          if (!box) return;
          if (!errMsg) {
            box.hidden = true;
            box.innerHTML = '';
            return;
          }
          box.hidden = false;
          box.innerHTML = '<b>Payment notice:</b> ' + esc(errMsg) + (lastOrderId ? ' <button type="button" class="btn btn-ghost btn-xs" id="co-check-last" style="margin-left:8px">Check status</button>' : '');
          const checkLast = $('#co-check-last', box);
          if (checkLast) checkLast.onclick = () => recheckOrder(lastOrderId, checkLast);
        }

        function updateTotals() {
          const t = total();
          const sub = plan.price * dur;
          const disc = sub - t;
          const subLbl = $('#co-sub-lbl', root);
          const subVal = $('#co-sub-val', root);
          const discVal = $('#co-disc-val', root);
          const totVal = $('#co-tot-val', root);
          const payBtn = $('#co-pay', root);
          if (subLbl) subLbl.textContent = HS.inr(plan.price) + ' × ' + dur + ' month' + (dur > 1 ? 's' : '');
          if (subVal) subVal.textContent = HS.inr(sub);
          if (discVal) discVal.textContent = '− ' + HS.inr(disc);
          if (totVal) totVal.textContent = HS.inr(t);
          if (payBtn && !submitting) payBtn.innerHTML = icon('lock', 18) + (payMode === 'autopay' ? ('Set up AutoPay · ' + HS.inr(t) + ' / ' + (dur === 1 ? 'mo' : dur + ' mos')) : ('Pay ' + HS.inr(t) + ' securely'));
        }

        function setBusy(on, label) {
          submitting = Boolean(on);
          HS._paymentBusy = Boolean(on);
          const pay = $('#co-pay', root);
          const ack = $('#co-ack', root);
          $$('[name=dur],[name=payMode]', root).forEach(r => (r.disabled = Boolean(on)));
          if (ack) ack.disabled = Boolean(on);
          if (pay) {
            pay.disabled = Boolean(on) || !(ack && ack.checked);
            pay.innerHTML = icon('lock', 18) + (on ? esc(label || 'Opening Razorpay…') : (payMode === 'autopay' ? ('Set up AutoPay · ' + HS.inr(total()) + ' / ' + (dur === 1 ? 'mo' : dur + ' mos')) : ('Pay ' + HS.inr(total()) + ' securely')));
          }
        }

        function renderSuccess(payment, paymentId) {
          HS._paymentBusy = false;
          submitting = false;
          HS.renderHeader();
          const p = payment || {};
          const amt = Number(p.amount) || total();
          const ref = paymentId || p.ref || lastOrderId || '';
          const method = p.method || 'Razorpay Online';
          const planLabel = p.plan_name || p.plan || plan.name;
          root.innerHTML = '<div class="card pad success" style="max-width:560px;margin:0 auto"><div class="tick">' + icon('check', 44) + '</div><h2 class="title-l mt-s" style="margin-top:12px">You are now on ' + esc(planLabel) + '!</h2><p class="muted mt-s">Your Razorpay payment has been verified and your membership is active.</p><div class="card pad-s mt" style="background:var(--blush);text-align:left;display:grid;gap:8px;font-size:14px"><div class="row between"><span class="muted">Payment / Order ID</span><b>' + esc(ref) + '</b></div><div class="row between"><span class="muted">Plan</span><b>' + esc(planLabel) + '</b></div><div class="row between"><span class="muted">Payment Method</span><b>' + esc(method) + '</b></div><div class="row between"><span class="muted">Amount Paid</span><b>' + HS.inr(amt) + '</b></div></div><div class="row gap wrap mt" style="justify-content:center"><a class="btn btn-primary" href="#/messages">Start messaging</a><a class="btn btn-ghost" href="#/dashboard/subscription">View subscription</a></div></div>';
          lockScroll(0);
        }

        function renderPending(orderId, note) {
          HS._paymentBusy = false;
          submitting = false;
          root.innerHTML = '<div class="card pad center" style="max-width:560px;margin:0 auto">' + icon('lock', 38) + '<h2 class="title-l mt-s" style="margin-top:12px">Confirming your payment</h2><p class="muted mt-s">' + esc(note || 'Your payment is awaiting final bank confirmation. Click below to re-check status and activate your membership.') + '</p><div class="card pad-s mt" style="background:var(--blush);text-align:left;display:grid;gap:8px;font-size:14px"><div class="row between"><span class="muted">Order ID</span><b>' + esc(orderId) + '</b></div><div class="row between"><span class="muted">Plan</span><b>' + esc(plan.name) + '</b></div><div class="row between"><span class="muted">Status</span><span class="badge warn">Pending confirmation</span></div></div><div class="row gap wrap mt" style="justify-content:center"><button class="btn btn-primary" id="co-recheck">Verify payment status</button><button class="btn btn-ghost" id="co-back">Try again</button></div></div>';
          const rb = $('#co-recheck', root);
          if (rb) rb.onclick = () => recheckOrder(orderId, rb);
          const bb = $('#co-back', root);
          if (bb) bb.onclick = () => render();
        }

        async function recheckOrder(orderId, triggerBtn) {
          if (!orderId || !(HS.SB && HS.SB.isEnabled())) return setNotice('Unable to check payment status right now.');
          const savedY = window.scrollY;
          HS._paymentBusy = true;
          const prevLabel = triggerBtn ? triggerBtn.textContent : '';
          if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = 'Checking…'; }
          try {
            const res = await HS.SB.rpc.razorpayRecheck(orderId);
            if (res && res.err) {
              HS.toast(res.err, 'error');
              if (triggerBtn && triggerBtn.id === 'co-recheck') renderPending(orderId, res.err);
              else setNotice(res.err);
              return;
            }
            const d = res && res.data;
            if (d && d.status === 'Success') {
              HS.toast('Payment verified & plan activated!');
              renderSuccess(d.payment, d.paymentId);
              return;
            }
            if (d && d.status === 'Failed') {
              if (!$('#co-pay', root)) render('This payment failed or was cancelled. No active subscription was charged.');
              else setNotice('This payment failed or was cancelled. No active subscription was charged.');
              return;
            }
            HS.toast('Payment is still awaiting confirmation.', 'info');
            renderPending(orderId);
          } finally {
            HS._paymentBusy = false;
            if (triggerBtn && triggerBtn.isConnected) {
              triggerBtn.disabled = false;
              triggerBtn.textContent = prevLabel || 'Check status';
            }
            lockScroll(savedY);
          }
        }

        function render(errMsg) {
          HS._paymentBusy = false;
          submitting = false;
          root.innerHTML = '<div id="co-notice" class="card pad-s mb" style="border:1px solid var(--bad);background:#fff5f7;color:var(--bad);max-width:960px;margin:0 auto 18px"' + (errMsg ? '' : ' hidden') + '></div>' +
            '<div class="checkout"><div class="card pad"><h4 class="mb">1. Choose duration</h4><div class="grid" style="gap:10px">' + DUR.map(d => '<label class="pay-opt"><input type="radio" name="dur" value="' + d.m + '"' + (d.m === dur ? ' checked' : '') + '><div class="grow"><b>' + d.l + '</b></div><b>' + HS.inr(Math.round(plan.price * d.m * (1 - d.off / 100))) + '</b></label>').join('') + '</div>' +
            '<h4 class="mb mt">2. Billing Mode (Razorpay)</h4>' +
            '<div class="autopay-box">' +
            '<label class="autopay-opt' + (payMode === 'onetime' ? ' on' : '') + '"><input type="radio" name="payMode" value="onetime"' + (payMode === 'onetime' ? ' checked' : '') + '><div class="grow"><b>One-Time Payment</b><div class="tiny muted">Pay once via UPI, Cards, Net Banking or Wallets. No automatic renewal.</div></div></label>' +
            '<label class="autopay-opt' + (payMode === 'autopay' ? ' on' : '') + '"><input type="radio" name="payMode" value="autopay"' + (payMode === 'autopay' ? ' checked' : '') + '><div class="grow"><b>Razorpay AutoPay (Recurring) <span class="badge gold" style="margin-left:6px">UPI / Card e-Mandate</span></b><div class="tiny muted">Auto-renews every ' + (dur === 1 ? 'month' : dur + ' months') + ' via UPI AutoPay or Card mandate. Cancel anytime from your Dashboard.</div></div></label>' +
            '</div>' +
            '<div class="pol-callout" style="margin-top:12px">' + icon('lock', 20) + '<div><b>Secured by Razorpay</b><p>GPay, PhonePe, Paytm UPI, Visa, Mastercard, RuPay, and Net Banking. Your membership activates automatically after verification.</p></div></div>' +
            '<label class="check mt"><input type="checkbox" id="co-ack"' + (ackChecked ? ' checked' : '') + '><span>I agree to the <a href="#/terms" style="color:var(--primary);font-weight:700;text-decoration:underline">Terms &amp; Conditions</a>, <a href="#/privacy-policy" style="color:var(--primary);font-weight:700;text-decoration:underline">Privacy Policy</a>, and <a href="#/refund-policy" style="color:var(--primary);font-weight:700;text-decoration:underline">7-Day Money-Back Refund Policy</a>.</span></label>' +
            '<button type="button" class="btn btn-primary btn-lg btn-block mt" id="co-pay"' + (ackChecked ? '' : ' disabled') + '>' + icon('lock', 18) + (payMode === 'autopay' ? ('Set up AutoPay · ' + HS.inr(total()) + ' / ' + (dur === 1 ? 'mo' : dur + ' mos')) : ('Pay ' + HS.inr(total()) + ' securely')) + '</button>' +
            '<p class="tiny muted center mt-s">256-bit SSL encrypted Razorpay checkout · Instant digital activation · 7-Day Money-Back Guarantee</p></div>' +
            '<div class="card pad" style="position:sticky;top:90px"><h3 style="font-family:var(--f-head);margin:4px 0 4px">' + esc(plan.name) + ' plan</h3><p class="muted small">' + (plan.dailyMsgs ? plan.dailyMsgs + ' messages/day' : 'Unlimited messages') + ' · ' + esc(plan.visibility) + ' visibility</p><div class="sep"></div><div class="row between"><span class="muted" id="co-sub-lbl">' + HS.inr(plan.price) + ' × ' + dur + ' month' + (dur > 1 ? 's' : '') + '</span><span id="co-sub-val">' + HS.inr(plan.price * dur) + '</span></div><div class="row between mt-s"><span class="muted">Discount</span><span style="color:var(--ok)" id="co-disc-val">− ' + HS.inr(plan.price * dur - total()) + '</span></div><div class="sep"></div><div class="row between"><b>Total</b><b style="font-size:24px;font-family:var(--f-head);color:var(--primary)" id="co-tot-val">' + HS.inr(total()) + '</b></div><ul style="list-style:none;margin-top:16px;display:grid;gap:8px;font-size:13.5px">' + plan.features.slice(0, 4).map(f => '<li class="row gap-s">' + icon('checkc', 16) + esc(f) + '</li>').join('') + '</ul></div></div>';

          if (errMsg) setNotice(errMsg);

          const ack = $('#co-ack', root), pay = $('#co-pay', root);
          ack.onchange = () => {
            ackChecked = Boolean(ack.checked);
            pay.disabled = !ackChecked || submitting;
          };
          $$('[name=dur]', root).forEach(r => (r.onchange = () => {
            dur = +r.value;
            updateTotals();
          }));
          $$('[name=payMode]', root).forEach(r => (r.onchange = () => {
            payMode = r.value === 'autopay' ? 'autopay' : 'onetime';
            $$('.autopay-opt', root).forEach(el => el.classList.toggle('on', el.querySelector('input').checked));
            updateTotals();
          }));

          pay.onclick = async () => {
            if (submitting) return;
            const savedScrollY = window.scrollY;
            setNotice('');
            if (!(HS.SB && HS.SB.isEnabled())) {
              HS.toast('Live server connection is required to process payments.', 'error');
              setNotice('Live server connection is required to process payments.');
              return;
            }
            setBusy(true, payMode === 'autopay' ? 'Setting up AutoPay…' : 'Opening Razorpay…');
            try {
              if (payMode === 'autopay') {
                const [subRes, RazorpayCtor] = await Promise.all([
                  HS.SB.rpc.razorpayCreateSubscription(plan.id, dur),
                  loadRazorpaySdk(),
                ]);
                if (subRes && subRes.err) {
                  HS.toast(subRes.err, 'error');
                  setBusy(false);
                  setNotice(subRes.err);
                  lockScroll(savedScrollY);
                  return;
                }
                const subData = subRes && subRes.data;
                if (!subData || !subData.subscriptionId || !subData.keyId) {
                  HS.toast('Could not initialize Razorpay AutoPay.', 'error');
                  setBusy(false);
                  setNotice('Could not initialize Razorpay AutoPay subscription. Please try again.');
                  lockScroll(savedScrollY);
                  return;
                }
                lastOrderId = subData.subscriptionId;
                let handled = false;
                const rzp = new RazorpayCtor({
                  key: subData.keyId,
                  subscription_id: subData.subscriptionId,
                  name: brandName(),
                  description: subData.planName + ' AutoPay (' + subData.months + ' month' + (subData.months > 1 ? 's' : '') + ')',
                  prefill: subData.prefill || {},
                  notes: { plan_id: subData.planId, months: String(subData.months), autopay: 'true' },
                  theme: { color: '#B5195F' },
                  handler: async function (response) {
                    handled = true;
                    setBusy(true, 'Confirming AutoPay…');
                    lockScroll(savedScrollY);
                    const vRes = await HS.SB.rpc.razorpayVerifySubscription({
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_subscription_id: response.razorpay_subscription_id || subData.subscriptionId,
                      razorpay_signature: response.razorpay_signature,
                    });
                    if (vRes && vRes.err) {
                      HS.toast(vRes.err, 'error');
                      setBusy(false);
                      setNotice(vRes.err);
                      return;
                    }
                    const vd = vRes && vRes.data;
                    if (vd && vd.status === 'Success') {
                      HS.toast('AutoPay enabled! Your ' + subData.planName + ' plan is active.');
                      renderSuccess(Object.assign({ method: 'Razorpay AutoPay' }, vd.payment || {}), response.razorpay_payment_id || subData.subscriptionId);
                      return;
                    }
                    setBusy(false);
                    setNotice((vd && vd.error) || 'AutoPay verification is pending confirmation.');
                  },
                  modal: {
                    ondismiss: function () {
                      if (!handled) {
                        setBusy(false);
                        setNotice('AutoPay setup was closed before authorization completed.');
                        requestAnimationFrame(() => lockScroll(savedScrollY));
                      }
                    }
                  }
                });
                rzp.on('payment.failed', function (resp) {
                  handled = true;
                  const desc = (resp && resp.error && (resp.error.description || resp.error.reason)) || 'AutoPay mandate authorization failed or was declined.';
                  HS.toast(desc, 'error');
                  setBusy(false);
                  setNotice(desc);
                  requestAnimationFrame(() => lockScroll(savedScrollY));
                });
                lockScroll(savedScrollY);
                rzp.open();
                requestAnimationFrame(() => lockScroll(savedScrollY));
                return;
              }
              const [orderRes, RazorpayCtor] = await Promise.all([
                HS.SB.rpc.razorpayCreateOrder(plan.id, dur),
                loadRazorpaySdk(),
              ]);
              if (orderRes && orderRes.err) {
                HS.toast(orderRes.err, 'error');
                setBusy(false);
                setNotice(orderRes.err);
                lockScroll(savedScrollY);
                return;
              }
              const ord = orderRes && orderRes.data;
              if (!ord || !ord.orderId || !ord.keyId) {
                HS.toast('Could not initialize Razorpay order.', 'error');
                setBusy(false);
                setNotice('Could not initialize Razorpay order. Please try again.');
                lockScroll(savedScrollY);
                return;
              }
              lastOrderId = ord.orderId;
              let handled = false;
              const rzp = new RazorpayCtor({
                key: ord.keyId,
                amount: ord.amount,
                currency: ord.currency || 'INR',
                name: brandName(),
                description: ord.planName + ' Membership (' + ord.months + ' month' + (ord.months > 1 ? 's' : '') + ')',
                order_id: ord.orderId,
                prefill: ord.prefill || {},
                notes: { plan_id: ord.planId, months: String(ord.months) },
                theme: { color: '#B5195F' },
                handler: async function (response) {
                  handled = true;
                  setBusy(true, 'Confirming payment…');
                  lockScroll(savedScrollY);
                  const vRes = await HS.SB.rpc.razorpayVerify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  });
                  if (vRes && vRes.err) {
                    HS.toast(vRes.err, 'error');
                    renderPending(ord.orderId, vRes.err);
                    return;
                  }
                  const vd = vRes && vRes.data;
                  if (vd && vd.status === 'Success') {
                    HS.toast('Payment successful! Your ' + ord.planName + ' plan is now active.');
                    renderSuccess(vd.payment, response.razorpay_payment_id);
                    return;
                  }
                  if (vd && vd.status === 'Failed') {
                    setBusy(false);
                    setNotice(vd.error || 'Payment failed or was declined. Please try again.');
                    lockScroll(savedScrollY);
                    return;
                  }
                  renderPending(ord.orderId, (vd && vd.error) || '');
                },
                modal: {
                  ondismiss: function () {
                    if (!handled) {
                      setBusy(false);
                      setNotice('Checkout was closed before payment completed. If money was debited, click "Check status".');
                      requestAnimationFrame(() => lockScroll(savedScrollY));
                    }
                  }
                }
              });
              rzp.on('payment.failed', function (resp) {
                handled = true;
                const desc = (resp && resp.error && (resp.error.description || resp.error.reason)) || 'Your payment was declined or cancelled.';
                HS.toast(desc, 'error');
                setBusy(false);
                setNotice(desc);
                requestAnimationFrame(() => lockScroll(savedScrollY));
              });
              lockScroll(savedScrollY);
              rzp.open();
              requestAnimationFrame(() => lockScroll(savedScrollY));
            } catch (err) {
              const msg = (err && err.message) || 'Could not start Razorpay checkout.';
              HS.toast(msg, 'error');
              setBusy(false);
              setNotice(msg);
              lockScroll(savedScrollY);
            }
          };
        }
        render();
      }
    };
  });

  /* ============ AUTH ============ */
  function validate(f, rules) {
    let ok = true;
    $$('.field', f).forEach(l => l.classList.remove('bad'));
    Object.keys(rules).forEach(k => {
      const el = f.elements[k]; if (!el) return; const msg = rules[k](el.value.trim(), el); const lab = el.closest('.field');
      if (msg) { ok = false; if (lab) { lab.classList.add('bad'); $('.err', lab).textContent = msg; } }
    });
    if (!ok) { const b = $('.field.bad input,.field.bad select', f); b && b.focus(); }
    return ok;
  }
  HS.validate = validate;
  function pwToggle(root) { $$('[data-pw]', root).forEach(b => b.onclick = () => { const i = b.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = icon(show ? 'eyeoff' : 'eye', 18); }); }
  const pwField = (name, label, ph) => '<label class="field"><span>' + label + ' <i class="req">*</i></span><div class="pw"><input type="password" name="' + name + '" placeholder="' + (ph || '') + '" autocomplete="' + (name === 'pass' ? 'current-password' : 'new-password') + '"><button type="button" data-pw aria-label="Show or hide password">' + icon('eye', 18) + '</button></div><em class="err"></em></label>';
  const authArt = (t, s) => '<div class="auth-art"><span class="eyebrow" style="color:var(--gold-l)">HumSung</span><h2>' + t + '</h2><p style="color:#f0cfdc">' + s + '</p><ul style="margin-top:16px"><li>' + icon('shield', 18) + 'Verified, respectful community</li><li>' + icon('heart', 18) + 'Matches for first &amp; second marriages</li><li>' + icon('file', 18) + 'Free biodata maker with PDF</li></ul><img src="assets/couples/couple_journey_hero.jpg" alt="Happy Indian couple" loading="lazy"></div>';
  HS.route('login', (a, q) => {
    if (HS.user()) { return { html: '', mount() { HS.go('#/dashboard/explore'); } }; }
    const preEmail = q.email ? String(q.email).trim() : '';
    return {
      html: '<div class="auth">' + authArt('Welcome back', 'Sign in to continue your search, check requests and chat with matches.') + '<div class="auth-form"><div class="auth-box"><h1 class="title-l">Login</h1><p class="muted mb">Use your email or mobile number.</p><form id="lf" novalidate class="grid" style="gap:14px">' + HS.field('idf', 'Email or mobile number', { req: 1, ph: 'you@example.com', value: preEmail }) + pwField('pass', 'Password', 'Your password') + '<div class="row between"><label class="check small"><input type="checkbox" checked><span>Remember me</span></label><button type="button" class="small bold" style="color:var(--primary)" id="forgot">Forgot password?</button></div><button class="btn btn-primary btn-lg btn-block">Login</button></form><p class="center mt small">New to HumSung? <a href="#/register" class="bold" style="color:var(--primary)">Create account</a></p></div></div></div>',
      mount(v) {
        pwToggle(v); const f = $('#lf', v);
        const rawNxt = q.next ? (q.next.charAt(0) === '#' ? q.next : '#' + q.next) : '#/dashboard/explore';
        const nxt = /^#\/?(login|register|forgot-password|reset-password)(\?|$)/i.test(rawNxt) ? '#/dashboard/explore' : rawNxt;
        const done = r => {
          const btn = $('button[type="submit"], button.btn-primary', f);
          if (btn) { btn.disabled = false; btn.textContent = 'Login'; }
          if (!r || r.err) { const l = f.elements.pass.closest('.field'); l.classList.add('bad'); $('.err', l).textContent = (r && r.err) || 'Login failed'; return; }
          HS.renderHeader && HS.renderHeader();
          HS.toast('Welcome back, ' + ((r.user && r.user.name) || 'Member').split(' ')[0] + '!');
          HS.go(nxt);
        };
        f.onsubmit = async e => {
          e.preventDefault();
          if (!validate(f, { idf: x => !x && 'Enter your email or mobile', pass: x => !x && 'Enter your password' })) return;
          const btn = $('button[type="submit"], button.btn-primary', f);
          if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
          try {
            done(await HS.Auth.login(f.idf.value, f.pass.value));
          } catch (err) {
            done({ err: (err && err.message) || 'Login failed. Please try again.' });
          }
        };
        $('#forgot', v).onclick = () => {
          const curIdf = (f.idf.value || '').trim();
          const initialEmail = curIdf.includes('@') ? curIdf : '';
          openForgotModal(initialEmail);
        };
      }
    };
  });

  function openForgotModal(initialEmail) {
    const m = HS.modal({
      size: 'sm', title: 'Reset your password',
      body: '<p class="small muted mb">Enter your registered email address and we will send you a secure password reset link via email.</p><form id="fp-f" class="grid" style="gap:12px" novalidate>' + HS.field('email', 'Registered email address', { req: 1, type: 'email', ph: 'you@example.com', value: initialEmail || '' }) + '<div id="fp-msg" class="small" style="display:none;padding:10px 12px;border-radius:10px"></div><button class="btn btn-primary btn-block" id="fp-btn">Send reset link</button></form>'
    });
    const form = m.$('#fp-f');
    const msgEl = m.$('#fp-msg');
    const btn = m.$('#fp-btn');
    form.onsubmit = async ev => {
      ev.preventDefault();
      const em = form.email.value.trim();
      const fld = form.email.closest('.field');
      fld.classList.remove('bad');
      $('.err', fld).textContent = '';
      msgEl.style.display = 'none';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
        fld.classList.add('bad');
        $('.err', fld).textContent = 'Enter a valid email address';
        return;
      }
      if (!HS.SB || !HS.SB.isEnabled()) {
        msgEl.style.display = 'block';
        msgEl.style.background = '#f8f2f5';
        msgEl.style.color = 'var(--ink)';
        msgEl.textContent = 'Please contact support to reset your password.';
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Sending reset link…';
      const res = await HS.SB.auth.resetPassword(em);
      btn.disabled = false;
      if (res && res.err) {
        btn.textContent = 'Send reset link';
        msgEl.style.display = 'block';
        msgEl.style.background = '#fdecec';
        msgEl.style.color = 'var(--bad)';
        msgEl.textContent = res.err;
        return;
      }
      btn.textContent = 'Resend reset link';
      msgEl.style.display = 'block';
      msgEl.style.background = '#eaf7ef';
      msgEl.style.color = '#12663f';
      msgEl.textContent = (res && res.message) || 'Password reset link sent! Check your inbox and spam folder.';
      HS.toast('Password reset link sent!');
    };
  }

  HS.route('forgot-password', (a, q) => {
    const preEmail = q.email ? String(q.email).trim() : '';
    return {
      html: '<div class="auth">' + authArt('Forgot your password?', 'Enter your registered email and we will send a secure link to set a new password.') + '<div class="auth-form"><div class="auth-box"><h1 class="title-l">Forgot password</h1><p class="muted mb">We will email you a one-time link to reset your password.</p><form id="fpg-f" novalidate class="grid" style="gap:14px">' + HS.field('email', 'Registered email address', { req: 1, type: 'email', ph: 'you@example.com', value: preEmail }) + '<div id="fpg-msg" class="small" style="display:none;padding:12px 14px;border-radius:10px"></div><button class="btn btn-primary btn-lg btn-block" id="fpg-btn">Send reset link</button></form><p class="center mt small">Remembered it? <a href="#/login" class="bold" style="color:var(--primary)">Back to login</a></p></div></div></div>',
      mount(v) {
        const f = $('#fpg-f', v), msgEl = $('#fpg-msg', v), btn = $('#fpg-btn', v);
        f.onsubmit = async e => {
          e.preventDefault();
          msgEl.style.display = 'none';
          if (!validate(f, { email: x => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'Enter a valid email address') })) return;
          if (!HS.SB || !HS.SB.isEnabled()) {
            msgEl.style.display = 'block'; msgEl.style.background = '#f8f2f5'; msgEl.style.color = 'var(--ink)';
            msgEl.textContent = 'Supabase authentication is not enabled.';
            return;
          }
          btn.disabled = true; btn.textContent = 'Sending reset link…';
          const res = await HS.SB.auth.resetPassword(f.email.value.trim());
          btn.disabled = false;
          if (res && res.err) {
            btn.textContent = 'Send reset link';
            msgEl.style.display = 'block'; msgEl.style.background = '#fdecec'; msgEl.style.color = 'var(--bad)';
            msgEl.textContent = res.err;
            return;
          }
          btn.textContent = 'Resend reset link';
          msgEl.style.display = 'block'; msgEl.style.background = '#eaf7ef'; msgEl.style.color = '#12663f';
          msgEl.textContent = (res && res.message) || 'Password reset link sent! Check your inbox and spam folder.';
          HS.toast('Password reset link sent!');
        };
      }
    };
  });

  HS.route('reset-password', () => {
    const rec = HS.SB && HS.SB.auth && HS.SB.auth.getRecoveryState ? HS.SB.auth.getRecoveryState() : null;
    const hasToken = Boolean(rec && (rec.accessToken || rec.tokenHash));
    const linkErr = (rec && rec.error) || '';
    if (!hasToken) {
      return {
        html: '<div class="auth">' + authArt('Password recovery', 'Reset links expire quickly to keep your matrimonial profile protected.') + '<div class="auth-form"><div class="auth-box"><h1 class="title-l">Reset link unavailable</h1><p class="muted mb">' + esc(linkErr || 'Open the password reset link from your email, or request a fresh reset link below.') + '</p><div class="grid" style="gap:10px"><a class="btn btn-primary btn-lg btn-block" href="#/forgot-password">Request new reset link</a><a class="btn btn-ghost btn-block" href="#/login">Back to login</a></div></div></div></div>'
      };
    }
    return {
      html: '<div class="auth">' + authArt('Set a new password', 'Choose a strong new password to secure your HumSung account.') + '<div class="auth-form"><div class="auth-box"><h1 class="title-l">Create new password</h1><p class="muted mb">Use at least 8 characters with both letters and numbers.</p><form id="rp-f" novalidate class="grid" style="gap:14px"><div>' + pwField('newpass', 'New password', 'Min 8 characters, letters + numbers') + '<div class="strength" id="stg"><i></i><i></i><i></i><i></i></div></div>' + pwField('confpass', 'Confirm new password', 'Re-enter your new password') + '<div id="rp-msg" class="small" style="display:none;padding:10px 12px;border-radius:10px"></div><button class="btn btn-primary btn-lg btn-block" id="rp-btn">Update password</button></form><p class="center mt small"><a href="#/login" class="bold" style="color:var(--primary)">Back to login</a></p></div></div></div>',
      mount(v) {
        pwToggle(v);
        const f = $('#rp-f', v), msgEl = $('#rp-msg', v), btn = $('#rp-btn', v);
        f.newpass.oninput = () => {
          const p = f.newpass.value; let s = 0;
          if (p.length >= 8) s++;
          if (/[A-Za-z]/.test(p) && /\d/.test(p)) s++;
          if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
          if (/[^A-Za-z0-9]/.test(p)) s++;
          $$('#stg i', v).forEach((i, k) => { i.className = k < s ? (s < 2 ? 'b' : s < 3 ? 'w' : 'on') : ''; });
        };
        f.onsubmit = async e => {
          e.preventDefault();
          msgEl.style.display = 'none';
          const ok = validate(f, {
            newpass: x => (x.length < 8 ? 'At least 8 characters' : !/[A-Za-z]/.test(x) || !/\d/.test(x) ? 'Use letters and numbers' : ''),
            confpass: x => (x !== f.newpass.value ? 'Passwords do not match' : '')
          });
          if (!ok) return;
          btn.disabled = true; btn.textContent = 'Updating password…';
          const res = await HS.SB.auth.completePasswordReset(f.newpass.value);
          btn.disabled = false;
          if (!res || res.err) {
            btn.textContent = 'Update password';
            msgEl.style.display = 'block'; msgEl.style.background = '#fdecec'; msgEl.style.color = 'var(--bad)';
            msgEl.textContent = (res && res.err) || 'Could not update password. Please request a new reset link.';
            return;
          }
          HS.renderHeader && HS.renderHeader();
          HS.toast('Password updated! You can now sign in with your new password.');
          HS.go('#/login' + (res.email ? '?email=' + encodeURIComponent(res.email) : ''));
        };
      }
    };
  });
  HS.route('register', (a, q) => {
    const nxt = q.next ? (q.next.charAt(0) === '#' ? q.next : '#' + q.next) : '#/dashboard/explore';
    if (HS.user()) return { html: '', mount() { HS.go(nxt); } };
    if (q.need) return {
      html: '<section class="section member-gate"><div class="container"><div class="mg-card" data-reveal><div class="mg-ic">' + icon('lock', 34) + '</div><span class="eyebrow">Members only</span><h1 class="title-l">Create your free account to discover profiles and find your life partner.</h1><p class="muted">Profiles, online members and match requests are visible to registered members only. Registration is free and takes under a minute.</p><ul class="mg-list"><li>' + icon('shield', 18) + 'Verified, respectful community</li><li>' + icon('heart', 18) + 'Matches for first &amp; second marriages</li><li>' + icon('msg', 18) + 'Chat with members you connect with</li></ul><div class="row gap wrap mg-cta"><a class="btn btn-primary btn-lg" href="#/register' + (q.next ? '?next=' + encodeURIComponent(q.next) : '') + '">' + icon('heart', 18) + 'Create Free Account</a></div><p class="mt">Already a member? <a href="#/login' + (q.next ? '?next=' + encodeURIComponent(q.next) : '') + '" class="bold" style="color:var(--primary)">Login</a></p></div></div></section>'
    };
    return {
      html: '<div class="auth">' + authArt('Begin your journey', 'Create your free matrimonial profile in under a minute.') + '<div class="auth-form"><div class="auth-box"><h1 class="title-l">Create account</h1><p class="muted mb">Fill in the basics – you can complete your profile later.</p><form id="rf" novalidate class="form-grid">' + HS.field('name', 'Full name', { req: 1, ph: 'e.g. Ananya Verma', cls: 'full' }) + HS.field('gender', 'Gender', { type: 'select', req: 1, list: [{ v: 'F', l: 'Female' }, { v: 'M', l: 'Male' }], cls: 'full' }) + '<div class="full">' + HS.dobPickerHTML('dob', '') + '</div>' + HS.field('mobile', 'Mobile number', { req: 1, ph: '10-digit number', type: 'tel' }) + HS.field('email', 'Email', { req: 1, type: 'email', ph: 'you@example.com' }) +
        '<div class="full">' + pwField('pass', 'Password', 'Min 8 characters, letters + numbers') + '<div class="strength" id="stg"><i></i><i></i><i></i><i></i></div></div>' + HS.field('city', 'Location (City)', { req: 1, ph: 'Enter your city or town' }) + HS.field('religion', 'Religion', { type: 'select', req: 1, list: L.religions }) + HS.field('caste', 'Caste', { req: 1, ph: 'Enter your caste / community', cls: 'full' }) + '<label class="check full"><input type="checkbox" name="terms"><span class="small">I agree to the Terms &amp; Privacy Policy.</span></label><em class="err full" id="terms-err" style="color:var(--bad);font-size:12px;font-style:normal"></em><button class="btn btn-primary btn-lg btn-block full">Create my profile</button></form><p class="center mt small">Already registered? <a href="#/login" class="bold" style="color:var(--primary)">Login</a></p></div></div></div>',
      mount(v) {
        pwToggle(v); HS.bindDobPicker(v); const f = $('#rf', v);
        f.pass.oninput = () => { const p = f.pass.value; let s = 0; if (p.length >= 8) s++; if (/[A-Za-z]/.test(p) && /\d/.test(p)) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++; $$('#stg i', v).forEach((i, k) => { i.className = k < s ? (s < 2 ? 'b' : s < 3 ? 'w' : 'on') : ''; }); };
        f.onsubmit = async e => {
          e.preventDefault();
          const ok = validate(f, {
            name: x => (x.length < 3 ? 'Enter your full name' : ''), gender: x => !x && 'Select gender', dob: x => { if (!x) return 'Select Date, Month & Year of birth'; return HS.ageFrom(x) < 18 ? 'You must be 18 or older' : ''; },
            mobile: x => (/^(\+91)?[\s-]?[6-9]\d{9}$/.test(x.replace(/\s/g, '')) ? '' : 'Enter a valid 10-digit Indian mobile number'), email: x => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'Enter a valid email'),
            pass: x => (x.length < 8 ? 'At least 8 characters' : !/[A-Za-z]/.test(x) || !/\d/.test(x) ? 'Use letters and numbers' : ''), city: x => (x.length < 2 ? 'Enter your location' : ''), religion: x => !x && 'Select religion', caste: x => (x.length < 2 ? 'Enter your caste' : '')
          });
          $('#terms-err', v).textContent = '';
          if (!f.terms.checked) { $('#terms-err', v).textContent = 'Please accept the terms to continue'; }
          if (!ok || !f.terms.checked) { const bad = $('.field.bad', f) || $('#terms-err', v); bad && bad.scrollIntoView && bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const d = HS.formData(f); d.mobile = '+91 ' + d.mobile.replace(/\D/g, '').slice(-10).replace(/(\d{5})(\d{5})/, '$1 $2');
          const btn = $('button.btn-primary', f); if (btn) { btn.disabled = true; btn.textContent = 'Creating account…'; }
          const r = await HS.Auth.register(d);
          if (btn) { btn.disabled = false; btn.textContent = 'Create my profile'; }
          if (!r || r.err) {
            if (r && r.needsVerification) { HS.toast(r.err, 'info'); HS.go('#/login'); return; }
            const l = f.email.closest('.field'); l.classList.add('bad'); $('.err', l).textContent = (r && r.err) || 'Registration failed';
            l.scrollIntoView && l.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
          HS.renderHeader && HS.renderHeader();
          HS.toast('Profile created – welcome, ' + ((r.user && r.user.name) || d.name || 'Member').split(' ')[0] + '!');
          HS.go(nxt);
        };
      }
    };
  });
})();
