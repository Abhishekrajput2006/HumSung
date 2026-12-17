/* HumSung – reference lists, vendor categories, and clean default configuration */
HS.Lists = {
  bihar: ['Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran'],
  religions: ['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist'],
  castes: ['Brahmin', 'Rajput', 'Agarwal', 'Patel', 'Jat', 'Kayastha', 'Maratha', 'Nair', 'Khatri', 'Syed', 'Shaikh', 'Jat Sikh', 'Ramgarhia', 'Roman Catholic', 'Digambar', 'Shwetambar', 'Bania', 'Yadav', 'Reddy', 'Iyer', 'Arora', 'Qureshi', 'Ahom', 'Not specified'],
  education: [
    'Below 10th', '10th Pass', '12th Pass', 'ITI', 'Polytechnic Diploma', 'Engineering Diploma',
    'BA', 'B.Sc', 'B.Com', 'BBA', 'BCA', 'B.Tech', 'B.E.', 'B.Ed', 'B.Lib', 'LLB',
    'MBBS', 'BDS', 'BAMS', 'BHMS', 'BUMS', 'BPT', 'B.Sc Nursing', 'GNM',
    'MA', 'M.Sc', 'M.Com', 'MBA', 'MCA', 'M.Tech', 'M.E.', 'M.Ed', 'M.Lib', 'LLM',
    'MD', 'MS', 'MDS', 'MPT', 'M.Phil', 'Ph.D', 'D.Litt',
    'CA', 'CS', 'CMA', 'CFA', 'Others'
  ],
  eduStatuses: ['Pursuing', 'Completed'],
  passingYears: Array.from({ length: new Date().getFullYear() + 6 - 1970 }, (_, i) => String(new Date().getFullYear() + 5 - i)).concat(['Others']),
  siblingCounts: ['None', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'More than 10'],
  hobbyCategories: [
    {
      title: 'Games & Sports',
      items: [
        { label: 'Gym / Fitness', emoji: '💪' },
        { label: 'Yoga', emoji: '🧘' },
        { label: 'Badminton', emoji: '🏸' },
        { label: 'Cricket', emoji: '🏏' },
        { label: 'Swimming', emoji: '🏊' },
        { label: 'Running', emoji: '🏃' },
        { label: 'Football', emoji: '⚽' },
        { label: 'Volleyball', emoji: '🏐' },
        { label: 'Basketball', emoji: '🏀' },
        { label: 'Tennis', emoji: '🎾' },
        { label: 'Martial Arts', emoji: '🥋' },
        { label: 'Playing Chess', emoji: '♟️' },
        { label: 'Indoor Games', emoji: '🎲' }
      ]
    },
    {
      title: 'Outdoor & Travel',
      items: [
        { label: 'Travelling', emoji: '✈️' },
        { label: 'Photography', emoji: '📸' },
        { label: 'Cycling', emoji: '🚴' },
        { label: 'Walking', emoji: '🚶' },
        { label: 'Hiking', emoji: '🥾' },
        { label: 'Camping', emoji: '⛺' },
        { label: 'Adventure Activities', emoji: '🧗' },
        { label: 'Nature Exploring', emoji: '🌿' }
      ]
    },
    {
      title: 'Staying Home & Leisure',
      items: [
        { label: 'Cooking', emoji: '🍳' },
        { label: 'Reading Books', emoji: '📚' },
        { label: 'Watching Movies', emoji: '🎬' },
        { label: 'Listening to Music', emoji: '🎧' },
        { label: 'Gardening', emoji: '🪴' },
        { label: 'Writing', emoji: '✍️' },
        { label: 'Painting', emoji: '🎨' }
      ]
    },
    {
      title: 'Arts, Music & Creative',
      items: [
        { label: 'Dancing', emoji: '💃' },
        { label: 'Singing', emoji: '🎤' },
        { label: 'Music', emoji: '🎵' },
        { label: 'Playing Musical Instruments', emoji: '🎸' },
        { label: 'Acting', emoji: '🎭' },
        { label: 'Drawing', emoji: '✏️' },
        { label: 'Poetry', emoji: '📜' },
        { label: 'Creative Writing', emoji: '📝' },
        { label: 'Handicrafts', emoji: '🧶' },
        { label: 'Fashion Designing', emoji: '👗' }
      ]
    },
    {
      title: 'Social & Spiritual',
      items: [
        { label: 'Social Work', emoji: '🤝' },
        { label: 'Helping Others', emoji: '❤️' },
        { label: 'Making Friends', emoji: '🧑‍🤝‍🧑' },
        { label: 'Community Activities', emoji: '🏘️' },
        { label: 'Volunteering', emoji: '🙋' },
        { label: 'Spiritual Activities', emoji: '🪔' },
        { label: 'Meditation', emoji: '🧘‍♂️' }
      ]
    },
    {
      title: 'Tech, Career & Learning',
      items: [
        { label: 'Learning New Skills', emoji: '💡' },
        { label: 'Computer / Technology', emoji: '💻' },
        { label: 'Internet Surfing', emoji: '🌐' },
        { label: 'Blogging', emoji: '📰' },
        { label: 'Content Creation', emoji: '🎥' },
        { label: 'Entrepreneurship', emoji: '🚀' },
        { label: 'Business', emoji: '💼' },
        { label: 'Digital Marketing', emoji: '📈' },
        { label: 'Research', emoji: '🔬' }
      ]
    }
  ],
  hobbies: [
    'Reading Books', 'Writing', 'Cooking', 'Painting', 'Drawing', 'Listening to Music', 'Watching Movies',
    'Playing Chess', 'Indoor Games', 'Gardening', 'Travelling', 'Photography', 'Cycling', 'Swimming',
    'Running', 'Walking', 'Hiking', 'Adventure Activities', 'Camping', 'Nature Exploring',
    'Cricket', 'Football', 'Badminton', 'Volleyball', 'Basketball', 'Tennis', 'Yoga', 'Gym / Fitness',
    'Dancing', 'Martial Arts', 'Singing', 'Acting', 'Music', 'Playing Musical Instruments',
    'Poetry', 'Creative Writing', 'Handicrafts', 'Fashion Designing',
    'Social Work', 'Helping Others', 'Making Friends', 'Community Activities', 'Volunteering',
    'Spiritual Activities', 'Meditation', 'Learning New Skills', 'Computer / Technology',
    'Internet Surfing', 'Blogging', 'Content Creation', 'Entrepreneurship', 'Business',
    'Digital Marketing', 'Research', 'Others'
  ],
  cities: ['Mumbai', 'Delhi NCR', 'Bengaluru', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kolkata', 'Hyderabad', 'Chennai', 'Patna', 'Ludhiana', 'Nagpur', 'Indore', 'Surat', 'Vadodara', 'Guwahati', 'Bhopal', 'Chandigarh', 'Kochi', 'Nadiad'],
  marital: ['Unmarried', 'Divorced', 'Widowed', 'Awaiting Divorce', 'Annulled'],
  complexions: ['Very Fair', 'Fair', 'Wheatish', 'Wheatish Brown', 'Medium', 'Dusky', 'Dark'],
  familyTypes: ['Joint Family', 'Nuclear Family', 'Extended Family', 'Others'],
  incomes: ['Below ₹2,50,000', '₹2,50,000 – ₹5,00,000', '₹5,00,000 – ₹10,00,000', '₹10,00,000 – ₹20,00,000', '₹20,00,000 – ₹50,00,000', 'Above ₹50,00,000', 'Prefer not to say'],
  heights: [
    "4' 5\" (135 cm)", "4' 6\" (137 cm)", "4' 7\" (140 cm)", "4' 8\" (142 cm)", "4' 9\" (145 cm)", "4' 10\" (147 cm)", "4' 11\" (150 cm)",
    "5' 0\" (152 cm)", "5' 1\" (155 cm)", "5' 2\" (157 cm)", "5' 3\" (160 cm)", "5' 4\" (163 cm)", "5' 5\" (165 cm)", "5' 6\" (168 cm)",
    "5' 7\" (170 cm)", "5' 8\" (173 cm)", "5' 9\" (175 cm)", "5' 10\" (178 cm)", "5' 11\" (180 cm)",
    "6' 0\" (183 cm)", "6' 1\" (185 cm)", "6' 2\" (188 cm)", "6' 3\" (191 cm)", "6' 4\" (193 cm)", "6' 5\" (196 cm)", "6' 6\" (198 cm)", "6' 7\" (201 cm)", "6' 8\" (203 cm)"
  ],
  rashis: [
    'Mesh (मेष) – Aries',
    'Vrishabh (वृषभ) – Taurus',
    'Mithun (मिथुन) – Gemini',
    'Kark (कर्क) – Cancer',
    'Singh (सिंह) – Leo',
    'Kanya (कन्या) – Virgo',
    'Tula (तुला) – Libra',
    'Vrishchik (वृश्चिक) – Scorpio',
    'Dhanu (धनु) – Sagittarius',
    'Makar (मकर) – Capricorn',
    'Kumbh (कुंभ) – Aquarius'
  ],
  languages: ['English', 'Hindi'],
  templates: ['Traditional', 'Royal', 'Floral', 'Minimal', 'Classic', 'Professional', 'Luxury', 'Contemporary', 'HindiTrad', 'HindiModern', 'Mandala', 'Lotus', 'Phulkari', 'Arabesque', 'Zen', 'Heritage', 'Temple', 'Universal', 'Rajwada', 'RoseGold', 'Peacock', 'IvorySilk', 'SaffronShubh', 'EmeraldCrown'],
  templateInfo: [
    { key: 'Traditional', label: 'Traditional Indian', desc: 'Maroon & gold frame, Ganesh invocation, photo beside personal details' },
    { key: 'Royal', label: 'Premium Royal', desc: 'Navy header with gold crest, two-column ribbon sections' },
    { key: 'Floral', label: 'Elegant Floral', desc: 'Flower corners, round photo, soft rounded cards' },
    { key: 'Minimal', label: 'Modern Minimal', desc: 'Airy whitespace, label-and-detail rows, round photo' },
    { key: 'Classic', label: 'Classic Traditional', desc: 'Double border, dotted leader lines, framed portrait' },
    { key: 'Professional', label: 'Professional', desc: 'Blue sidebar with photo, resume-style main column' },
    { key: 'Luxury', label: 'Luxury Gold', desc: 'Black and gold, arched portrait, two-column cards' },
    { key: 'Contemporary', label: 'Contemporary', desc: 'Diagonal teal header, colourful detail cards' },
    { key: 'HindiTrad', label: 'Hindi Traditional', desc: 'देवनागरी, केसरिया बॉर्डर, परंपरागत बायोडाटा', hindi: 1 },
    { key: 'HindiModern', label: 'Modern Hindi', desc: 'देवनागरी, आधुनिक रंगीन पट्टी और चिप्स', hindi: 1 },
    { key: 'Rajwada', label: 'Royal Rajwada', desc: 'Crimson palace arch header, antique gold filigree border, classic ruled tables' },
    { key: 'RoseGold', label: 'Blush Rose Gold', desc: 'Soft blush header, brushed rose-gold frame, circular halo portrait' },
    { key: 'Peacock', label: 'Peacock Mayur', desc: 'Peacock-teal & royal gold crest with two-column ivory detail cards' },
    { key: 'IvorySilk', label: 'Ivory & Champagne', desc: 'Warm champagne silk paper, fine hairline accents, editorial elegance' },
    { key: 'SaffronShubh', label: 'Shubh Vivah Hindi', desc: 'केसरिया व सुनहरा शुभ विवाह डिज़ाइन, पारंपरिक हिंदी बायोडाटा', hindi: 1 },
    { key: 'EmeraldCrown', label: 'Emerald Royal', desc: 'Jewel-emerald banner with antique gold piping and arched portrait' }
  ]
};

HS.Categories = [
  { key: 'photographers', label: 'Photography', icon: 'camera', enabled: true },
  { key: 'makeup', label: 'Makeup Artists', icon: 'palette', enabled: true },
  { key: 'planners', label: 'Wedding Planners', icon: 'clip', enabled: true },
  { key: 'caterers', label: 'Catering', icon: 'utensils', enabled: true },
  { key: 'decorators', label: 'Wedding Decoration', icon: 'flower', enabled: true },
  { key: 'venues', label: 'Wedding Venues', icon: 'bldg', enabled: true },
  { key: 'tents', label: 'Tent Services', icon: 'tent', enabled: true },
  { key: 'events', label: 'Event Management', icon: 'sparkle', enabled: true },
  { key: 'jewellery', label: 'Jewellery', icon: 'gem', enabled: true },
  { key: 'bridal', label: 'Bridal Wear', icon: 'shirt', enabled: true },
  { key: 'furniture', label: 'Furniture and Décor', icon: 'tent', enabled: true },
  { key: 'lighting', label: 'Lighting and AV', icon: 'zap', enabled: true },
  { key: 'other', label: 'Other wedding services', icon: 'tag', enabled: true }
];

HS.Seed = (function () {
  const states = {
    Mumbai: 'Maharashtra', Pune: 'Maharashtra', Nagpur: 'Maharashtra', 'Delhi NCR': 'Delhi',
    Bengaluru: 'Karnataka', Ahmedabad: 'Gujarat', Surat: 'Gujarat', Vadodara: 'Gujarat',
    Nadiad: 'Gujarat', Jaipur: 'Rajasthan', Lucknow: 'Uttar Pradesh', Kolkata: 'West Bengal',
    Hyderabad: 'Telangana', Chennai: 'Tamil Nadu', Patna: 'Bihar', Ludhiana: 'Punjab',
    Chandigarh: 'Chandigarh', Indore: 'Madhya Pradesh', Bhopal: 'Madhya Pradesh',
    Guwahati: 'Assam', Kochi: 'Kerala'
  };
  HS.stateOf = c => states[c] || (HS.Lists.bihar.includes(c) ? 'Bihar' : 'India');
  HS.allCities = extra => {
    const set = new Set();
    HS.Lists.bihar.forEach(c => set.add(c));
    HS.Lists.cities.forEach(c => set.add(c));
    if (extra && String(extra).trim()) set.add(String(extra).trim());
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  };

  function profiles() { return []; }
  function leads() { return []; }
  function requests() { return []; }
  function vendors() {
    const day = 864e5, now = Date.now();
    return [
      { id: 'V101', name: 'Royal Frame Studios', owner: 'Rohan Sinha', phone: '+91 98350 11201', whatsapp: '+91 98350 11201', email: 'hello@royalframestudios.in', category: 'photographers', city: 'Patna', desc: 'Award-winning candid wedding photography, pre-wedding films and cinematic drone coverage across Bihar.', price: 45000, unit: 'per event', rating: 4.9, reviews: 142, status: 'approved', featured: true, verified: true, services: ['Candid Photography', 'Traditional Video', 'Pre-Wedding Shoot', 'Drone Coverage'], gallery: ['gen:1', 'gen:2', 'gen:3', 'gen:4'], views: 890, enquiriesCount: 38, createdAt: now - 48 * day, series: [14, 18, 16, 21, 24, 19, 27] },
      { id: 'V102', name: 'Shringar Bridal Studio', owner: 'Meenakshi Verma', phone: '+91 98350 22304', whatsapp: '+91 98350 22304', email: 'bookings@shringarbridal.in', category: 'makeup', city: 'Patna', desc: 'HD & airbrush bridal makeup, traditional draping and family makeover packages with international products.', price: 18000, unit: 'per bride', rating: 4.8, reviews: 116, status: 'approved', featured: true, verified: true, services: ['Airbrush Bridal Makeup', 'HD Makeup', 'Engagement Look', 'Saree & Lehenga Draping'], gallery: ['gen:2', 'gen:3', 'gen:4', 'gen:1'], views: 760, enquiriesCount: 31, createdAt: now - 42 * day, series: [11, 14, 13, 17, 19, 16, 22] },
      { id: 'V103', name: 'Utsav Grand Banquets', owner: 'Vikash Kumar', phone: '+91 98350 33409', whatsapp: '+91 98350 33409', email: 'events@utsavbanquets.in', category: 'venues', city: 'Muzaffarpur', desc: 'Spacious AC banquet hall and lush open lawn for 200 to 1,500 guests with valet parking and guest suites.', price: 125000, unit: 'per day', rating: 4.9, reviews: 98, status: 'approved', featured: true, verified: true, services: ['AC Banquet Hall', 'Wedding Lawn', 'Guest Rooms', 'Valet Parking'], gallery: ['gen:3', 'gen:1', 'gen:4', 'gen:2'], views: 920, enquiriesCount: 44, createdAt: now - 55 * day, series: [15, 19, 22, 18, 25, 23, 29] },
      { id: 'V104', name: 'Mangalam Wedding Planners', owner: 'Ankit Raj', phone: '+91 98350 44512', whatsapp: '+91 98350 44512', email: 'plan@mangalamweddings.in', category: 'planners', city: 'Gaya', desc: 'End-to-end wedding planning, hospitality desk, artist booking and ritual coordination for stress-free celebrations.', price: 65000, unit: 'per wedding', rating: 4.8, reviews: 84, status: 'approved', featured: false, verified: true, services: ['Full Wedding Planning', 'Guest Hospitality', 'Ritual Management', 'Vendor Coordination'], gallery: ['gen:4', 'gen:2', 'gen:1', 'gen:3'], views: 610, enquiriesCount: 25, createdAt: now - 38 * day, series: [9, 12, 11, 14, 16, 15, 18] },
      { id: 'V105', name: 'Shahi Dawat Caterers', owner: 'Suresh Tiwari', phone: '+91 98350 55618', whatsapp: '+91 98350 55618', email: 'orders@shahidawat.in', category: 'caterers', city: 'Bhagalpur', desc: 'Authentic North Indian, Mithila, Mughlai and live chaat counters prepared with pure ghee and hygienic service.', price: 750, unit: 'per plate', rating: 4.7, reviews: 134, status: 'approved', featured: false, verified: true, services: ['Pure Veg Catering', 'Live Chaat & Counters', 'Mithai & Desserts', 'Royal Buffet Setup'], gallery: ['gen:1', 'gen:3', 'gen:2', 'gen:4'], views: 710, enquiriesCount: 29, createdAt: now - 50 * day, series: [10, 13, 15, 14, 18, 17, 21] },
      { id: 'V106', name: 'Pushpanjali Floral & Decor', owner: 'Neha Jha', phone: '+91 98350 66721', whatsapp: '+91 98350 66721', email: 'design@pushpanjalidecor.in', category: 'decorators', city: 'Darbhanga', desc: 'Fresh floral mandaps, thematic haldi-mehendi setups, varmala stages and bespoke entrance arches.', price: 55000, unit: 'per event', rating: 4.8, reviews: 76, status: 'approved', featured: false, verified: true, services: ['Mandap Decoration', 'Haldi & Mehendi Theme', 'Fresh Floral Stage', 'Entrance Tunnel'], gallery: ['gen:2', 'gen:4', 'gen:1', 'gen:3'], views: 540, enquiriesCount: 21, createdAt: now - 35 * day, series: [8, 10, 12, 11, 14, 13, 16] },
      { id: 'V107', name: 'Mithila Royal Tent House', owner: 'Prakash Narayan', phone: '+91 98350 77832', whatsapp: '+91 98350 77832', email: 'contact@mithilatents.in', category: 'tents', city: 'Samastipur', desc: 'Waterproof German hangars, royal pandals, carpeted seating and full outdoor wedding infrastructure.', price: 40000, unit: 'per event', rating: 4.6, reviews: 67, status: 'approved', featured: false, verified: true, services: ['Waterproof Pandal', 'German Hangar', 'VIP Seating', 'Stage Platform'], gallery: ['gen:3', 'gen:2', 'gen:4', 'gen:1'], views: 480, enquiriesCount: 19, createdAt: now - 32 * day, series: [6, 9, 8, 11, 12, 10, 14] },
      { id: 'V108', name: 'Bandhan Event Management', owner: 'Deepak Mishra', phone: '+91 98350 88943', whatsapp: '+91 98350 88943', email: 'team@bandhanevents.in', category: 'events', city: 'Purnia', desc: 'Complete sangeet production, anchor & folk performers, fireworks and varmala entry concepts.', price: 50000, unit: 'per event', rating: 4.7, reviews: 61, status: 'approved', featured: false, verified: true, services: ['Sangeet Production', 'Varmala Entry Effects', 'Live Folk & DJ', 'Event Anchoring'], gallery: ['gen:4', 'gen:1', 'gen:3', 'gen:2'], views: 430, enquiriesCount: 17, createdAt: now - 29 * day, series: [7, 8, 10, 9, 11, 12, 13] },
      { id: 'V109', name: 'Swarna Mahal Jewellers', owner: 'Rajeshwar Prasad', phone: '+91 98350 99054', whatsapp: '+91 98350 99054', email: 'showroom@swarnamahal.in', category: 'jewellery', city: 'Patna', desc: 'BIS hallmarked bridal gold sets, polki chokers, antique temple jewellery and custom family trousseaus.', price: 75000, unit: 'starting', rating: 4.9, reviews: 109, status: 'approved', featured: false, verified: true, services: ['Hallmarked Bridal Gold', 'Kundan & Polki Sets', 'Diamond Rings', 'Custom Redesign'], gallery: ['gen:1', 'gen:4', 'gen:2', 'gen:3'], views: 670, enquiriesCount: 24, createdAt: now - 40 * day, series: [9, 11, 13, 15, 14, 16, 19] },
      { id: 'V110', name: 'Dulhan Couture Boutique', owner: 'Priya Singh', phone: '+91 98351 10165', whatsapp: '+91 98351 10165', email: 'studio@dulhancouture.in', category: 'bridal', city: 'Nalanda', desc: 'Hand-embroidered bridal lehengas, Banarasi silk sarees and bespoke sherwanis tailored to fit.', price: 28000, unit: 'starting', rating: 4.8, reviews: 72, status: 'approved', featured: false, verified: true, services: ['Bridal Lehengas', 'Banarasi Sarees', 'Groom Sherwanis', 'Custom Tailoring'], gallery: ['gen:2', 'gen:1', 'gen:3', 'gen:4'], views: 510, enquiriesCount: 20, createdAt: now - 27 * day, series: [6, 8, 9, 11, 10, 13, 15] },
      { id: 'V111', name: 'Aangan Lounge & Decor Rentals', owner: 'Manish Gupta', phone: '+91 98351 21276', whatsapp: '+91 98351 21276', email: 'rentals@aangandecor.in', category: 'furniture', city: 'Begusarai', desc: 'Royal sofas, carved bride-groom thrones, brass props, banquet chairs and designer lounge furniture.', price: 25000, unit: 'per event', rating: 4.6, reviews: 48, status: 'approved', featured: false, verified: true, services: ['Bridal Stage Sofas', 'Banquet Chairs & Tables', 'Brass & Vintage Props', 'Lounge Seating'], gallery: ['gen:3', 'gen:4', 'gen:1', 'gen:2'], views: 360, enquiriesCount: 14, createdAt: now - 22 * day, series: [5, 6, 7, 8, 9, 8, 11] },
      { id: 'V112', name: 'Roshni Sound & Lighting', owner: 'Santosh Yadav', phone: '+91 98351 32387', whatsapp: '+91 98351 32387', email: 'info@roshnisound.in', category: 'lighting', city: 'Vaishali', desc: 'Concert-grade DJ sound, LED video walls, warm fairy-light canopies and architectural venue lighting.', price: 22000, unit: 'per event', rating: 4.7, reviews: 59, status: 'approved', featured: false, verified: true, services: ['LED Video Wall', 'Fairy Light Canopy', 'DJ & Line-Array Sound', 'Cold Pyro & Fog'], gallery: ['gen:4', 'gen:3', 'gen:2', 'gen:1'], views: 410, enquiriesCount: 16, createdAt: now - 19 * day, series: [5, 7, 8, 9, 10, 11, 12] },
      { id: 'V113', name: 'Shubh Wedding Cards & Gifts', owner: 'Rakesh Pandey', phone: '+91 98351 43498', whatsapp: '+91 98351 43498', email: 'orders@shubhcards.in', category: 'other', city: 'Rohtas', desc: 'Bespoke printed & digital wedding invitations, sweet boxes, mehendi favours and return gift hampers.', price: 12000, unit: 'starting', rating: 4.7, reviews: 53, status: 'approved', featured: false, verified: true, services: ['Designer Invitation Cards', 'Digital Video Invites', 'Mithai & Dry-Fruit Boxes', 'Return Gift Hampers'], gallery: ['gen:1', 'gen:2', 'gen:4', 'gen:3'], views: 340, enquiriesCount: 15, createdAt: now - 16 * day, series: [4, 6, 7, 7, 8, 9, 10] }
    ];
  }
  function biodatas() { return []; }
  function ads() {
    return [
      { id: 'A100', slot: 'top', img: 'gen:big', url: '#/plans', desc: 'Flat 40% off Premium membership – festive offer', enabled: true, hidden: false, label: true, clicks: 148, series: [12, 18, 22, 19, 25, 24, 28] },
      { id: 'A101', slot: 'slider', img: 'gen:b6', url: '#/vendors', desc: 'Trusted wedding vendors – Photography, Decor, Catering and Venues', enabled: true, hidden: false, label: true, clicks: 94, series: [8, 11, 14, 13, 16, 15, 17] },
      { id: 'A102', slot: 'slider', img: 'gen:b3', url: '#/biodata', desc: 'Create your marriage biodata in minutes – Free PDF in English and Hindi', enabled: true, hidden: false, label: true, clicks: 132, series: [14, 16, 19, 18, 21, 20, 24] },
      { id: 'A103', slot: 'slider', img: 'gen:b2', url: '#/vendors', desc: 'Plan your big day with verified photographers, planners and caterers', enabled: true, hidden: false, label: true, clicks: 76, series: [7, 9, 10, 12, 11, 13, 14] },
      { id: 'A104', slot: 'slider', img: 'gen:b1', url: '#/plans', desc: 'Flat 40% off Premium membership festive offer', enabled: true, hidden: false, label: true, clicks: 110, series: [10, 13, 15, 16, 17, 19, 20] },
      { id: 'A105', slot: 'slider', img: 'gen:b4', url: '#/register', desc: 'Second chances – verified profiles you can trust', enabled: true, hidden: false, label: true, clicks: 64, series: [6, 8, 9, 10, 9, 11, 11] },
      { id: 'A106', slot: 'slider', img: 'gen:b5', url: '#/explore', desc: 'Real couples – success stories from HumSung', enabled: true, hidden: false, label: true, clicks: 52, series: [5, 6, 7, 8, 8, 9, 9] },
      { id: 'A107', slot: 'slider', img: 'gen:b7', url: '#/vendors', desc: 'Bridal makeup and styling – HD and airbrush artists across cities', enabled: true, hidden: false, label: true, clicks: 48, series: [4, 6, 6, 7, 8, 8, 9] },
      { id: 'A108', slot: 'slider', img: 'gen:b8', url: '#/vendors', desc: 'Grand wedding venues – banquet halls, lawns and resorts', enabled: true, hidden: false, label: true, clicks: 44, series: [4, 5, 6, 6, 7, 8, 8] },
      { id: 'A109', slot: 'slider', img: 'gen:b9', url: '#/explore', desc: 'Verified matches near you – filter by city, education and community', enabled: true, hidden: false, label: true, clicks: 58, series: [5, 7, 8, 8, 9, 10, 11] },
      { id: 'A110', slot: 'slider', img: 'gen:b10', url: '#/vendors', desc: 'Candid wedding photography and cinematic films', enabled: true, hidden: false, label: true, clicks: 41, series: [4, 5, 5, 6, 7, 7, 7] }
    ];
  }
  function payments() { return []; }
  function users() { return []; }
  function notifications() { return []; }
  function chats() { return []; }

  function plans() {
    return [
      { id: 'free', name: 'Free', price: 0, dailyMsgs: 3, enabled: true, badge: '', visibility: 'Standard', features: ['Create profile & biodata', 'Browse all profiles', '3 messages per day', 'Send limited interests', 'Basic search filters'], contact: false },
      { id: 'premium', name: 'Premium', price: 999, dailyMsgs: 25, enabled: true, badge: 'Most popular', visibility: 'Highlighted', features: ['25 messages per day', 'Unlimited interests', 'View contact details', 'Advanced filters', 'See who viewed you', 'Priority support'], contact: true },
      { id: 'premiumplus', name: 'Premium Plus', price: 1999, dailyMsgs: 0, enabled: true, badge: 'Best value', visibility: 'Top of results', features: ['Unlimited messages', 'Profile boost (Top of results)', 'Dedicated relationship manager', 'Verified badge priority', 'Horoscope & family report', 'Free vendor consultation'], contact: true }
    ];
  }

  function settings() {
    return {
      platformName: 'HumSung',
      businessName: 'HumSung (A Destined India Initiative)',
      supportEmail: 'anuragshreelive@gmail.com',
      supportPhone: '+91 9472128522',
      officeAddress: 'Araria, Bihar, India',
      supportHours: 'Monday to Saturday, 10:00 AM – 7:00 PM IST',
      logo: '',
      primary: '#B5195F',
      visibility: 'public',
      tagline: 'A fresh beginning, together.'
    };
  }

  function popup() {
    return {
      enabled: true,
      image: 'gen:pop',
      heading: 'Welcome to HumSung',
      desc: 'Find verified life partners, create a free marriage biodata in English or Hindi, and connect with trusted wedding vendors.',
      cta: 'Create Free Biodata',
      url: '#/biodata',
      frequency: 'session'
    };
  }

  function linkPreview() {
    return { image: 'gen:lp', title: 'HumSung – Matrimony, Biodata & Wedding Vendors', desc: 'Free marriage biodata maker, matrimonial profiles and wedding vendors.', url: 'https://humsung.org' };
  }

  return { profiles, leads, requests, vendors, biodatas, ads, payments, users, notifications, chats, plans, settings, linkPreview, popup };
})();
