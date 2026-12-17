/* HumSung – biodata renderer + PDF download (shared by site and admin) */
(function () {
  const { $, $$, esc } = { $: HS.$, $$: HS.$$, esc: HS.esc };
  const A = HS.Art;
  /* ============ BIODATA RENDER (shared with admin + dashboard) ============ */
  /* ---------- translations ---------- */
  const HIV = { Male: 'पुरुष', Female: 'महिला', Unmarried: 'अविवाहित', 'Never Married': 'अविवाहित', Divorced: 'तलाकशुदा', Widowed: 'विधुर / विधवा', 'Awaiting Divorce': 'तलाक प्रक्रियाधीन', Annulled: 'विवाह निरस्त', Hindu: 'हिंदू', Muslim: 'मुस्लिम', Sikh: 'सिख', Christian: 'ईसाई', Jain: 'जैन', Buddhist: 'बौद्ध', 'Very Fair': 'अत्यंत गोरा', Fair: 'गोरा', Wheatish: 'गेहुँआ', 'Wheatish Brown': 'हल्का गेहुँआ', Medium: 'सामान्य', Dusky: 'साँवला', Dark: 'श्याम', 'Joint Family': 'संयुक्त परिवार', 'Nuclear Family': 'एकल परिवार', 'Extended Family': 'विस्तृत परिवार', 'Below ₹2,50,000': '₹2,50,000 से कम', 'Above ₹50,00,000': '₹50,00,000 से अधिक', 'Prefer not to say': 'बताना पसंद नहीं', Pursuing: 'अध्ययनरत', Completed: 'पूर्ण', None: 'कोई नहीं', 'More than 10': '10 से अधिक' };
  const TX = {
    en: { title: 'Marriage Biodata', om: '|| Shree Ganeshay Namah ||', foot: 'humsung.org', yrs: ' years' },
    hi: { title: 'विवाह बायोडाटा', om: '|| श्री गणेशाय नमः ||', foot: 'humsung.org', yrs: ' वर्ष' }
  };
  const SEC = {
    personal: ['Personal Details', 'व्यक्तिगत विवरण'], career: ['Education & Career', 'शिक्षा एवं व्यवसाय'], family: ['Family Details', 'पारिवारिक विवरण'], contactDetails: ['Contact Details', 'संपर्क विवरण'], additional: ['Additional Information', 'अतिरिक्त जानकारी'], partner: ['Partner Expectations', 'जीवनसाथी से अपेक्षाएँ']
  };
  /* field library: key -> [section, English label, Hindi label, long?] */
  const FD = {
    name: ['personal', 'Full Name', 'पूरा नाम'], dob: ['personal', 'Date of Birth', 'जन्म तिथि'], age: ['personal', 'Age', 'आयु'], gender: ['personal', 'Gender', 'लिंग'], height: ['personal', 'Height', 'ऊँचाई'], weight: ['personal', 'Weight', 'वज़न'], complexion: ['personal', 'Complexion', 'रंग'],
    religion: ['personal', 'Religion', 'धर्म'], caste: ['personal', 'Caste', 'जाति'], subcaste: ['personal', 'Sub-caste', 'उप-जाति'], motherTongue: ['personal', 'Mother Tongue', 'मातृभाषा'], nationality: ['personal', 'Nationality', 'राष्ट्रीयता'], gotra: ['personal', 'Gotra', 'गोत्र'], rashi: ['personal', 'Rashi', 'राशि'], marital: ['personal', 'Marital Status', 'वैवाहिक स्थिति'], location: ['personal', 'Location', 'निवास स्थान'],
    birthTime: ['personal', 'Birth Time', 'जन्म समय'], birthPlace: ['personal', 'Place of Birth', 'जन्म स्थान'], languages: ['personal', 'Languages Known', 'भाषाएँ'], diet: ['personal', 'Diet', 'आहार'],
    education: ['career', 'Highest Education Qualification', 'उच्चतम शैक्षणिक योग्यता'], eduStatus: ['career', 'Education Status', 'शिक्षा स्थिति'], passingYear: ['career', 'Passing Year', 'उत्तीर्ण वर्ष'], qualification: ['career', 'Qualification', 'योग्यता'], company: ['career', 'Company Name', 'कंपनी का नाम'], occupation: ['career', 'Occupation', 'व्यवसाय'], income: ['career', 'Annual Income', 'वार्षिक आय'], workLocation: ['career', 'Work Location', 'कार्य स्थान'],
    father: ['family', "Father's Name", 'पिता का नाम'], fatherOcc: ['family', "Father's Occupation", 'पिता का व्यवसाय'], mother: ['family', "Mother's Name", 'माता का नाम'], motherOcc: ['family', "Mother's Occupation", 'माता का व्यवसाय'], brothers: ['personal', 'No of Brothers', 'भाइयों की संख्या'], brothersMarried: ['personal', 'Brothers Married', 'विवाहित भाई'], sisters: ['personal', 'No. of Sisters', 'बहनों की संख्या'], sistersMarried: ['personal', 'Sisters Married', 'विवाहित बहनें'], familyType: ['family', 'Family Type', 'परिवार का प्रकार'], family: ['family', 'Family Background', 'पारिवारिक पृष्ठभूमि'], native: ['family', 'Native Place', 'मूल निवास'], siblings: ['family', 'Siblings', 'भाई-बहन'],
    about: ['additional', 'About Me', 'अपने बारे में', 1], hobbies: ['additional', 'Hobbies & Interests', 'रुचियाँ और शौक'], pref: ['additional', 'Partner Preferences', 'जीवनसाथी से अपेक्षाएँ', 1], contact: ['contactDetails', 'Mobile Number', 'मोबाइल नंबर'], email: ['contactDetails', 'Email', 'ईमेल'], address: ['contactDetails', 'Address', 'पता']
  };
  const DATAKEY = { contact: 'mobile' };   // field key -> data key when different
  const DEFAULT = {
    personal: ['name', 'gender', 'marital', 'dob', 'birthPlace', 'height', 'complexion', 'religion', 'caste', 'gotra', 'rashi', 'education', 'eduStatus', 'passingYear', 'occupation', 'income', 'hobbies', 'brothers', 'brothersMarried', 'sisters', 'sistersMarried'],
    family: ['father', 'mother', 'familyType', 'native'],
    contactDetails: ['contact', 'address']
  };
  const ORDER = ['personal', 'family', 'contactDetails'];
  const TPLS = [
    { key: 'Traditional', cats: 'Traditional', label: 'Traditional Indian', desc: 'Maroon & gold frame, Ganesh invocation, photo beside personal details' },
    { key: 'Royal', cats: 'Premium', label: 'Premium Royal', desc: 'Navy header with gold crest, two-column ribbon sections' },
    { key: 'Floral', cats: 'Elegant', label: 'Elegant Floral', desc: 'Flower corners, round photo, soft rounded cards' },
    { key: 'Minimal', cats: 'Modern', label: 'Modern Minimal', desc: 'Airy whitespace, label-and-detail rows, round photo' },
    { key: 'Classic', cats: 'Traditional', label: 'Classic Traditional', desc: 'Double border, dotted leader lines, framed portrait' },
    { key: 'Professional', cats: 'Modern', label: 'Professional', desc: 'Blue sidebar with photo, resume-style main column' },
    { key: 'Luxury', cats: 'Premium', label: 'Luxury Gold', desc: 'Black and gold, arched portrait, two-column cards' },
    { key: 'Contemporary', cats: 'Modern', label: 'Contemporary', desc: 'Diagonal teal header, colourful detail cards' },
    { key: 'HindiTrad', cats: 'Hindi,Traditional', label: 'Hindi Traditional', desc: 'देवनागरी, केसरिया बॉर्डर, परंपरागत बायोडाटा', hindi: 1 },
    { key: 'HindiModern', cats: 'Hindi,Modern', label: 'Modern Hindi', desc: 'देवनागरी, आधुनिक रंगीन पट्टी और चिप्स', hindi: 1 },
    { key: 'Mandala', cats: 'Community,Traditional', label: 'Heritage Mandala', desc: 'Saffron & maroon mandala corners, centred portrait, boxed sections' },
    { key: 'Lotus', cats: 'Elegant,Community', label: 'Serene Lotus', desc: 'Soft lotus tones, round portrait, dotted-leader rows' },
    { key: 'Phulkari', cats: 'Regional,Community', label: 'Vibrant Phulkari', desc: 'Bold folk-pattern bands, portrait right, colour title bars' },
    { key: 'Arabesque', cats: 'Elegant,Community', label: 'Arabesque Arch', desc: 'Emerald lattice frame with a cream arch and gold detailing' },
    { key: 'Zen', cats: 'Elegant,Modern', label: 'Serene Balance', desc: 'Calm sage palette, circular portrait ring, airy three-column details' },
    { key: 'Heritage', cats: 'Traditional,Regional', label: 'Heritage Gold', desc: 'Gold frieze, ruled two-column layout, general traditional style' },
    { key: 'Temple', cats: 'Regional,Community', label: 'Temple Border', desc: 'Stepped temple-style crest, striped side borders, regional look' },
    { key: 'Universal', cats: 'Modern,Community', label: 'Modern Universal', desc: 'Timeline layout with indigo accents – clean and community-neutral' },
    { key: 'Rajwada', cats: 'Premium,Traditional', label: 'Royal Rajwada', desc: 'Crimson palace arch header, antique gold filigree border, classic ruled tables' },
    { key: 'RoseGold', cats: 'Elegant,Modern', label: 'Blush Rose Gold', desc: 'Soft blush header, brushed rose-gold frame, circular halo portrait' },
    { key: 'Peacock', cats: 'Traditional,Community', label: 'Peacock Mayur', desc: 'Peacock-teal & royal gold crest with two-column ivory detail cards' },
    { key: 'IvorySilk', cats: 'Elegant,Premium', label: 'Ivory & Champagne', desc: 'Warm champagne silk paper, fine hairline accents, editorial elegance' },
    { key: 'SaffronShubh', cats: 'Hindi,Traditional', label: 'Shubh Vivah Hindi', desc: 'केसरिया व सुनहरा शुभ विवाह डिज़ाइन, पारंपरिक हिंदी बायोडाटा', hindi: 1 },
    { key: 'EmeraldCrown', cats: 'Premium,Royal', label: 'Emerald Royal', desc: 'Jewel-emerald banner with antique gold piping and arched portrait' }
  ];
  const ALIAS = { Mehendi: 'Classic', Gulabi: 'Floral', Rani: 'Traditional', Elegant: 'Luxury', Corporate: 'Professional', Hindi: 'HindiTrad' };
  const canon = k => (TPLS.some(t => t.key === k) ? k : ALIAS[k] || 'Traditional');
  const isHindiTpl = k => /^Hindi/.test(k) || k === 'SaffronShubh';


  /* v12 – Symbol & Heading */
  const LOTUS = '<svg class="symsvg" viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><path d="M32 8c6 8 8 17 0 30-8-13-6-22 0-30z"/><path d="M14 20c9 1 16 7 18 18-11 1-18-5-18-18z" opacity=".85"/><path d="M50 20c-9 1-16 7-18 18 11 1 18-5 18-18z" opacity=".85"/><path d="M6 32c9-1 17 3 22 12-10 3-19-1-22-12z" opacity=".7"/><path d="M58 32c-9-1-17 3-22 12 10 3 19-1 22-12z" opacity=".7"/><path d="M12 48c14-2 26 0 40 0-6 6-14 9-20 9s-14-3-20-9z"/></g></svg>';
  const RINGS = '<svg class="symsvg" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4"><circle cx="24" cy="38" r="14"/><circle cx="40" cy="38" r="14"/></g><path d="M32 4l5 6-5 8-5-8z" fill="currentColor"/></svg>';
  const SYMBOLS = [
    { k: 'none', en: 'None', hi: 'कोई नहीं' },
    { k: 'om', en: 'Om', hi: 'ॐ', g: 'ॐ' },
    { k: 'shree', en: 'Shree', hi: 'श्री', g: 'श्री' },
    { k: 'swastik', en: 'Swastik', hi: 'स्वस्तिक', g: '卐' },
    { k: 'onkar', en: 'Ek Onkar', hi: 'एक ओंकार', g: 'ੴ' },
    { k: 'cross', en: 'Cross', hi: 'क्रॉस', g: '✝' },
    { k: 'crescent', en: 'Crescent', hi: 'चाँद', g: '☾' },
    { k: 'lotus', en: 'Lotus', hi: 'कमल', svg: LOTUS },
    { k: 'rings', en: 'Rings', hi: 'अंगूठियाँ', svg: RINGS }
  ];
  const BLESS = [
    { v: '॥ श्री गणेशाय नमः ॥', en: '॥ श्री गणेशाय नमः ॥' }, { v: 'शुभ विवाह', en: 'शुभ विवाह' }, { v: 'श्री गणेशाय नमः', en: 'श्री गणेशाय नमः' },
    { v: 'With Best Wishes', en: 'With Best Wishes' }, { v: 'Best Wishes', en: 'Best Wishes' }, { v: '', en: 'No Blessing Line' }
  ];
  const symInner = k => { const x = SYMBOLS.find(y => y.k === k); return !x || x.k === 'none' ? '' : (x.svg || '<span class="symg">' + x.g + '</span>'); };
  const DEF_HEAD = { en: 'Biodata', hi: 'बायोडाटा' };
  const defaultLayout = tpl => ({ v: 2, sections: ORDER.map(id => ({ id, title: null, fields: DEFAULT[id].map(k => ({ k, label: null })) })) });
  const normalize = (L, tpl) => {
    if (!L || !Array.isArray(L.sections)) return defaultLayout(tpl);
    return { v: 2, sections: L.sections.filter(s => s && s.id).map(s => ({ id: s.id, title: s.title || null, fields: (s.fields || []).filter(f => f && f.k && (FD[f.k] || f.custom)).map(f => (f.custom ? { k: f.k, custom: 1, label: f.label || 'Custom', value: f.value || '' } : { k: f.k, label: f.label || null })) })) };
  };
  const labelOf = (f, lang) => f.label || (f.custom ? 'Custom' : FD[f.k][lang === 'hi' ? 2 : 1]);
  const secTitle = (s, lang) => s.title || (SEC[s.id] ? SEC[s.id][lang === 'hi' ? 1 : 0] : s.id);
  const photoDataCache = new Map();
  const cachePhoto = (url, dataUrl) => {
    if (url && dataUrl && /^data:image\//i.test(dataUrl)) photoDataCache.set(String(url), dataUrl);
  };
  const getCachedPhoto = url => (url ? (photoDataCache.get(String(url)) || '') : '');
  HS.Bio = { SYMBOLS, BLESS, symInner, DEF_HEAD, FIELDS: FD, SECTIONS: SEC, ORDER, TEMPLATES: TPLS, defaultLayout, normalize, labelOf, secTitle, canon, isHindiTpl, DATAKEY, ALIAS, cachePhoto, getCachedPhoto };

  function valueOf(f, d, lang) {
    if (f.custom) return f.value || '';
    const k = f.k; let v;
    if (k === 'dob') v = d.dob ? d.dob.split('-').reverse().join('-') : '';
    else if (k === 'age') { const a = HS.ageFrom(d.dob); v = a ? a + TX[lang].yrs : ''; }
    else v = d[DATAKEY[k] || k] || '';
    if (k === 'marital' && /^never married$/i.test(String(v || '').trim())) v = 'Unmarried';
    if (lang === 'hi' && HIV[v]) v = HIV[v];
    return String(v || '').trim();
  }
  /* rows renderers */
  let EDIT = false; const RA = (sec, r) => EDIT ? ' data-r="' + sec.id + ':' + r.ix + '"' : '', SA = s => EDIT ? ' data-sx="' + s.id + '"' : '';
  const bl = '<span class="bl"></span>', vv = r => (r.value ? esc(r.value) : bl);
  function rowsHTML(sec, kind) {
    const short = sec.rows.filter(r => !r.long), long = sec.rows.filter(r => r.long); let h = '';
    if (short.length) {
      if (kind === 'tbl') h += '<table>' + short.map(r => '<tr' + RA(sec, r) + '><td class="k">' + esc(r.label) + '</td><td class="v">' + vv(r) + '</td></tr>').join('') + '</table>';
      else if (kind === 'kv') h += '<div class="kvg">' + short.map(r => '<div class="kv"' + RA(sec, r) + '><span>' + esc(r.label) + '</span><b>' + vv(r) + '</b></div>').join('') + '</div>';
      else if (kind === 'ld') h += '<div class="ldl">' + short.map(r => '<div class="ld"' + RA(sec, r) + '><span>' + esc(r.label) + '</span><i></i><b>' + vv(r) + '</b></div>').join('') + '</div>';
      else h += '<div class="chips">' + short.map(r => '<span class="chip"' + RA(sec, r) + '><em>' + esc(r.label) + '</em>' + vv(r) + '</span>').join('') + '</div>';
    }
    return h + long.map(r => '<div class="lgf"' + RA(sec, r) + '><b>' + esc(r.label) + '</b>' + (r.value ? '<p>' + esc(r.value) + '</p>' : '<p class="bl-p"><i class="bl-l"></i><i class="bl-l"></i></p>') + '</div>').join('');
  }
  const secHTML = (s, kind, cls) => '<section class="sx sx-' + s.id + (cls ? ' ' + cls : '') + '"><h3' + SA(s) + '><span>' + esc(s.title) + '</span></h3><div class="sb">' + rowsHTML(s, kind) + '</div></section>';

  HS.bioHTML = function (d, lang, tpl, forPdf, layout, edit) {
    EDIT = !!edit;
    tpl = canon(tpl); if (isHindiTpl(tpl)) lang = 'hi'; lang = lang === 'hi' ? 'hi' : 'en';
    const t = TX[lang], L = normalize(layout, tpl);
    const secs = L.sections.map(s => ({ id: s.id, title: secTitle(s, lang), rows: s.fields.map((f, ix) => ({ ix, k: f.k, label: labelOf(f, lang), value: valueOf(f, d, lang), long: !f.custom && !!FD[f.k][3] || (f.custom && f.value && f.value.length > 60) })) })).filter(s => s.rows.length);
    const hasName = L.sections.some(s => s.fields.some(f => f.k === 'name')) && d.name;
    const photo = String(d.photo || d.photoUrl || d.photo_url || '').trim();   /* NO generated/fallback photographs: uploaded photo or the blank placeholder only */
    const ph = photo ? '<div class="ph"><img src="' + esc(photo) + '" alt="Photograph"></div>' : '<div class="ph ph-empty"><span>' + (lang === 'hi' ? 'फ़ोटो अपलोड करें' : 'Upload Photograph') + '</span></div>';
    const title = (d.heading && String(d.heading).trim()) || DEF_HEAD[lang];
    const top = (d.symbol && d.symbol !== 'none' ? '<div class="symtop" data-sym="' + esc(d.symbol) + '">' + symInner(d.symbol) + '</div>' : '') + (d.blessing ? '<div class="blesstop">' + esc(d.blessing) + '</div>' : '');
    const nm = hasName ? esc(d.name) : '<span class="ph-text">' + (lang === 'hi' ? 'आपका नाम' : 'Your Name') + '</span>';
    const ft = '<div class="ft"><a class="ft-link" href="https://humsung.org" target="_blank" rel="noopener noreferrer">' + t.foot + '</a></div>';
    const first = secs[0], rest = secs.slice(1), none = !secs.length ? '<p class="nofields">No fields selected. Add fields in the customize editor.</p>' : '';
    const wrap = (inner, extra) => '<div class="bio-paper bio-t-' + tpl + (lang === 'hi' ? ' hi' : '') + (d.photoFrame === 'circle' ? ' pfm-circle' : d.photoFrame === 'square' ? ' pfm-square' : '') + (extra ? ' ' + extra : '') + '">' + (top ? '<div class="toptag">' + top + '</div>' : '') + inner + '</div>';
    switch (tpl) {
      case 'Traditional':
        return wrap('<i class="dc dc1"></i><i class="dc dc2"></i><i class="dc dc3"></i><i class="dc dc4"></i><div class="bh"><h1>' + esc(title) + '</h1><div class="orn">❖ ❖ ❖</div></div>' + (first ? '<div class="top"><div>' + secHTML(first, 'tbl') + '</div>' + ph + '</div>' : '<div class="top">' + ph + '</div>') + rest.map(s => secHTML(s, 'tbl')).join('') + none + ft);
      case 'Royal':
        return wrap('<div class="rh"><div class="rh-ph">' + ph + '</div><div class="rh-t"><h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div></div></div><div class="rcols">' + secs.map(s => secHTML(s, 'kv')).join('') + '</div>' + none + ft);
      case 'Floral':
        return wrap('<i class="dc dc1"></i><i class="dc dc2"></i><i class="dc dc3"></i><i class="dc dc4"></i><div class="bh"><h1>' + esc(title) + '</h1>' + ph + (hasName ? '<div class="nm">' + esc(d.name) + '</div>' : '') + '</div>' + secs.map(s => secHTML(s, 'kv')).join('') + none + ft);
      case 'Minimal':
        return wrap('<div class="mh"><div><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="bar"></div></div>' + ph + '</div>' + secs.map(s => '<section class="sx sx-' + s.id + '"><h3' + SA(s) + '><span>' + esc(s.title) + '</span></h3><div class="sb">' + rowsHTML(s, 'tbl') + '</div></section>').join('') + none + ft);
      case 'Classic':
        return wrap('<div class="ch">' + ph + '<div class="ch-t"><h1>' + esc(title) + '</h1><div class="rule"></div>' + (hasName ? '<div class="nm">' + esc(d.name) + '</div>' : '') + '</div></div>' + secs.map(s => secHTML(s, 'ld')).join('') + none + ft);
      case 'Professional':
        return wrap('<div class="bh"><h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div></div><div class="cg"><aside class="side">' + ph + (first ? secHTML(first, 'kv') : '') + '</aside><main class="main">' + rest.map(s => secHTML(s, 'tbl')).join('') + none + '</main></div>' + ft);
      case 'Luxury':
        return wrap('<div class="lh">' + ph + '<h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div><div class="gl"></div></div><div class="lg2">' + secs.map(s => secHTML(s, 'kv', s.rows.some(r => r.long) && s.rows.length <= 2 ? 'wide' : '')).join('') + '</div>' + none + ft);
      case 'Contemporary':
        return wrap('<div class="cth"><div class="cth-t"><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1></div></div><div class="cth-ph">' + ph + '</div><div class="cgrid">' + secs.map(s => secHTML(s, 'kv')).join('') + '</div>' + none + ft);
      case 'HindiTrad':
        return wrap('<i class="dc dc1"></i><i class="dc dc2"></i><i class="dc dc3"></i><i class="dc dc4"></i><div class="bh"><h1>' + esc(title) + '</h1></div>' + (first ? '<div class="top">' + ph + '<div>' + secHTML(first, 'tbl') + '</div></div>' : '<div class="top">' + ph + '</div>') + rest.map(s => secHTML(s, 'tbl')).join('') + none + ft);
      case 'Mandala':
        return wrap('<i class="dc dc1"></i><i class="dc dc2"></i><i class="dc dc3"></i><i class="dc dc4"></i><div class="bh"><div class="md"></div>' + ph + '<h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div></div><div class="mg">' + secs.map(s => secHTML(s, 'kv', s.rows.some(r => r.long) && s.rows.length <= 2 ? 'wide' : '')).join('') + '</div>' + none + ft);
      case 'Lotus':
        return wrap('<div class="lt-top">' + ph + '<div class="lt-t"><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="lot">❀ ❀ ❀</div></div></div>' + secs.map(s => secHTML(s, 'ld')).join('') + none + ft);
      case 'Phulkari':
        return wrap('<div class="pk-band"></div><div class="pk-h"><div><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1></div>' + ph + '</div>' + secs.map(s => secHTML(s, 'tbl')).join('') + none + '<div class="pk-band b2"></div>' + ft);
      case 'Arabesque':
        return wrap('<div class="ar-in"><div class="ar-top">' + ph + '<h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div></div><div class="ar-g">' + secs.map(s => secHTML(s, 'kv', s.rows.some(r => r.long) && s.rows.length <= 2 ? 'wide' : '')).join('') + '</div>' + none + '</div>' + ft);
      case 'Zen':
        return wrap('<div class="zn-h"><div class="enso">' + ph + '</div><h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div></div>' + secs.map(s => secHTML(s, 'kv')).join('') + none + ft);
      case 'Heritage':
        return wrap('<div class="hg-fr"></div><div class="hg-h">' + ph + '<div class="hg-t"><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1></div></div><div class="hg-c">' + secs.map(s => secHTML(s, 'tbl')).join('') + '</div>' + none + ft);
      case 'Temple':
        return wrap('<div class="tp-crest"></div><div class="tp-s tp-l"></div><div class="tp-s tp-r"></div><div class="tp-in"><div class="bh"><h1>' + nm + '</h1><div class="sub">' + esc(title) + '</div>' + ph + '</div>' + secs.map(s => secHTML(s, 'tbl')).join('') + none + ft + '</div>');
      case 'Universal':
        return wrap('<div class="un-h"><div><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1></div>' + ph + '</div><div class="un-tl">' + secs.map(s => secHTML(s, 'kv')).join('') + '</div>' + none + ft);
      case 'Rajwada':
        return wrap('<i class="dc dc1"></i><i class="dc dc2"></i><i class="dc dc3"></i><i class="dc dc4"></i><div class="rw-arch"><div class="rw-sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="rw-orn">✦ ❖ ✦</div></div><div class="rw-body">' + (first ? '<div class="rw-top"><div>' + secHTML(first, 'tbl') + '</div>' + ph + '</div>' : '<div class="rw-top">' + ph + '</div>') + rest.map(s => secHTML(s, 'tbl')).join('') + none + '</div>' + ft);
      case 'RoseGold':
        return wrap('<div class="rg-head">' + ph + '<div class="rg-t"><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="rg-line"></div></div></div><div class="rg-grid">' + secs.map(s => secHTML(s, 'kv', s.rows.some(r => r.long) && s.rows.length <= 2 ? 'wide' : '')).join('') + '</div>' + none + ft);
      case 'Peacock':
        return wrap('<div class="pc-bar"></div><div class="pc-head"><div><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="pc-dots">◆ ◆ ◆</div></div>' + ph + '</div><div class="pc-grid">' + secs.map(s => secHTML(s, 'kv', s.rows.some(r => r.long) && s.rows.length <= 2 ? 'wide' : '')).join('') + '</div>' + none + ft);
      case 'IvorySilk':
        return wrap('<div class="is-head"><div class="is-t"><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="is-rule"></div></div>' + ph + '</div><div class="is-body">' + secs.map(s => secHTML(s, 'ld')).join('') + '</div>' + none + ft);
      case 'SaffronShubh':
        return wrap('<div class="ss-toran"></div><div class="ss-head"><div class="ss-sub">' + esc(title) + '</div><h1>' + nm + '</h1><div class="ss-orn">❀ ❖ ❀</div></div>' + (first ? '<div class="ss-top">' + ph + '<div>' + secHTML(first, 'tbl') + '</div></div>' : '<div class="ss-top">' + ph + '</div>') + rest.map(s => secHTML(s, 'tbl')).join('') + none + ft);
      case 'EmeraldCrown':
        return wrap('<div class="ec-band"><div class="ec-t"><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1></div>' + ph + '</div><div class="ec-body">' + secs.map(s => secHTML(s, 'tbl')).join('') + '</div>' + none + ft);
      default: /* HindiModern */
        return wrap('<div class="strip"></div><div class="hm"><div class="hh"><div><div class="sub">' + esc(title) + '</div><h1>' + nm + '</h1></div>' + ph + '</div>' + secs.map(s => secHTML(s, 'chips')).join('') + none + ft + '</div>');
    }
  };
  HS.fitPaper = function (wrap) {
    const fit = $('.paper-fit', wrap), paper = fit && fit.firstElementChild; if (!paper) return;
    const k = Math.min(1, (wrap.clientWidth - 28) / 794); fit.style.transform = 'scale(' + k + ')'; fit.style.width = '794px'; wrap.style.height = Math.ceil(paper.offsetHeight * k + 28) + 'px';
  };
  /* ================= PDF engine (no CDN needed) =================
     1. the biodata is rendered in a dedicated, in-viewport stage (#print-area, hidden but fully laid out – never at left:-10000px)
     2. we wait for fonts + every image, then rasterise that exact element (page CSS + embedded fonts) to a canvas
     3. the canvas is cut into A4 pages at safe boundaries (never through a row/section) and assembled with pdf-lib (vendored locally)
     4. the result is VERIFIED (not blank, page count correct) before it is downloaded; otherwise a clear error + print-to-PDF fallback */
  const ROOT = (document.currentScript && document.currentScript.src || '').replace(/js\/bio\.js.*$/, ''); /* works from / and from /admin/ */
  const PW = 794, PH = 1123, A4 = [595.28, 841.89], SC = 2;
  const cache = {};
  const fetchText = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 8000); return fetch(u, { signal: c.signal }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).finally(() => clearTimeout(t)); };
  const blobData = b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); });
  function pageCss() { return cache.css || (cache.css = Promise.all(['css/base.css', 'css/bio.css'].map(u => fetchText(ROOT + u))).then(a => a.join('\n')).catch(e => { cache.css = null; throw e; })); }
  /* Google fonts → data URIs (latin + devanagari only) so the rasteriser can use them; failure just means system fonts are used */
  function fontCss() {
    if (cache.fonts) return cache.fonts;
    const l = document.querySelector('link[href*="fonts.googleapis.com/css"]'); if (!l) return Promise.resolve('');
    return (cache.fonts = fetchText(l.href, 7000).then(async css => {
      const parts = css.split(/\/\*\s*([\w-]+)\s*\*\//); let keep = '';
      for (let i = 1; i < parts.length; i += 2) if (/^(latin|devanagari)$/.test(parts[i])) keep += parts[i + 1];
      const urls = [...new Set([...keep.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))];
      await Promise.all(urls.map(async u => { try { const r = await fetch(u); if (!r.ok) return; keep = keep.split(u).join(await blobData(await r.blob())); } catch (e) { /* system font fallback */ } }));
      return keep;
    }).catch(() => { cache.fonts = null; return ''; }));
  }
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve();
    return cache.lib || (cache.lib = new Promise((res, rej) => { const s = document.createElement('script'); s.src = ROOT + 'assets/vendor/pdf-lib.min.js'; s.onload = () => (window.PDFLib ? res() : rej(new Error('pdf-lib failed to initialise'))); s.onerror = () => rej(new Error('could not load assets/vendor/pdf-lib.min.js')); document.head.appendChild(s); }).catch(e => { cache.lib = null; throw e; }));
  }
  const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  async function resolveImageToDataUrl(src, liveImg) {
    if (!src) return '';
    if (/^data:image\//i.test(src)) return src;
    const cached = getCachedPhoto(src);
    if (cached) return cached;
    /* 1. Try direct fetch (works for same-origin and CORS-enabled R2/CDN URLs) */
    try {
      const r = await fetch(src, { mode: 'cors', credentials: 'omit' });
      if (r.ok) {
        const b = await r.blob();
        if (b && b.size) {
          const du = await blobData(b);
          cachePhoto(src, du);
          return du;
        }
      }
    } catch (e) {}
    /* 2. Try same-origin server proxy (works when R2/storage lacks CORS headers) */
    if (/^https?:\/\//i.test(src)) {
      try {
        const r2 = await (HS.apiFetch || fetch)(ROOT + 'api/image-proxy?url=' + encodeURIComponent(src));
        if (r2.ok) {
          const b2 = await r2.blob();
          if (b2 && b2.size) {
            const du2 = await blobData(b2);
            cachePhoto(src, du2);
            return du2;
          }
        }
      } catch (e) {}
    }
    /* 3. Fallback: draw live loaded <img> onto canvas */
    if (liveImg && liveImg.complete && liveImg.naturalWidth) {
      try {
        const c = document.createElement('canvas');
        c.width = liveImg.naturalWidth; c.height = liveImg.naturalHeight;
        c.getContext('2d').drawImage(liveImg, 0, 0);
        const du3 = c.toDataURL('image/jpeg', 0.92);
        cachePhoto(src, du3);
        return du3;
      } catch (e) {}
    }
    return src;
  }
  async function ready(stage) {
    try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]); } catch (e) {}
    const imgs = [...stage.querySelectorAll('img')];
    await Promise.all(imgs.map(async im => {
      const rawSrc = im.getAttribute('src') || '';
      const cached = getCachedPhoto(rawSrc);
      if (cached && rawSrc !== cached) im.src = cached;
      if (im.complete && im.naturalWidth) {
        if (im.decode) await im.decode().catch(() => {});
        return;
      }
      await new Promise(res => {
        const done = () => res();
        im.onload = done;
        im.onerror = async () => {
          if (/^https?:\/\//i.test(rawSrc)) {
            const du = await resolveImageToDataUrl(rawSrc, null);
            if (du && /^data:image\//i.test(du)) {
              im.onload = done;
              im.onerror = done;
              im.src = du;
              return;
            }
          }
          done();
        };
        setTimeout(done, 6000);
      });
    }));
    await raf2();
  }
  async function rasterize(paper, W, H) {
    const [css, fonts] = await Promise.all([pageCss(), fontCss()]);
    const clone = paper.cloneNode(true);
    const liveImgs = [...paper.querySelectorAll('img')];
    const cloneImgs = [...clone.querySelectorAll('img')];
    await Promise.all(cloneImgs.map(async (ci, idx) => {
      const src = ci.getAttribute('src') || '';
      const inlined = await resolveImageToDataUrl(src, liveImgs[idx]);
      if (inlined) ci.setAttribute('src', inlined);
      ci.removeAttribute('loading');
      ci.removeAttribute('crossorigin');
    }));
    const xhtml = new XMLSerializer().serializeToString(clone);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '"><div xmlns="http://www.w3.org/1999/xhtml" style="width:' + W + 'px;height:' + H + 'px;margin:0;padding:0"><style><![CDATA[' + fonts + '\n' + css.replace(/\]\]>/g, '') + ']]></style>' + xhtml + '</div></foreignObject></svg>';
    const url = await blobData(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));   /* data: URL (a blob: URL would taint the canvas) */
    try {
      const img = new Image(); img.decoding = 'sync';
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('The browser could not render the biodata layout')); img.src = url; });
      const cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; const cx = cv.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0, cv.width, cv.height); await raf2();           /* first pass lets embedded data-URI photos finish decoding */
      cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      return cv;
    } finally { /* nothing to release */ }
  }
  /* proportion of "ink" (pixels that differ from the paper colour) – a white/empty capture scores ~0 */
  function inkRatio(cv, x, y, w, h) {
    const tw = 160, th = Math.max(8, Math.round(tw * h / w)), t = document.createElement('canvas'); t.width = tw; t.height = th; const c = t.getContext('2d', { willReadFrequently: true });
    c.drawImage(cv, x, y, w, h, 0, 0, tw, th); const px = c.getImageData(0, 0, tw, th).data, n = tw * th; const bg = [px[0], px[1], px[2]]; let ink = 0;
    for (let i = 0; i < n; i++) { const o = i * 4; if (Math.abs(px[o] - bg[0]) + Math.abs(px[o + 1] - bg[1]) + Math.abs(px[o + 2] - bg[2]) > 60) ink++; }
    let dark = 0; for (let i = 0; i < n; i++) { const o = i * 4; if (px[o] + px[o + 1] + px[o + 2] < 500) dark++; }
    return Math.max(ink, dark) / n;
  }
  /* choose page cuts that never slice through a row / short section */
  function planPages(paper, H) {
    const top = paper.getBoundingClientRect().top, R = sel => [...paper.querySelectorAll(sel)].map(e => { const r = e.getBoundingClientRect(); return [r.top - top, r.bottom - top]; }).filter(r => r[1] - r[0] > 2);
    const rows = R('tr,.kv,.ld,.chip,.lgf,.ph,h1,.nm,.ft,.orn,.sub').concat(R('h3').map(r => [r[0], r[1] + 44]), R('.lgf>b').map(r => [r[0], r[1] + 30])), secs = R('.sx').filter(r => r[1] - r[0] < PH * 0.55);
    const ok = (y, list) => !list.some(r => r[0] + 1.5 < y && y < r[1] - 1.5);
    if (H <= PH + 60) return [{ y0: 0, y1: H, fit: H > PH }];
    const pages = []; let pos = 0;
    while (pos < H - 1) {
      let end = Math.min(H, pos + PH);
      if (end < H) { let found = 0; for (const list of [rows.concat(secs), rows]) { for (let y = end; y > pos + PH * 0.5; y -= 2) if (ok(y, list)) { end = y; found = 1; break; } if (found) break; } }
      pages.push({ y0: pos, y1: end }); pos = end;
    }
    const last = pages[pages.length - 1]; if (pages.length > 1 && last.y1 - last.y0 < 40) { pages.pop(); pages[pages.length - 1].y1 = H; pages[pages.length - 1].fit = true; }
    return pages;
  }
  function measureLinks(paper) {
    const pr = paper.getBoundingClientRect();
    return [...paper.querySelectorAll('a.ft-link[href]')].map(a => {
      const r = a.getBoundingClientRect();
      return { href: a.getAttribute('href') || 'https://humsung.org', x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height };
    }).filter(x => x.w > 4 && x.h > 4);
  }
  async function buildPdf(cv, pages, H, linkRects) {
    const { PDFDocument, PDFName, PDFString } = window.PDFLib, doc = await PDFDocument.create();
    const sx = A4[0] / PW, sy = A4[1] / PH;
    for (const p of pages) {
      const pc = document.createElement('canvas'); pc.width = PW * SC; pc.height = PH * SC; const c = pc.getContext('2d');
      const hh = p.y1 - p.y0, bg = cv.getContext('2d', { willReadFrequently: true }).getImageData(3, Math.max(0, Math.min(cv.height - 1, Math.round(p.y1 * SC) - 4)), 1, 1).data;
      c.fillStyle = 'rgb(' + bg[0] + ',' + bg[1] + ',' + bg[2] + ')'; c.fillRect(0, 0, pc.width, pc.height);
      let fitScale = 1, fitX = 0;
      if (hh > PH + 0.5) { fitScale = PH / hh; const w = PW * fitScale; fitX = (PW - w) / 2; c.drawImage(cv, 0, p.y0 * SC, PW * SC, hh * SC, fitX * SC, 0, w * SC, PH * SC); }
      else c.drawImage(cv, 0, p.y0 * SC, PW * SC, hh * SC, 0, 0, PW * SC, hh * SC);
      const jb = await new Promise(r => pc.toBlob(r, 'image/jpeg', 0.93)); if (!jb) throw new Error('Could not encode a page image');
      const im = await doc.embedJpg(new Uint8Array(await jb.arrayBuffer())), pg = doc.addPage(A4); pg.drawImage(im, { x: 0, y: 0, width: A4[0], height: A4[1] });
      /* Attach clickable URI link annotations (e.g. humsung.org at bottom center) */
      if (Array.isArray(linkRects) && linkRects.length && PDFName && PDFString) {
        try {
          const annots = [];
          linkRects.forEach(lr => {
            if (lr.y + lr.h < p.y0 || lr.y > p.y1) return;
            const lx1 = (fitX + lr.x * fitScale) * sx;
            const lx2 = (fitX + (lr.x + lr.w) * fitScale) * sx;
            const lyTop = ((lr.y - p.y0) * fitScale) * sy;
            const lyBot = (((lr.y - p.y0) + lr.h) * fitScale) * sy;
            const pdfY1 = Math.max(0, A4[1] - lyBot - 4);
            const pdfY2 = Math.min(A4[1], A4[1] - lyTop + 4);
            const annot = doc.context.register(doc.context.obj({
              Type: 'Annot',
              Subtype: 'Link',
              Rect: [Math.max(0, lx1 - 6), pdfY1, Math.min(A4[0], lx2 + 6), pdfY2],
              Border: [0, 0, 0],
              A: { Type: 'Action', S: 'URI', URI: PDFString.of(lr.href) }
            }));
            annots.push(annot);
          });
          if (annots.length) pg.node.set(PDFName.of('Annots'), doc.context.obj(annots));
        } catch (e) {}
      }
    }
    doc.setTitle('HumSung Biodata'); doc.setProducer('HumSung'); return doc.save();
  }
  let busy = false;
  HS.downloadBio = async function (d, lang, tpl, onDone, layout) {
    if (busy) return HS.toast('Your PDF is already being prepared…', 'info');
    busy = true; HS.toast('Preparing your PDF…', 'info');
    let pa = $('#print-area'); if (!pa) { pa = document.createElement('div'); pa.id = 'print-area'; document.body.appendChild(pa); }
    pa.innerHTML = HS.bioHTML(d, lang, tpl, true, layout);
    const fname = 'Biodata-' + (d.name || 'HumSung').replace(/[^\wऀ-ॿ-]+/g, '-') + '.pdf';
    try {
      const paper = pa.firstElementChild; if (!paper) throw new Error('Nothing to render');
      await ready(pa);
      const W = PW, H = Math.ceil(paper.getBoundingClientRect().height);
      if (!H || H < 200) throw new Error('The biodata has no height (layout failed)');
      const linkRects = measureLinks(paper);
      await loadPdfLib();
      const cv = await rasterize(paper, W, H), pages = planPages(paper, H);
      if (inkRatio(cv, 0, 0, cv.width, Math.min(cv.height, PH * SC)) < 0.0015) throw new Error('The rendered biodata was blank');
      const bytes = await buildPdf(cv, pages, H, linkRects);
      const chk = await window.PDFLib.PDFDocument.load(bytes);
      if (chk.getPageCount() !== pages.length || bytes.length < 8000) throw new Error('The generated PDF failed verification');
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 15000);
      HS.toast('PDF downloaded (' + pages.length + ' page' + (pages.length > 1 ? 's' : '') + ')'); pa.innerHTML = ''; onDone && onDone({ ok: true, pages: pages.length, file: fname });
      HS.lastPdf = { pages: pages.length, bytes: bytes.length, name: fname };
    } catch (e) {
      console.warn('[HumSung PDF]', e);
      HS.toast('Could not create the PDF file (' + (e && e.message || 'unknown error') + '). Opening the print dialog instead – choose “Save as PDF”.', 'error'); onDone && onDone({ ok: false }); setTimeout(() => { window.print(); }, 600);
      window.addEventListener('afterprint', () => { const p = $('#print-area'); if (p) p.innerHTML = ''; }, { once: true });
    } finally { busy = false; }
  };

  HS.promptBioDownloadMobile = function (d, onConfirm) {
    const initVal = String((d && d.downloadMobile) || '').trim();
    const m = HS.modal({
      size: 'sm',
      title: 'Enter Mobile Number to Download',
      body:
        '<p class="small muted mb">Please enter your 10-digit mobile number to download your biodata PDF.</p>' +
        '<form id="bio-dl-f" novalidate class="grid" style="gap:14px">' +
        HS.field('mobile', 'Mobile Number', { req: 1, type: 'tel', value: initVal, ph: 'Enter 10-digit mobile number' }) +
        '<button class="btn btn-primary btn-block">' + HS.icon('download', 17) + 'Download Biodata PDF</button>' +
        '</form>'
    });
    const form = m.$('#bio-dl-f');
    const inp = form && form.elements.mobile;
    if (inp) setTimeout(() => { inp.focus(); inp.select && inp.select(); }, 60);
    form.onsubmit = e => {
      e.preventDefault();
      if (!HS.validate(form, {
        mobile: x => (/^(\+91)?[\s-]?[6-9]\d{9}$/.test(String(x || '').replace(/[\s-]/g, '')) ? '' : 'Enter a valid 10-digit mobile number')
      })) return;
      const clean = String(form.elements.mobile.value || '').trim();
      if (d) d.downloadMobile = clean;
      m.close();
      onConfirm && onConfirm(clean);
    };
    return m;
  };

})();
