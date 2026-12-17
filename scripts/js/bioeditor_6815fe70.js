/* HumSung – Biodata customization editor (fields, order, labels, live preview) */
(function () {
  const { $, $$, esc, icon } = { $: HS.$, $$: HS.$$, esc: HS.esc, icon: HS.icon };
  const S = HS.Store, B = HS.Bio, A = HS.Art;
  
  HS.route('biodata-editor', () => {
    let draft = S.get('bio_draft', null);
    if (draft && (draft.v === 5 || draft.v === 6 || draft.v === 7)) draft = { v: 8, data: draft.data || {}, lang: draft.lang || 'en', tpl: draft.tpl || 'Traditional', id: draft.id || null, layout: null };
    else if (draft && draft.v !== 8) draft = null;
    if (!draft || !draft.data) return { html: '<div class="container section"><div class="card pad center"><h3>Start with your details</h3><p class="muted mt-s">Fill in the biodata maker first, then customize the layout.</p><a class="btn btn-primary mt" href="#/biodata">Open biodata maker</a></div></div>', mount() {} };
    draft.tpl = B.canon(draft.tpl); if (B.isHindiTpl(draft.tpl)) draft.lang = 'hi';
    const d = draft.data, u = HS.user();
    let lay = B.normalize(draft.layout, draft.tpl);
    const html = HS.C.head('Customize biodata', 'Remove, add, rename and re-order fields and sections – the preview updates instantly and the PDF matches it.', '<a href="#/">Home</a> / <a href="#/biodata">Biodata maker</a> / Customize') +
      '<section class="section" style="padding-top:26px"><div class="container"><div class="seg mtabs" id="mt"><button class="on" data-m="form">Customize</button><button data-m="prev">Live preview</button></div><div class="bio-maker m-form" id="bm"><div class="frm" id="ed">' +
      '<div class="card pad mb"><div class="row between wrap gap"><div class="row gap wrap"><label class="field" style="margin:0;min-width:190px"><span class="tiny muted">Template</span><select id="e-tpl">' + B.TEMPLATES.map(t => '<option value="' + t.key + '">' + esc(t.label) + '</option>').join('') + '</select></label><div><span class="tiny muted" style="display:block">Language</span><div class="seg" id="e-lang"><button type="button" data-l="en">English</button><button type="button" data-l="hi" class="hi">हिंदी</button></div></div></div><div class="row gap wrap"><a class="btn btn-ghost btn-sm" href="#/biodata">' + icon('left', 15) + 'Back to details</a><button class="btn btn-ghost btn-sm" id="e-reset">' + icon('refresh', 15) + 'Restore Default Layout</button></div></div><p class="tiny muted mt-s">Use the pencil to rename a field, the arrows to move it (it crosses into the next section at the edge), ✕ to remove it, or drag the <b>⋮⋮</b> handle. Open “Add More Fields” in any section to bring fields back.</p></div>' +
      '<div class="card pad mb ed-photo"><div class="row gap wrap" style="align-items:center"><div id="e-phw"></div><div><b class="small">Photograph</b><div class="row gap-s mt-s"><label class="btn btn-ghost btn-sm" for="e-phf">' + icon('upload', 15) + 'Upload photo</label><input type="file" id="e-phf" accept="image/*" class="hide"><button type="button" class="btn btn-ghost btn-sm" id="e-phx">Remove</button></div></div></div></div><div id="e-secs"></div></div><aside class="prev"><div class="row between wrap gap mb"><h3 style="font-size:18px">Live preview</h3><span class="badge gray" id="e-badge"></span></div><div class="paper-wrap" id="pw"><div class="paper-fit" id="pf"></div></div><div class="row gap wrap mt"><button class="btn btn-primary grow" id="e-pdf">' + icon('download', 17) + 'Download PDF</button><button class="btn btn-ghost grow" id="e-save">' + icon('check', 17) + 'Save biodata</button></div></aside></div></div></section>';
    return {
      html,
      mount(v) {
        const pf = $('#pf', v), pw = $('#pw', v), host = $('#e-secs', v), hi = () => draft.lang === 'hi';
        const used = () => new Set(lay.sections.flatMap(s => s.fields.filter(f => !f.custom).map(f => f.k)));
        const dk = k => B.DATAKEY[k] || k;
        const draw = () => { draft.layout = lay; pf.innerHTML = HS.bioHTML(d, draft.lang, draft.tpl, false, lay); $('#e-badge', v).textContent = (B.TEMPLATES.find(t => t.key === draft.tpl) || {}).label || ''; HS.fitPaper(pw); S.set('bio_draft', { v: 8, data: d, lang: draft.lang, tpl: draft.tpl, id: draft.id, layout: lay }); };
        const drawD = HS.debounce(draw, 60);
        const dflt = f => B.labelOf({ k: f.k, custom: f.custom, label: null }, draft.lang);
        const collapsed = new Set(), openAdd = new Set(), openCF = new Set(); let menu = null, uid = 0;
        const DOTS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
        const GROUPS = [['Personal', k => B.FIELDS[k][0] === 'personal'], ['Education', k => B.FIELDS[k][0] === 'career'], ['Family', k => B.FIELDS[k][0] === 'family'], ['Contact', k => B.FIELDS[k][0] === 'contactDetails' || ['contact', 'email', 'address'].includes(k)], ['Additional', k => B.FIELDS[k][0] === 'additional' && !['contact', 'email', 'address'].includes(k)]];
        const GHI = { Personal: 'व्यक्तिगत', Education: 'शिक्षा', Family: 'परिवार', Contact: 'संपर्क', Additional: 'अतिरिक्त' };
        const phHTML = () => d.photo ? '<img id="e-ph" alt="Photograph" src="' + d.photo + '" style="width:70px;height:88px;object-fit:cover;border-radius:10px;border:1px solid var(--line)">' : '<div id="e-ph" class="ed-ph-empty">Upload<br>Photograph</div>';
        const fieldRow = (f, si, fi) => {
          const isAge = f.k === 'age' && !f.custom, long = f.custom ? true : !!B.FIELDS[f.k][3];
          const val = f.custom ? (f.value || '') : (isAge ? '' : (d[dk(f.k)] || ''));
          const input = isAge ? '<input class="input" disabled value="Auto from date of birth">' : (long ? '<textarea class="input" rows="2" data-val placeholder="Value">' + esc(val) + '</textarea>' : '<input class="input" data-val value="' + esc(val) + '" placeholder="Value">');
          const empty = !isAge && !String(val).trim();
          const lbl = B.labelOf(f, draft.lang);
          return '<div class="ed-f' + (empty ? ' is-empty' : '') + (long ? ' long' : '') + '" data-si="' + si + '" data-fi="' + fi + '" data-k="' + f.k + '"><div class="ed-ft"><span class="dh" draggable="true" title="Drag to move">⋮⋮</span><span class="ed-lt" data-lt>' + esc(lbl) + '</span>' +
            '<button type="button" class="ed-ib sm" data-fe title="Edit field name" aria-label="Edit field name">' + icon('edit', 13) + '</button><button type="button" class="ed-ib sm" data-fu title="Move up" aria-label="Move field up">' + icon('up', 13) + '</button><button type="button" class="ed-ib sm" data-fd title="Move down" aria-label="Move field down">' + icon('down', 13) + '</button><button type="button" class="ed-ib sm x" data-fx title="Remove field" aria-label="Remove field">' + icon('x', 13) + '</button></div>' +
            '<div class="ed-val">' + input + '</div>' + (empty ? '<small class="ed-empty">Empty – shows a blank line in the biodata</small>' : '') + '</div>';
        };
        const addPanel = (s, si) => {
          const u2 = used(); let h = '';
          GROUPS.forEach(([g, fn]) => { const ks = Object.keys(B.FIELDS).filter(k => fn(k) && !u2.has(k)); if (ks.length) h += '<div class="ed-grp"><h5>' + (hi() ? GHI[g] : g) + '</h5><div class="ed-chips">' + ks.map(k => '<button type="button" class="ed-chip" data-ak="' + k + '">+ ' + esc(B.FIELDS[k][hi() ? 2 : 1]) + '</button>').join('') + '</div></div>'; });
          if (!h) h = '<p class="tiny muted">All standard fields are already in your biodata.</p>';
          h += '<div class="ed-grp"><h5>Custom</h5><div class="ed-chips"><button type="button" class="ed-chip cu" data-cfo>' + '+ Custom Field</button></div>' +
            (openCF.has(s.id) ? '<div class="ed-cf"><div class="g2"><label class="field" style="margin:0"><span class="tiny">Field name *</span><input class="input" data-cn placeholder="e.g. Blood Group, Manglik"></label><label class="field" style="margin:0"><span class="tiny">Value (optional)</span><input class="input" data-cv placeholder="Value to show"></label></div><div class="ed-err" data-ce></div><button type="button" class="btn btn-primary btn-sm" data-ca>' + icon('plus', 15) + 'Add custom field</button></div>' : '') + '</div>';
          return h;
        };
        const secHead = s => { const t = B.secTitle(s, draft.lang); return '<div class="ed-sh"><span class="dh" draggable="true" title="Drag section">⋮⋮</span><span class="ed-stt" data-stt>' + esc(t) + '<small>' + s.fields.length + ' field' + (s.fields.length === 1 ? '' : 's') + '</small></span>' +
          '<button type="button" class="ed-ib" data-sm title="Section options" aria-label="Section options" aria-haspopup="true">' + DOTS + '</button><button type="button" class="ed-ib" data-sc title="Collapse / expand" aria-label="Collapse or expand section"><span class="ed-chev">' + icon('down', 16) + '</span></button>' + (menu === s.id ? menuHTML(s) : '') + '</div>'; };
        const menuHTML = s => { const si = lay.sections.indexOf(s); return '<div class="ed-menu" role="menu"><button type="button" data-mr>' + icon('edit', 15) + 'Rename section</button><button type="button" data-su' + (si === 0 ? ' disabled' : '') + '>' + icon('up', 15) + 'Move section up</button><button type="button" data-sd' + (si === lay.sections.length - 1 ? ' disabled' : '') + '>' + icon('down', 15) + 'Move section down</button><button type="button" class="danger" data-sx>' + icon('trash', 15) + 'Remove section</button></div>'; };
        const render = () => {
          const hasPartner = lay.sections.some(s => s.id === 'partner');
          host.innerHTML = lay.sections.map((s, si) => '<div class="card ed-sec' + (collapsed.has(s.id) ? ' collapsed' : '') + '" data-si="' + si + '" data-id="' + s.id + '">' + secHead(s) + '<div class="ed-body"><div class="ed-fl">' + (s.fields.length ? s.fields.map((f, fi) => fieldRow(f, si, fi)).join('') : '<p class="tiny muted ed-none">No fields in this section – add one below or drag a field here.</p>') + '</div>' +
            '<div class="ed-addbar"><button type="button" class="ed-tg" data-addtg aria-expanded="' + openAdd.has(s.id) + '">' + icon('plus', 15) + (openAdd.has(s.id) ? 'Hide' : 'Add More Fields') + '</button>' + (openAdd.has(s.id) ? '<div class="ed-addp">' + addPanel(s, si) + '</div>' : '') + '</div></div></div>').join('') +
            '<div class="ed-newsec" id="e-newsec"><h4>Add a Section</h4><p class="tiny muted mb">Create another section for your biodata.</p><div class="row gap wrap">' + (hasPartner ? '' : '<button type="button" class="btn btn-ghost btn-sm" id="e-ap">' + icon('plus', 15) + 'Partner Expectations</button>') + '<button type="button" class="btn btn-ghost btn-sm" id="e-ac">' + icon('plus', 15) + 'Custom Section</button></div><div id="e-csf" class="hide ed-cf"><label class="field" style="margin:0"><span class="tiny">Section title *</span><input class="input" id="e-cst" placeholder="e.g. Horoscope, Property, References"></label><div class="ed-err" id="e-cse"></div><button type="button" class="btn btn-primary btn-sm" id="e-csa">Add section</button></div></div>';
          $('#e-tpl', v).value = draft.tpl; $$('#e-lang button', v).forEach(b => b.classList.toggle('on', b.dataset.l === draft.lang));
        };
        const mv = (arr, a, b) => { if (b < 0 || b >= arr.length) return false; arr.splice(b, 0, arr.splice(a, 1)[0]); return true; };
        const struct = () => { render(); draw(); };
        const allLabels = () => lay.sections.flatMap(s => s.fields.map(f => B.labelOf(f, draft.lang).toLowerCase()));
        const editLabel = (row) => {
          const si = +row.closest('.ed-sec').dataset.si, f = lay.sections[si].fields[+row.dataset.fi], span = $('[data-lt]', row); if (!span || $('.ed-li', row)) return;
          const inp = document.createElement('input'); inp.className = 'input ed-li'; inp.value = B.labelOf(f, draft.lang); inp.setAttribute('aria-label', 'Field name'); inp.dataset.li = 1; span.replaceWith(inp); inp.focus(); inp.select(); let done = false;
          const fin = ok => { if (done) return; done = true; if (ok) { const nv = inp.value.trim(); if (!nv) { if (!f.custom) f.label = null; } else if (nv !== B.labelOf(f, draft.lang)) f.label = nv; if (f.custom && !f.label) f.label = 'Custom'; struct(); } else render(); };
          inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); fin(true); } else if (e.key === 'Escape') { e.preventDefault(); fin(false); } };
          inp.onblur = () => fin(true);
        };
        const editSec = sec => {
          const s = lay.sections[+sec.dataset.si], span = $('[data-stt]', sec); if (!span) return; menu = null;
          const inp = document.createElement('input'); inp.className = 'input ed-st'; inp.value = B.secTitle(s, draft.lang); inp.setAttribute('aria-label', 'Section name'); inp.dataset.sti = 1; $('.ed-menu', sec) && $('.ed-menu', sec).remove(); span.replaceWith(inp); inp.focus(); inp.select(); let done = false;
          const fin = ok => { if (done) return; done = true; if (ok) { const nv = inp.value.trim(); s.title = (!nv || nv === (B.SECTIONS[s.id] ? B.SECTIONS[s.id][hi() ? 1 : 0] : '')) ? (B.SECTIONS[s.id] ? null : s.title) : nv; struct(); } else render(); };
          inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); fin(true); } else if (e.key === 'Escape') { e.preventDefault(); fin(false); } };
          inp.onblur = () => fin(true);
        };
        host.addEventListener('click', async e => {
          const sec = e.target.closest('.ed-sec'), row = e.target.closest('.ed-f');
          if (!sec) { if (e.target.closest('#e-ap')) { const pi = lay.sections.findIndex(s => s.fields.some(f => f.k === 'pref' && !f.custom)); let fld = { k: 'pref', label: null }; if (pi >= 0) { const j = lay.sections[pi].fields.findIndex(f => f.k === 'pref' && !f.custom); fld = lay.sections[pi].fields.splice(j, 1)[0]; } lay.sections.push({ id: 'partner', title: null, fields: [fld] }); struct(); HS.toast('Partner Expectations section added'); }
            else if (e.target.closest('#e-ac')) { $('#e-csf', v).classList.toggle('hide'); const i = $('#e-cst', v); i.focus(); }
            else if (e.target.closest('#e-csa')) { const t = $('#e-cst', v).value.trim(), er = $('#e-cse', v); if (!t) { er.textContent = 'Please enter a section title.'; return $('#e-cst', v).focus(); } if (lay.sections.some(s => B.secTitle(s, draft.lang).toLowerCase() === t.toLowerCase())) { er.textContent = '“' + t + '” already exists.'; return; } const id = 'cs' + Date.now().toString(36) + (uid++); lay.sections.push({ id, title: t, fields: [] }); openAdd.add(id); struct(); HS.toast(t + ' section added'); } return; }
          const si = +sec.dataset.si, s = lay.sections[si], fs = s.fields;
          if (e.target.closest('[data-sm]')) { menu = menu === s.id ? null : s.id; return render(); }
          if (e.target.closest('[data-sc]')) { collapsed.has(s.id) ? collapsed.delete(s.id) : collapsed.add(s.id); menu = null; return render(); }
          if (e.target.closest('[data-mr]')) return editSec(sec);
          if (e.target.closest('[data-su]')) { menu = null; if (mv(lay.sections, si, si - 1)) struct(); else render(); return; }
          if (e.target.closest('[data-sd]')) { menu = null; if (mv(lay.sections, si, si + 1)) struct(); else render(); return; }
          if (e.target.closest('[data-sx]')) { menu = null; render(); if (await HS.confirm('Remove the “' + B.secTitle(s, draft.lang) + '” section? Its fields return to the Add More Fields list. Details you have typed are not deleted (custom fields in it are).', 'Remove section')) { lay.sections.splice(lay.sections.indexOf(s), 1); struct(); HS.toast('Section removed'); } return; }
          if (e.target.closest('[data-addtg]')) { openAdd.has(s.id) ? openAdd.delete(s.id) : openAdd.add(s.id); return render(); }
          if (e.target.closest('[data-cfo]')) { openCF.has(s.id) ? openCF.delete(s.id) : openCF.add(s.id); render(); const n = $('[data-si="' + si + '"] [data-cn]', host); n && n.focus(); return; }
          const ak = e.target.closest('[data-ak]'); if (ak) { fs.push({ k: ak.dataset.ak, label: null }); collapsed.delete(s.id); struct(); return HS.toast(ak.textContent.replace(/^\+ /, '') + ' added'); }
          if (e.target.closest('[data-ca]')) {
            const nm = $('[data-cn]', sec).value.trim(), val = $('[data-cv]', sec).value, err = $('[data-ce]', sec);
            if (!nm) { err.textContent = 'Please enter a field name.'; return $('[data-cn]', sec).focus(); }
            if (allLabels().includes(nm.toLowerCase())) { err.textContent = '“' + nm + '” already exists in your biodata.'; return; }
            fs.push({ k: 'x' + Date.now().toString(36) + (uid++), custom: 1, label: nm, value: val }); collapsed.delete(s.id); struct(); return HS.toast(nm + ' added');
          }
          if (row) { const fi = +row.dataset.fi;
            if (e.target.closest('[data-fe]')) return editLabel(row);
            if (e.target.closest('[data-fx]')) { fs.splice(fi, 1); struct(); }
            else if (e.target.closest('[data-fu]')) { if (fi > 0) { mv(fs, fi, fi - 1); struct(); } else if (si > 0) { lay.sections[si - 1].fields.push(fs.splice(fi, 1)[0]); struct(); } }
            else if (e.target.closest('[data-fd]')) { if (fi < fs.length - 1) { mv(fs, fi, fi + 1); struct(); } else if (si < lay.sections.length - 1) { lay.sections[si + 1].fields.unshift(fs.splice(fi, 1)[0]); struct(); } }
          }
        });
        document.addEventListener('click', function oc(e) { if (!host.isConnected) return document.removeEventListener('click', oc); if (menu && !e.target.closest('.ed-menu,[data-sm]')) { menu = null; render(); } });
        host.addEventListener('input', e => {
          const row = e.target.closest('.ed-f'), sec = e.target.closest('.ed-sec'); if (!sec || !row || !e.target.matches('[data-val]')) return;
          const f = lay.sections[+sec.dataset.si].fields[+row.dataset.fi];
          if (f.custom) f.value = e.target.value; else d[dk(f.k)] = e.target.value;
          const emp = !e.target.value.trim(); row.classList.toggle('is-empty', emp); const hint = $('.ed-empty', row); if (emp && !hint) row.insertAdjacentHTML('beforeend', '<small class="ed-empty">Empty – shows a blank line in the biodata</small>'); if (!emp && hint) hint.remove();
          drawD();
        });
        /* drag & drop (HTML5) – fields (also across sections) and sections */
        let drag = null;
        host.addEventListener('dragstart', e => {
          const h = e.target.closest('.dh'); if (!h) return; const row = h.closest('.ed-f'), sec = h.closest('.ed-sec');
          drag = row ? { t: 'f', si: +sec.dataset.si, fi: +row.dataset.fi } : { t: 's', si: +sec.dataset.si };
          try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'x'); e.dataTransfer.setDragImage(row || sec, 20, 20); } catch (er) {}
          setTimeout(() => (row || sec).classList.add('dragging'), 0);
        });
        const clear = () => { $$('.dragging,.over,.over-end', host).forEach(x => x.classList.remove('dragging', 'over', 'over-end')); };
        host.addEventListener('dragend', () => { clear(); drag = null; });
        host.addEventListener('dragover', e => {
          if (!drag) return; const row = e.target.closest('.ed-f'), sec = e.target.closest('.ed-sec');
          if (drag.t === 'f' && (row || sec)) { e.preventDefault(); $$('.over,.over-end', host).forEach(x => x.classList.remove('over', 'over-end')); (row || sec).classList.add(row ? 'over' : 'over-end'); }
          else if (drag.t === 's' && sec) { e.preventDefault(); $$('.over', host).forEach(x => x.classList.remove('over')); sec.classList.add('over'); }
        });
        host.addEventListener('drop', e => {
          if (!drag) return; e.preventDefault(); const row = e.target.closest('.ed-f'), sec = e.target.closest('.ed-sec'); if (!sec) return clear();
          const ti = +sec.dataset.si;
          if (drag.t === 's') { if (mv(lay.sections, drag.si, ti)) { drag = null; return struct(); } }
          else { const f = lay.sections[drag.si].fields.splice(drag.fi, 1)[0]; const at = row ? +row.dataset.fi : lay.sections[ti].fields.length; lay.sections[ti].fields.splice(at, 0, f); drag = null; return struct(); }
          drag = null; clear();
        });
        const setPh = () => { $('#e-phw', v).innerHTML = phHTML(); };
        $('#e-phf', v).onchange = async e => {
          const f0 = e.target.files && e.target.files[0]; if (!f0) return;
          try {
            const rawDataUrl = await new Promise((res, rej) => {
              const fr = new FileReader();
              fr.onerror = () => rej(new Error('Could not read image'));
              fr.onload = () => {
                const im = new Image();
                im.onerror = () => rej(new Error('Invalid image'));
                im.onload = () => {
                  const sc = Math.min(1, 560 / Math.max(im.width, im.height));
                  const cv = document.createElement('canvas');
                  cv.width = Math.max(1, Math.round(im.width * sc));
                  cv.height = Math.max(1, Math.round(im.height * sc));
                  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
                  res(cv.toDataURL('image/jpeg', 0.9));
                };
                im.src = fr.result;
              };
              fr.readAsDataURL(f0);
            });
            let outUrl = rawDataUrl;
            if (HS.SB && HS.SB.uploadDataUrl && HS.SB.isEnabled && HS.SB.isEnabled()) {
              try {
                const up = await HS.SB.uploadDataUrl(rawDataUrl, 'biodatas');
                if (up) { outUrl = up; B.cachePhoto && B.cachePhoto(up, rawDataUrl); }
              } catch (er) { outUrl = rawDataUrl; }
            }
            d.photo = outUrl; setPh(); draw(); HS.toast('Photo updated');
          } catch (er) { HS.toast((er && er.message) || 'Could not load photo', 'error'); } finally { e.target.value = ''; }
        };
        $('#e-phx', v).onclick = () => { d.photo = ''; $('#e-phf', v).value = ''; setPh(); draw(); };
        /* top controls */
        $('#e-tpl', v).onchange = e => { draft.tpl = e.target.value; if (B.isHindiTpl(draft.tpl)) draft.lang = 'hi'; struct(); };
        $('#e-lang', v).onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; draft.lang = b.dataset.l; if (draft.lang === 'en' && B.isHindiTpl(draft.tpl)) draft.tpl = 'Traditional'; struct(); };
        $('#e-reset', v).onclick = async () => { if (await HS.confirm('Restore the default fields and section order? Custom fields and renamed labels will be removed (your entered details are kept).', 'Restore default')) { lay = B.defaultLayout(draft.tpl); struct(); HS.toast('Default layout restored'); } };
        $('#mt', v).onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; $$('#mt button', v).forEach(x => x.classList.toggle('on', x === b)); $('#bm', v).className = 'bio-maker m-' + b.dataset.m; setTimeout(() => HS.fitPaper(pw), 30); };
        const resize = () => HS.fitPaper(pw); window.addEventListener('resize', resize); const iv = setInterval(() => { if (!pw.isConnected) { clearInterval(iv); window.removeEventListener('resize', resize); } }, 1500);
        function save(dl) {
          if (!d.name) { HS.toast('Please enter a name first (Back to details)', 'error'); return null; }
          const bs = S.get('biodatas', []); let rec = draft.id && bs.find(b => b.id === draft.id);
          if (!rec) { rec = { id: 'B' + String(100 + bs.length + 1) + Date.now().toString(36).slice(-3).toUpperCase(), downloads: 0, createdAt: Date.now(), ownerId: u ? u.id : null }; bs.unshift(rec); S.notify('New biodata created: ' + d.name, 'biodata', rec.id); }
          rec.data = Object.assign({}, d); rec.updatedAt = Date.now(); rec.template = draft.tpl; rec.layout = JSON.parse(JSON.stringify(lay)); rec.lang = draft.lang === 'hi' ? 'Hindi' : 'English'; if (dl) rec.downloads++;
          draft.id = rec.id; S.set('biodatas', bs); S.set('bio_draft', { v: 8, data: d, lang: draft.lang, tpl: draft.tpl, id: rec.id, layout: lay }); if (u) S.set('mybio_' + u.id, rec.id); return rec;
        }
        $('#e-save', v).onclick = () => { if (save(false)) HS.toast('Customized biodata saved'); };
        $('#e-pdf', v).onclick = () => { if (!d.name) return HS.toast('Please enter Full Name first (Back to details)', 'error'); HS.promptBioDownloadMobile(d, mob => { const r = save(true); HS.downloadBio(d, draft.lang, draft.tpl, res => { if (r && res && res.ok) { if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled()) HS.SB.rpc.biodataDownload(r.id, { name: d.name, mobile: mob || d.downloadMobile || d.phone || '', template: draft.tpl, lang: draft.lang }); else S.notify('Biodata downloaded successfully: ' + d.name + (mob ? ' (Mobile: ' + mob + ')' : ''), 'biodata', r.id); } }, lay); }); };
        setPh(); render(); draw(); setTimeout(() => HS.fitPaper(pw), 60);
      }
    };
  });
})();
