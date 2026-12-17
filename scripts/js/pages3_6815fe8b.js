/* HumSung – Biodata maker + Vendor marketplace */
(function () {
  const { $, $$, esc, icon, opts } = { $: HS.$, $$: HS.$$, esc: HS.esc, icon: HS.icon, opts: HS.opts };
  const S = HS.Store, A = HS.Art, C = HS.C, L = HS.Lists;

  /* ============ BIODATA MAKER ============ */
  const BF = ['name', 'mobile', 'downloadMobile', 'dob', 'gender', 'height', 'religion', 'caste', 'location', 'marital', 'education', 'eduStatus', 'passingYear', 'occupation', 'income', 'father', 'mother', 'siblings', 'family', 'about', 'pref', 'workLocation', 'hobbies', 'weight', 'complexion', 'birthTime', 'birthPlace', 'gotra', 'rashi', 'diet', 'languages', 'email', 'fatherOcc', 'motherOcc', 'native', 'address', 'subcaste', 'motherTongue', 'nationality', 'qualification', 'company', 'brothers', 'brothersMarried', 'sisters', 'sistersMarried', 'familyType', 'blessing', 'heading'];
  const NOPH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="300"><rect width="240" height="300" rx="14" fill="#faf6f2" stroke="#c9a24b" stroke-width="3" stroke-dasharray="10 8"/><text x="120" y="158" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#8a7a80">Upload</text><text x="120" y="186" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#8a7a80">Photograph</text></svg>');
  HS.Bio.NOPH = NOPH;
  HS.route('biodata', (a, q) => {
    if (q.fresh) S.set('bio_draft', null);
    const u = HS.user(); let draft = S.get('bio_draft', null);
    if (draft && (draft.v === 5 || draft.v === 6 || draft.v === 7)) { draft = { v: 8, data: draft.data || {}, lang: draft.lang || 'en', tpl: draft.tpl || 'Traditional', id: draft.id || null, layout: null }; }
    else if (draft && draft.v !== 8) draft = null;
    const edit = q.edit && S.get('biodatas', []).find(b => b.id === q.edit);
    if (edit) draft = { data: Object.assign({}, edit.data), lang: edit.lang.toLowerCase().startsWith('h') ? 'hi' : 'en', tpl: HS.Bio.canon(edit.template), id: edit.id, photo: edit.data.photo, layout: edit.layout || null };
    if (!draft) {
      draft = { data: {}, lang: 'en', tpl: 'Traditional', id: null, layout: null };
    }
    draft.tpl = HS.Bio.canon(draft.tpl); if (HS.Bio.isHindiTpl(draft.tpl)) draft.lang = 'hi';
    const d = draft.data, F = HS.field, LY = () => draft.layout || null;
    if (d.marital && /^never married$/i.test(d.marital)) d.marital = 'Unmarried';
    const sec = (ic, title, body, shut) => '<div class="bio-sec ' + (shut ? 'shut' : '') + '"><h4 data-sec>' + icon(ic, 18) + title + icon('down', 16) + '</h4><div class="bs-b"><div class="form-grid">' + body + '</div></div></div>';
    const html = C.head('Biodata maker', 'Create a beautiful marriage biodata – free, in English or Hindi, with instant PDF download.', '<a href="#/">Home</a> / Biodata maker') + '<section class="section" style="padding-top:22px"><div class="container"><ol class="stepper" id="stp">' + [['Enter details', 'edit'], ['Upload photo', 'camera'], ['Select template', 'file'], ['Preview & download', 'download']].map((x, i) => '<li><button type="button" data-s="' + (i + 1) + '"><span class="sn">' + (i + 1) + '</span><span class="sl">' + x[0] + '</span></button></li>').join('') + '</ol><div class="seg mtabs" id="mt"><button class="on" data-m="form">Edit details</button><button data-m="prev">Live preview</button></div><div class="bio-maker m-form" id="bm"><form class="frm" id="bf" novalidate>' +
      '<div class="card pad mb"><div class="row between wrap gap"><div class="row gap-s wrap"><b>Biodata language</b><div class="seg" id="lang"><button type="button" data-l="en" class="' + (draft.lang === 'en' ? 'on' : '') + '">English</button><button type="button" data-l="hi" class="' + (draft.lang === 'hi' ? 'on' : '') + ' hi">हिंदी</button></div></div><button type="button" class="btn btn-ghost btn-sm" id="b-fresh" title="Clear all entered details, the photograph and any customization">' + icon('refresh', 14) + 'Start fresh biodata</button></div>' + (Object.keys(d).some(k => d[k]) ? '<p class="tiny muted mt-s">Continuing your saved biodata.</p>' : '') + '</div>' +
      '<div class="bs" data-step="1"><div id="symcard"></div><div id="s1"></div></div>' +
      '<div class="bs" data-step="2"><div class="card pad"><h3 class="bs-h">' + icon('camera', 20) + 'Upload your photograph</h3><p class="small muted mb">Add a clear photo, crop it, and choose how it is framed. Without a photo the biodata only shows a neutral “Upload Photograph” box.</p><div class="photo-step"><div class="ph-stage" id="ph-stage"></div><div class="ph-ctl"><div class="row gap-s wrap"><label class="btn btn-primary btn-sm" for="ph-file">' + icon('upload', 15) + '<span id="ph-up-l">Upload photo</span></label><input type="file" id="ph-file" accept="image/*" class="hide"><button type="button" class="btn btn-ghost btn-sm" id="ph-crop">' + icon('edit', 15) + 'Crop &amp; adjust</button><button type="button" class="btn btn-ghost btn-sm" id="ph-rm">' + icon('trash', 15) + 'Remove photo</button></div><div class="mt"><b class="small">Photo frame</b><div class="seg mt-s" id="ph-frame"><button type="button" data-f="">Template default</button><button type="button" data-f="square">Square</button><button type="button" data-f="circle">Circular</button></div></div></div></div></div></div>' +
      '<div class="bs" data-step="3"><div class="card pad"><h3 class="bs-h">' + icon('file', 20) + 'Choose a template</h3><div class="tcats" id="tcats">' + ['All', 'Traditional', 'Modern', 'Elegant', 'Premium', 'Community', 'Hindi', 'Regional'].map(c => '<button type="button" data-c="' + c + '"' + (c === 'All' ? ' class="on"' : '') + '>' + c + '</button>').join('') + '</div><p class="tiny muted">Tap a card to select it, or preview it full-size before downloading. Every template adapts to any community – no religion or caste is assumed.</p><div class="tgal" id="tpls"></div></div></div>' +
      '<div class="bs" data-step="4"><div class="card pad"><h3 class="bs-h">' + icon('checkc', 20) + 'Preview &amp; download</h3><p class="small muted mb">This is exactly what your PDF will look like. Happy with it? Download, or fine-tune fields and sections first.</p><ul class="fin-sum" id="fin-sum"></ul><div class="row gap wrap mt"><button type="button" class="btn btn-primary" id="b-pdf2">' + icon('download', 17) + 'Download PDF</button><button type="button" class="btn btn-ghost" id="b-save2">' + icon('check', 17) + 'Save biodata</button><button type="button" class="btn btn-gold" id="b-cust2">' + icon('edit', 17) + 'Customize fields &amp; layout</button></div></div></div>' +
      '<div class="step-nav"><button type="button" class="btn btn-ghost" id="s-back">' + icon('left', 16) + 'Back</button><span class="tiny muted" id="s-ct"></span><button type="button" class="btn btn-primary" id="s-next">Next' + icon('right', 16) + '</button></div>' +
      '</form><aside class="prev"><div class="row between wrap gap mb"><h3 style="font-size:18px">Live preview</h3><span class="badge gray" id="lang-b">English</span></div><div class="paper-wrap bio-edit" id="pw"><div class="paper-fit" id="pf"></div></div><div class="row between gap-s wrap mt-s"><span class="tiny muted">' + icon('edit', 12) + ' Click any field or heading on the preview to rename, move or remove it.</span><button type="button" class="btn btn-ghost btn-sm" id="lay-reset" hidden>' + icon('refresh', 13) + 'Reset layout</button></div><div class="row gap wrap mt"><button class="btn btn-primary grow" id="b-pdf">' + icon('download', 17) + 'Download PDF</button><button class="btn btn-ghost grow" id="b-save">' + icon('check', 17) + 'Save biodata</button></div><button class="btn btn-gold btn-block mt" id="b-cust">' + icon('edit', 17) + 'Customize fields &amp; layout</button><div id="b-next"></div></aside></div></div></section>';
    return {
      html,
      mount(v) {
        const f = $('#bf', v), pf = $('#pf', v), pw = $('#pw', v); let tplCat = 'All';
        const read = () => { const o = HS.formData(f); BF.forEach(k => { if (f.elements[k]) d[k] = o[k] || ''; }); };
        const draw = () => { pf.innerHTML = HS.bioHTML(d, draft.lang, draft.tpl, false, LY(), true); reselect(); const rb = $('#lay-reset', v); if (rb) rb.hidden = !draft.layout; $('#lang-b', v).textContent = draft.lang === 'hi' ? 'हिंदी' : 'English'; HS.fitPaper(pw); if (!edit) S.set('bio_draft', { v: 8, data: d, lang: draft.lang, tpl: draft.tpl, id: draft.id, layout: draft.layout }); };
        /* ---- click-to-edit on the live preview: rename / move / remove any field or section ---- */
        const prevCol = pw.closest('.prev'); let sel = null, bar = null;
        const lay = () => HS.Bio.normalize(draft.layout, draft.tpl);
        const commit = L => { read(); draft.layout = L; draw(); renderForm(); };
        function reselect() {
          if (!sel) return hideBar(); const el = sel.t === 'f' ? pf.querySelector('[data-r="' + sel.sid + ':' + sel.ix + '"]') : pf.querySelector('[data-sx="' + sel.sid + '"]');
          if (!el) return hideBar(); el.classList.add('fx-sel'); showBar(el);
        }
        function hideBar() { if (bar) { bar.remove(); bar = null; } }
        function showBar(el) {
          const L = lay(), si = L.sections.findIndex(x => x.id === sel.sid); if (si < 0) return hideBar(); const sc = L.sections[si], isF = sel.t === 'f', f = isF ? sc.fields[sel.ix] : null; if (isF && !f) return hideBar();
          const name = isF ? HS.Bio.labelOf(f, draft.lang) : HS.Bio.secTitle(sc, draft.lang);
          if (!bar) { bar = document.createElement('div'); bar.className = 'fx-bar'; prevCol.appendChild(bar); }
          bar.innerHTML = '<span class="fx-n" title="' + esc(name) + '">' + esc(name) + '</span><button type="button" data-a="e" title="Rename" aria-label="Rename">' + icon('edit', 15) + '</button><button type="button" data-a="u" title="Move up" aria-label="Move up">' + icon('up', 15) + '</button><button type="button" data-a="d" title="Move down" aria-label="Move down">' + icon('down', 15) + '</button><button type="button" data-a="x" class="x" title="Remove" aria-label="Remove">' + icon('x', 15) + '</button>';
          const er = el.getBoundingClientRect(), pr = prevCol.getBoundingClientRect(); const bw = bar.offsetWidth, bh = bar.offsetHeight;
          let top = er.top - pr.top - bh - 6; if (top < 4) top = er.bottom - pr.top + 6; let left = er.left - pr.left + er.width / 2 - bw / 2; left = Math.max(4, Math.min(pr.width - bw - 4, left)); bar.style.top = top + 'px'; bar.style.left = left + 'px';
        }
        function select(t, sid, ix, el) { $$('.fx-sel', pf).forEach(x => x.classList.remove('fx-sel')); sel = { t, sid, ix }; el.classList.add('fx-sel'); showBar(el); }
        pf.addEventListener('pointerdown', e => { if (e.button) return; const r = e.target.closest('[data-r]'), h = !r && e.target.closest('[data-sx]'); if (r) { const [sid, ix] = r.dataset.r.split(':'); select('f', sid, +ix, r); } else if (h) select('s', h.dataset.sx, 0, h); else { sel = null; $$('.fx-sel', pf).forEach(x => x.classList.remove('fx-sel')); hideBar(); } });
        document.addEventListener('click', function oc(e) { if (!pf.isConnected) return document.removeEventListener('click', oc); if (sel && e.target.isConnected && !e.target.closest('#pf,.fx-bar')) { sel = null; $$('.fx-sel', pf).forEach(x => x.classList.remove('fx-sel')); hideBar(); } });
        document.addEventListener('keydown', function ok(e) { if (!pf.isConnected) return document.removeEventListener('keydown', ok); if (e.key === 'Escape' && sel && !e.target.closest('.fx-bar input')) { sel = null; $$('.fx-sel', pf).forEach(x => x.classList.remove('fx-sel')); hideBar(); } });
        prevCol.addEventListener('click', async e => {
          const b = e.target.closest('.fx-bar [data-a]'); if (!b || !sel) return; const a = b.dataset.a, L = lay(), si = L.sections.findIndex(x => x.id === sel.sid); if (si < 0) return; const sc = L.sections[si];
          if (sel.t === 'f') {
            const fs = sc.fields, i = sel.ix;
            if (a === 'x') { fs.splice(i, 1); sel = null; commit(L); HS.toast('Field removed – use “Reset layout” to bring it back'); }
            else if (a === 'u') { if (i > 0) { fs.splice(i - 1, 0, fs.splice(i, 1)[0]); sel.ix = i - 1; } else { let k = si - 1; while (k >= 0 && !L.sections[k].fields.length) k--; if (k < 0) return HS.toast('Already at the top', 'info'); const f1 = fs.splice(i, 1)[0]; L.sections[k].fields.push(f1); sel.sid = L.sections[k].id; sel.ix = L.sections[k].fields.length - 1; } commit(L); }
            else if (a === 'd') { if (i < fs.length - 1) { fs.splice(i + 1, 0, fs.splice(i, 1)[0]); sel.ix = i + 1; } else { let k = si + 1; while (k < L.sections.length && !L.sections[k].fields.length) k++; if (k >= L.sections.length) return HS.toast('Already at the bottom', 'info'); const f1 = fs.splice(i, 1)[0]; L.sections[k].fields.unshift(f1); sel.sid = L.sections[k].id; sel.ix = 0; } commit(L); }
            else if (a === 'e') { const f = fs[i], cur = HS.Bio.labelOf(f, draft.lang); bar.innerHTML = '<input class="input" value="' + esc(cur) + '" aria-label="Field name"><button type="button" data-a="ok" title="Save">' + icon('check', 15) + '</button>'; const inp = $('input', bar); inp.focus(); inp.select(); let done = false; const fin = ok => { if (done) return; done = true; if (ok) { const nv = inp.value.trim(); if (nv && nv !== cur) f.label = nv; else if (!nv && !f.custom) f.label = null; commit(L); } else reselect(); }; inp.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); fin(true); } else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fin(false); } }; $('[data-a=ok]', bar).onclick = ev => { ev.stopPropagation(); fin(true); }; }
          } else {
            const vis = i => L.sections[i] && L.sections[i].fields.length;
            if (a === 'x') { if (await HS.confirm('Remove the “' + HS.Bio.secTitle(sc, draft.lang) + '” section from this biodata? (Use “Reset layout” to restore it.)', 'Remove section')) { L.sections.splice(si, 1); sel = null; commit(L); } }
            else if (a === 'u') { let k = si - 1; while (k >= 0 && !vis(k)) k--; if (k < 0) return HS.toast('Already first', 'info'); L.sections.splice(k, 0, L.sections.splice(si, 1)[0]); commit(L); }
            else if (a === 'd') { let k = si + 1; while (k < L.sections.length && !vis(k)) k++; if (k >= L.sections.length) return HS.toast('Already last', 'info'); L.sections.splice(k, 0, L.sections.splice(si, 1)[0]); commit(L); }
            else if (a === 'e') { const cur = HS.Bio.secTitle(sc, draft.lang); bar.innerHTML = '<input class="input" value="' + esc(cur) + '" aria-label="Section name"><button type="button" data-a="ok" title="Save">' + icon('check', 15) + '</button>'; const inp = $('input', bar); inp.focus(); inp.select(); let done = false; const fin = ok => { if (done) return; done = true; if (ok) { const nv = inp.value.trim(); if (nv) sc.title = nv; commit(L); } else reselect(); }; inp.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); fin(true); } else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fin(false); } }; $('[data-a=ok]', bar).onclick = ev => { ev.stopPropagation(); fin(true); }; }
          }
        });
        $('#lay-reset', v).onclick = async () => { if (await HS.confirm('Restore the default fields, order and labels? Your typed details are kept.', 'Reset layout')) { draft.layout = null; sel = null; draw(); renderForm(); HS.toast('Default layout restored'); } };
        /* ---- step 1: every field is a card with pencil / up / down / X beside its label (driven by the same layout as the preview) ---- */
        const FLD = HS.Bio.FIELDS, DKEY = k => HS.Bio.DATAKEY[k] || k, LST = HS.Lists;
        const SPEC = { name: { ph: 'Enter full name' }, mobile: { type: 'tel', ph: 'Enter mobile number' }, contact: { type: 'tel', ph: 'Enter mobile number' }, dob: { type: 'date' }, birthPlace: { ph: 'City, State' }, gender: { type: 'select', list: ['Male', 'Female'] }, height: { type: 'select', list: LST.heights }, complexion: { type: 'select', list: LST.complexions }, religion: { type: 'select', list: LST.religions }, caste: { ph: 'Enter caste / community' }, gotra: { ph: 'Enter gotra' }, rashi: { type: 'select', list: LST.rashis }, marital: { type: 'select', list: LST.marital }, location: { ph: 'City, State' }, education: { type: 'select-other', list: LST.education, ph: '-- Select Highest Education Qualification --', otherPh: 'Enter your highest education qualification manually' }, eduStatus: { type: 'select', list: LST.eduStatuses, ph: '-- Select Education Status --' }, passingYear: { type: 'select-other', list: LST.passingYears, ph: '-- Select Passing Year --', otherPh: 'Enter passing year manually (e.g. 2024)' }, occupation: { ph: 'Enter occupation' }, income: { type: 'select', list: LST.incomes, ph: '-- Select Annual Income --' }, father: { ph: "Enter father's name" }, mother: { ph: "Enter mother's name" }, brothers: { type: 'select', list: LST.siblingCounts, ph: '-- Select No of Brothers --' }, brothersMarried: { type: 'select', list: LST.siblingCounts, ph: '-- Select Brothers Married --' }, sisters: { type: 'select', list: LST.siblingCounts, ph: '-- Select No. of Sisters --' }, sistersMarried: { type: 'select', list: LST.siblingCounts, ph: '-- Select Sisters Married --' }, siblings: { ph: 'Enter siblings details' }, family: { ph: 'Enter family background' }, familyType: { type: 'select-other', list: LST.familyTypes, otherPh: 'Specify your family type' }, native: { ph: 'Enter native place' }, about: { type: 'textarea', rows: 3 }, pref: { type: 'textarea', rows: 3 }, hobbies: { type: 'hobbies' }, address: { type: 'textarea', rows: 2, ph: 'Enter full address' }, email: { type: 'email' } };
        const DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
        const GROUPS = [['Personal', k => FLD[k][0] === 'personal'], ['Education & Career', k => FLD[k][0] === 'career'], ['Family', k => FLD[k][0] === 'family'], ['Contact', k => FLD[k][0] === 'contactDetails' || ['contact', 'email', 'address'].includes(k)], ['Additional', k => FLD[k][0] === 'additional' && !['contact', 'email', 'address'].includes(k)]];
        const fcol = new Set(), fadd = new Set(), fcf = new Set(), otherOpen = new Set(); let fmenu = null, fuid = 0;
        const inputFor = f => {
          if (f.custom) return '<textarea rows="2" data-cv placeholder="Value">' + esc(f.value || '') + '</textarea>';
          if (f.k === 'age') return '<input disabled value="Auto from date of birth">';
          const sp = SPEC[f.k] || {}, nm = DKEY(f.k), v = d[nm] || '';
          if (f.k === 'dob') return HS.dobPickerHTML(nm, v, { bare: true, maxYear: new Date().getFullYear(), minYear: 1940 });
          if (sp.type === 'hobbies') return HS.renderHobbiesBox(v, nm);
          if (sp.type === 'select-other') {
            const list = sp.list || [];
            const std = list.filter(x => x !== 'Others');
            const isCustom = !!(v && !std.includes(v));
            const showOther = isCustom || otherOpen.has(nm);
            const selVal = showOther ? 'Others' : v;
            const otherVal = isCustom ? v : '';
            return '<input type="hidden" name="' + nm + '" value="' + esc(v) + '">' +
              '<select data-sel-other="' + nm + '">' + HS.opts(list, selVal, sp.ph || 'Select') + '</select>' +
              '<input type="text" data-other-inp="' + nm + '" value="' + esc(otherVal) + '" placeholder="' + esc(sp.otherPh || 'Please specify') + '" style="margin-top:8px"' + (showOther ? '' : ' hidden') + '>';
          }
          if (sp.type === 'select') {
            const base = sp.list || [];
            const list = (v && !base.includes(v)) ? [v].concat(base) : base;
            return '<select name="' + nm + '">' + HS.opts(list, v, sp.ph || 'Select') + '</select>';
          }
          if (sp.type === 'textarea' || FLD[f.k][3]) return '<textarea name="' + nm + '" rows="' + (sp.rows || 3) + '" placeholder="' + esc(sp.ph || 'Type here') + '">' + esc(v) + '</textarea>';
          return '<input type="' + (sp.type || 'text') + '" name="' + nm + '" value="' + esc(v) + '" placeholder="' + esc(sp.ph || 'Type here') + '">';
        };

        function renderSym() {
          const B = HS.Bio, hi = draft.lang === 'hi', cur = d.symbol || 'none', bl = d.blessing || '';
          $('#symcard', v).innerHTML = '<div class="bio-sec symcard"><h4 class="fs-h" style="cursor:default"><span class="fs-t">' + (hi ? 'प्रतीक और शीर्षक' : 'Symbol &amp; Heading') + '</span></h4><div class="bs-b">' +
            '<div class="sym-l">' + (hi ? 'ऊपर प्रतीक चुनें' : 'Symbol at top') + '</div><div class="sym-grid" role="radiogroup" aria-label="Symbol at top">' +
            B.SYMBOLS.map(x => '<button type="button" class="sym-b' + (cur === x.k ? ' on' : '') + '" role="radio" aria-checked="' + (cur === x.k) + '" data-sym="' + x.k + '"><span class="sym-i">' + (x.k === 'none' ? '<span class="sym-none">∅</span>' : B.symInner(x.k)) + '</span><span class="sym-n">' + (hi ? x.hi : x.en) + '</span></button>').join('') + '</div>' +
            '<label class="field mt"><span>' + (hi ? 'आशीर्वाद पंक्ति' : 'Blessing line') + '</span><select name="blessing">' + B.BLESS.map(o => '<option value="' + esc(o.v) + '"' + (bl === o.v ? ' selected' : '') + '>' + esc(o.en) + '</option>').join('') + '</select></label>' +
            '<label class="field mt"><span>' + (hi ? 'बायोडाटा का शीर्षक' : 'Biodata heading') + '</span><input name="heading" maxlength="40" value="' + esc(d.heading || '') + '" placeholder="' + esc(B.DEF_HEAD[draft.lang === 'hi' ? 'hi' : 'en']) + '"><em class="tiny muted">' + (hi ? 'जैसे: विवाह परिचय, Marriage Biodata' : 'e.g. Marriage Biodata, विवाह परिचय') + '</em></label></div></div>';
        }
        $('#symcard', v).addEventListener('click', e => { const b = e.target.closest('[data-sym]'); if (!b) return; d.symbol = b.dataset.sym === 'none' ? '' : b.dataset.sym; $$('.sym-b', v).forEach(x => { const on = x.dataset.sym === (d.symbol || 'none'); x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); draw(); });
        function renderForm() {
          renderSym();
          read(); /* flush any not-yet-debounced input before the form is rebuilt */
          const L = lay(), total = L.sections.reduce((n, x) => n + x.fields.length, 0), usedK = new Set(L.sections.flatMap(x => x.fields.filter(f => !f.custom).map(f => f.k))); let gi = 0;
          const labels = () => L.sections.flatMap(x => x.fields.map(f => HS.Bio.labelOf(f, draft.lang).toLowerCase()));
          $('#s1', v).innerHTML = L.sections.map((sc, si) => {
            const fields = sc.fields.map((f, fi) => {
              const first = gi === 0, last = gi === total - 1; gi++; const wide = f.custom || !!FLD[f.k][3] || ['dob', 'education', 'eduStatus', 'passingYear', 'about', 'pref', 'hobbies', 'address'].includes(f.k);
              return '<div class="field fcell' + (wide ? ' full' : '') + '" data-si="' + si + '" data-fi="' + fi + '"><div class="fl-top"><span class="fl-t" data-fl>' + esc(HS.Bio.labelOf(f, draft.lang)) + (f.k === 'name' && !f.custom ? ' <i class="req">*</i>' : '') + '</span><button type="button" class="fl-ib" data-fe title="Edit field name" aria-label="Edit field name">' + icon('edit', 14) + '</button><span class="grow"></span><button type="button" class="fl-ib" data-fu title="Move up" aria-label="Move up"' + (first ? ' disabled' : '') + '>' + icon('up', 15) + '</button><button type="button" class="fl-ib" data-fd title="Move down" aria-label="Move down"' + (last ? ' disabled' : '') + '>' + icon('down', 15) + '</button><button type="button" class="fl-ib" data-fx title="Remove field" aria-label="Remove field">' + icon('x', 15) + '</button></div>' + inputFor(f) + '</div>';
            }).join('');
            const addP = fadd.has(sc.id) ? '<div class="fl-addp">' + (GROUPS.map(([g, fn]) => { const ks = Object.keys(FLD).filter(k => fn(k) && !usedK.has(k)); return ks.length ? '<div class="ed-grp"><h5>' + g + '</h5><div class="ed-chips">' + ks.map(k => '<button type="button" class="ed-chip" data-ak="' + k + '">+ ' + esc(FLD[k][draft.lang === 'hi' ? 2 : 1]) + '</button>').join('') + '</div></div>' : ''; }).join('') || '<p class="tiny muted">All standard fields are already in your biodata.</p>') + '<div class="ed-grp"><h5>Custom</h5><div class="ed-chips"><button type="button" class="ed-chip cu" data-cfo>+ Custom Field</button></div>' + (fcf.has(sc.id) ? '<div class="ed-cf"><div class="g2"><label class="field" style="margin:0"><span class="tiny">Field name *</span><input data-cn placeholder="e.g. Blood Group"></label><label class="field" style="margin:0"><span class="tiny">Value (optional)</span><input data-cvn placeholder="Value to show"></label></div><div class="ed-err" data-ce></div><button type="button" class="btn btn-primary btn-sm" data-ca>' + icon('plus', 15) + 'Add custom field</button></div>' : '') + '</div></div>' : '';
            const menu = fmenu === sc.id ? '<div class="ed-menu" role="menu"><button type="button" data-mr>' + icon('edit', 15) + 'Rename section</button><button type="button" data-su' + (si === 0 ? ' disabled' : '') + '>' + icon('up', 15) + 'Move section up</button><button type="button" data-sd' + (si === L.sections.length - 1 ? ' disabled' : '') + '>' + icon('down', 15) + 'Move section down</button><button type="button" class="danger" data-sx>' + icon('trash', 15) + 'Remove section</button></div>' : '';
            return '<div class="bio-sec fsec' + (fcol.has(sc.id) ? ' shut' : '') + '" data-si="' + si + '"><h4 class="fs-h"><span class="fs-t" data-ft>' + esc(HS.Bio.secTitle(sc, draft.lang)) + '</span><button type="button" class="fl-ib" data-sm title="Section options" aria-label="Section options">' + DOTS + '</button><button type="button" class="fl-ib" data-sc title="Collapse / expand" aria-label="Collapse or expand section">' + icon('down', 16) + '</button>' + menu + '</h4><div class="bs-b"><div class="form-grid">' + (fields || '<p class="tiny muted full">No fields in this section.</p>') + '</div><div class="fl-add"><button type="button" class="fl-addb" data-addtg>' + icon('plus', 14) + (fadd.has(sc.id) ? 'Hide' : 'Add more fields') + '</button>' + addP + '</div></div></div>';
          }).join('');
          HS.bindDobPicker($('#s1', v));
        }
        const mvA = (a, i, j) => { if (j < 0 || j >= a.length) return false; a.splice(j, 0, a.splice(i, 1)[0]); return true; };
        const lblEdit = (cell, L, f) => { const sp = $('[data-fl]', cell); const inp = document.createElement('input'); inp.className = 'fl-li'; inp.value = HS.Bio.labelOf(f, draft.lang); inp.setAttribute('aria-label', 'Field name'); sp.replaceWith(inp); inp.focus(); inp.select(); let done = false; const fin = ok => { if (done) return; done = true; if (ok) { const nv = inp.value.trim(); if (nv && nv !== HS.Bio.labelOf(f, draft.lang)) f.label = nv; else if (!nv && !f.custom) f.label = null; commit(L); } else renderForm(); }; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); fin(true); } else if (e.key === 'Escape') { e.preventDefault(); fin(false); } }; inp.onblur = () => fin(true); };
        const secEdit = (secEl, L, sc) => { const sp = $('[data-ft]', secEl); fmenu = null; const inp = document.createElement('input'); inp.className = 'fl-li fs-in'; inp.value = HS.Bio.secTitle(sc, draft.lang); sp.replaceWith(inp); const m = $('.ed-menu', secEl); m && m.remove(); inp.focus(); inp.select(); let done = false; const fin = ok => { if (done) return; done = true; if (ok) { const nv = inp.value.trim(); if (nv) sc.title = nv; commit(L); } else renderForm(); }; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); fin(true); } else if (e.key === 'Escape') { e.preventDefault(); fin(false); } }; inp.onblur = () => fin(true); };
        $('#s1', v).addEventListener('click', async e => {
          const hbOpen = e.target.closest('[data-hb-open]');
          if (hbOpen) {
            const nm = hbOpen.dataset.hbOpen || 'hobbies';
            const cell = hbOpen.closest('.fcell');
            const hid = cell && cell.querySelector('input[type="hidden"][name="' + nm + '"]');
            HS.openHobbiesPicker((hid ? hid.value : d[nm]) || '', nextVal => {
              d[nm] = nextVal;
              if (hid) hid.value = nextVal;
              renderForm();
              draw();
            });
            return;
          }
          const hbRm = e.target.closest('[data-hb-rm]');
          if (hbRm) {
            const box = hbRm.closest('[data-hb-box]');
            const nm = (box && box.dataset.hbBox) || 'hobbies';
            const cell = hbRm.closest('.fcell');
            const hid = cell && cell.querySelector('input[type="hidden"][name="' + nm + '"]');
            const rem = hbRm.dataset.hbRm || '';
            const nextVal = HS.parseHobbies((hid ? hid.value : d[nm]) || '').filter(x => x.toLowerCase() !== rem.toLowerCase()).join(', ');
            d[nm] = nextVal;
            if (hid) hid.value = nextVal;
            renderForm();
            draw();
            return;
          }
          const secEl = e.target.closest('.fsec'); if (!secEl) return; const L = lay(), si = +secEl.dataset.si, sc = L.sections[si]; if (!sc) return; const cell = e.target.closest('.fcell'), fi = cell ? +cell.dataset.fi : -1, fs = sc.fields;
          if (e.target.closest('[data-sm]')) { fmenu = fmenu === sc.id ? null : sc.id; return renderForm(); }
          if (e.target.closest('[data-sc]')) { fcol.has(sc.id) ? fcol.delete(sc.id) : fcol.add(sc.id); fmenu = null; return renderForm(); }
          if (e.target.closest('[data-mr]')) return secEdit(secEl, L, sc);
          if (e.target.closest('[data-su]')) { fmenu = null; mvA(L.sections, si, si - 1); return commit(L); }
          if (e.target.closest('[data-sd]')) { fmenu = null; mvA(L.sections, si, si + 1); return commit(L); }
          if (e.target.closest('[data-sx]')) { fmenu = null; renderForm(); if (await HS.confirm('Remove the “' + HS.Bio.secTitle(sc, draft.lang) + '” section? Details you typed are kept; use “Reset layout” to restore it.', 'Remove section')) { const L2 = lay(); L2.sections.splice(L2.sections.findIndex(x => x.id === sc.id), 1); commit(L2); } return; }
          if (e.target.closest('[data-addtg]')) { fadd.has(sc.id) ? fadd.delete(sc.id) : fadd.add(sc.id); return renderForm(); }
          if (e.target.closest('[data-cfo]')) { fcf.has(sc.id) ? fcf.delete(sc.id) : fcf.add(sc.id); renderForm(); const n = $('.fsec[data-si="' + si + '"] [data-cn]', v); n && n.focus(); return; }
          const ak = e.target.closest('[data-ak]'); if (ak) { fs.push({ k: ak.dataset.ak, label: null }); fcol.delete(sc.id); commit(L); return HS.toast(ak.textContent.replace(/^\+ /, '') + ' added'); }
          if (e.target.closest('[data-ca]')) { const nm = $('[data-cn]', secEl).value.trim(), val = $('[data-cvn]', secEl).value, er = $('[data-ce]', secEl); if (!nm) { er.textContent = 'Please enter a field name.'; return $('[data-cn]', secEl).focus(); } if (L.sections.flatMap(x => x.fields.map(f => HS.Bio.labelOf(f, draft.lang).toLowerCase())).includes(nm.toLowerCase())) { er.textContent = '“' + nm + '” already exists in your biodata.'; return; } fs.push({ k: 'x' + Date.now().toString(36) + (fuid++), custom: 1, label: nm, value: val }); fcol.delete(sc.id); commit(L); return HS.toast(nm + ' added'); }
          if (!cell) return; const f = fs[fi]; if (!f) return;
          if (e.target.closest('[data-fe]')) return lblEdit(cell, L, f);
          if (e.target.closest('[data-fx]')) { fs.splice(fi, 1); return commit(L); }
          if (e.target.closest('[data-fu]')) { if (fi > 0) mvA(fs, fi, fi - 1); else { let k = si - 1; while (k >= 0 && !L.sections[k].fields.length) k--; if (k < 0) return; L.sections[k].fields.push(fs.splice(fi, 1)[0]); } return commit(L); }
          if (e.target.closest('[data-fd]')) { if (fi < fs.length - 1) mvA(fs, fi, fi + 1); else { let k = si + 1; while (k < L.sections.length && !L.sections[k].fields.length) k++; if (k >= L.sections.length) return; L.sections[k].fields.unshift(fs.splice(fi, 1)[0]); } return commit(L); }
        });
        $('#s1', v).addEventListener('input', e => {
          if (e.target.matches('[data-other-inp]')) {
            const nm = e.target.dataset.otherInp;
            const cell = e.target.closest('.fcell');
            const hid = cell && cell.querySelector('input[type="hidden"][name="' + nm + '"]');
            if (hid) hid.value = e.target.value.trim();
            return;
          }
          if (!e.target.matches('[data-cv]')) return;
          const cell = e.target.closest('.fcell'), secEl = e.target.closest('.fsec'), L = lay();
          const f = L.sections[+secEl.dataset.si].fields[+cell.dataset.fi];
          if (f) { f.value = e.target.value; draft.layout = L; draw(); }
        });
        $('#s1', v).addEventListener('change', e => {
          if (!e.target.matches('[data-sel-other]')) return;
          const nm = e.target.dataset.selOther;
          const cell = e.target.closest('.fcell');
          const hid = cell && cell.querySelector('input[type="hidden"][name="' + nm + '"]');
          const otherInp = cell && cell.querySelector('[data-other-inp="' + nm + '"]');
          if (e.target.value === 'Others') {
            otherOpen.add(nm);
            if (otherInp) {
              otherInp.hidden = false;
              otherInp.focus();
            }
            if (hid) hid.value = otherInp ? otherInp.value.trim() : '';
          } else {
            otherOpen.delete(nm);
            if (otherInp) {
              otherInp.hidden = true;
              otherInp.value = '';
            }
            if (hid) hid.value = e.target.value;
          }
        });
        document.addEventListener('click', function oc(e) { if (!f.isConnected) return document.removeEventListener('click', oc); if (fmenu && e.target.isConnected && !e.target.closest('.ed-menu,[data-sm]')) { fmenu = null; renderForm(); } });
        const galD = HS.debounce(() => gal(), 600); f.addEventListener('input', HS.debounce(() => { read(); draw(); galD(); }, 90)); f.addEventListener('change', () => { read(); draw(); });
        $$('[data-sec]', v).forEach(h => (h.onclick = () => h.parentElement.classList.toggle('shut')));
        $('#lang', v).onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; read(); draft.lang = b.dataset.l; setTimeout(renderForm, 0); if (draft.lang === 'en' && HS.Bio.isHindiTpl(draft.tpl)) draft.tpl = 'Traditional'; if (draft.lang === 'hi' && !HS.Bio.isHindiTpl(draft.tpl)) { /* English templates also render Hindi labels */ } $$('#lang button', v).forEach(x => x.classList.toggle('on', x === b)); draw(); gal(); };
        const gal = () => { if (!$('#tpls', v)) return; $('#tpls', v).innerHTML = HS.Bio.TEMPLATES.filter(t => tplCat === 'All' || (t.cats || '').split(',').includes(tplCat)).map(t => '<div class="tg ' + (draft.tpl === t.key ? 'on' : '') + '" data-t="' + t.key + '"><div class="th"><div class="paper-fit" style="transform:scale(.2)">' + HS.bioHTML(d, draft.lang, t.key, false, LY()) + '</div><span class="chk">✓</span></div><b>' + esc(t.label) + '</b><button type="button" class="pv" data-pv="' + t.key + '">Preview</button></div>').join(''); $$('.tg .th', v).forEach(th => { const k = th.clientWidth / 794; th.firstElementChild.style.transform = 'scale(' + k + ')'; th.style.height = Math.round(1123 * k) + 'px'; }); };
        const pick = k => { draft.tpl = k; if (HS.Bio.isHindiTpl(k)) { draft.lang = 'hi'; $$('#lang button', v).forEach(x => x.classList.toggle('on', x.dataset.l === 'hi')); } $$('.tg', v).forEach(x => x.classList.toggle('on', x.dataset.t === k)); draw(); };
        const big = k => {
          const info = HS.Bio.TEMPLATES.find(t => t.key === k), m = HS.modal({ title: info.label + ' template', size: 'lg', body: '<p class="muted small mb">' + esc(info.desc) + '</p><div class="paper-wrap" id="tm-pw"><div class="paper-fit" id="tm-pf"></div></div><div class="row gap wrap mt"><button class="btn btn-primary grow" id="tm-use">Use this template</button><button class="btn btn-ghost grow" id="tm-dl">' + icon('download', 17) + 'Download PDF</button></div>' });
          const pw2 = $('#tm-pw', m.el); $('#tm-pf', m.el).innerHTML = HS.bioHTML(d, draft.lang, k, false, LY()); setTimeout(() => HS.fitPaper(pw2), 60);
          $('#tm-use', m.el).onclick = () => { pick(k); m.close(); HS.toast(info.label + ' selected'); };
          $('#tm-dl', m.el).onclick = () => { read(); if (!d.name) { HS.toast('Please enter Full Name first', 'error'); return; } pick(k); HS.promptBioDownloadMobile(d, mob => { const r = save(true); HS.downloadBio(d, draft.lang, k, res => { if (r) { if (res && res.ok) { if (HS.SB && HS.SB.isEnabled()) HS.SB.rpc.biodataDownload(r.id, { name: d.name, mobile: mob || d.downloadMobile || d.phone || '', template: k, lang: draft.lang }); else S.notify('Biodata downloaded successfully: ' + d.name + (mob ? ' (Mobile: ' + mob + ')' : ''), 'biodata', r.id); } next(r); } }, LY()); }); };
        };
        $('#tpls', v).onclick = e => { const pv = e.target.closest('[data-pv]'); if (pv) return big(pv.dataset.pv); const b = e.target.closest('[data-t]'); if (b) pick(b.dataset.t); };
        /* ---- step 2: photograph (upload, crop, frame, remove) ---- */
        const stage = $('#ph-stage', v);
        const renderPh = () => {
          stage.innerHTML = d.photo ? '<div class="ph-box ' + (d.photoFrame ? 'fr-' + d.photoFrame : '') + '"><img src="' + d.photo + '" alt="Your photograph"></div>' : '<div class="ph-box ph-none"><span>Upload<br>Photograph</span></div>';
          $$('#ph-frame button', v).forEach(b => b.classList.toggle('on', b.dataset.f === (d.photoFrame || '')));
          $('#ph-crop', v).disabled = !d.photo; $('#ph-rm', v).disabled = !d.photo; $('#ph-up-l', v).textContent = d.photo ? 'Replace photo' : 'Upload photo';
        };
        function cropper(src, done) {
          const m = HS.modal({ title: 'Crop & adjust photo', size: 'sm', body: '<p class="small muted">Drag to reposition, use the slider to zoom.</p><div class="crop-wrap"><canvas id="cr-c" width="320" height="320"></canvas><div class="crop-mask ' + (d.photoFrame === 'circle' ? 'circle' : '') + '" id="cr-m"></div></div><label class="field mt-s"><span class="tiny">Zoom</span><input type="range" id="cr-z" min="1" max="3" step="0.01" value="1"></label><div class="seg mt-s" id="cr-f"><button type="button" data-f="square">Square</button><button type="button" data-f="circle">Circular</button></div><div class="row gap wrap mt"><button class="btn btn-primary grow" id="cr-ok">Apply</button><button class="btn btn-ghost grow" id="cr-no">Cancel</button></div>' });
          const cv = $('#cr-c', m.el), cx = cv.getContext('2d'), img = new Image(), S0 = 320; let z = 1, ox = 0, oy = 0, base = 1, drag = null, triedProxy = false;
          const loadSrc = (HS.Bio && HS.Bio.getCachedPhoto && HS.Bio.getCachedPhoto(src)) || src;
          if (/^https?:\/\//i.test(loadSrc)) img.crossOrigin = 'anonymous';
          const draw2 = () => { cx.fillStyle = '#f4eef1'; cx.fillRect(0, 0, S0, S0); const w = img.width * base * z, h = img.height * base * z; ox = Math.min(0, Math.max(S0 - w, ox)); oy = Math.min(0, Math.max(S0 - h, oy)); cx.drawImage(img, ox, oy, w, h); };
          img.onload = () => { base = Math.max(S0 / img.width, S0 / img.height); ox = (S0 - img.width * base) / 2; oy = (S0 - img.height * base) / 2; draw2(); };
          img.onerror = () => {
            if (!triedProxy && /^https?:\/\//i.test(src)) {
              triedProxy = true;
              img.crossOrigin = 'anonymous';
              img.src = (HS.apiUrl ? HS.apiUrl('/api/image-proxy?url=' + encodeURIComponent(src)) : '/api/image-proxy?url=' + encodeURIComponent(src));
              return;
            }
            HS.toast('Could not load photo for cropping', 'error'); m.close();
          };
          img.src = loadSrc;
          $('#cr-z', m.el).oninput = e => { const nz = +e.target.value, cxm = S0 / 2; ox = cxm - (cxm - ox) * nz / z; oy = cxm - (cxm - oy) * nz / z; z = nz; draw2(); };
          cv.onpointerdown = e => { drag = [e.clientX, e.clientY, ox, oy]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!drag) return; ox = drag[2] + (e.clientX - drag[0]) * S0 / cv.getBoundingClientRect().width; oy = drag[3] + (e.clientY - drag[1]) * S0 / cv.getBoundingClientRect().height; draw2(); }; cv.onpointerup = () => (drag = null);
          const fr = () => $$('#cr-f button', m.el).forEach(b => b.classList.toggle('on', b.dataset.f === (d.photoFrame || 'square'))); fr();
          $('#cr-f', m.el).onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; d.photoFrame = b.dataset.f; $('#cr-m', m.el).classList.toggle('circle', b.dataset.f === 'circle'); fr(); };
          $('#cr-no', m.el).onclick = () => m.close();
          $('#cr-ok', m.el).onclick = async () => {
            const okBtn = $('#cr-ok', m.el);
            okBtn.disabled = true; okBtn.textContent = 'Saving…';
            try {
              const o = document.createElement('canvas'); o.width = o.height = 560; o.getContext('2d').drawImage(cv, 0, 0, 560, 560);
              const rawDataUrl = o.toDataURL('image/jpeg', .9);
              let outUrl = rawDataUrl;
              if (HS.SB && HS.SB.uploadDataUrl && HS.SB.isEnabled && HS.SB.isEnabled()) {
                try {
                  const uploaded = await HS.SB.uploadDataUrl(rawDataUrl, 'biodatas');
                  if (uploaded) {
                    outUrl = uploaded;
                    HS.Bio && HS.Bio.cachePhoto && HS.Bio.cachePhoto(uploaded, rawDataUrl);
                  }
                } catch (uploadErr) {
                  /* Graceful fallback to local data URL so the photo always appears in preview & PDF */
                  outUrl = rawDataUrl;
                }
              }
              done(outUrl);
              m.close();
            } catch (er) {
              okBtn.disabled = false; okBtn.textContent = 'Apply';
              HS.toast((er && er.message) || 'Could not save cropped photo', 'error');
            }
          };
        }
        const readLocalDataUrl = file => new Promise((res, rej) => {
          const okType = file && (/^image\//.test(file.type || '') || (!file.type || file.type === 'application/octet-stream') && /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name || ''));
          if (!okType) return rej(new Error('Please choose a valid image file'));
          const fr = new FileReader(); fr.onerror = () => rej(new Error('Could not read file')); fr.onload = () => res(fr.result); fr.readAsDataURL(file);
        });
        const withPhoto = src => cropper(src, url => { d.photo = url; renderPh(); draw(); gal(); HS.toast('Photo updated'); });
        $('#ph-file', v).onchange = async e => { const f0 = e.target.files && e.target.files[0]; if (!f0) return; try { const src = await readLocalDataUrl(f0); e.target.value = ''; withPhoto(src); } catch (er) { e.target.value = ''; HS.toast(er.message, 'error'); } };
        $('#ph-crop', v).onclick = () => d.photo && withPhoto(d.photo);
        $('#ph-rm', v).onclick = () => { d.photo = ''; $('#ph-file', v).value = ''; renderPh(); draw(); gal(); HS.toast('Photo removed'); };
        $('#ph-frame', v).onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; d.photoFrame = b.dataset.f; renderPh(); draw(); };
        $('#tcats', v).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; tplCat = b.dataset.c; $$('#tcats button', v).forEach(x => x.classList.toggle('on', x === b)); gal(); };
        /* ---- guided steps ---- */
        const NSTEP = 4; let step = Math.min(NSTEP, Math.max(1, +q.step || 1));
        const summary = () => { const t = HS.Bio.TEMPLATES.find(x => x.key === draft.tpl) || {}; $('#fin-sum', v).innerHTML = '<li><span>Name</span><b>' + esc(d.name || '— not entered —') + '</b></li><li><span>Template</span><b>' + esc(t.label || '') + '</b></li><li><span>Language</span><b>' + (draft.lang === 'hi' ? 'हिंदी' : 'English') + '</b></li><li><span>Photograph</span><b>' + (d.photo ? 'Added' + (d.photoFrame ? ' · ' + d.photoFrame + ' frame' : '') : 'Not added') + '</b></li>'; };
        const goStep = (n, scroll) => {
          step = Math.min(NSTEP, Math.max(1, n)); $$('.bs', v).forEach(x => (x.hidden = +x.dataset.step !== step));
          $$('#stp button', v).forEach(b => { const k = +b.dataset.s; b.classList.toggle('on', k === step); b.classList.toggle('done', k < step); b.setAttribute('aria-current', k === step ? 'step' : 'false'); });
          $('#s-back', v).style.visibility = step === 1 ? 'hidden' : 'visible'; $('#s-next', v).style.display = step === NSTEP ? 'none' : ''; $('#s-ct', v).textContent = 'Step ' + step + ' of ' + NSTEP;
          if (step === 3) gal(); if (step === 4) summary();
          if (step === 4 && window.matchMedia('(max-width:900px)').matches) { const pb = $('#mt [data-m=prev]', v); pb && pb.click(); }
          if (scroll) { const t = $('#stp', v); window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - (($('#app-header') || {}).offsetHeight || 70) - 10, behavior: 'smooth' }); }
        };
        $('#stp', v).onclick = e => { const b = e.target.closest('[data-s]'); if (b) { if (+b.dataset.s > 1 && b.dataset.s > step) read(); goStep(+b.dataset.s, true); } };
        $('#s-next', v).onclick = () => { read(); goStep(step + 1, true); }; $('#s-back', v).onclick = () => goStep(step - 1, true);
        renderPh();
        $('#mt', v).onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('#mt button', v).forEach(x => x.classList.toggle('on', x === b)); $('#bm', v).className = 'bio-maker m-' + b.dataset.m; setTimeout(() => HS.fitPaper(pw), 30); };
        const resize = () => HS.fitPaper(pw); window.addEventListener('resize', resize); const iv = setInterval(() => { if (!pw.isConnected) { clearInterval(iv); window.removeEventListener('resize', resize); } }, 1500);
        function save(downloaded) {
          read(); if (!d.name) { HS.toast('Please enter a name first', 'error'); f.name.focus(); return null; }
          if (otherOpen.has('education') && !String(d.education || '').trim()) {
            HS.toast('Please enter your Highest Education Qualification manually', 'error');
            goStep(1, true);
            const oi = $('[data-other-inp="education"]', f); if (oi) oi.focus();
            return null;
          }
          const bs = S.get('biodatas', []); let rec = draft.id && bs.find(b => b.id === draft.id);
          if (!rec) { rec = { id: 'B' + String(100 + bs.length + 1) + Date.now().toString(36).slice(-3).toUpperCase(), downloads: 0, createdAt: Date.now(), ownerId: u ? u.id : null }; bs.unshift(rec); S.notify('New biodata created: ' + d.name, 'biodata', rec.id); }
          rec.data = Object.assign({}, d); rec.updatedAt = Date.now(); rec.template = draft.tpl; rec.layout = draft.layout || undefined; rec.lang = draft.lang === 'hi' ? 'Hindi' : 'English'; if (downloaded) rec.downloads++;
          draft.id = rec.id; S.set('biodatas', bs); S.set('bio_draft', { v: 8, data: d, lang: draft.lang, tpl: draft.tpl, id: rec.id, layout: draft.layout }); if (u) S.set('mybio_' + u.id, rec.id); return rec;
        }
        function next(rec) {
          $('#b-next', v).innerHTML = '<div class="card pad mt" style="border-color:#e6cf8f;background:linear-gradient(#fff,#fffaf0)"><div class="row gap">' + icon('checkc', 26) + '<div><b>Biodata saved!</b><div class="small muted">Turn it into a matrimonial profile with the same information.</div></div></div><button class="btn btn-gold btn-block mt" id="b-prof">' + icon('heart', 17) + 'Create matrimonial profile from this biodata</button></div>';
          $('#b-prof', v).onclick = () => toProfile(rec);
        }
        async function toProfile(rec) {
          if (!HS.user()) { HS.toast('Create a free account to publish your profile', 'info'); return HS.go('#/register'); }
          const x = rec.data, usr = HS.user(), allC = HS.allCities ? HS.allCities() : L.cities;
          const city = allC.find(c => (x.location || x.native || x.birthPlace || '').toLowerCase().includes(c.toLowerCase())) || (x.location || x.native || x.birthPlace || '').split(',')[0].trim() || usr.city;
          const res = await S.saveUser(usr.id, { name: x.name || usr.name, gender: x.gender === 'Female' ? 'F' : x.gender === 'Male' ? 'M' : usr.gender, dob: x.dob || usr.dob, height: x.height || usr.height, religion: x.religion || usr.religion, caste: x.caste || usr.caste, city, marital: x.marital || usr.marital, education: x.education || usr.education, occupation: x.occupation || usr.occupation, income: x.income || usr.income, about: x.about || usr.about, pref: x.pref || usr.pref, photo: x.photo || usr.photo || '', profileLive: true, fromBiodata: rec.id });
          if (!res.ok) return HS.toast(res.error || 'Could not update profile', 'error');
          S.set('mybio_' + usr.id, rec.id); HS.toast('Matrimonial profile created from your biodata'); HS.renderHeader(); HS.go('#/dashboard/profile');
        }
        $('#b-save', v).onclick = () => { const r = save(false); if (r) { HS.toast('Biodata saved'); next(r); } };
        $('#b-pdf', v).onclick = () => { read(); if (!d.name) { HS.toast('Please enter Full Name first', 'error'); goStep(1, true); return f.name && f.name.focus(); } HS.promptBioDownloadMobile(d, mob => { const r = save(true); HS.downloadBio(d, draft.lang, draft.tpl, res => { if (r) { if (res && res.ok) { if (HS.SB && HS.SB.isEnabled()) HS.SB.rpc.biodataDownload(r.id, { name: d.name, mobile: mob || d.downloadMobile || d.phone || '', template: draft.tpl, lang: draft.lang }); else S.notify('Biodata downloaded successfully: ' + d.name + (mob ? ' (Mobile: ' + mob + ')' : ''), 'biodata', r.id); } next(r); } }, LY()); }); };
        $('#b-fresh', v).onclick = async () => { if (await HS.confirm('Clear every detail, the photograph and your field customization and start a new blank biodata?', 'Start fresh')) { S.set('bio_draft', null); HS.go('#/biodata?fresh=' + Date.now()); HS.toast('Started a fresh blank biodata'); } };
        $('#b-cust', v).onclick = () => { read(); S.set('bio_draft', { v: 8, data: d, lang: draft.lang, tpl: draft.tpl, id: draft.id, layout: draft.layout, from: edit ? edit.id : null }); HS.go('#/biodata-editor'); };
        $('#b-pdf2', v).onclick = () => $('#b-pdf', v).click(); $('#b-save2', v).onclick = () => $('#b-save', v).click(); $('#b-cust2', v).onclick = () => $('#b-cust', v).click();
        renderForm(); gal(); draw(); goStep(step); setTimeout(() => HS.fitPaper(pw), 60);
      }
    };
  });

  /* ============ VENDORS ============ */
  const catLabel = k => (S.get('categories', []).find(c => c.key === k) || {}).label || k;
  HS.route('vendors', (a, q) => {
    const cats = S.get('categories', []).filter(c => c.enabled); const st = { cat: q.cat || '', q: '', city: '', sort: 'order' };
    const cities = L.bihar;
    const html = C.head('Search Event Vendors', 'Photographers, makeup artists, caterers, venues and more – hand-picked for your wedding.', '<a href="#/">Home</a> / Vendors') + '<section class="section" style="padding-top:26px"><div class="container"><div class="chips mb" id="v-cats"><button class="chip ' + (!st.cat ? 'on' : '') + '" data-c="">All</button>' + cats.map(c => '<button class="chip ' + (st.cat === c.key ? 'on' : '') + '" data-c="' + c.key + '">' + icon(c.icon, 15) + esc(c.label) + '</button>').join('') + '</div><div class="card pad-s mb"><div class="grid g4" style="gap:12px"><label class="search-box" style="grid-column:span 2">' + icon('search', 16) + '<input class="input" id="v-q" placeholder="Search vendors or services"></label><label class="field"><select id="v-city">' + opts(cities, '', 'All locations') + '</select></label><label class="field"><select id="v-sort">' + opts([{ v: 'order', l: 'Featured order' }, { v: 'rating', l: 'Top rated' }, { v: 'low', l: 'Price: low to high' }, { v: 'high', l: 'Price: high to low' }], 'order') + '</select></label></div></div><div class="row between mb wrap gap"><b id="v-count"></b><a class="btn btn-gold btn-sm" href="#/vendor-register">' + icon('store', 15) + 'Onboard your Business &amp; Services</a></div><div class="grid g3" id="v-grid"></div></div></section>';
    return {
      skel: C.head('Search Event Vendors', '') + '<section class="section"><div class="container"><div class="grid g3">' + HS.skeleton(6) + '</div></div></section>', html,
      mount(v) {
        const V = S.get('vendors', []).filter(x => x.status === 'approved');
        function apply() {
          const t = st.q.toLowerCase(); let r = V.filter(x => (!st.cat || x.category === st.cat) && (!st.city || x.city === st.city) && (!t || (x.name + x.desc + x.services.join(' ') + catLabel(x.category)).toLowerCase().includes(t)));
          if (st.sort === 'order') r = HS.sortVendors(r);
          else r.sort((a, b) => st.sort === 'low' ? a.price - b.price : st.sort === 'high' ? b.price - a.price : b.rating - a.rating);
          $('#v-count', v).textContent = r.length + ' vendor' + (r.length === 1 ? '' : 's') + (st.cat ? ' in ' + catLabel(st.cat) : '');
          $('#v-grid', v).innerHTML = r.length ? r.map(HS.vcard).join('') : '<div class="card empty" style="grid-column:1/-1">' + icon('store') + '<h4>No vendors found</h4><p>Try another category or location.</p></div>'; HS.reveal(v);
        }
        $('#v-cats', v).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; st.cat = b.dataset.c; $$('#v-cats .chip', v).forEach(c => c.classList.toggle('on', c === b)); apply(); };
        $('#v-q', v).oninput = HS.debounce(e => { st.q = e.target.value; apply(); }, 150); $('#v-city', v).onchange = e => { st.city = e.target.value; apply(); }; $('#v-sort', v).onchange = e => { st.sort = e.target.value; apply(); };
        apply();
      }
    };
  });
  const viewedVendors = new Set();
  HS.route('vendor', a => {
    const v = S.vendor(a[0]); if (!v || (v.status !== 'approved' && !(S.get('vendorSession') === v.id))) return { html: C.head('Vendor not found', '') + '<div class="container section center"><a class="btn btn-primary" href="#/vendors">Back to vendors</a></div>' };
    if (!viewedVendors.has(v.id)) { viewedVendors.add(v.id); if (HS.SB && HS.SB.isEnabled()) HS.SB.rpc.vendorEvent(v.id, 'view'); const vs = S.get('vendors', []); const x = vs.find(y => y.id === v.id); if (x) { x.views++; x.series[6]++; S.setLocal('vendors', vs); } }
    const tiers = [['Essential', v.price, v.services.slice(0, 2)], ['Signature', Math.round(v.price * 1.6 / 1000) * 1000 || v.price, v.services.slice(0, 3)], ['Royal', Math.round(v.price * 2.5 / 1000) * 1000 || v.price, v.services]];
    const mob = HS.vendorPhone ? HS.vendorPhone(v) : (v.phone || '');
    const wa = HS.vendorWhatsapp ? HS.vendorWhatsapp(v) : (v.whatsapp || v.phone || '');
    const web = HS.vendorWebsite ? HS.vendorWebsite(v) : '';
    const galImgs = (Array.isArray(v.gallery) && v.gallery.length ? v.gallery : ['gen:1', 'gen:2', 'gen:3', 'gen:4']).slice(0, 6);
    const contactNums = (mob || wa || web)
      ? '<div class="vp-nums">' + (mob ? '<span>' + icon('phone', 14) + ' <b>Calling:</b> ' + esc(mob) + '</span>' : '') + (wa ? '<span>' + icon('wa', 14) + ' <b>WhatsApp:</b> ' + esc(wa) + '</span>' : '') + (web ? '<span>' + icon('globe', 14) + ' <b>Website:</b> <a href="' + esc(web) + '" target="_blank" rel="noopener noreferrer" data-native="1" style="color:var(--primary);text-decoration:underline">' + esc(web.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '')) + '</a></span>' : '') + '</div>'
      : '';
    const contactBar = '<div class="vp-contact">' + (HS.vendorContactBtns ? HS.vendorContactBtns(v, 'vp-act') : '') + '</div>';
    const sideContact = '<div class="vp-side-contact">' + (HS.vendorContactBtns ? HS.vendorContactBtns(v, 'vp-side-act') : '') + contactNums + '</div>';
    return {
      html: C.head(esc(v.name), esc(catLabel(v.category)) + ' · ' + esc(v.city), '<a href="#/">Home</a> / <a href="#/vendors">Search Event Vendors</a> / ' + esc(v.name)) + '<section class="section" style="padding-top:30px"><div class="container"><div class="gallery ' + (galImgs.length > 4 ? 'gallery-multi ' : '') + 'mb">' + galImgs.map((_, i) => '<img src="' + HS.vimg(v, i) + '" alt="' + esc(v.name) + ' portfolio ' + (i + 1) + '">').join('') + '</div><div class="two-col"><div class="grid" style="gap:22px"><div class="card pad"><div class="row between wrap gap-s mb"><div class="row wrap gap-s">' + (v.featured ? '<span class="badge gold">' + icon('star', 12) + 'Featured</span>' : '') + '<span class="badge ok">' + icon('verified', 12) + 'Verified vendor</span><span class="badge gold">' + icon('star', 12, 'filled') + v.rating + ' · ' + v.reviews + ' reviews</span></div><button type="button" class="btn btn-ghost btn-sm" id="vp-share">' + icon('share', 14) + 'Share Vendor Link</button></div><h2 style="font-family:var(--f-head);font-size:30px">' + esc(v.name) + '</h2><p class="muted mt-s">' + icon('pin', 15) + ' ' + esc(v.city) + ' · ' + esc(catLabel(v.category)) + (v.owner ? ' · ' + icon('user', 14) + ' Owner: <b>' + esc(v.owner) + '</b>' : '') + '</p>' + contactBar + '<p class="mt">' + esc(v.desc) + '</p><h4 class="mt mb">Services</h4><div class="row wrap gap-s">' + v.services.map(s => '<span class="chip" style="cursor:default">' + esc(s) + '</span>').join('') + '</div></div><div class="card pad"><h4 class="mb">Packages</h4><div class="grid g3">' + tiers.map((t, i) => '<div class="card pad-s" style="' + (i === 1 ? 'border-color:var(--primary);background:var(--blush)' : '') + '"><b>' + t[0] + '</b><div style="font-family:var(--f-head);font-size:24px;color:var(--primary);margin:6px 0">' + HS.inr(t[1]) + '</div><div class="tiny muted mb">' + esc(v.unit) + '</div><ul class="small" style="list-style:none;display:grid;gap:5px">' + t[2].map(s => '<li class="row gap-s">' + icon('check', 14) + esc(s) + '</li>').join('') + '</ul></div>').join('') + '</div></div></div><aside class="sticky-side card pad"><div class="muted small">Starting from</div><div style="font-family:var(--f-head);font-size:34px;color:var(--primary)">' + HS.inr(v.price) + '</div><div class="tiny muted mb">' + esc(v.unit) + '</div>' + sideContact + '<form id="enq" novalidate class="grid" style="gap:12px">' + HS.field('name', 'Your name', { req: 1 }) + HS.field('phone', 'Phone', { req: 1, type: 'tel', ph: '10-digit mobile' }) + HS.field('date', 'Event date', { type: 'date' }) + HS.field('msg', 'Message', { type: 'textarea', rows: 3, ph: 'Tell the vendor about your event' }) + '<button class="btn btn-primary btn-block">' + icon('send', 16) + 'Send Enquiry</button></form></aside></div></div></section>',
      mount(vw) {
        const sh = $('#vp-share', vw);
        if (sh) sh.onclick = () => HS.copyShareLink('/vendor/' + encodeURIComponent(v.id), 'Vendor link');
        $('#enq', vw).onsubmit = async e => {
          e.preventDefault();
          const f = e.target;
          if (!HS.validate(f, { name: x => !x && 'Enter your name', phone: x => (/^(\+91)?[6-9]\d{9}$/.test(x.replace(/[\s-]/g, '')) ? '' : 'Enter a valid mobile number') })) return;
          const btn = $('button', f);
          if (btn) { btn.disabled = true; }
          const ok = await saveEnquiry(v.id, HS.formData(f));
          if (btn) { btn.disabled = false; }
          if (ok) f.reset();
        };
      }
    };
  });
  async function saveEnquiry(vid, d) {
    const item = {
      id: 'E' + Date.now(),
      vendorId: vid,
      name: String(d.name || '').trim(),
      phone: String(d.phone || '').trim(),
      date: Date.now(),
      eventDate: String(d.date || '').trim(),
      msg: String(d.msg || '').trim() || 'Please share availability and pricing.',
      status: 'New'
    };
    const es = S.get('enquiries', []);
    es.unshift(item);
    S.set('enquiries', es);
    const vs = S.get('vendors', []);
    const v = vs.find(x => x.id === vid);
    const vName = v ? v.name : 'the vendor';
    try {
      const res = S.lastSync ? await S.lastSync() : { ok: true };
      if (res && res.ok === false) {
        HS.toast(res.error || 'Could not submit enquiry. Please try again.', 'error');
        return false;
      }
    } catch (err) {
      HS.toast((err && err.message) || 'Could not submit enquiry. Please try again.', 'error');
      return false;
    }
    if (v) {
      v.enquiriesCount = (Number(v.enquiriesCount) || 0) + 1;
      S.setLocal('vendors', vs);
    }
    S.notify('New enquiry for ' + vName + ' from ' + item.name, 'vendor', vid);
    HS.toast('Enquiry sent to ' + vName);
    return true;
  }
  HS.saveEnquiry = saveEnquiry;
  HS.pubActions.enquire = d => {
    const v = S.vendor(d.id), u = HS.user();
    const m = HS.modal({ size: 'sm', title: 'Enquire: ' + esc(v.name), body: '<form id="eq" novalidate class="grid" style="gap:12px">' + HS.field('name', 'Your name', { req: 1, value: u ? u.name : '' }) + HS.field('phone', 'Phone', { req: 1, type: 'tel', value: u ? u.mobile : '' }) + HS.field('date', 'Event date', { type: 'date' }) + HS.field('msg', 'Message', { type: 'textarea', rows: 3 }) + '<button class="btn btn-primary btn-block">Send Enquiry</button></form>' });
    m.$('#eq').onsubmit = async e => {
      e.preventDefault();
      if (!HS.validate(e.target, { name: x => !x && 'Enter your name', phone: x => (/^(\+91)?[6-9]\d{9}$/.test(x.replace(/[\s-]/g, '')) ? '' : 'Enter a valid mobile number') })) return;
      const btn = $('button', e.target);
      if (btn) { btn.disabled = true; }
      const ok = await saveEnquiry(v.id, HS.formData(e.target));
      if (btn) { btn.disabled = false; }
      if (ok) m.close();
    };
  };

  /* ============ VENDOR REGISTER ============ */
  HS.route('vendor-register', () => {
    const cats = S.get('categories', []).filter(c => c.enabled);
    return {
      html: C.head('Register as a vendor', 'Reach engaged couples across your city. Registrations are reviewed by our team.', '<a href="#/vendors">Search Event Vendors</a> / Register') + '<section class="section" style="padding-top:26px"><div class="container" style="max-width:860px" id="vr"><div class="card pad"><form id="vf" novalidate class="form-grid">' + HS.field('name', 'Business name', { req: 1 }) + HS.field('owner', 'Owner name', { req: 1 }) + HS.field('phone', 'Calling / Mobile number', { req: 1, type: 'tel', ph: '10-digit calling number' }) + HS.field('whatsapp', 'WhatsApp number', { type: 'tel', ph: 'Enter WhatsApp number (optional if same)' }) + HS.field('email', 'Email', { req: 1, type: 'email' }) + HS.field('website', 'Website URL (optional)', { type: 'url', ph: 'https://yourbusiness.com' }) + HS.field('city', 'Business location (Bihar district)', { req: 1, type: 'select', list: L.bihar.map(c => ({ v: c, l: c })), ph: 'Select district' }) + HS.field('category', 'Category', { type: 'select', req: 1, list: cats.map(c => ({ v: c.key, l: c.label })) }) + HS.field('price', 'Starting price (₹)', { req: 1, type: 'number', attrs: 'min="0"', ph: 'e.g. 50000' }) + HS.field('unit', 'Pricing unit', { type: 'select', list: ['per event', 'per day', 'per plate', 'per bride', 'per wedding', 'starting'], value: 'per event' }) + HS.field('desc', 'Business description', { type: 'textarea', req: 1, cls: 'full', rows: 4, ph: 'Tell couples what makes your business special' }) +
        '<div class="full"><span class="small bold">Portfolio images <span class="muted">(up to 6 images)</span></span><label class="upl mt-s" for="vp" style="display:block">' + icon('imageplus', 28) + '<div class="bold mt-s">Click to upload images</div><div class="tiny muted">JPG / PNG / WebP · upload up to 6 photos (auto-optimized)</div></label><input type="file" id="vp" accept="image/*" multiple class="hide"><div class="upl-grid" id="vp-grid"></div></div><label class="check full"><input type="checkbox" name="terms"><span class="small">I confirm the business information provided is accurate.</span></label><em class="err full" id="v-terr" style="color:var(--bad);font-size:12px;font-style:normal"></em><button class="btn btn-primary btn-lg full">Submit for approval</button></form></div></div></section>',
      mount(v) {
        let imgs = []; const f = $('#vf', v);
        const drawImgs = () => ($('#vp-grid', v).innerHTML = imgs.map((s, i) => '<div class="th"><img src="' + s + '" alt=""><button type="button" data-rm="' + i + '" aria-label="Remove image">' + icon('x', 12) + '</button></div>').join(''));
        $('#vp', v).onchange = async e => {
          for (const file of Array.from(e.target.files)) {
            if (imgs.length >= 6) { HS.toast('Maximum 6 images allowed', 'info'); break; }
            try { imgs.push(await HS.readImage(file, 1000, 'vendors')); } catch (er) { HS.toast(er.message, 'error'); }
          }
          drawImgs(); e.target.value = '';
        };
        $('#vp-grid', v).onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { imgs.splice(+b.dataset.rm, 1); drawImgs(); } };
        f.onsubmit = e => {
          e.preventDefault(); $('#v-terr', v).textContent = '';
          const ok = HS.validate(f, {
            name: x => !x && 'Required', owner: x => !x && 'Required',
            phone: x => (/^(\+91)?[\s-]?[6-9]\d{9}$/.test(x.replace(/\s/g, '')) ? '' : 'Enter a valid calling number'),
            whatsapp: x => (!x || /^(\+?\d[\d\s-]{8,15})$/.test(x.trim()) ? '' : 'Enter a valid WhatsApp number'),
            email: x => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'Enter a valid email'),
            website: x => (!x || HS.safeWebsite(x) ? '' : 'Enter a valid website URL (e.g. https://example.com)'),
            city: x => !x && 'Required', category: x => !x && 'Select a category',
            price: x => (!x || +x <= 0 ? 'Enter a price' : ''), desc: x => (x.length < 20 ? 'Add at least 20 characters' : '')
          });
          if (!f.terms.checked) { $('#v-terr', v).textContent = 'Please confirm to continue'; return; } if (!ok) return;
          const d = HS.formData(f), vs = S.get('vendors', []), id = 'V' + Date.now().toString().slice(-7);
          const gal = imgs.length ? imgs.slice(0, 6) : [1, 2, 3, 4].map(n => 'gen:' + (n + vs.length));
          const u = HS.user();
          const rec = { id, ownerId: u ? u.id : null, name: d.name, owner: d.owner, phone: d.phone, whatsapp: (d.whatsapp || d.phone || '').trim(), website: HS.safeWebsite(d.website), email: d.email, category: d.category, city: d.city, desc: d.desc, price: +d.price, unit: d.unit, rating: 0, reviews: 0, status: 'pending', featured: false, services: ['Custom packages'], gallery: gal, views: 0, enquiriesCount: 0, createdAt: Date.now(), series: [0, 0, 0, 0, 0, 0, 0], owned: true };
          vs.unshift(rec); S.set('vendors', vs); S.set('vendorSession', id); S.notify('Vendor “' + d.name + '” is waiting for approval', 'vendor', id);
          $('#vr', v).innerHTML = '<div class="card pad success"><div class="tick">' + icon('check', 44) + '</div><h2 class="title-l">Registration received!</h2><p class="muted mt-s" style="max-width:460px;margin:8px auto">Thank you, <b>' + esc(d.owner) + '</b>. <b>' + esc(d.name) + '</b> is now <span class="badge warn">Pending Approval</span>. Our team will review your listing shortly.</p><div class="row gap wrap mt" style="justify-content:center"><a class="btn btn-primary" href="#/vendor-dashboard">Open vendor dashboard</a><a class="btn btn-ghost" href="#/vendors">Browse vendors</a></div></div>'; window.scrollTo(0, 0);
        };
      }
    };
  });

  /* ============ VENDOR DASHBOARD ============ */
  HS.route('vendor-dashboard', (a, q) => {
    const u = HS.user();
    const allV = S.get('vendors', []);
    const ownedV = u ? allV.filter(x => x.ownerId === u.id || x.owned) : allV.filter(x => x.owned);
    const sid = S.get('vendorSession');
    let v = sid && S.vendor(sid);
    if (v && HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && u && v.ownerId && v.ownerId !== u.id) v = null;
    if (!v && ownedV.length === 1) { v = ownedV[0]; S.setLocal('vendorSession', v.id); }
    if (!v) {
      const ok = (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled()) ? ownedV : allV;
      return {
        html: C.head('Vendor dashboard', 'Manage your listing, portfolio and enquiries.') + '<section class="section"><div class="container" style="max-width:640px"><div class="card pad"><h3 class="mb">Vendor dashboard</h3>' + (!u && HS.SB && HS.SB.isEnabled && HS.SB.isEnabled() && !ok.length ? '<p class="muted small mb">Sign in to manage your registered vendor listing, or register a new business below.</p><div class="row gap wrap"><a class="btn btn-primary" href="#/login?next=/vendor-dashboard">Sign in</a><a class="btn btn-ghost" href="#/vendor-register">Register your business</a></div>' : ok.length ? '<label class="field"><span>Select your business</span><select id="dv">' + opts(ok.map(x => ({ v: x.id, l: x.name + ' · ' + x.city })), '', 'Select a vendor') + '</select></label><div class="row gap wrap mt"><button class="btn btn-primary" id="dv-go">Open dashboard</button><a class="btn btn-ghost" href="#/vendor-register">Register new vendor</a></div>' : '<p class="muted small mb">No vendor profile is registered under your account yet. Register your business to manage your listing, portfolio and enquiries.</p><a class="btn btn-primary" href="#/vendor-register">Register your business</a>') + '</div></div></section>',
        mount(vw) { const b = $('#dv-go', vw); if (b) b.onclick = () => { const x = $('#dv', vw).value; if (!x) return HS.toast('Select a vendor first', 'error'); S.set('vendorSession', x); HS.render(); }; }
      };
    }
    const tab = q.tab || 'profile';
    const tabs = [['profile', 'Business profile', 'store'], ['portfolio', 'Portfolio', 'image'], ['enquiries', 'Enquiries', 'inbox'], ['views', 'Profile views', 'eye'], ['edit', 'Edit profile', 'edit'], ['status', 'Registration status', 'shield']];
    const enq = S.get('enquiries', []).filter(e => e.vendorId === v.id), stMap = { pending: ['warn', 'Pending Approval'], approved: ['ok', 'Approved'], rejected: ['bad', 'Rejected'], suspended: ['bad', 'Suspended'] }[v.status];
    const cityOpts = (v.city && !L.bihar.includes(v.city) ? [v.city].concat(L.bihar) : L.bihar).map(c => ({ v: c, l: c }));
    let body = '';
    const webUrl = HS.vendorWebsite ? HS.vendorWebsite(v) : '';
    if (tab === 'profile') body = '<div class="grid g2"><div class="card pad"><img src="' + HS.vimg(v, 0) + '" alt="" style="border-radius:14px;aspect-ratio:16/10;object-fit:cover;width:100%"><h3 class="mt-s" style="margin-top:14px">' + esc(v.name) + '</h3><p class="muted small">' + esc(catLabel(v.category)) + ' · ' + esc(v.city) + '</p><p class="mt-s">' + esc(v.desc) + '</p></div><div class="card pad"><div class="kv" style="grid-template-columns:1fr"><div><span>Owner</span>' + esc(v.owner) + '</div><div><span>Calling number</span>' + esc(v.phone || '—') + '</div><div><span>WhatsApp number</span>' + esc(v.whatsapp || v.phone || '—') + '</div><div><span>Website</span>' + (webUrl ? '<a href="' + esc(webUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline">' + esc(webUrl) + '</a>' : '—') + '</div><div><span>Email</span>' + esc(v.email) + '</div><div><span>Starting price</span>' + HS.inr(v.price) + ' ' + esc(v.unit) + '</div><div><span>Status</span><span class="badge ' + stMap[0] + '" style="width:fit-content;text-transform:none;letter-spacing:0;font-size:12px;color:inherit">' + stMap[1] + '</span></div></div><div class="row gap wrap mt"><a class="btn btn-primary btn-sm" href="#/vendor-dashboard?tab=edit">Edit profile</a>' + (v.status === 'approved' ? '<a class="btn btn-ghost btn-sm" href="#/vendor/' + v.id + '">View public page</a>' : '') + '</div></div></div>';
    if (tab === 'portfolio') body = '<div class="card pad"><div class="row between wrap gap mb"><h4>Portfolio (' + v.gallery.length + ' / 6)</h4><label class="btn btn-primary btn-sm" for="pf-add">' + icon('imageplus', 15) + 'Add image</label><input type="file" id="pf-add" accept="image/*" multiple class="hide"></div><div class="grid auto" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">' + v.gallery.map((g, i) => '<div style="position:relative"><img src="' + HS.vimg(v, i) + '" alt="" style="border-radius:14px;aspect-ratio:4/3;object-fit:cover;width:100%"><button class="icon-btn" style="position:absolute;right:8px;top:8px;width:34px;height:34px;color:var(--bad)" data-rm="' + i + '" aria-label="Remove image">' + icon('trash', 15) + '</button></div>').join('') + '</div></div>';
    if (tab === 'enquiries') body = '<div class="card pad"><h4 class="mb">Enquiries (' + enq.length + ')</h4>' + (enq.length ? enq.map(e => '<div class="act-item"><div class="ib">' + HS.initials(e.name) + '</div><div class="grow"><div class="row between wrap gap-s"><b>' + esc(e.name) + '</b><span class="tiny muted">' + HS.ago(e.date) + '</span></div><p class="small muted">' + esc(e.msg) + '</p><div class="row gap-s wrap mt-s"><span class="badge ' + (e.status === 'New' ? 'warn' : 'ok') + '">' + e.status + '</span><span class="tiny muted">' + esc(e.phone) + '</span>' + (e.status === 'New' ? '<button class="btn btn-ghost btn-xs" data-rep="' + e.id + '">Mark replied</button>' : '') + '</div></div></div>').join('') : '<div class="empty">' + icon('inbox') + '<h4>No enquiries yet</h4><p>Enquiries from couples appear here.</p></div>') + '</div>';
    if (tab === 'views') { const mx = Math.max(...v.series, 1); body = '<div class="grid g3 mb"><div class="stat"><div class="ib">' + icon('eye', 22) + '</div><div><b>' + v.views.toLocaleString('en-IN') + '</b><span>Total profile views</span></div></div><div class="stat"><div class="ib">' + icon('inbox', 22) + '</div><div><b>' + v.enquiriesCount + '</b><span>Total enquiries</span></div></div><div class="stat"><div class="ib">' + icon('trend', 22) + '</div><div><b>' + (v.views ? Math.round(v.enquiriesCount / v.views * 100) : 0) + '%</b><span>Enquiry rate</span></div></div></div><div class="card pad"><h4 class="mb">Views – last 7 days</h4><div class="bars" style="margin-bottom:26px">' + v.series.map((n, i) => '<div style="height:' + Math.max(6, n / mx * 100) + '%" title="' + n + ' views"><span>' + ['6d', '5d', '4d', '3d', '2d', 'Yest', 'Today'][i] + '</span></div>').join('') + '</div></div>'; }
    if (tab === 'edit') body = '<div class="card pad"><form id="ve" novalidate class="form-grid">' + HS.field('name', 'Business name', { req: 1, value: v.name }) + HS.field('owner', 'Owner name', { value: v.owner }) + HS.field('phone', 'Calling / Mobile number', { type: 'tel', value: v.phone, ph: '10-digit calling number' }) + HS.field('whatsapp', 'WhatsApp number', { type: 'tel', value: v.whatsapp || '', ph: 'Leave blank to use calling number' }) + HS.field('email', 'Email', { value: v.email }) + HS.field('website', 'Website URL (optional)', { type: 'url', value: v.website || '', ph: 'https://yourbusiness.com' }) + HS.field('city', 'Location (Bihar district)', { type: 'select', list: cityOpts, value: v.city, ph: 'Select district' }) + HS.field('category', 'Category', { type: 'select', list: S.get('categories', []).map(c => ({ v: c.key, l: c.label })), value: v.category }) + HS.field('price', 'Starting price (₹)', { type: 'number', value: v.price }) + HS.field('unit', 'Pricing unit', { value: v.unit }) + HS.field('desc', 'Description', { type: 'textarea', value: v.desc, cls: 'full', rows: 4 }) + '<button class="btn btn-primary full">Save changes</button></form></div>';
    if (tab === 'status') { const idx = { pending: 1, approved: 3, rejected: 2, suspended: 3 }[v.status]; body = '<div class="card pad"><div class="row between wrap gap"><h4>Registration status</h4><span class="badge ' + stMap[0] + '">' + stMap[1] + '</span></div><div class="stepper"><div class="done">Submitted</div><div class="' + (idx >= 2 ? 'done' : 'cur') + '">Under review</div><div class="' + (v.status === 'approved' ? 'done' : v.status === 'rejected' || v.status === 'suspended' ? 'cur' : '') + '">' + (v.status === 'rejected' ? 'Rejected' : v.status === 'suspended' ? 'Suspended' : 'Approved') + '</div></div><p class="muted">' + ({ pending: 'Your listing is currently under review by our team.', approved: 'Your listing is live in the vendor marketplace.', rejected: 'Your listing was not approved. Please update your details or contact support.', suspended: 'Your listing is temporarily hidden by admin.' })[v.status] + '</p></div>'; }
    return {
      html: C.head('Vendor dashboard', esc(v.name) + ' · <span class="badge ' + stMap[0] + '">' + stMap[1] + '</span>', '<a href="#/vendors">Search Event Vendors</a> / Dashboard') + '<section class="section" style="padding-top:20px"><div class="container"><div class="row between wrap gap mb"><div class="tabs grow">' + tabs.map(t => '<a class="tab ' + (t[0] === tab ? 'on' : '') + '" href="#/vendor-dashboard?tab=' + t[0] + '">' + icon(t[2], 16) + t[1] + (t[0] === 'enquiries' ? '<span class="count">' + enq.length + '</span>' : '') + '</a>').join('') + '</div><button class="btn btn-ghost btn-sm" id="vd-out">Switch vendor</button></div>' + body + '</div></section>',
      mount(vw) {
        $('#vd-out', vw).onclick = () => { S.set('vendorSession', null); HS.go('#/vendor-dashboard'); };
        const upd = fn => { const vs = S.get('vendors', []); const target = vs.find(x => x.id === v.id); if (!target) return; fn(target); S.set('vendors', vs); HS.render(); };
        const add = $('#pf-add', vw); if (add) add.onchange = async e => {
          const files = Array.from(e.target.files || []);
          if (!files.length) return;
          const added = [];
          try {
            for (const f0 of files) {
              if (v.gallery.length + added.length >= 6) { HS.toast('Maximum 6 portfolio images allowed', 'info'); break; }
              added.push(await HS.readImage(f0, 1000, 'vendors'));
            }
            if (added.length) { upd(x => { x.gallery = x.gallery.concat(added).slice(0, 6); }); HS.toast(added.length + ' image' + (added.length > 1 ? 's' : '') + ' added'); }
          } catch (er) { HS.toast(er.message, 'error'); } finally { e.target.value = ''; }
        };
        $('.section .container', vw).onclick = e => { const r = e.target.closest('[data-rm]'); if (r) { if (v.gallery.length <= 1) return HS.toast('Keep at least one image', 'error'); upd(x => x.gallery.splice(+r.dataset.rm, 1)); HS.toast('Image removed', 'info'); } const p = e.target.closest('[data-rep]'); if (p) { const es = S.get('enquiries', []); const found = es.find(x => x.id === p.dataset.rep); if (found) { found.status = 'Replied'; S.set('enquiries', es); HS.render(); HS.toast('Marked as replied'); } } };
        const f = $('#ve', vw); if (f) f.onsubmit = e => { e.preventDefault(); if (!HS.validate(f, { name: x => !x && 'Required', whatsapp: x => (!x || /^(\+?\d[\d\s-]{8,15})$/.test(x.trim()) ? '' : 'Enter a valid WhatsApp number'), website: x => (!x || HS.safeWebsite(x) ? '' : 'Enter a valid website URL') })) return; const d = HS.formData(f); d.phone = (d.phone || '').trim(); d.whatsapp = (d.whatsapp || '').trim(); d.website = HS.safeWebsite(d.website); upd(x => Object.assign(x, d, { price: +d.price })); HS.toast('Vendor profile updated'); };
      }
    };
  });
})();
