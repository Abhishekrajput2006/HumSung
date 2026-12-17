/* HumSung – procedural illustrated portraits & scenes */
HS.Art = (function () {
  const cache = {};
  function rng(seed) {
    seed = String(seed);
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const uri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  const skins = ['#F3CFAE', '#E9BB92', '#DDA97C', '#C98F62', '#B67A4E', '#A06640'];
  const hairs = ['#1b1210', '#2a1a14', '#3a2418', '#150f0e'];
  const bgs = [['#fde6ee', '#f7c6d6'], ['#fdf1d8', '#f2d9a2'], ['#e8e3f8', '#cfc6f0'], ['#e0f4ed', '#bde5d4'], ['#ffe8dc', '#f9c7ac'], ['#e3edfa', '#bfd5f2']];
  const cloF = ['#B5195F', '#6B0F3A', '#C9A24B', '#1f6f5c', '#7a3fa0', '#d2542d', '#2c5aa0', '#e0457b'];
  const cloM = ['#f4efe6', '#2c3e5c', '#7b2d3b', '#3b5d4a', '#e8dcc6', '#4a4a5e', '#a1553a', '#f6f6f6'];

  function portrait(seed, gender, mod) {
    const key = 'p' + seed + gender + (mod || '');
    if (cache[key]) return cache[key];
    const r = rng(seed + gender);
    const skin = pick(r, skins), hair = pick(r, hairs), bg = pick(r, bgs);
    const f = gender === 'F';
    const clo = f ? pick(r, cloF) : pick(r, cloM);
    const acc = f ? '#C9A24B' : '#2a1a14';
    const dark = 'rgba(0,0,0,.18)';
    const id = 'g' + Math.floor(r() * 1e6);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + bg[0] + '"/><stop offset="1" stop-color="' + bg[1] + '"/></linearGradient></defs>';
    s += '<rect width="200" height="200" fill="url(#' + id + ')"/>';
    s += '<circle cx="' + (30 + r() * 20) + '" cy="' + (30 + r() * 30) + '" r="' + (18 + r() * 14) + '" fill="#fff" opacity=".35"/>';
    s += '<circle cx="' + (150 + r() * 25) + '" cy="' + (50 + r() * 50) + '" r="' + (10 + r() * 12) + '" fill="#fff" opacity=".3"/>';
    if (f) s += '<path d="M60 84C54 26 146 26 140 84L150 172C122 184 78 184 50 172Z" fill="' + hair + '"/>';
    // body
    s += '<path d="M14 205C18 160 52 142 100 142S182 160 186 205Z" fill="' + clo + '"/>';
    if (f) {
      s += '<path d="M100 142C130 146 160 160 170 205H120C122 180 112 160 100 142Z" fill="' + acc + '" opacity=".85"/>';
      s += '<path d="M72 148Q100 176 128 148" fill="none" stroke="#C9A24B" stroke-width="3"/><circle cx="100" cy="166" r="3.2" fill="#C9A24B"/>';
    } else {
      s += '<path d="M84 142L100 168 116 142Z" fill="' + skin + '"/>';
      s += '<path d="M100 168V205" stroke="' + dark + '" stroke-width="2"/>';
    }
    s += '<rect x="87" y="116" width="26" height="32" rx="10" fill="' + skin + '"/>';
    s += '<rect x="87" y="132" width="26" height="8" fill="' + dark + '" opacity=".5"/>';
    // face
    s += '<ellipse cx="100" cy="88" rx="33" ry="40" fill="' + skin + '"/>';
    s += '<ellipse cx="67" cy="94" rx="5" ry="8" fill="' + skin + '"/><ellipse cx="133" cy="94" rx="5" ry="8" fill="' + skin + '"/>';
    // hair front
    if (f) {
      s += '<path d="M66 84C62 40 138 40 134 84C130 64 118 56 100 56 82 56 70 64 66 84Z" fill="' + hair + '"/>';
      s += '<path d="M100 54C88 56 74 64 68 88" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3"/>';
    } else {
      const st = r();
      if (st < 0.8) s += '<path d="M65 86C58 36 142 36 135 86C132 66 124 56 100 54 76 56 68 66 65 86Z" fill="' + hair + '"/>';
      else s += '<path d="M62 82C56 28 144 28 138 82C136 56 120 46 100 46 80 46 64 56 62 82Z" fill="' + hair + '"/><circle cx="100" cy="34" r="9" fill="' + hair + '"/>';
    }
    // features
    s += '<ellipse cx="86" cy="92" rx="3.4" ry="2.6" fill="#1b1210"/><ellipse cx="114" cy="92" rx="3.4" ry="2.6" fill="#1b1210"/>';
    s += '<path d="M78 84Q86 80 94 84M106 84Q114 80 122 84" stroke="' + hair + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    s += '<path d="M100 94Q96 106 100 108" stroke="rgba(0,0,0,.22)" stroke-width="2" fill="none" stroke-linecap="round"/>';
    if (f) {
      s += '<path d="M91 114Q100 121 109 114Q100 117 91 114Z" fill="#b0304e" stroke="#b0304e" stroke-width="2.4" stroke-linejoin="round"/>';
      s += '<circle cx="100" cy="68" r="2.4" fill="#c1121f"/>';
      s += '<circle cx="68" cy="103" r="3" fill="#C9A24B"/><circle cx="132" cy="103" r="3" fill="#C9A24B"/>';
      s += '<circle cx="78" cy="104" r="6" fill="#e9758a" opacity=".22"/><circle cx="122" cy="104" r="6" fill="#e9758a" opacity=".22"/>';
    } else {
      s += '<path d="M90 113Q100 119 110 113" stroke="#8a3a45" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
      const m = r();
      if (m < 0.45) s += '<path d="M72 100Q76 128 100 130Q124 128 128 100Q122 118 100 120Q78 118 72 100Z" fill="' + hair + '" opacity=".85"/>';
      else if (m < 0.7) s += '<path d="M90 108Q100 104 110 108Q100 112 90 108Z" fill="' + hair + '"/>';
      if (r() < 0.3) s += '<g fill="none" stroke="#2a2a2a" stroke-width="2"><circle cx="86" cy="92" r="9"/><circle cx="114" cy="92" r="9"/><path d="M95 92h10"/></g>';
    }
    s += '</svg>';
    return (cache[key] = uri(s));
  }

  /* vendor category scenes */
  const catPal = {
    photographers: ['#3b1d4a', '#b5195f', 'camera'], makeup: ['#7a2a4f', '#e58ba8', 'brush'], planners: ['#1f4b4a', '#c9a24b', 'clip'],
    caterers: ['#7a3a12', '#e8a33d', 'utensils'], decorators: ['#5a1b3b', '#e86a92', 'flower'], venues: ['#233a5e', '#8fb4e8', 'bldg'],
    tents: ['#6b2a1a', '#f0b27a', 'tent'], events: ['#2b2a5e', '#9b8cf0', 'sparkle'], jewellery: ['#4a2a0f', '#e6c36a', 'gem'], bridal: ['#6b0f3a', '#f2a3bf', 'shirt']
  };
  function scene(cat, seed, w, h) {
    w = w || 640; h = h || 420;
    const key = 's' + cat + seed + w;
    if (cache[key]) return cache[key];
    const p = catPal[cat] || catPal.planners, r = rng(cat + seed);
    const a = p[0], b = p[1];
    const ang = Math.floor(r() * 360);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="a" gradientTransform="rotate(' + ang + ' .5 .5)"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient><radialGradient id="o"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
    s += '<rect width="' + w + '" height="' + h + '" fill="url(#a)"/>';
    for (let i = 0; i < 9; i++) s += '<circle cx="' + (r() * w) + '" cy="' + (r() * h) + '" r="' + (14 + r() * 60) + '" fill="url(#o)" opacity="' + (0.25 + r() * 0.5) + '"/>';
    // arch frame
    const ax = w * (0.3 + r() * 0.4), aw = w * 0.3;
    s += '<path d="M' + (ax - aw / 2) + ' ' + h + 'V' + (h * 0.45) + 'a' + (aw / 2) + ' ' + (aw / 2) + ' 0 0 1 ' + aw + ' 0V' + h + 'Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.4)" stroke-width="3"/>';
    const sc = 7 + r() * 2;
    s += '<g transform="translate(' + (ax - 12 * sc) + ' ' + (h * 0.3) + ') scale(' + sc + ')" fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' + (HS.I[p[2] === 'brush' ? 'palette' : p[2]] || '') + '</g>';
    for (let i = 0; i < 14; i++) s += '<circle cx="' + (r() * w) + '" cy="' + (r() * h) + '" r="' + (2 + r() * 4) + '" fill="#fff" opacity="' + (0.3 + r() * 0.5) + '"/>';
    s += '</svg>';
    return (cache[key] = uri(s));
  }

  /* generic gradient banner with text */
  function banner(opts) {
    const o = Object.assign({ w: 1200, h: 630, c1: '#6B0F3A', c2: '#B5195F', title: 'HumSung', sub: '', tag: '', seed: 1 }, opts || {});
    const key = 'b' + JSON.stringify(o);
    if (cache[key]) return cache[key];
    const xe = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); o.title = xe(o.title); o.sub = xe(o.sub); o.tag = xe(o.tag);
    const r = rng(o.seed);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + o.w + ' ' + o.h + '"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + o.c1 + '"/><stop offset="1" stop-color="' + o.c2 + '"/></linearGradient></defs>';
    s += '<rect width="' + o.w + '" height="' + o.h + '" fill="url(#a)"/>';
    for (let i = 0; i < 8; i++) s += '<circle cx="' + (r() * o.w) + '" cy="' + (r() * o.h) + '" r="' + (30 + r() * 120) + '" fill="#fff" opacity="' + (0.04 + r() * 0.08) + '"/>';
    const fs = Math.round(o.h * 0.13);
    s += '<text x="' + o.w * 0.06 + '" y="' + o.h * 0.42 + '" font-family="Georgia,serif" font-size="' + fs + '" font-weight="700" fill="#fff">' + o.title + '</text>';
    if (o.sub) s += '<text x="' + o.w * 0.06 + '" y="' + o.h * 0.58 + '" font-family="Arial,sans-serif" font-size="' + Math.round(fs * 0.38) + '" fill="#fbe3ea">' + o.sub + '</text>';
    if (o.tag) s += '<rect x="' + o.w * 0.06 + '" y="' + o.h * 0.68 + '" rx="' + o.h * 0.05 + '" width="' + o.w * 0.34 + '" height="' + o.h * 0.1 + '" fill="#C9A24B"/><text x="' + (o.w * 0.06 + o.w * 0.17) + '" y="' + (o.h * 0.68 + o.h * 0.068) + '" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="' + Math.round(fs * 0.3) + '" fill="#3a0d22">' + o.tag + '</text>';
    s += '</svg>';
    return (cache[key] = uri(s));
  }

  /* strip of mini profile cards – ad banner, like the existing admin ad */
  function strip(names, seed) {
    const key = 'st' + seed;
    if (cache[key]) return cache[key];
    const w = 1200, h = 330, n = names.length, cw = w / n;
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><rect width="' + w + '" height="' + h + '" fill="#fff"/>';
    names.forEach((p, i) => {
      const x = i * cw + 8;
      s += '<image href="' + portrait(p.seed, p.g) + '" x="' + x + '" y="8" width="' + (cw - 16) + '" height="' + (cw - 16) + '" preserveAspectRatio="xMidYMid slice"/>';
      s += '<text x="' + (x + 2) + '" y="' + (cw + 18) + '" font-family="Arial" font-weight="700" font-size="21" fill="#2a1620">' + p.t + '</text>';
      s += '<text x="' + (x + 2) + '" y="' + (cw + 46) + '" font-family="Arial" font-size="18" fill="#7a6670">' + p.c + '</text>';
    });
    s += '</svg>';
    return (cache[key] = uri(s));
  }

  /* couple – two overlapping portraits */
  function couple(sa, sb) {
    const key = 'c' + sa + sb;
    if (cache[key]) return cache[key];
    const s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs><clipPath id="l"><circle cx="135" cy="130" r="110"/></clipPath><clipPath id="r"><circle cx="265" cy="130" r="110"/></clipPath></defs><rect width="400" height="260" fill="#fdf0f3"/><image href="' + portrait(sa, 'F') + '" x="25" y="20" width="220" height="220" clip-path="url(#l)"/><image href="' + portrait(sb, 'M') + '" x="155" y="20" width="220" height="220" clip-path="url(#r)"/><circle cx="135" cy="130" r="110" fill="none" stroke="#fff" stroke-width="6"/><circle cx="265" cy="130" r="110" fill="none" stroke="#fff" stroke-width="6"/><circle cx="200" cy="228" r="22" fill="#B5195F" stroke="#fff" stroke-width="4"/><g transform="translate(188 216) scale(1)" fill="#fff"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z"/></g></svg>';
    return (cache[key] = uri(s));
  }

  function logoMark() {
    return '<svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="11" fill="var(--primary)"/><circle cx="16" cy="20" r="8" fill="none" stroke="#F4D58D" stroke-width="3"/><circle cx="24" cy="20" r="8" fill="none" stroke="#fff" stroke-width="3" opacity=".95"/></svg>';
  }
  return { portrait, scene, banner, strip, couple, logoMark, rng, catPal };
})();
