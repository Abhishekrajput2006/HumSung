/* HumSung - saved copy of the live home page content (ads, vendors, founder message).
   Used only until the server sends live data. */
(function () {
  const HS = window.HS, S = HS.Store, init = S.init;
  const ADS = [
  {
    "id": "A100",
    "slot": "top",
    "img": "./images/site-assets/admin/1797467947780-ac3b2857.webp",
    "url": "#/plans",
    "desc": "Flat 40% off Premium membership – festive offer",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A109",
    "slot": "slider",
    "img": "./images/site-assets/admin/1797467449054-59d0d577.webp",
    "url": "#/explore",
    "desc": "Verified matches near you – filter by city, education and community",
    "enabled": true,
    "hidden": false,
    "label": false,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A1796168308290",
    "slot": "slider",
    "img": "./images/site-assets/admin/1797118242961-71ad55e2.webp",
    "url": "",
    "desc": "",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A102",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796348118188-098fff17.jpg",
    "url": "#/biodata",
    "desc": "Create your marriage biodata in minutes – Free PDF in English and Hindi",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A101",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796347167513-fd4caca9.jpg",
    "url": "#/vendors",
    "desc": "Trusted wedding vendors – Photography, Decor, Catering and Venues",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A103",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796559787883-7f28441e.webp",
    "url": "#/vendors",
    "desc": "Plan your big day with verified photographers, planners and caterers",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A104",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796559799528-9729bf68.webp",
    "url": "#/plans",
    "desc": "Flat 40% off Premium membership festive offer",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A105",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796569582919-785c4de1.webp",
    "url": "#/register",
    "desc": "Second chances – verified profiles you can trust",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A106",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796401441518-e5079492.jpg",
    "url": "#/explore",
    "desc": "Real couples – success stories from HumSung",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A107",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796401447363-f89899f0.jpg",
    "url": "#/vendors",
    "desc": "Bridal makeup and styling – HD and airbrush artists across cities",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  },
  {
    "id": "A108",
    "slot": "slider",
    "img": "./images/site-assets/admin/1796401453869-dbc42b24.jpg",
    "url": "#/vendors",
    "desc": "Grand wedding venues – banquet halls, lawns and resorts",
    "enabled": true,
    "hidden": false,
    "label": true,
    "clicks": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]
  }
];
  const VENDORS = [
  {
    "id": "V8779415",
    "name": "WoW Cakes",
    "owner": "Anurag Shree",
    "phone": "9801792207",
    "whatsapp": "9801792207",
    "website": "https://www.humsung.org/#/",
    "email": "",
    "category": "cakes",
    "city": "Araria",
    "desc": "",
    "price": 0,
    "unit": "per event",
    "rating": 4.9,
    "reviews": 249,
    "status": "approved",
    "featured": false,
    "verified": true,
    "services": [],
    "gallery": [
      "./images/vendors/public/1797080121314-d94962fa.webp"
    ],
    "img": "./images/vendors/public/1797080121314-d94962fa.webp",
    "logo": "./images/vendors/public/1797080121314-d94962fa.webp",
    "photo": "./images/vendors/public/1797080121314-d94962fa.webp",
    "views": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ],
    "createdAt": 0
  },
  {
    "id": "V0450507",
    "name": "Aarti Mehndi",
    "owner": "Arti Varma",
    "phone": "6206307829",
    "whatsapp": "6206307826",
    "website": "",
    "email": "",
    "category": "mehndi",
    "city": "Araria",
    "desc": "",
    "price": 0,
    "unit": "per event",
    "rating": 4.5,
    "reviews": 19,
    "status": "approved",
    "featured": false,
    "verified": true,
    "services": [],
    "gallery": [
      "./images/vendors/public/1796910321892-41f03172.webp"
    ],
    "img": "./images/vendors/public/1796910321892-41f03172.webp",
    "logo": "./images/vendors/public/1796910321892-41f03172.webp",
    "photo": "./images/vendors/public/1796910321892-41f03172.webp",
    "views": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ],
    "createdAt": 0
  },
  {
    "id": "V6544355",
    "name": "Richa Makeover",
    "owner": "Richa mehta",
    "phone": "7646018509",
    "whatsapp": "7646018509",
    "website": "",
    "email": "",
    "category": "makeup",
    "city": "Araria",
    "desc": "",
    "price": 0,
    "unit": "per event",
    "rating": 4.5,
    "reviews": 13,
    "status": "approved",
    "featured": false,
    "verified": false,
    "services": [],
    "gallery": [
      "./images/vendors/public/1796975922849-f1c691a4.webp"
    ],
    "img": "./images/vendors/public/1796975922849-f1c691a4.webp",
    "logo": "./images/vendors/public/1796975922849-f1c691a4.webp",
    "photo": "./images/vendors/public/1796975922849-f1c691a4.webp",
    "views": 0,
    "series": [
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ],
    "createdAt": 0
  }
];
  const FOUNDER = {
  "q1": "At Humsung.org, we believe that marriage is not just a relationship, but a beautiful journey of trust, love and togetherness.",
  "q2": "Our Promise is to connect hearts, unite families and turn meaningful relationships into lifelong commitments."
};
  [['cakes', 'Cakes', 'cake'], ['mehndi', 'Mehndi Artist', 'flower']].forEach(c => {
    if (!HS.Categories.some(x => x.key === c[0])) HS.Categories.splice(HS.Categories.length - 1, 0, { key: c[0], label: c[1], icon: c[2], enabled: true });
  });
  S.init = function () {
    init.apply(this, arguments);
    const st = S.get('settings', {}) || {};
    S.setLocal('settings', Object.assign({}, st, { supportEmail: 'humsung.org@gmail.com' }));
    if (!S.get('ads', []).length) S.setLocal('ads', ADS);
    if (!S.get('vendors', []).length) S.setLocal('vendors', VENDORS);
    if (!S.get('founder', null)) S.setLocal('founder', FOUNDER);
  };
})();
