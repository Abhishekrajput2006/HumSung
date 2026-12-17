/* HumSung – "Find your match" questionnaire (#/find).
   Mirrors the live humsung.org wizard: relation -> bride/groom -> name -> mobile -> caste/community -> location -> review -> thank-you.
   Submitting stores a match lead (visible in Admin > Match Requests). */
(function () {
  const S = HS.Store, $ = HS.$, esc = HS.esc, icon = HS.icon;
  const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'];
  const ABROAD = 'Outside India';
  const T = {
    en: {
      title: 'Find your match', step: (n, t) => 'Step ' + n + ' of ' + t, review: 'Review', back: 'Back', next: 'Continue', submit: 'Submit', submitting: 'Submitting…', edit: 'Edit',
      req: 'Please fill this in to continue.', bad: 'Please enter a valid 10-digit mobile number.', fail: 'Something went wrong. Please try again.',
      relQ: 'Who are you looking for a match for?', relH: "Answer a few quick questions and we'll help you find suitable matches.",
      rel: [['self', '🙋', 'Myself'], ['son', '👦', 'My son'], ['daughter', '👧', 'My daughter'], ['brother', '👨', 'My brother'], ['sister', '👩', 'My sister'], ['relative', '👪', 'Relative / friend']],
      lookQ: 'Looking for a bride or a groom?', look: [['bride', '👰', 'Bride'], ['groom', '🤵', 'Groom']],
      nameQ: { self: "What's your full name?", son: "What's your son's name?", daughter: "What's your daughter's name?", brother: "What's your brother's name?", sister: "What's your sister's name?", relative: 'Name of the person looking for a match' }, namePh: 'Full name',
      phoneQ: 'Your mobile number', phoneH: "We'll contact you on this number by call or WhatsApp. It's never shown publicly.", phonePh: '10-digit mobile number',
      casteQ: 'Caste / community', casteH: 'This helps us suggest the right matches.', castePh: 'e.g. Brahmin, Rajput, Baniya',
      locQ: 'Where do you live?', state: 'State', statePh: 'Select state', dist: 'District / city', distPh: 'e.g. Jaipur', district: 'District', districtPh: 'Select district', abroad: 'City and country', abroadPh: 'e.g. Dubai, UAE', abroadOpt: 'Outside India',
      revQ: 'Check your details', revH: 'Make sure everything is correct before you submit.', rows: ['For', 'Looking for', 'Name', 'Mobile', 'Caste', 'Location'],
      consent: 'By submitting, you agree that HumSung may contact you on this number about matches.',
      okT: "Thank you! We've got your details.", okB: p => 'Our team will contact you on ' + p + ' soon with suitable matches.', tip: 'Tip: a good biodata helps families say yes faster.', bio: 'Make your free biodata', home: 'Back to home', acct: 'Create a free account'
    },
    hi: {
      title: 'अपना रिश्ता खोजें', step: (n, t) => 'स्टेप ' + n + ' / ' + t, review: 'जांचें', back: 'पीछे', next: 'आगे', submit: 'सबमिट करें', submitting: 'सबमिट हो रहा है…', edit: 'बदलें',
      req: 'आगे बढ़ने के लिए यह भरें।', bad: 'कृपया सही 10 अंकों का मोबाइल नंबर डालें।', fail: 'कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।',
      relQ: 'आप किसके लिए रिश्ता ढूंढ रहे हैं?', relH: 'कुछ आसान सवालों के जवाब दें, हम उपयुक्त रिश्ते खोजने में मदद करेंगे।',
      rel: [['self', '🙋', 'अपने लिए'], ['son', '👦', 'बेटे के लिए'], ['daughter', '👧', 'बेटी के लिए'], ['brother', '👨', 'भाई के लिए'], ['sister', '👩', 'बहन के लिए'], ['relative', '👪', 'रिश्तेदार / मित्र']],
      lookQ: 'आपको वधू चाहिए या वर?', look: [['bride', '👰', 'वधू (दुल्हन)'], ['groom', '🤵', 'वर (दूल्हा)']],
      nameQ: { self: 'आपका पूरा नाम क्या है?', son: 'आपके बेटे का नाम क्या है?', daughter: 'आपकी बेटी का नाम क्या है?', brother: 'आपके भाई का नाम क्या है?', sister: 'आपकी बहन का नाम क्या है?', relative: 'रिश्ता ढूंढ रहे व्यक्ति का नाम' }, namePh: 'पूरा नाम',
      phoneQ: 'आपका मोबाइल नंबर', phoneH: 'हम इसी नंबर पर कॉल या WhatsApp से संपर्क करेंगे। यह कभी सार्वजनिक नहीं दिखेगा।', phonePh: '10 अंकों का मोबाइल नंबर',
      casteQ: 'जाति / समुदाय', casteH: 'इससे हमें सही रिश्ते सुझाने में मदद मिलती है।', castePh: 'जैसे ब्राह्मण, राजपूत, बनिया',
      locQ: 'आप कहाँ रहते हैं?', state: 'राज्य', statePh: 'राज्य चुनें', dist: 'जिला / शहर', distPh: 'जैसे जयपुर', district: 'जिला', districtPh: 'जिला चुनें', abroad: 'शहर और देश', abroadPh: 'जैसे दुबई, UAE', abroadOpt: 'भारत से बाहर',
      revQ: 'अपनी जानकारी जांचें', revH: 'सबमिट करने से पहले सब कुछ सही है, यह देख लें।', rows: ['किसके लिए', 'चाहिए', 'नाम', 'मोबाइल', 'जाति', 'स्थान'],
      consent: 'सबमिट करके आप सहमत हैं कि HumSung रिश्तों के बारे में इस नंबर पर आपसे संपर्क कर सकता है।',
      okT: 'धन्यवाद! आपकी जानकारी हमें मिल गई है।', okB: p => 'हमारी टीम जल्द ही ' + p + ' पर उपयुक्त रिश्तों के साथ आपसे संपर्क करेगी।', tip: 'सुझाव: अच्छा बायोडाटा परिवारों को जल्दी हाँ कहने में मदद करता है।', bio: 'अपना मुफ़्त बायोडाटा बनाएँ', home: 'होम पर जाएँ', acct: 'मुफ़्त खाता बनाएँ'
    }
  };
  let A = {}, step = 1, done = null; const TOTAL = 6;
  const lang = () => (HS.uiLang && HS.uiLang() === 'hi' ? 'hi' : 'en');
  HS.route('find', () => ({
    html: '<section class="find-page"><div class="find-wrap" id="fw" aria-live="polite"></div></section>',
    mount(v) {
      const root = $('#fw', v);
      const L = () => T[lang()];
      const label = k => { const x = L()[k === 'rel' ? 'rel' : 'look'].find(o => o[0] === A[k === 'rel' ? 'rel' : 'looking']); return x ? x[1] + ' ' + x[2] : ''; };
      const locText = () => (A.state === ABROAD ? A.place : [A.place, A.state].filter(Boolean).join(', '));
      function shell(inner, n, head) {
        const t = L(), pct = Math.round(Math.min(n, TOTAL) / TOTAL * 100);
        return '<div class="fd-top"><button type="button" class="fd-back" id="fd-b" aria-label="' + t.back + '"' + (n <= 1 && head !== 'rev' ? ' disabled' : '') + '>' + icon('left', 20) + '</button><div class="fd-prog"><div class="fd-pl"><span class="fd-pt">' + icon('heart', 15) + ' ' + t.title + '</span><span>' + (head === 'rev' ? t.review : t.step(n, TOTAL)) + '</span></div><div class="fd-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div></div></div>' + inner;
      }
      function foot(label, id) { return '<div class="fd-foot"><button type="button" class="btn btn-primary btn-lg btn-block" id="' + (id || 'fd-n') + '">' + label + '</button></div>'; }
      const cards = (list, key) => '<div class="fd-cards">' + list.map(o => '<button type="button" class="fd-card' + (A[key] === o[0] ? ' on' : '') + '" data-v="' + o[0] + '" aria-pressed="' + (A[key] === o[0]) + '"><span class="fd-em" aria-hidden="true">' + o[1] + '</span>' + esc(o[2]) + '</button>').join('') + '</div>';
      const err = m => '<p class="fd-err" id="fd-e" role="alert">' + esc(m || '') + '</p>';
      function render() {
        const t = L();
        if (done) return renderDone();
        if (step === 7) return renderReview();
        let body = '';
        if (step === 1) body = '<h1 class="fd-q">' + t.relQ + '</h1><p class="fd-h">' + t.relH + '</p>' + cards(t.rel, 'rel') + err();
        if (step === 2) body = '<h1 class="fd-q">' + t.lookQ + '</h1>' + cards(t.look, 'looking') + err();
        if (step === 3) body = '<h1 class="fd-q">' + t.nameQ[A.rel || 'self'] + '</h1><label class="field fd-f"><input id="fd-i" name="name" autocomplete="name" maxlength="80" placeholder="' + t.namePh + '" value="' + esc(A.name || '') + '"></label>' + err();
        if (step === 4) body = '<h1 class="fd-q">' + t.phoneQ + '</h1><p class="fd-h">' + t.phoneH + '</p><label class="field fd-f"><input id="fd-i" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="' + t.phonePh + '" value="' + esc(A.phone || '') + '"></label>' + err();
        if (step === 5) body = '<h1 class="fd-q">' + t.casteQ + '</h1><p class="fd-h">' + t.casteH + '</p><label class="field fd-f"><input id="fd-i" name="caste" maxlength="60" placeholder="' + t.castePh + '" value="' + esc(A.caste || '') + '"></label>' + err();
        if (step === 6) {
          const st = A.state || '', ab = st === ABROAD, bh = st === 'Bihar';
          body = '<h1 class="fd-q">' + t.locQ + '</h1><label class="field fd-f"><span>' + t.state + '</span><select id="fd-s" name="state"><option value="">' + t.statePh + '</option>' + STATES.map(s => '<option' + (s === st ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '<option value="' + ABROAD + '"' + (ab ? ' selected' : '') + '>' + t.abroadOpt + '</option></select></label>' +
            (st ? (bh ? '<label class="field fd-f"><span>' + t.district + '</span><select id="fd-i" name="place"><option value="">' + t.districtPh + '</option>' + HS.Lists.bihar.map(d => '<option' + (d === A.place ? ' selected' : '') + '>' + esc(d) + '</option>').join('') + '</select></label>'
              : '<label class="field fd-f"><span>' + (ab ? t.abroad : t.dist) + '</span><input id="fd-i" name="place" maxlength="80" placeholder="' + (ab ? t.abroadPh : t.distPh) + '" value="' + esc(A.place || '') + '"></label>') : '') + err();
        }
        root.innerHTML = shell(body, step) + (step === 1 || step === 2 ? foot(t.next) : foot(t.next));
        const i = $('#fd-i', root); if (i && step !== 6) { try { i.focus({ preventScroll: true }); } catch (e) { } }
        bind();
      }
      function bind() {
        const t = L(), e = $('#fd-e', root), show = m => { if (e) e.textContent = m; const i = $('#fd-i', root); if (i) i.classList.toggle('bad', !!m); };
        $('#fd-b', root).onclick = () => { if (step === 7) { step = 6; render(); } else if (step > 1) { capture(); step--; render(); } };
        root.querySelectorAll('.fd-card').forEach(b => b.onclick = () => {
          A[step === 1 ? 'rel' : 'looking'] = b.dataset.v; root.querySelectorAll('.fd-card').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); show('');
          setTimeout(() => { if (root.isConnected && (step === 1 || step === 2)) { step++; render(); } }, 260);
        });
        const s = $('#fd-s', root); if (s) s.onchange = () => { A.state = s.value; A.place = ''; render(); };
        const i = $('#fd-i', root); if (i) i.oninput = () => { show(''); if (step === 4) i.value = i.value.replace(/[^\d+\s-]/g, ''); };
        const go = () => { if (validate(show)) { capture(); step = step >= 6 ? 7 : step + 1; render(); } };
        $('#fd-n', root).onclick = go; if (i) i.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } };
        function validate(sh) {
          if (step === 1 && !A.rel || step === 2 && !A.looking) { sh(t.req); return false; }
          const val = i ? i.value.trim() : '';
          if (step === 3 && !val || step === 5 && !val) { sh(t.req); return false; }
          if (step === 4) { const d = val.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); if (!val) { sh(t.req); return false; } if (!/^[6-9]\d{9}$/.test(d)) { sh(t.bad); return false; } }
          if (step === 6) { if (!A.state || !(i && i.value.trim())) { sh(t.req); return false; } }
          return true;
        }
      }
      function capture() {
        const i = $('#fd-i', root); if (!i) return; let v = i.value.trim();
        if (step === 3) A.name = v; if (step === 4) A.phone = v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''); if (step === 5) A.caste = v; if (step === 6) A.place = v;
      }
      function renderReview() {
        const t = L(), vals = [label('rel'), label('looking'), A.name, A.phone, A.caste, locText()], jump = [1, 2, 3, 4, 5, 6];
        root.innerHTML = shell('<h1 class="fd-q">' + t.revQ + '</h1><p class="fd-h">' + t.revH + '</p><dl class="fd-rev">' + t.rows.map((r, k) => '<div><dt>' + r + '</dt><dd>' + esc(vals[k]) + '</dd><button type="button" class="fd-edit" data-j="' + jump[k] + '" aria-label="' + t.edit + ' ' + r + '">' + t.edit + '</button></div>').join('') + '</dl><p class="fd-h fd-cons">' + t.consent + '</p>' + err() + foot(t.submit, 'fd-s2'), 6, 'rev');
        $('#fd-b', root).onclick = () => { step = 6; render(); };
        root.querySelectorAll('.fd-edit').forEach(b => b.onclick = () => { step = +b.dataset.j; render(); });
        $('#fd-s2', root).onclick = async ev => {
          const btn = ev.currentTarget; btn.disabled = true; btn.textContent = t.submitting;
          try {
            const leads = S.get('leads', []).slice(), prev = S.get('leads', []).slice(), id = 'L' + String(Date.now()).slice(-7);
            const rec = { id, name: A.name, looking: A.looking, forWhom: A.rel, caste: A.caste, state: A.state || '', place: locText(), language: lang() === 'hi' ? 'Hindi' : 'English', phone: '+91 ' + A.phone.slice(0, 5) + ' ' + A.phone.slice(5), status: 'new', note: '', createdAt: Date.now(), source: 'find-match' };
            leads.unshift(rec);
            S.setLocal('leads', leads);
            if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled()) {
              await HS.SB.syncKey('leads', leads, prev);
            }
            done = { phone: '+91 ' + A.phone.slice(0, 5) + ' ' + A.phone.slice(5) }; A = {}; step = 1; render();
          } catch (e) { btn.disabled = false; btn.textContent = t.submit; $('#fd-e', root).textContent = t.fail; }
        };
      }
      function renderDone() {
        const t = L(); root.innerHTML = '<div class="fd-ok"><div class="fd-okic">' + icon('checkc', 34) + '</div><h1 class="fd-q">' + t.okT + '</h1><p class="fd-h">' + esc(t.okB(done.phone)) + '</p><p class="fd-tip">' + t.tip + '</p><div class="fd-okb"><a class="btn btn-primary btn-lg" href="#/biodata">' + t.bio + '</a><a class="btn btn-ghost btn-lg" href="#/register">' + t.acct + '</a><a class="btn btn-ghost btn-lg" href="#/">' + t.home + '</a></div></div>';
        done = null;
      }
      render();
      document.addEventListener('hs:lang', () => { if (root.isConnected) render(); });
    }
  }));
})();
