/* HumSung – Live Supabase API, Storage & SSE Realtime Sync Bridge (zero localStorage) */
(function () {
  const HS = window.HS || (window.HS = {});

  let enabled = false;
  let serviceRoleConfigured = false;
  let razorpayState = { enabled: false, mode: 'none' };
  let isAdminMode = false;
  let isHydrating = false;
  let adminBearerToken = null;
  let adminAuthed = false;
  let memberBearerToken = null;
  let currentMemberId = null;
  let authEpoch = 0;
  let pendingRecovery = null;
  let eventSource = null;
  let versionPollTimer = null;
  let lastSeenEventTs = 0;
  let lastHydrateTs = 0;
  let initPromise = null;
  let refreshTimer = null;
  let lastFocusSync = 0;
  let lastOwnAdminWriteTs = 0;
  let adminNotifsInitialized = false;
  const pendingWrites = new Set();

  /* ---------- normalization helpers ---------- */
  const fromDbGender = g => (g === 'Female' || g === 'F' ? 'F' : g === 'Male' || g === 'M' ? 'M' : '');
  const fromDbStatus = s => (String(s || 'active').toLowerCase() === 'suspended' ? 'Suspended' : 'Active');
  const fromDbLang = l => (l === 'hi' || l === 'Hindi' ? 'Hindi' : 'English');
  const fromDbEnqStatus = s => (String(s || 'new').toLowerCase() === 'replied' ? 'Replied' : 'New');
  const fromIso = iso => (iso ? new Date(iso).getTime() : Date.now());

  // Auto-fallback to /api/index.php?__route=... when a host (e.g. Hostinger) does not rewrite /api/* URLs
  let phpRouteFallback = Boolean(typeof window !== 'undefined' && window.__HS_PHP_API);
  function toPhpRouteUrl(url) {
    const s = String(url || '');
    const m = s.match(/^(https?:\/\/[^/]+)?\/?api\/([^?#]+)(?:\?(.*))?$/);
    if (!m || m[2] === 'index.php') return s;
    const prefix = m[1] || '';
    const route = m[2].replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');
    const qs = m[3] ? '&' + m[3] : '';
    return prefix + '/api/index.php?__route=' + route + qs;
  }
  function apiUrl(url) {
    return phpRouteFallback ? toPhpRouteUrl(url) : String(url || '');
  }
  async function apiFetch(url, init) {
    const firstUrl = apiUrl(url);
    let res = await fetch(firstUrl, init);
    const ct = String((res.headers && res.headers.get('content-type')) || '').toLowerCase();
    const looksUnrewritten = res.status === 404 || (res.ok && ct.includes('text/html') && !/\/api\/(events|image-proxy|og-image)/i.test(firstUrl));
    if (looksUnrewritten && !phpRouteFallback) {
      const alt = toPhpRouteUrl(url);
      if (alt && alt !== firstUrl) {
        const res2 = await fetch(alt, init);
        const ct2 = String((res2.headers && res2.headers.get('content-type')) || '').toLowerCase();
        if (res2.status !== 404 && !ct2.includes('text/html')) {
          phpRouteFallback = true;
          return res2;
        }
        return res2;
      }
    }
    return res;
  }
  HS.apiUrl = apiUrl;
  HS.apiFetch = apiFetch;

  async function apiJson(url, opts) {
    const o = Object.assign({ method: 'GET', cache: 'no-store', credentials: 'same-origin' }, opts || {});
    const headers = Object.assign({}, o.headers || {});
    if (o.body !== undefined && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    if (isAdminMode && adminBearerToken && !headers.Authorization) {
      headers.Authorization = 'Bearer ' + adminBearerToken;
    } else if (!isAdminMode && memberBearerToken && !headers.Authorization) {
      headers.Authorization = 'Bearer ' + memberBearerToken;
    }
    const res = await apiFetch(url, {
      method: o.method,
      headers,
      body: o.body !== undefined ? (typeof o.body === 'string' ? o.body : JSON.stringify(o.body)) : undefined,
      cache: 'no-store',
      credentials: 'same-origin',
    });
    let data = {};
    try { data = await res.json(); } catch (e) { }
    if (!res.ok) {
      const err = new Error(data.error || ('Request failed (' + res.status + ')'));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  /* ---------- row mappers (SQL -> Frontend Store format) ---------- */
  function mapCategoryFromDb(r) {
    return { key: r.key, label: r.label, icon: r.icon || 'tag', enabled: r.enabled !== false };
  }
  function mapPlanFromDb(r) {
    return {
      id: r.id,
      name: r.name,
      price: Number(r.price) || 0,
      dailyMsgs: Number(r.daily_msgs) || 0,
      enabled: r.enabled !== false,
      badge: r.badge || '',
      visibility: r.visibility || 'Standard',
      contact: Boolean(r.contact_access),
      features: Array.isArray(r.features_json) ? r.features_json : [],
      razorpayPlanId: r.razorpay_plan_id || '',
    };
  }
  function mapAdFromDb(r) {
    return {
      id: r.id,
      slot: r.slot || 'slider',
      img: r.image_url || '',
      url: r.target_url || '',
      desc: r.description || '',
      enabled: r.enabled !== false,
      hidden: Boolean(r.hidden),
      label: r.show_label !== false,
      clicks: Number(r.clicks_count) || 0,
      series: Array.isArray(r.daily_clicks_json) && r.daily_clicks_json.length === 7
        ? r.daily_clicks_json.map(Number)
        : [0, 0, 0, 0, 0, 0, 0],
      _order: Number(r.sort_order) || 0,
    };
  }
  function mapVendorFromDb(r) {
    return {
      id: r.id,
      ownerId: r.owner_user_id || null,
      name: r.name,
      owner: r.owner_name || '',
      phone: r.phone || '',
      whatsapp: r.whatsapp || '',
      website: r.website || '',
      email: r.email || '',
      category: r.category_key,
      city: r.city || 'Patna',
      desc: r.description || '',
      price: Number(r.price) || 0,
      unit: r.unit || 'per event',
      rating: Number(r.rating) || 4.5,
      reviews: Number(r.reviews_count) || 0,
      status: r.status || 'pending',
      featured: Boolean(r.featured),
      verified: r.verified !== false,
      services: Array.isArray(r.services_json) ? r.services_json : [],
      gallery: Array.isArray(r.gallery_json) && r.gallery_json.length ? r.gallery_json : ['gen:1', 'gen:2', 'gen:3', 'gen:4'],
      views: Number(r.views_count) || 0,
      enquiriesCount: Number(r.enquiries_count) || 0,
      calls: Number(r.calls_count) || 0,
      waClicks: Number(r.wa_clicks_count) || 0,
      createdAt: fromIso(r.created_at),
      series: Array.isArray(r.daily_views_json) && r.daily_views_json.length === 7
        ? r.daily_views_json.map(Number)
        : [0, 0, 0, 0, 0, 0, 0],
    };
  }
  function mapEnquiryFromDb(r) {
    return {
      id: r.id,
      vendorId: r.vendor_id,
      userId: r.user_id || null,
      name: r.name,
      phone: r.phone,
      eventDate: r.event_date || '',
      msg: r.message || '',
      status: fromDbEnqStatus(r.status),
      date: fromIso(r.created_at),
    };
  }
  function mapUserFromDb(r, profileIdMap) {
    const prefsObj = r.prefs_json && typeof r.prefs_json === 'object' ? r.prefs_json : {};
    const mc = /^HS\d{2,}$/.test(String(r.member_code || '').trim())
      ? String(r.member_code).trim()
      : (/^HS\d{2,}$/.test(String(prefsObj.memberCode || '').trim()) ? String(prefsObj.memberCode).trim() : (r.member_code || r.id));
    return {
      id: r.id,
      memberCode: mc,
      profileId: (profileIdMap && profileIdMap.get(r.id)) || null,
      name: r.name || 'Member',
      gender: fromDbGender(r.gender),
      dob: r.dob || '',
      mobile: r.mobile || '',
      email: r.email || '',
      city: r.city || '',
      state: r.state || 'Bihar',
      religion: r.religion || '',
      caste: r.caste || '',
      education: r.education || '',
      occupation: r.occupation || '',
      income: r.income || '',
      marital: (!r.marital_status || /^never married$/i.test(r.marital_status)) ? 'Unmarried' : r.marital_status,
      height: r.height || '',
      about: r.about || '',
      pref: r.partner_pref || '',
      photo: r.photo_url || '',
      plan: r.plan_id || 'free',
      planExp: r.plan_expires_at ? fromIso(r.plan_expires_at) : null,
      profileLive: r.profile_live !== false,
      status: fromDbStatus(r.status),
      verified: Boolean(r.verified),
      online: Boolean(r.online),
      views: Number(r.views_count) || 0,
      displayPriority: Number(r.display_priority) || 0,
      prefs: r.prefs_json && typeof r.prefs_json === 'object' ? r.prefs_json : {},
      fromBiodata: r.from_biodata_id || null,
      createdAt: fromIso(r.created_at),
    };
  }
  function mapProfileFromDb(r) {
    const minsAgo = r.last_active_at ? Math.max(0, Math.round((Date.now() - fromIso(r.last_active_at)) / 60000)) : 5;
    return {
      id: r.id,
      userId: r.user_id || null,
      name: r.name,
      gender: fromDbGender(r.gender) || 'F',
      age: Number(r.age) || 25,
      city: r.city || '',
      state: r.state || 'Bihar',
      religion: r.religion || '',
      caste: r.caste || '',
      motherTongue: r.mother_tongue || '',
      diet: r.diet || '',
      education: r.education || '',
      occupation: r.occupation || '',
      income: r.income || '',
      marital: (!r.marital_status || /^never married$/i.test(r.marital_status)) ? 'Unmarried' : r.marital_status,
      height: r.height || '',
      father: r.father || '',
      mother: r.mother || '',
      siblings: r.siblings || '',
      family: r.family || '',
      about: r.about || '',
      pref: r.pref || '',
      photo: r.photo_url || '',
      featured: Boolean(r.featured),
      verified: Boolean(r.verified),
      online: Boolean(r.online),
      isLive: r.is_live !== false,
      lastActive: r.online ? 0 : minsAgo,
      joinedDays: Math.max(0, Math.floor((Date.now() - fromIso(r.created_at)) / 86400000)),
      createdAt: fromIso(r.created_at),
    };
  }
  function mapBiodataFromDb(r) {
    return {
      id: r.id,
      ownerId: r.owner_user_id || null,
      data: Object.assign({}, r.data_json || {}, r.photo_url ? { photo: r.photo_url } : {}),
      layout: r.layout_json && Object.keys(r.layout_json).length ? r.layout_json : undefined,
      template: r.template || 'Traditional',
      lang: fromDbLang(r.lang),
      downloads: Number(r.downloads_count) || 0,
      createdAt: fromIso(r.created_at),
      updatedAt: fromIso(r.updated_at || r.created_at),
    };
  }
  function mapLeadFromDb(r) {
    return {
      id: r.id,
      forWhom: r.for_whom || '',
      looking: r.looking_for || '',
      name: r.name,
      phone: r.phone,
      caste: r.caste || '',
      state: r.state || '',
      place: r.place || '',
      language: r.language || 'English',
      status: r.status || 'new',
      note: r.admin_note || '',
      createdAt: fromIso(r.created_at),
    };
  }
  function mapSubFromDb(r) {
    return {
      id: r.id,
      user: r.user_id,
      planId: r.plan_id,
      plan: r.plan_id === 'premiumplus' ? 'Premium Plus' : r.plan_id === 'premium' ? 'Premium' : 'Free',
      amount: Number(r.amount) || 0,
      start: fromIso(r.start_at),
      end: fromIso(r.end_at),
      status: r.status || 'Active',
      autopay: Boolean(r.autopay),
      razorpaySubscriptionId: r.razorpay_subscription_id || '',
    };
  }
  function mapPaymentFromDb(r) {
    return {
      id: r.id,
      ref: r.ref,
      user: r.user_id,
      planId: r.plan_id || '',
      plan: r.plan_name || '',
      amount: Number(r.amount) || 0,
      method: r.method || 'UPI',
      status: r.status || 'Success',
      date: fromIso(r.created_at),
    };
  }
  function mapReportFromDb(r) {
    return {
      id: r.id,
      subject: r.subject,
      type: r.target_type || 'user',
      against: r.target_ref || '',
      by: r.reported_by_label || '',
      status: r.status || 'open',
      note: r.admin_note || '',
      t: fromIso(r.created_at),
    };
  }
  function mapNotifFromDb(r) {
    return {
      id: r.id,
      text: r.text,
      kind: r.kind || 'system',
      ref: r.ref_id || '',
      read: Boolean(r.is_read),
      ts: fromIso(r.created_at),
      scope: r.scope || 'admin',
      audience: r.audience || null,
    };
  }
  function mapLogFromDb(r) {
    return {
      id: String(r.id),
      t: fromIso(r.created_at),
      who: r.admin_email || 'admin',
      a: r.action || '',
    };
  }

  /* ---------- apply site_settings rows to in-memory store ---------- */
  function applySiteSettings(settingsMap) {
    const S = HS.Store;
    if (!settingsMap || !S) return;
    if (settingsMap.platform) S.setLocal('settings', settingsMap.platform);
    if (settingsMap.popup) S.setLocal('popup', settingsMap.popup);
    if (settingsMap.joined_popup) {
      const jp = settingsMap.joined_popup;
      S.setLocal('joined_popup', {
        enabled: jp.enabled !== false,
        photos: jp.photos !== undefined ? Boolean(jp.photos) : jp.showPhotos !== false,
        duration: Number(jp.duration) || (jp.durationMs ? Math.round(jp.durationMs / 1000) : 5),
        interval: Number(jp.interval) || (jp.intervalMs ? Math.round(jp.intervalMs / 1000) : 25),
        windowDays: Number(jp.windowDays) || 30,
      });
    }
    if (settingsMap.homepage) S.setLocal('homepage', settingsMap.homepage);
    if (settingsMap.founder) S.setLocal('founder', settingsMap.founder);
    if (settingsMap.seo) S.setLocal('seo', settingsMap.seo);
    if (settingsMap.link_preview) {
      const lp = settingsMap.link_preview;
      S.setLocal('linkPreview', {
        image: lp.image || 'gen:lp',
        title: lp.title || '',
        desc: lp.desc || '',
        url: lp.url || 'https://humsung.org',
      });
      S.setLocal('linkPreviewX', {
        alt: lp.alt || 'HumSung – सम्बन्ध से शादी तक',
        pos: lp.pos != null ? Number(lp.pos) : 50,
      });
      S.setLocal('shareLinks', Array.isArray(lp.links) ? lp.links : []);
    }
    if (Array.isArray(settingsMap.vendor_order)) {
      S.setLocal('vendor_order', settingsMap.vendor_order);
    }
    if (isAdminMode && Array.isArray(settingsMap.contact_messages)) {
      S.setLocal('contact_messages', settingsMap.contact_messages);
    }
    if (HS.applyBranding) HS.applyBranding();
    if (settingsMap.platform && HS.brandHTML) {
      document.querySelectorAll('.brand').forEach(el => { el.innerHTML = HS.brandHTML(); });
    }
    if (settingsMap.platform && settingsMap.platform.primary) {
      document.documentElement.style.setProperty('--primary', settingsMap.platform.primary);
    }
  }

  /* ---------- Hydrate Public Website from Supabase ---------- */
  async function hydratePublic() {
    if (!enabled) return;
    const S = HS.Store;
    const myAuthEpoch = authEpoch;
    isHydrating = true;
    try {
      let sessOk = true;
      const [boot, sess] = await Promise.all([
        apiJson('/api/public/bootstrap'),
        apiJson('/api/auth/session').catch(() => { sessOk = false; return null; }),
      ]);

      if (boot && boot.offline) {
        lastHydrateTs = Date.now();
        return;
      }

      // If a user write/upload or auth change started while bootstrap was in flight, do not clobber local state
      if (pendingWrites.size > 0 || myAuthEpoch !== authEpoch) {
        scheduleLiveRefresh(450);
        return;
      }

      applySiteSettings(boot.settings || {});
      if (boot.razorpay && typeof boot.razorpay === 'object') {
        razorpayState = {
          enabled: Boolean(boot.razorpay.enabled),
          mode: String(boot.razorpay.mode || 'none'),
        };
      }
      if (Array.isArray(boot.categories)) S.setLocal('categories', boot.categories.map(mapCategoryFromDb));
      if (Array.isArray(boot.plans)) S.setLocal('plans', boot.plans.map(mapPlanFromDb));
      if (Array.isArray(boot.ads)) S.setLocal('ads', boot.ads.map(mapAdFromDb));
      if (Array.isArray(boot.vendors)) S.setLocal('vendors', boot.vendors.map(mapVendorFromDb));

      const profMap = new Map();
      if (Array.isArray(boot.profiles)) {
        const mappedProfs = boot.profiles.map(mapProfileFromDb);
        mappedProfs.forEach(p => { if (p.userId) profMap.set(p.userId, p.id); });
        S.setLocal('profiles', mappedProfs);
      }
      if (Array.isArray(boot.users)) {
        const prevMe = currentMemberId ? S.peek('users', []).find(u => u.id === currentMemberId) : null;
        const mappedUsers = boot.users.map(u => mapUserFromDb(u, profMap));
        if (prevMe) {
          const meIdx = mappedUsers.findIndex(u => u.id === prevMe.id);
          if (meIdx >= 0) mappedUsers[meIdx] = Object.assign({}, mappedUsers[meIdx], prevMe);
          else mappedUsers.unshift(prevMe);
        }
        S.setLocal('users', mappedUsers);
        const prioOrder = mappedUsers
          .filter(u => u.displayPriority > 0)
          .sort((a, b) => a.displayPriority - b.displayPriority)
          .map(u => u.id);
        S.setLocal('member_order', prioOrder.length ? prioOrder : null);
      }

      if (myAuthEpoch !== authEpoch) return;

      if (sess && sess.authenticated && sess.userId) {
        if (sess.token) memberBearerToken = sess.token;
        currentMemberId = sess.userId;
        await hydrateMemberData(sess.userId, profMap);
      } else if (sessOk && myAuthEpoch === authEpoch) {
        memberBearerToken = null;
        currentMemberId = null;
        S.setLocal('session', null);
      }
      lastHydrateTs = Date.now();
    } catch (err) {
      console.warn('Supabase public hydrate unavailable:', err && err.message ? err.message : err);
    } finally {
      isHydrating = false;
    }
  }

  async function hydrateMemberData(uid, profMap, force) {
    if (!enabled || !uid) return;
    const S = HS.Store;
    const prevHydr = isHydrating;
    isHydrating = true;
    try {
      const data = await apiJson('/api/member/bootstrap');
      if (!force && pendingWrites.size > 0) {
        scheduleLiveRefresh(450);
        return;
      }
      const pMap = new Map(profMap || S.get('profiles', []).filter(p => p.userId).map(p => [p.userId, p.id]));
      if (Array.isArray(data.peerProfiles)) {
        const mappedPeers = data.peerProfiles.map(mapProfileFromDb);
        mappedPeers.forEach(p => { if (p.userId && !pMap.has(p.userId)) pMap.set(p.userId, p.id); });
        S.setLocal('peer_profiles', mappedPeers);
      } else {
        S.setLocal('peer_profiles', []);
      }
      const myProfId = data.myProfileId || pMap.get(uid) || null;
      if (myProfId) pMap.set(uid, myProfId);

      if (data.user) {
        const mappedMe = mapUserFromDb(data.user, pMap);
        const us = S.get('users', []).slice();
        const idx = us.findIndex(x => x.id === mappedMe.id);
        if (idx >= 0) us[idx] = mappedMe;
        else us.unshift(mappedMe);
        S.setLocal('users', us);
      }
      if (Array.isArray(data.biodatas)) {
        const mappedBios = data.biodatas.map(mapBiodataFromDb);
        S.setLocal('biodatas', mappedBios);
        if (mappedBios[0]) S.setLocal('mybio_' + uid, mappedBios[0].id);
      }
      if (Array.isArray(data.requests)) {
        S.setLocal('requests', data.requests.map(r => {
          const isSent = r.sender_user_id === uid;
          const otherPid = isSent
            ? r.receiver_profile_id
            : (pMap.get(r.sender_user_id) || r.receiver_profile_id);
          return {
            id: r.id,
            pid: otherPid,
            dir: isSent ? 'sent' : 'received',
            status: r.status || 'pending',
            mutual: Boolean(r.is_mutual),
            date: fromIso(r.created_at),
          };
        }));
      }
      if (Array.isArray(data.shortlist)) S.setLocal('shortlist', data.shortlist);
      if (Array.isArray(data.blocked)) S.setLocal('blocked', data.blocked);
      if (Array.isArray(data.blockedBy)) S.setLocal('blockedBy', data.blockedBy);
      if (Array.isArray(data.blockedByUsers)) S.setLocal('blockedByUsers', data.blockedByUsers);
      if (Array.isArray(data.skipped)) S.setLocal('skipped', data.skipped);
      if (Array.isArray(data.conversations)) {
        // Group & merge any conversations with the same peer into a single unified thread keyed by the OTHER user's profile ID
        const byPeer = new Map();
        data.conversations.forEach(c => {
          const isStarter = c.user_id === uid;
          let otherPid = isStarter
            ? ((c.peer_user_id && pMap.get(c.peer_user_id)) || c.profile_id)
            : (pMap.get(c.user_id) || (c.profile_id !== myProfId ? c.profile_id : null));
          if (!otherPid) return;
          const mappedMsgs = (c.messages || []).map(m => ({
            id: m.id,
            from: m.sender_user_id === uid ? 'me' : 'them',
            text: m.body || '',
            ts: fromIso(m.created_at),
          }));
          if (!byPeer.has(otherPid)) {
            byPeer.set(otherPid, { convId: c.id, pid: otherPid, msgs: mappedMsgs });
          } else {
            const ex = byPeer.get(otherPid);
            const seen = new Set(ex.msgs.map(x => x.id).filter(Boolean));
            mappedMsgs.forEach(m => { if (!m.id || !seen.has(m.id)) { ex.msgs.push(m); if (m.id) seen.add(m.id); } });
          }
        });
        const mergedChats = [];
        byPeer.forEach(ch => {
          ch.msgs.sort((a, b) => (a.ts || 0) - (b.ts || 0));
          mergedChats.push(ch);
        });
        S.setLocal('chats', mergedChats);
      }
      if (data.usage) {
        const uMap = S.get('usage', {});
        uMap[uid] = { date: data.usage.usage_date, count: data.usage.message_count };
        S.setLocal('usage', uMap);
      }
      if (Array.isArray(data.subs)) S.setLocal('subs', data.subs.map(mapSubFromDb));
      if (Array.isArray(data.payments)) S.setLocal('payments', data.payments.map(mapPaymentFromDb));
      if (Array.isArray(data.enquiries)) S.setLocal('enquiries', data.enquiries.map(mapEnquiryFromDb));
      if (Array.isArray(data.broadcasts)) S.setLocal('broadcasts', data.broadcasts.map(mapNotifFromDb));
      if (Array.isArray(data.notifReads)) {
        const rd = {};
        data.notifReads.forEach(id => { if (id) rd[String(id)] = 1; });
        S.setLocal('notif_read_' + uid, rd);
      }

      if (Array.isArray(data.ownVendors) && data.ownVendors.length) {
        const curV = S.get('vendors', []).slice();
        data.ownVendors.map(mapVendorFromDb).forEach(ov => {
          const idx = curV.findIndex(x => x.id === ov.id);
          if (idx >= 0) curV[idx] = ov;
          else curV.unshift(ov);
        });
        S.setLocal('vendors', curV);
      }

      currentMemberId = uid;
      S.setLocal('session', uid);
      if (typeof HS.onChatsUpdate === 'function') {
        try { HS.onChatsUpdate(); } catch (e) { }
      }
    } catch (err) {
      console.error('Supabase member hydrate error:', err);
    } finally {
      isHydrating = prevHydr;
    }
  }

  /* ---------- Hydrate Full Admin Panel from Supabase ---------- */
  async function hydrateAdmin() {
    if (!enabled || (!adminAuthed && !adminBearerToken)) return false;
    const S = HS.Store;
    isHydrating = true;
    try {
      const data = await apiJson('/api/admin/bootstrap');
      applySiteSettings(data.settings || {});
      if (Array.isArray(data.categories)) S.setLocal('categories', data.categories.map(mapCategoryFromDb));
      if (Array.isArray(data.plans)) S.setLocal('plans', data.plans.map(mapPlanFromDb));
      if (Array.isArray(data.ads)) S.setLocal('ads', data.ads.map(mapAdFromDb));
      if (Array.isArray(data.vendors)) S.setLocal('vendors', data.vendors.map(mapVendorFromDb));
      if (Array.isArray(data.enquiries)) S.setLocal('enquiries', data.enquiries.map(mapEnquiryFromDb));

      const profMap = new Map();
      if (Array.isArray(data.profiles)) {
        const mappedProfs = data.profiles.map(mapProfileFromDb);
        mappedProfs.forEach(p => { if (p.userId) profMap.set(p.userId, p.id); });
        S.setLocal('profiles', mappedProfs);
      }
      if (Array.isArray(data.users)) {
        const mappedUsers = data.users.map(u => mapUserFromDb(u, profMap));
        S.setLocal('users', mappedUsers);
        const prioOrder = mappedUsers
          .filter(u => u.displayPriority > 0)
          .sort((a, b) => a.displayPriority - b.displayPriority)
          .map(u => u.id);
        S.setLocal('member_order', prioOrder.length ? prioOrder : null);
      }
      if (Array.isArray(data.biodatas)) S.setLocal('biodatas', data.biodatas.map(mapBiodataFromDb));
      if (Array.isArray(data.leads)) S.setLocal('leads', data.leads.map(mapLeadFromDb));
      if (Array.isArray(data.subs)) S.setLocal('subs', data.subs.map(mapSubFromDb));
      if (Array.isArray(data.payments)) S.setLocal('payments', data.payments.map(mapPaymentFromDb));
      if (Array.isArray(data.reports)) S.setLocal('reports', data.reports.map(mapReportFromDb));
      if (Array.isArray(data.notifications)) {
        const mappedNotifs = data.notifications.map(mapNotifFromDb);
        S.setLocal('notifications', mappedNotifs);
        if (HS.AdminNotify && HS.AdminNotify.sync) {
          HS.AdminNotify.sync(mappedNotifs, !adminNotifsInitialized);
        }
        adminNotifsInitialized = true;
      }
      if (Array.isArray(data.actlog)) S.setLocal('actlog', data.actlog.map(mapLogFromDb));
      if (Array.isArray(data.memberRequests)) {
        S.setLocal('member_requests', data.memberRequests.map(r => ({
          id: r.id,
          senderId: r.sender_user_id,
          profileId: r.receiver_profile_id,
          receiverUserId: r.receiver_user_id || null,
          status: r.status || 'pending',
          mutual: Boolean(r.is_mutual),
          date: fromIso(r.created_at),
        })));
      }
      if (Array.isArray(data.shortlists)) {
        S.setLocal('admin_shortlists', data.shortlists.map(r => ({
          userId: r.user_id,
          profileId: r.profile_id,
          date: fromIso(r.created_at),
        })));
      }
      if (Array.isArray(data.blockedUsers)) {
        S.setLocal('admin_blocked', data.blockedUsers.map(r => ({
          blockerId: r.blocker_user_id,
          profileId: r.blocked_profile_id,
          date: fromIso(r.created_at),
        })));
      }
      if (Array.isArray(data.conversations)) {
        S.setLocal('admin_conversations', data.conversations.map(c => ({
          id: c.id,
          userId: c.user_id,
          profileId: c.profile_id,
          peerUserId: c.peer_user_id || null,
          updatedAt: fromIso(c.updated_at),
          msgs: (c.messages || [])
            .sort((a, b) => fromIso(a.created_at) - fromIso(b.created_at))
            .map(m => ({
              id: m.id,
              senderId: m.sender_user_id,
              side: m.sender_side || 'me',
              text: m.body || '',
              ts: fromIso(m.created_at),
            })),
        })));
      }
      if (Array.isArray(data.dailyMessageUsage)) {
        S.setLocal('admin_msg_usage', data.dailyMessageUsage.map(u => ({
          userId: u.user_id,
          date: u.usage_date,
          count: Number(u.message_count) || 0,
        })));
      }
      if (Array.isArray(data.notifReads)) {
        S.setLocal('admin_notif_reads', data.notifReads.map(r => ({
          userId: r.user_id,
          notifId: r.notification_id,
          readAt: fromIso(r.read_at || r.created_at),
        })));
      }
      lastHydrateTs = Date.now();
      return true;
    } catch (err) {
      console.error('Supabase admin hydrate error:', err);
      if (HS.toast && err && err.status !== 401) {
        HS.toast('Could not load Supabase data: ' + (err.message || 'Check connection'), 'error');
      }
      return false;
    } finally {
      isHydrating = false;
    }
  }

  /* ---------- diff helper ---------- */
  function diffByKey(prevArr, nextArr, keyName) {
    const prev = Array.isArray(prevArr) ? prevArr : [];
    const next = Array.isArray(nextArr) ? nextArr : [];
    const prevMap = new Map(prev.map(x => [String(x[keyName]), x]));
    const nextMap = new Map(next.map(x => [String(x[keyName]), x]));
    const upserts = [];
    const deletes = [];
    next.forEach(item => {
      const k = String(item[keyName]);
      const old = prevMap.get(k);
      if (!old || JSON.stringify(old) !== JSON.stringify(item)) upserts.push(item);
    });
    prev.forEach(item => {
      const k = String(item[keyName]);
      if (!nextMap.has(k)) deletes.push(item[keyName]);
    });
    return { upserts, deletes };
  }

  /* ---------- Sync Every Store Change Straight to Supabase ---------- */
  async function syncKey(key, nextVal, prevVal) {
    if (!enabled) return { ok: true };
    if (key === 'ver' || key === 'session' || key === 'ui_lang' || key === 'bio_draft' || key === 'vendorSession' || key === 'usage' || key === 'broadcasts' || key.indexOf('mybio_') === 0) {
      return { ok: true };
    }

    const writeTag = key + ':' + Date.now() + ':' + Math.random().toString(36).slice(2, 6);
    pendingWrites.add(writeTag);
    try {
      const S = HS.Store;

      /* ---- Admin Mode: Sync ALL 21 sections directly via /api/admin/sync ---- */
      if (isAdminMode) {
        if (!adminAuthed && !adminBearerToken) return;
        if (key === 'linkPreview' || key === 'linkPreviewX' || key === 'shareLinks') {
          const lp = S.get('linkPreview', {}) || {};
          const lpx = S.get('linkPreviewX', {}) || {};
          const links = Array.isArray(S.get('shareLinks', [])) ? S.get('shareLinks', []) : [];
          await apiJson('/api/admin/sync', {
            method: 'POST',
            body: {
              key: 'link_preview',
              nextVal: {
                image: lp.image || 'gen:lp',
                title: lp.title || '',
                desc: lp.desc || '',
                url: lp.url || 'https://humsung.org',
                alt: lpx.alt || 'HumSung – सम्बन्ध से शादी तक',
                pos: lpx.pos != null ? Number(lpx.pos) : 50,
                links,
              },
            },
          });
          lastOwnAdminWriteTs = Date.now();
          return;
        }
        await apiJson('/api/admin/sync', {
          method: 'POST',
          body: { key, nextVal, prevVal },
        });
        lastOwnAdminWriteTs = Date.now();
        return;
      }

      /* ---- Public / Member Mode ---- */
      if (key === 'leads') {
        const { upserts } = diffByKey(prevVal, nextVal, 'id');
        for (const item of upserts) {
          await apiJson('/api/public/sync', { method: 'POST', body: { key: 'lead', item } });
        }
        return;
      }

      if (key === 'vendors') {
        const prev = Array.isArray(prevVal) ? prevVal : [];
        const { upserts } = diffByKey(prev, nextVal, 'id');
        for (const item of upserts) {
          const isNew = !prev.some(x => x.id === item.id);
          if (isNew) {
            await apiJson('/api/public/sync', { method: 'POST', body: { key: 'vendor', item } });
          } else if (currentMemberId && item.ownerId === currentMemberId) {
            await apiJson('/api/member/sync', { method: 'POST', body: { key: 'vendor-update', payload: item } });
          }
        }
        return;
      }

      if (key === 'enquiries') {
        const prev = Array.isArray(prevVal) ? prevVal : [];
        const { upserts } = diffByKey(prev, nextVal, 'id');
        for (const item of upserts) {
          const isNew = !prev.some(x => x.id === item.id);
          if (isNew) {
            await apiJson('/api/public/sync', { method: 'POST', body: { key: 'enquiry', item } });
          } else if (currentMemberId) {
            await apiJson('/api/member/sync', { method: 'POST', body: { key: 'enquiry-reply', payload: { id: item.id } } });
          }
        }
        return;
      }

      if (key === 'biodatas') {
        const { upserts, deletes } = diffByKey(prevVal, nextVal, 'id');
        for (const item of upserts) {
          await apiJson('/api/public/sync', { method: 'POST', body: { key: 'biodata', item } });
        }
        if (currentMemberId && deletes.length) {
          for (const id of deletes) {
            await apiJson('/api/member/sync', { method: 'POST', body: { key: 'biodata-delete', payload: { id } } });
          }
        }
        return;
      }

      if (key === 'reports') {
        const prev = Array.isArray(prevVal) ? prevVal : [];
        const { upserts } = diffByKey(prev, nextVal, 'id');
        for (const item of upserts) {
          if (!prev.some(x => x.id === item.id)) {
            await apiJson('/api/public/sync', { method: 'POST', body: { key: 'report', item } });
          }
        }
        return;
      }

      if (key === 'users') {
        const uid = currentMemberId || (S.session && S.session());
        if (uid) {
          currentMemberId = uid;
          const me = (Array.isArray(nextVal) ? nextVal : []).find(u => u.id === uid);
          if (me) {
            await apiJson('/api/member/sync', { method: 'POST', body: { key: 'profile', payload: me } });
          }
        }
        return { ok: true };
      }

      if (key === 'requests' && currentMemberId) {
        const diff = diffByKey(prevVal, nextVal, 'id');
        if (diff.upserts.length || diff.deletes.length) {
          await apiJson('/api/member/sync', { method: 'POST', body: { key: 'requests', payload: diff } });
        }
        return;
      }

      if ((key === 'shortlist' || key === 'blocked' || key === 'skipped') && currentMemberId) {
        const prevSet = new Set(Array.isArray(prevVal) ? prevVal : []);
        const nextSet = new Set(Array.isArray(nextVal) ? nextVal : []);
        const added = [...nextSet].filter(id => !prevSet.has(id));
        const removed = [...prevSet].filter(id => !nextSet.has(id));
        if (added.length || removed.length) {
          await apiJson('/api/member/sync', { method: 'POST', body: { key, payload: { added, removed } } });
        }
        return;
      }

      if (currentMemberId && key === 'notif_read_' + currentMemberId) {
        const prevObj = prevVal && typeof prevVal === 'object' ? prevVal : {};
        const nextObj = nextVal && typeof nextVal === 'object' ? nextVal : {};
        const ids = Object.keys(nextObj).filter(id => nextObj[id] && !prevObj[id]);
        if (ids.length) {
          await apiJson('/api/member/sync', { method: 'POST', body: { key: 'notif-reads', payload: { ids } } });
        }
        return;
      }

      if (key === 'chats') {
        const uid = currentMemberId || S.session();
        if (!uid) return { ok: true };
        const prev = Array.isArray(prevVal) ? prevVal : [];
        const next = Array.isArray(nextVal) ? nextVal : [];
        for (const c of next) {
          const old = prev.find(x => x.pid === c.pid);
          const oldLen = old && Array.isArray(old.msgs) ? old.msgs.length : 0;
          const newMsgs = (c.msgs || []).slice(oldLen);
          for (const m of newMsgs) {
            if (m.from === 'me' && !m.id && !m.pending) {
              await apiJson('/api/member/sync', {
                method: 'POST',
                body: { key: 'chat', payload: { pid: c.pid, text: m.text } },
              });
            }
          }
        }
      }
      return { ok: true };
    } catch (err) {
      console.error('Supabase sync error for "' + key + '":', err);
      if (HS.toast && key !== 'actlog') {
        HS.toast('Sync error: ' + (err.message || 'Could not save to Supabase'), 'error');
      }
      return { ok: false, error: err.message || 'Could not save to Supabase' };
    } finally {
      pendingWrites.delete(writeTag);
    }
  }

  /* ---------- Direct Real-Time Chat Message Sender ---------- */
  async function sendMessage(pid, text) {
    if (!enabled) return { ok: true };
    const clean = String(text || '').trim();
    if (!pid || !clean) return { ok: false, error: 'Message cannot be empty.' };
    const tag = 'chat:' + Date.now() + ':' + Math.random().toString(36).slice(2, 6);
    pendingWrites.add(tag);
    try {
      const res = await apiJson('/api/member/sync', {
        method: 'POST',
        body: { key: 'chat', payload: { pid, text: clean } },
      });
      return {
        ok: true,
        convId: res && res.convId ? res.convId : null,
        message: res && res.message ? res.message : null,
        used: res && typeof res.used === 'number' ? res.used : null,
      };
    } catch (err) {
      return {
        ok: false,
        status: err && err.status ? err.status : 0,
        error: (err && err.message) || 'Could not send message. Please try again.',
      };
    } finally {
      pendingWrites.delete(tag);
    }
  }

  /* ---------- Supabase Storage Image Upload (via Server /api/upload) ---------- */
  function isImageFile(file) {
    if (!file) return false;
    const t = String(file.type || '').toLowerCase();
    if (/^image\//.test(t)) return true;
    if (!t || t === 'application/octet-stream') {
      return /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(String(file.name || ''));
    }
    return false;
  }

  function canvasToDataUrl(file, maxDim, opts) {
    const o = opts || {};
    return new Promise((resolve, reject) => {
      if (!isImageFile(file)) return reject(new Error('Please choose a valid image file (JPG, PNG, or WebP)'));
      const fr = new FileReader();
      fr.onerror = () => reject(new Error('Could not read image file'));
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Could not decode this image. Please try a JPG or PNG photo.'));
        img.onload = () => {
          const maxSide = Math.max(img.width || 1, img.height || 1);
          const k = Math.min(1, (maxDim || 1200) / maxSide);
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * k));
          c.height = Math.max(1, Math.round(img.height * k));
          const ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          const wantAlpha = Boolean(o.preserveAlpha) && !o.forceJpeg;
          if (!wantAlpha) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, c.width, c.height);
          }
          ctx.drawImage(img, 0, 0, c.width, c.height);
          if (wantAlpha) {
            resolve(c.toDataURL('image/png'));
            return;
          }
          if (o.forceJpeg) {
            const maxBytes = Number(o.maxBytes) || 260000;
            const qualities = [0.84, 0.76, 0.68, 0.60, 0.50];
            let bestJpg = c.toDataURL('image/jpeg', qualities[0]);
            for (let qi = 0; qi < qualities.length; qi++) {
              const cand = c.toDataURL('image/jpeg', qualities[qi]);
              bestJpg = cand;
              const comma = cand.indexOf(',');
              const approxBytes = comma >= 0 ? Math.ceil((cand.length - comma - 1) * 0.75) : cand.length;
              if (approxBytes <= maxBytes) break;
            }
            resolve(bestJpg);
            return;
          }
          const jpg = c.toDataURL('image/jpeg', 0.82);
          let best = jpg;
          try {
            const webp = c.toDataURL('image/webp', 0.82);
            if (webp.indexOf('data:image/webp') === 0 && webp.length < jpg.length) best = webp;
          } catch (e) { }
          resolve(best);
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  async function deleteChat(convId, pid) {
    if (!enabled) return { ok: true };
    const tag = 'chatdel:' + Date.now() + ':' + Math.random().toString(36).slice(2, 6);
    pendingWrites.add(tag);
    try {
      await apiJson('/api/member/sync', {
        method: 'POST',
        body: { key: 'chat-delete', payload: { convId: convId || null, pid: pid || null } },
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'Could not delete chat.' };
    } finally {
      pendingWrites.delete(tag);
    }
  }

  async function uploadDataUrl(dataUrl, bucket) {
    const uploadTag = 'upload:' + Date.now() + ':' + Math.random().toString(36).slice(2, 6);
    pendingWrites.add(uploadTag);
    try {
      const targetBucket = bucket || (isAdminMode ? 'site-assets' : 'avatars');
      const res = await apiJson('/api/upload', {
        method: 'POST',
        body: { bucket: targetBucket, dataUrl },
      });
      if (!res || !res.url || !/^https?:\/\//i.test(res.url)) {
        throw new Error('Cloudflare R2 upload failed without a valid cloud URL');
      }
      return res.url;
    } finally {
      pendingWrites.delete(uploadTag);
    }
  }

  async function uploadImage(file, maxDim, bucket, opts) {
    const uploadTag = 'upload:' + Date.now() + ':' + Math.random().toString(36).slice(2, 6);
    pendingWrites.add(uploadTag);
    try {
      const dataUrl = await canvasToDataUrl(file, maxDim, opts);
      const targetBucket = bucket || (isAdminMode ? 'site-assets' : 'avatars');
      const res = await apiJson('/api/upload', {
        method: 'POST',
        body: { bucket: targetBucket, dataUrl },
      });
      if (!res || !res.url || !/^https?:\/\//i.test(res.url)) {
        throw new Error('Cloudflare R2 upload failed without a valid cloud URL');
      }
      return res.url;
    } finally {
      pendingWrites.delete(uploadTag);
    }
  }

  /* ---------- Instant Real-Time Sync via Server-Sent Events (/api/events) ---------- */
  function instantScrollTo(y) {
    try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, y); }
  }

  function currentPublicRoute() {
    const h = (window.location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return (h.split('/')[0] || 'home').toLowerCase();
  }

  const NO_BG_RERENDER_ROUTES = {
    checkout: 1, biodata: 1, 'biodata-editor': 1, find: 1, messages: 1,
    login: 1, register: 1, 'forgot-password': 1, 'reset-password': 1,
    'vendor-register': 1, contact: 1, dashboard: 1, 'vendor-dashboard': 1,
    requests: 1, explore: 1, vendors: 1,
  };

  function isUserEditing() {
    if (HS._paymentBusy) return true;
    const el = document.activeElement;
    if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return true;
    if (document.querySelector('.modal-back.in, .pop-back.in, #drawer.in')) return true;
    const rzp = document.querySelector('.razorpay-container');
    if (rzp && rzp.style.display !== 'none') return true;
    return false;
  }

  function stableProfiles(list) {
    if (!Array.isArray(list)) return list;
    return list.map(p => {
      if (!p || typeof p !== 'object') return p;
      const copy = Object.assign({}, p);
      delete copy.lastActive;
      delete copy.joinedDays;
      return copy;
    });
  }

  function publicSnapshot() {
    const S = HS.Store;
    if (!S) return '';
    try {
      return JSON.stringify([
        S.get('settings'), S.get('homepage'), S.get('founder'), S.get('popup'), S.get('joined_popup'),
        S.get('categories'), S.get('plans'), S.get('ads'), S.get('vendors'), stableProfiles(S.get('profiles')),
        S.get('users'), S.get('member_order'), S.get('requests'), S.get('shortlist'), S.get('blocked'),
        S.get('chats'), S.get('biodatas'), S.get('broadcasts'), S.get('session')
      ]);
    } catch (e) {
      return String(Date.now());
    }
  }

  function adminSnapshot() {
    const S = HS.Store;
    if (!S) return '';
    try {
      const curKey = HS.AD && HS.AD.currentKey ? HS.AD.currentKey() : '';
      return JSON.stringify([
        S.get('settings'), S.get('homepage'), S.get('founder'), S.get('popup'), S.get('joined_popup'),
        S.get('categories'), S.get('plans'), S.get('ads'), S.get('vendors'), S.get('enquiries'),
        stableProfiles(S.get('profiles')), S.get('users'), S.get('biodatas'), S.get('leads'), S.get('subs'),
        S.get('payments'), S.get('reports'), S.get('notifications'), S.get('member_requests'),
        S.get('admin_conversations'),
        curKey === 'logs' ? S.get('actlog') : null,
      ]);
    } catch (e) {
      return String(Date.now());
    }
  }

  function scheduleLiveRefresh(delayMs) {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(async () => {
      if (pendingWrites.size > 0 || HS._paymentBusy) {
        scheduleLiveRefresh(450);
        return;
      }
      if (isAdminMode) {
        if ((adminAuthed || adminBearerToken) && HS.AD && HS.AD.isAuthed && HS.AD.isAuthed()) {
          // Do not bounce back the admin UI right after the admin's own write/toast log
          if (Date.now() - lastOwnAdminWriteTs < 2500) {
            if (HS.AD.refreshBadges) HS.AD.refreshBadges();
            return;
          }
          const before = adminSnapshot();
          const ok = await hydrateAdmin();
          if (!ok) return;
          if (HS.AD.refreshBadges) HS.AD.refreshBadges();
          const after = adminSnapshot();
          if (before === after) return;
          const onFormPage = HS.AD.isFormSection && HS.AD.isFormSection();
          if (!isUserEditing() && !onFormPage) {
            const y = window.scrollY;
            HS.AD.render({ preserveScroll: true });
            instantScrollTo(y);
          }
        }
      } else {
        const before = publicSnapshot();
        await hydratePublic();
        const after = publicSnapshot();
        if (before === after) return;
        if (HS.applyBranding) HS.applyBranding();
        if (HS.renderHeader) HS.renderHeader();
        const route = currentPublicRoute();
        if (!isUserEditing() && !NO_BG_RERENDER_ROUTES[route] && window.scrollY <= 4 && HS.render) {
          const y = window.scrollY;
          HS.render({ silent: true });
          instantScrollTo(y);
        }
        if (route === 'home' && !isUserEditing() && HS.homePopup) HS.homePopup();
      }
    }, typeof delayMs === 'number' ? delayMs : 220);
  }

  async function checkEventVersion() {
    if (!enabled || (!isAdminMode && document.hidden) || pendingWrites.size > 0 || HS._paymentBusy) return;
    if (isAdminMode && !adminAuthed && !adminBearerToken) return;
    try {
      const v = await apiJson('/api/events/version');
      const ts = Number(v && v.ts) || 0;
      if (isAdminMode && v && v.notif && v.notif.id && HS.AdminNotify && HS.AdminNotify.sync && adminNotifsInitialized) {
        HS.AdminNotify.sync([v.notif], false);
      }
      if (ts > 0 && lastSeenEventTs === 0) {
        lastSeenEventTs = ts;
        if (lastHydrateTs > 0 && ts > lastHydrateTs) {
          const sc = (v && v.scope) || 'all';
          if ((isAdminMode && (sc === 'admin' || sc === 'all')) || (!isAdminMode && (sc === 'public' || sc === 'all'))) {
            scheduleLiveRefresh(150);
          }
        }
        return;
      }
      if (ts > lastSeenEventTs) {
        lastSeenEventTs = ts;
        const sc = (v && v.scope) || 'all';
        if ((isAdminMode && (sc === 'admin' || sc === 'all')) || (!isAdminMode && (sc === 'public' || sc === 'all'))) {
          scheduleLiveRefresh(150);
        }
      }
    } catch (e) { }
  }

  function subscribeRealtime() {
    if (!enabled) return;
    if (eventSource) {
      try { eventSource.close(); } catch (e) { }
      eventSource = null;
    }
    if (versionPollTimer) {
      clearInterval(versionPollTimer);
      versionPollTimer = null;
    }
    if (typeof EventSource !== 'undefined') {
      try {
        const es = new EventSource(apiUrl('/api/events'));
        es.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data || '{}');
            if (!msg || msg.scope === 'connected' || msg.scope === 'init') return;
            const ts = Number(msg.ts) || 0;
            if (ts > 0) {
              if (lastSeenEventTs === 0) {
                lastSeenEventTs = ts;
                if (!(lastHydrateTs > 0 && ts > lastHydrateTs)) return;
              } else if (ts <= lastSeenEventTs) {
                return;
              } else {
                lastSeenEventTs = ts;
              }
            }
            if (isAdminMode && msg.notif && msg.notif.id && HS.AdminNotify && HS.AdminNotify.sync) {
              HS.AdminNotify.sync([msg.notif], false);
            }
            if (isAdminMode && (msg.scope === 'admin' || msg.scope === 'all')) {
              scheduleLiveRefresh();
            } else if (!isAdminMode && (msg.scope === 'public' || msg.scope === 'all')) {
              scheduleLiveRefresh();
            }
          } catch (e) { }
        };
        eventSource = es;
      } catch (e) { }
    }
    // Lightweight fallback poll (4s) ensures live sync & chat delivery even when hosting proxies buffer SSE
    checkEventVersion();
    versionPollTimer = setInterval(checkEventVersion, 4000);
  }

  async function refreshNow(force) {
    if (!enabled || pendingWrites.size > 0 || HS._paymentBusy) return false;
    if (!force && Date.now() - lastHydrateTs < 1500) return false;
    if (isAdminMode) {
      if (!adminAuthed && !adminBearerToken) return false;
      const before = adminSnapshot();
      const ok = await hydrateAdmin();
      if (ok && HS.AD && HS.AD.isAuthed && HS.AD.isAuthed()) {
        if (HS.AD.refreshBadges) HS.AD.refreshBadges();
        const after = adminSnapshot();
        if ((force || before !== after) && !isUserEditing()) {
          const y = window.scrollY;
          HS.AD.render({ preserveScroll: true });
          instantScrollTo(y);
        }
      }
      return ok;
    }
    await hydratePublic();
    lastHydrateTs = Date.now();
    return true;
  }

  /* ---------- Member Auth API (Supabase Auth + HttpOnly Cookie + In-Memory Bearer Fallback) ---------- */
  const auth = {
    async login(identifier, password) {
      if (!enabled) return null;
      const raw = String(identifier || '').trim();
      if (!raw || !password) {
        return { err: 'Please enter your email or mobile number and password.' };
      }
      pendingWrites.add('auth');
      try {
        const res = await apiJson('/api/auth/login', {
          method: 'POST',
          body: { identifier: raw, email: raw.toLowerCase(), password },
        });
        authEpoch += 1;
        memberBearerToken = res.token || null;
        currentMemberId = res.userId;
        HS.Store.setLocal('session', res.userId);
        // Hydrate member data directly (avoid parallel hydratePublic clobbering session)
        await hydrateMemberData(res.userId, null, true);
        if (!HS.Store.currentUser() && res.userId) {
          const fallback = {
            id: res.userId,
            name: (res.email || raw).split('@')[0] || 'Member',
            email: res.email || (raw.includes('@') ? raw.toLowerCase() : ''),
            plan: 'free',
            status: 'Active',
            profileLive: true,
            createdAt: Date.now(),
          };
          const us = HS.Store.get('users', []);
          if (!us.some(x => x.id === res.userId)) {
            us.unshift(fallback);
            HS.Store.setLocal('users', us);
          }
          HS.Store.setLocal('session', res.userId);
        }
        return { user: HS.Store.currentUser() || { id: res.userId, name: (res.email || raw).split('@')[0], email: res.email || '', plan: 'free' } };
      } catch (err) {
        return { err: err.message || 'Invalid email or password.' };
      } finally {
        pendingWrites.delete('auth');
      }
    },

    async register(d) {
      if (!enabled) return null;
      pendingWrites.add('auth');
      try {
        const res = await apiJson('/api/auth/register', {
          method: 'POST',
          body: d,
        });
        authEpoch += 1;
        memberBearerToken = res.token || null;
        currentMemberId = res.userId;
        HS.Store.setLocal('session', res.userId);
        await hydrateMemberData(res.userId, null, true);
        if (!HS.Store.currentUser() && res.userId) {
          const fallback = {
            id: res.userId,
            name: d.name || 'Member',
            email: d.email || '',
            mobile: d.mobile || '',
            gender: d.gender || 'F',
            dob: d.dob || '',
            city: d.city || '',
            religion: d.religion || '',
            caste: d.caste || 'Not specified',
            plan: 'free',
            status: 'Active',
            profileLive: true,
            createdAt: Date.now(),
          };
          const us = HS.Store.get('users', []);
          if (!us.some(x => x.id === res.userId)) {
            us.unshift(fallback);
            HS.Store.setLocal('users', us);
          }
          HS.Store.setLocal('session', res.userId);
        }
        return { user: HS.Store.currentUser() || { id: res.userId, name: d.name, email: d.email, plan: 'free' } };
      } catch (err) {
        return { err: err.message || 'Registration failed.' };
      } finally {
        pendingWrites.delete('auth');
      }
    },

    async logout() {
      if (!enabled) return;
      authEpoch += 1;
      try { await apiJson('/api/auth/logout', { method: 'POST' }); } catch (e) { }
      memberBearerToken = null;
      currentMemberId = null;
      HS.Store.setLocal('session', null);
      HS.Store.setLocal('requests', []);
      HS.Store.setLocal('shortlist', []);
      HS.Store.setLocal('blocked', []);
      HS.Store.setLocal('chats', []);
      HS.Store.setLocal('peer_profiles', []);
      HS.Store.setLocal('subs', []);
      HS.Store.setLocal('payments', []);
      HS.Store.setLocal('enquiries', []);
      hydratePublic().catch(() => {});
    },

    async resetPassword(email) {
      if (!enabled) return { err: 'Supabase is not configured.' };
      try {
        const res = await apiJson('/api/auth/reset-password', { method: 'POST', body: { email } });
        return { ok: true, message: (res && res.message) || 'Password reset link sent! Please check your inbox and spam folder.' };
      } catch (err) {
        return { err: err.message };
      }
    },

    getRecoveryState() {
      return pendingRecovery ? Object.assign({}, pendingRecovery) : null;
    },

    clearRecoveryState() {
      pendingRecovery = null;
    },

    async completePasswordReset(newPassword) {
      if (!enabled) return { err: 'Supabase is not configured.' };
      if (!pendingRecovery || (!pendingRecovery.accessToken && !pendingRecovery.tokenHash)) {
        return { err: 'This password reset link is missing or has expired. Please request a new one.' };
      }
      try {
        const res = await apiJson('/api/auth/complete-reset', {
          method: 'POST',
          body: {
            password: newPassword,
            accessToken: pendingRecovery.accessToken || '',
            tokenHash: pendingRecovery.tokenHash || '',
          },
        });
        pendingRecovery = null;
        memberBearerToken = null;
        currentMemberId = null;
        HS.Store.setLocal('session', null);
        return { ok: true, email: (res && res.email) || '' };
      } catch (err) {
        return { err: err.message || 'Could not update password. Please request a new reset link.' };
      }
    },

    async updatePassword(newPassword, currentPassword) {
      if (!enabled) return null;
      try {
        await apiJson('/api/auth/update-password', {
          method: 'POST',
          body: { password: newPassword, currentPassword: currentPassword || '' },
        });
        return { ok: true };
      } catch (err) {
        return { err: err.message };
      }
    },

    async deleteAccount() {
      if (!enabled) return { ok: true };
      try {
        await apiJson('/api/auth/delete-account', { method: 'DELETE' });
        memberBearerToken = null;
        currentMemberId = null;
        HS.Store.setLocal('session', null);
        HS.Store.setLocal('requests', []);
        HS.Store.setLocal('shortlist', []);
        HS.Store.setLocal('blocked', []);
        HS.Store.setLocal('blockedBy', []);
        HS.Store.setLocal('blockedByUsers', []);
        HS.Store.setLocal('skipped', []);
        HS.Store.setLocal('chats', []);
        HS.Store.setLocal('peer_profiles', []);
        HS.Store.setLocal('subs', []);
        HS.Store.setLocal('payments', []);
        HS.Store.setLocal('enquiries', []);
        HS.Store.setLocal('broadcasts', []);
        await hydratePublic();
        return { ok: true };
      } catch (err) {
        return { err: err.message || 'Could not delete account.' };
      }
    },
  };

  /* ---------- Capture Supabase Password Recovery Link (memory-only, scrubs URL bar) ---------- */
  function captureRecoveryFromUrl() {
    try {
      const searchParams = new URLSearchParams(window.location.search || '');
      const rawHash = (window.location.hash || '').replace(/^#/, '');
      const hashQueryStr = rawHash.indexOf('access_token=') >= 0 || rawHash.indexOf('error=') >= 0 || rawHash.indexOf('type=recovery') >= 0
        ? (rawHash.indexOf('#') >= 0 ? rawHash.slice(rawHash.lastIndexOf('#') + 1) : rawHash)
        : '';
      const hashParams = new URLSearchParams(hashQueryStr);

      const type = hashParams.get('type') || searchParams.get('type') || '';
      const accessToken = hashParams.get('access_token') || '';
      const tokenHash = searchParams.get('token_hash') || hashParams.get('token_hash') || '';
      const errCode = hashParams.get('error_code') || searchParams.get('error_code') || hashParams.get('error') || searchParams.get('error') || '';
      const errDesc = hashParams.get('error_description') || searchParams.get('error_description') || '';
      const isResetFlag = searchParams.get('reset') === '1';

      if ((type === 'recovery' && (accessToken || tokenHash)) || (isResetFlag && (accessToken || tokenHash))) {
        pendingRecovery = { accessToken, tokenHash, error: '' };
        try {
          window.history.replaceState(null, '', window.location.pathname + '#/reset-password');
        } catch (e) {
          window.location.hash = '#/reset-password';
        }
        return true;
      }

      if ((isResetFlag || type === 'recovery') && (errCode || errDesc)) {
        pendingRecovery = {
          accessToken: '',
          tokenHash: '',
          error: errDesc || 'This password reset link has expired or was already used. Please request a new one.',
        };
        try {
          window.history.replaceState(null, '', window.location.pathname + '#/reset-password');
        } catch (e) {
          window.location.hash = '#/reset-password';
        }
        return true;
      }
    } catch (e) { }
    return false;
  }

  /* ---------- Admin Session Bridge (in-memory Bearer token + HttpOnly cookie fallback) ---------- */
  async function setAdminSession(accessToken) {
    adminBearerToken = accessToken || null;
    adminAuthed = true;
    if (!enabled) return;
    await hydrateAdmin();
    subscribeRealtime();
  }

  async function clearAdminSession() {
    adminBearerToken = null;
    adminAuthed = false;
    if (eventSource) {
      try { eventSource.close(); } catch (e) { }
      eventSource = null;
    }
    if (versionPollTimer) {
      clearInterval(versionPollTimer);
      versionPollTimer = null;
    }
  }

  /* ---------- Atomic RPC Wrappers ---------- */
  const rpc = {
    adClick(adId) {
      if (!enabled || !adId) return;
      apiJson('/api/public/rpc/ad-click', { method: 'POST', body: { adId } }).catch(() => {});
    },
    vendorEvent(vendorId, ev) {
      if (!enabled || !vendorId) return;
      apiJson('/api/public/rpc/vendor-event', { method: 'POST', body: { vendorId, event: ev || 'view' } }).catch(() => {});
    },
    biodataDownload(bioId, meta) {
      if (!enabled || !bioId) return;
      const body = Object.assign({ bioId }, meta && typeof meta === 'object' ? meta : {});
      apiJson('/api/public/rpc/biodata-download', { method: 'POST', body }).catch(() => {});
    },
    async razorpayCreateOrder(planId, months) {
      if (!enabled) return { err: 'Payment service requires a live server connection.' };
      try {
        const data = await apiJson('/api/payments/razorpay/create-order', {
          method: 'POST',
          body: { planId, months },
        });
        return { data };
      } catch (err) {
        return { err: err.message || 'Could not create Razorpay order.' };
      }
    },
    async razorpayVerify(payload) {
      if (!enabled) return { err: 'Payment service requires a live server connection.' };
      try {
        const data = await apiJson('/api/payments/razorpay/verify', {
          method: 'POST',
          body: payload,
        });
        if (data && (data.status === 'Success' || data.status === 'Failed')) {
          await hydratePublic();
          if (currentMemberId) await hydrateMemberData(currentMemberId);
        }
        return { data };
      } catch (err) {
        return { err: err.message || 'Could not verify Razorpay payment.' };
      }
    },
    async razorpayRecheck(orderId) {
      if (!enabled) return { err: 'Payment service requires a live server connection.' };
      try {
        const data = await apiJson('/api/payments/razorpay/recheck', {
          method: 'POST',
          body: { orderId },
        });
        if (data && (data.status === 'Success' || data.status === 'Failed')) {
          await hydratePublic();
          if (currentMemberId) await hydrateMemberData(currentMemberId);
        }
        return { data };
      } catch (err) {
        return { err: err.message || 'Could not check payment status.' };
      }
    },
    async razorpayCreateSubscription(planId, months) {
      if (!enabled) return { err: 'AutoPay requires a live server connection.' };
      try {
        const data = await apiJson('/api/payments/razorpay/create-subscription', {
          method: 'POST',
          body: { planId, months },
        });
        return { data };
      } catch (err) {
        return { err: err.message || 'Could not start Razorpay AutoPay subscription.' };
      }
    },
    async razorpayVerifySubscription(payload) {
      if (!enabled) return { err: 'AutoPay requires a live server connection.' };
      try {
        const data = await apiJson('/api/payments/razorpay/verify-subscription', {
          method: 'POST',
          body: payload,
        });
        if (data && data.status === 'Success') {
          await hydratePublic();
          if (currentMemberId) await hydrateMemberData(currentMemberId);
        }
        return { data };
      } catch (err) {
        return { err: err.message || 'Could not verify Razorpay AutoPay subscription.' };
      }
    },
    async checkout(planId, months) {
      return this.razorpayCreateOrder(planId, months);
    },
    async cancelSubscription() {
      if (!enabled) return { ok: true };
      try {
        await apiJson('/api/member/sync', { method: 'POST', body: { key: 'subscription-cancel', payload: {} } });
        await hydratePublic();
        return { ok: true };
      } catch (err) {
        return { err: err.message || 'Could not cancel subscription.' };
      }
    },
  };

  /* ---------- Init ---------- */
  function init(opts) {
    if (initPromise) return initPromise;
    isAdminMode = Boolean(opts && opts.isAdmin);

    initPromise = (async () => {
      if (!isAdminMode) {
        captureRecoveryFromUrl();
        try {
          // Single parallel first-load pass: skip sequential /api/config pre-flight on public site
          enabled = true;
          serviceRoleConfigured = true;
          await hydratePublic();
          if (lastHydrateTs > 0) {
            subscribeRealtime();
            window.addEventListener('focus', () => {
              if (Date.now() - lastFocusSync < 2500) return;
              lastFocusSync = Date.now();
              checkEventVersion();
            });
            return { enabled, serviceRoleConfigured };
          }
        } catch (err) {
          enabled = false;
        }
      }
      try {
        const cfg = await apiJson('/api/config');
        serviceRoleConfigured = Boolean(cfg && cfg.serviceRoleConfigured);
        if (cfg) {
          razorpayState = {
            enabled: Boolean(cfg.razorpayEnabled),
            mode: String(cfg.razorpayMode || 'none'),
          };
        }
        if (cfg && cfg.supabaseEnabled) {
          enabled = true;
          if (!isAdminMode) {
            await hydratePublic();
            subscribeRealtime();
          }
          window.addEventListener('focus', () => {
            if (Date.now() - lastFocusSync < 2500) return;
            lastFocusSync = Date.now();
            checkEventVersion();
          });
        }
      } catch (err) {
        console.warn('Supabase config unavailable:', err);
      }
      return { enabled, serviceRoleConfigured };
    })();

    return initPromise;
  }

  HS.SB = {
    init,
    isEnabled: () => enabled,
    hasServiceRole: () => serviceRoleConfigured,
    razorpayConfig: () => Object.assign({}, razorpayState),
    captureRecoveryFromUrl,
    hydratePublic,
    hydrateMemberData,
    hydrateAdmin,
    refreshNow,
    syncKey,
    sendMessage,
    deleteChat,
    uploadImage,
    uploadDataUrl,
    setAdminSession,
    clearAdminSession,
    auth,
    rpc,
  };
})();
