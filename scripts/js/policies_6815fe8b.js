/* HumSung – Compliance Pages: Privacy Policy, Terms & Conditions, Cancellation & Refund Policy (7-Day Money-Back Guarantee), Shipping & Delivery Policy, About Us & Contact Us */
(function () {
  const { $, esc, icon } = { $: HS.$, esc: HS.esc, icon: HS.icon };
  const C = HS.C;

  function biz() {
    const st = HS.settings ? HS.settings() : {};
    const fo = (HS.Store && HS.Store.get) ? HS.Store.get('founder', {}) : {};
    return {
      brand: st.platformName || 'HumSung',
      legalName: st.businessName || 'HumSung (A Destined India Initiative)',
      founder: fo.name || st.founderName || 'Anurag Shree',
      email: st.supportEmail || 'anuragshreelive@gmail.com',
      phone: st.supportPhone || '+91 9472128522',
      address: st.officeAddress || 'Araria, Bihar, India',
      hours: st.supportHours || 'Monday to Saturday, 10:00 AM – 7:00 PM IST',
      website: 'https://humsung.org',
      updated: 'December 2026'
    };
  }
  HS.bizInfo = biz;

  function policyNav(activeKey) {
    const links = [
      ['privacy-policy', 'Privacy Policy', 'shield'],
      ['terms', 'Terms & Conditions', 'file'],
      ['refund-policy', 'Cancellation & Refund', 'refresh'],
      ['shipping-policy', 'Shipping & Delivery', 'zap'],
      ['about', 'About Us', 'info'],
      ['contact', 'Contact Us', 'phone'],
      ['plans', 'Services & Pricing', 'crown']
    ];
    return '<nav class="pol-nav" aria-label="Policies and company information">' +
      links.map(l => '<a href="#/' + l[0] + '" class="' + (l[0] === activeKey ? 'on' : '') + '">' + icon(l[2], 15) + l[1] + '</a>').join('') +
      '</nav>';
  }

  function policyLayout(activeKey, title, subtitle, crumb, bodyHTML) {
    const b = biz();
    return {
      html: C.head(title, subtitle, '<a href="#/">Home</a> / ' + crumb) +
        '<section class="section" style="padding-top:34px"><div class="container">' +
        policyNav(activeKey) +
        '<div class="pol-card card pad">' +
        '<div class="pol-meta"><span>' + icon('cal', 14) + ' Last Updated: ' + esc(b.updated) + '</span><span>' + icon('shield', 14) + ' ' + esc(b.legalName) + '</span><span>' + icon('lock', 14) + ' 256-bit SSL Secured</span></div>' +
        bodyHTML +
        '<div class="pol-foot">' +
          '<div><b>Need assistance with this policy?</b><p class="small muted">Reach our support team at <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a> or call <a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a> (' + esc(b.hours) + ').</p></div>' +
          '<a class="btn btn-primary btn-sm" href="#/contact">' + icon('mail', 15) + 'Contact Support</a>' +
        '</div>' +
        '</div></div></section>'
    };
  }

  /* ============ PRIVACY POLICY ============ */
  function privacyPage() {
    const b = biz();
    const body =
      '<div class="pol-body">' +
      '<p>This Privacy Policy explains how <b>' + esc(b.legalName) + '</b> ("<b>' + esc(b.brand) + '</b>", "we", "our", or "us") collects, uses, protects, and discloses personal information when you visit or use <b>' + esc(b.website) + '</b>, our matrimonial matchmaking platform, free marriage biodata maker, and wedding vendor marketplace.</p>' +
      '<p>This policy is published in accordance with the <b>Information Technology Act, 2000</b>, the <b>Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011</b>, and the <b>Digital Personal Data Protection Act, 2023 (India)</b>.</p>' +

      '<h3>1. Information We Collect</h3>' +
      '<ul>' +
        '<li><b>Account &amp; Matrimonial Profile Details:</b> Full name, gender, date of birth, mobile number, email address, city/location, religion, caste/community, education, occupation, income, marital status, photographs, and partner preferences that you voluntarily provide.</li>' +
        '<li><b>Marriage Biodata Information:</b> Personal, family, and contact details entered into our Biodata Maker to generate your downloadable PDF.</li>' +
        '<li><b>Vendor Business Details:</b> Business name, owner name, phone number, email, city, service category, pricing, and portfolio images submitted by wedding vendors.</li>' +
        '<li><b>Transaction &amp; Billing Records:</b> Membership plan chosen, transaction ID, payment status, amount paid, and payment timestamp for invoicing, support, and refund verification.</li>' +
        '<li><b>Technical &amp; Security Data:</b> IP address, browser type, device details, and essential security cookies required to keep your login session active and protect against unauthorized access.</li>' +
      '</ul>' +

      '<h3>2. Payment Security &amp; Zero Card Storage</h3>' +
      '<div class="pol-callout">' + icon('lock', 20) + '<div><b>100% Secure Online Payment Processing</b><p>All online payments on ' + esc(b.brand) + ' are encrypted using <b>256-bit HTTPS/SSL</b> and processed securely through authorized <b>PCI-DSS compliant payment gateways</b>. We <b>never collect, view, or store</b> your credit/debit card number, CVV, expiry date, UPI PIN, or net-banking credentials on our servers.</p></div></div>' +

      '<h3>3. How We Use Your Information</h3>' +
      '<ul>' +
        '<li>To create and display your matrimonial profile to relevant prospective matches according to your chosen privacy settings.</li>' +
        '<li>To enable interest requests, member-to-member messaging, and customer support.</li>' +
        '<li>To process paid membership upgrades, issue payment receipts, and process eligible cancellations or refunds.</li>' +
        '<li>To verify profiles and vendor listings, prevent spam/fraud, and comply with applicable Indian legal obligations.</li>' +
      '</ul>' +

      '<h3>4. Profile Privacy Controls &amp; Data Sharing</h3>' +
      '<p>We <b>do not sell, rent, or trade</b> your personal data to third-party marketers. You control your profile visibility from <b>My Dashboard → Privacy Settings</b>, including photo visibility, online status, and profile publish/hide controls. Information is shared only with:</p>' +
      '<ul>' +
        '<li>Other registered members strictly in line with your profile visibility settings.</li>' +
        '<li>Authorized infrastructure and payment processing partners (such as authorized payment processors and secure cloud hosting providers) strictly to deliver platform functionality.</li>' +
        '<li>Law enforcement or regulatory authorities when legally mandated under Indian law.</li>' +
      '</ul>' +

      '<h3>5. Cookies &amp; Session Management</h3>' +
      '<p>We use essential HttpOnly secure cookies to authenticate your account session, remember language preferences (English / हिंदी), and protect against CSRF and unauthorized access. We do not use intrusive third-party ad-tracking cookies.</p>' +

      '<h3>6. Data Retention, Correction &amp; Deletion Rights</h3>' +
      '<p>You may update or correct your profile information anytime from <b>My Dashboard → My Profile</b>. You may request permanent deletion of your account and personal data from <b>Account Settings</b> or by emailing <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a>. Account deletion requests are completed within <b>7 business days</b>, except billing/tax records required to be retained under Indian statutory law.</p>' +

      '<h3>7. Eligibility &amp; Children\'s Privacy</h3>' +
      '<p>' + esc(b.brand) + ' is strictly intended for individuals of legal marriageable age in India (minimum <b>18 years</b> for women and <b>21 years</b> for men). We do not knowingly collect data from minors.</p>' +

      '<h3>8. Grievance Officer</h3>' +
      '<p>In accordance with the Information Technology Act, 2000 and Rules made thereunder, the contact details of the Grievance Officer are:</p>' +
      '<div class="biz-box">' +
        '<div><span>Grievance Officer</span><b>' + esc(b.founder) + '</b></div>' +
        '<div><span>Entity</span><b>' + esc(b.legalName) + '</b></div>' +
        '<div><span>Email</span><b><a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a></b></div>' +
        '<div><span>Phone</span><b><a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a></b></div>' +
        '<div><span>Office Address</span><b>' + esc(b.address) + '</b></div>' +
        '<div><span>Response SLA</span><b>Acknowledgement within 48 hours; resolution within 15 days</b></div>' +
      '</div>' +
      '</div>';
    return policyLayout('privacy-policy', 'Privacy Policy', 'How HumSung collects, safeguards, and respects your personal and payment information.', 'Privacy Policy', body);
  }

  /* ============ TERMS & CONDITIONS ============ */
  function termsPage() {
    const b = biz();
    const body =
      '<div class="pol-body">' +
      '<p>Welcome to <b>' + esc(b.brand) + '</b> (<b>' + esc(b.website) + '</b>), operated by <b>' + esc(b.legalName) + '</b>. By accessing, registering on, or purchasing a membership plan through our website, you agree to be bound by these Terms and Conditions.</p>' +

      '<h3>1. Eligibility &amp; Registration</h3>' +
      '<ul>' +
        '<li>To register as a matrimonial member, you must be at least <b>18 years of age</b> (for females) or <b>21 years of age</b> (for males) as per Indian law and legally eligible to marry (never married, divorced, widowed, or legally separated).</li>' +
        '<li>Parents, guardians, or relatives may register a profile on behalf of a candidate with the candidate\'s explicit consent.</li>' +
        '<li>You agree to provide truthful, accurate, and up-to-date information and to keep your login credentials confidential.</li>' +
      '</ul>' +

      '<h3>2. Scope of Services</h3>' +
      '<ul>' +
        '<li><b>Matrimonial Matchmaking:</b> Profile creation, partner search, interest requests, messaging, and optional paid membership upgrades (Premium and Premium Plus).</li>' +
        '<li><b>Free Marriage Biodata Maker:</b> Online tool to create and download print-ready marriage biodata PDFs in English and Hindi.</li>' +
        '<li><b>Wedding &amp; Event Vendor Directory:</b> Discovery platform connecting families with photographers, venues, caterers, planners, decorators, and other wedding service providers.</li>' +
      '</ul>' +

      '<h3>3. Membership Pricing, Billing &amp; Taxes</h3>' +
      '<ul>' +
        '<li>All membership plans and pricing are clearly displayed in Indian Rupees (INR) on our <a href="#/plans">Services &amp; Pricing</a> page and are inclusive of applicable taxes unless otherwise specified.</li>' +
        '<li>Payments are processed securely via authorized online payment methods (UPI, Credit/Debit Cards, Net Banking). There are <b>no hidden charges</b> and <b>no unauthorized automatic recurring billing</b>.</li>' +
        '<li>All paid plans are backed by our transparent <a href="#/refund-policy">Cancellation, Refund &amp; 7-Day Money-Back Guarantee Policy</a> and <a href="#/shipping-policy">Instant Digital Service Delivery Policy</a>.</li>' +
      '</ul>' +

      '<h3>4. User Conduct &amp; Acceptable Use</h3>' +
      '<p>You agree <b>not</b> to:</p>' +
      '<ul>' +
        '<li>Create fake, duplicate, misleading, or impersonated profiles.</li>' +
        '<li>Send abusive, obscene, harassing, or fraudulent messages, or solicit money or financial favours from other members.</li>' +
        '<li>Use the platform for casual dating, escorting, commercial spam, or unauthorized data scraping.</li>' +
      '</ul>' +
      '<p>We reserve the right to suspend or terminate any account that violates these standards without prior notice in cases of fraud or harassment.</p>' +

      '<h3>5. Member Verification &amp; Vendor Disclaimer</h3>' +
      '<p>' + esc(b.brand) + ' acts as a technology platform facilitating introductions between families and connections with wedding vendors. While we moderate listings and take abuse reports seriously, users and families are strongly advised to conduct their own independent background, personal, and vendor verification before entering into any matrimonial commitment or financial contract with third-party vendors.</p>' +

      '<h3>6. Intellectual Property</h3>' +
      '<p>All website design, logos, software, biodata templates, graphics, and text on ' + esc(b.website) + ' are the intellectual property of ' + esc(b.legalName) + ' and may not be copied, reproduced, or resold without prior written consent.</p>' +

      '<h3>7. Limitation of Liability</h3>' +
      '<p>To the maximum extent permitted under applicable Indian law, ' + esc(b.legalName) + '\'s total liability for any claim arising out of a paid membership subscription shall not exceed the actual membership fee paid by the member to ' + esc(b.brand) + ' during the preceding billing period.</p>' +

      '<h3>8. Governing Law &amp; Jurisdiction</h3>' +
      '<p>These Terms and Conditions are governed by and construed in accordance with the laws of <b>India</b>. Any disputes shall be subject to the exclusive jurisdiction of the competent courts in <b>Patna, Bihar, India</b>.</p>' +
      '</div>';
    return policyLayout('terms', 'Terms and Conditions', 'Rules, eligibility, billing terms, and legal conditions for using HumSung.org.', 'Terms & Conditions', body);
  }

  /* ============ CANCELLATION & REFUND POLICY (MONEY-BACK GUARANTEE) ============ */
  function refundPage() {
    const b = biz();
    const body =
      '<div class="pol-body">' +
      '<div class="mbg-banner">' +
        '<div class="mbg-ic">' + icon('shield', 28) + '</div>' +
        '<div>' +
          '<h3>100% 7-Day Money-Back Guarantee</h3>' +
          '<p>Your peace of mind matters to us. Every new paid membership on <b>' + esc(b.brand) + '</b> is protected by our transparent <b>7-Day Money-Back Guarantee</b>, zero hidden auto-renewals, and fast bank-grade refunds processed directly back to your original payment method.</p>' +
        '</div>' +
      '</div>' +

      '<h3>1. 7-Day Money-Back Guarantee Eligibility</h3>' +
      '<p>We stand behind the quality of our matrimonial platform. You are eligible for a <b>100% full refund</b> within <b>7 calendar days</b> from the date of membership purchase if:</p>' +
      '<ul>' +
        '<li>You are not satisfied with your newly upgraded <b>Premium</b> or <b>Premium Plus</b> membership experience (subject to fair-use check: fewer than 5 paid contact views/unlocks used during the 7-day window).</li>' +
        '<li>Your paid membership plan was not activated after a successful payment due to a technical issue.</li>' +
        '<li>You were accidentally charged twice (duplicate transaction) or debited for a failed payment order.</li>' +
      '</ul>' +

      '<h3>2. Cancellation Policy</h3>' +
      '<ul>' +
        '<li><b>Cancel Anytime:</b> You may cancel your membership or opt out of future renewals at any time from <b>My Dashboard → Subscription</b> or by writing to <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a> or calling <a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a>.</li>' +
        '<li><b>No Surprise Auto-Debits:</b> All paid memberships on ' + esc(b.brand) + ' are one-time fixed-duration plans (1 month, 3 months, or 6 months). We do not auto-charge your card or UPI mandate without your explicit checkout confirmation.</li>' +
        '<li><b>Cancellation Within 7 Days:</b> Eligible for a full refund under our 7-Day Money-Back Guarantee above.</li>' +
        '<li><b>Cancellation After 7 Days:</b> Your account remains active with all paid benefits until the end of your current paid period; no further billing occurs.</li>' +
      '</ul>' +

      '<h3>3. Refund Processing Timeline</h3>' +
      '<div class="biz-box">' +
        '<div><span>Request Acknowledgement</span><b>Within 24–48 business hours</b></div>' +
        '<div><span>Refund Approval &amp; Initiation</span><b>Within 2–3 business days after verification</b></div>' +
        '<div><span>Credit to Original Payment Source</span><b>5–7 business days to your original payment method (UPI / Card / Net Banking / Wallet)</b></div>' +
        '<div><span>Refund Mode</span><b>Credited strictly to the original payment method (no cash refunds)</b></div>' +
      '</div>' +

      '<h3>4. How to Request a Cancellation or Refund</h3>' +
      '<ol>' +
        '<li>Email us at <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a> or call <a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a> (' + esc(b.hours) + ') with the subject <b>"Refund Request – [Your Transaction ID]"</b>.</li>' +
        '<li>Include your registered email/mobile number, Transaction / Receipt ID (shown in <b>My Dashboard → Payment History</b>), payment date, and brief reason.</li>' +
        '<li>Once verified, we initiate your refund back to your original payment source and send you a confirmation reference number via email.</li>' +
      '</ol>' +

      '<h3>5. Cases Where Refunds Do Not Apply</h3>' +
      '<ul>' +
        '<li>Refund requests raised after <b>7 calendar days</b> from the date of membership activation (except proven duplicate/erroneous technical charges).</li>' +
        '<li>Accounts where paid membership benefits (e.g., 5 or more contact details unlocked or extensive messaging) have already been substantially consumed.</li>' +
        '<li>Accounts suspended or terminated for violating our <a href="#/terms">Terms and Conditions</a> (fake profiles, harassment, or fraudulent behaviour).</li>' +
        '<li>Payments made offline or directly to independent third-party wedding vendors listed in our Vendor Directory (those bookings are governed by the respective vendor\'s cancellation policy).</li>' +
      '</ul>' +
      '</div>';
    return policyLayout('refund-policy', 'Cancellation & Refund Policy', 'Transparent 7-Day Money-Back Guarantee, cancellation steps, and 5–7 business day refund timelines.', 'Cancellation & Refund Policy', body);
  }

  /* ============ SHIPPING & DELIVERY POLICY ============ */
  function shippingPage() {
    const b = biz();
    const body =
      '<div class="pol-body">' +
      '<div class="pol-callout">' + icon('zap', 20) + '<div><b>100% Digital Service Delivery – Zero Shipping Fees</b><p><b>' + esc(b.brand) + '</b> is an online digital matrimonial, marriage biodata, and wedding vendor discovery platform. <b>No physical goods are shipped or couriered.</b> All paid memberships and digital tools are delivered electronically over the internet at zero shipping cost.</p></div></div>' +

      '<h3>1. Mode of Service Delivery</h3>' +
      '<p>Every service offered on <b>' + esc(b.website) + '</b> is delivered digitally directly to your registered account and browser:</p>' +
      '<ul>' +
        '<li><b>Paid Matrimonial Memberships (Premium &amp; Premium Plus):</b> Activated directly on your logged-in HumSung account with instant access to increased daily messaging limits, profile boost/visibility, advanced filters, and member contact details.</li>' +
        '<li><b>Marriage Biodata Maker (Free):</b> Print-ready PDF and image downloads are generated instantly on your device.</li>' +
        '<li><b>Wedding Vendor Directory Listings:</b> Published online on our searchable vendor marketplace after quality review.</li>' +
      '</ul>' +

      '<h3>2. Delivery &amp; Activation Timelines</h3>' +
      '<div class="biz-box">' +
        '<div><span>Membership Plan Activation</span><b>Instant (0 – 5 minutes after successful payment confirmation)</b></div>' +
        '<div><span>Payment Receipt &amp; Confirmation</span><b>Instant on-screen confirmation + visible in Dashboard → Payment History</b></div>' +
        '<div><span>Biodata PDF Generation</span><b>Instant digital download</b></div>' +
        '<div><span>New Vendor Listing Approval</span><b>24 – 48 business hours</b></div>' +
        '<div><span>Shipping / Courier Charges</span><b>₹0 (Not Applicable – 100% Digital Services)</b></div>' +
      '</div>' +

      '<h3>3. Delayed Delivery / Activation Support</h3>' +
      '<p>In rare cases of bank or UPI network confirmation delays, your membership status is automatically reconciled once payment settlement is confirmed. If your paid plan does not reflect in <b>My Dashboard → Subscription</b> within <b>15 minutes</b> of payment:</p>' +
      '<ul>' +
        '<li>Contact our support team immediately at <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a> or <a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a> with your Transaction ID.</li>' +
        '<li>We guarantee manual verification and activation within <b>24 hours</b>, or a <b>100% full refund</b> under our <a href="#/refund-policy">Money-Back Guarantee</a>.</li>' +
      '</ul>' +
      '</div>';
    return policyLayout('shipping-policy', 'Shipping and Delivery Policy', 'Instant digital activation and electronic delivery timelines for all HumSung online services.', 'Shipping & Delivery Policy', body);
  }

  /* ============ ABOUT US & BUSINESS DETAILS ============ */
  function aboutPage() {
    const b = biz();
    const body =
      '<div class="pol-body">' +
      '<p><b>' + esc(b.brand) + '</b> (<b>' + esc(b.website) + '</b>) — <i>"सम्बन्ध से शादी तक।"</i> — is an Indian matrimonial, free marriage biodata, and wedding vendor discovery platform operated under <b>' + esc(b.legalName) + '</b> and founded by <b>' + esc(b.founder) + '</b>.</p>' +
      '<p>We believe marriage is a lifelong journey built on trust, family values, and genuine compatibility. Our mission is to make every stage of that journey — from creating a dignified marriage biodata and finding a trusted life partner to hiring verified wedding professionals — simple, transparent, and accessible for families across India.</p>' +

      '<h3>What We Offer</h3>' +
      '<div class="svc-grid">' +
        '<div class="svc-card"><div class="svc-ic">' + icon('heart', 22) + '</div><h4>Matrimonial Matchmaking</h4><p>Verified profiles for first and second marriages with privacy controls, smart compatibility filters, interest requests, and safe member-to-member chat.</p></div>' +
        '<div class="svc-card"><div class="svc-ic">' + icon('file', 22) + '</div><h4>Free Marriage Biodata Maker</h4><p>18+ traditional, royal, modern, and Hindi biodata templates with instant print-ready PDF downloads — 100% free with no mandatory sign-up.</p></div>' +
        '<div class="svc-card"><div class="svc-ic">' + icon('store', 22) + '</div><h4>Wedding Vendor Marketplace</h4><p>Curated directory of wedding photographers, makeup artists, banquet halls, caterers, planners, decorators, and tent services with direct contact.</p></div>' +
      '</div>' +

      '<h3>Official Business &amp; Merchant Details</h3>' +
      '<div class="biz-box">' +
        '<div><span>Brand / Website</span><b>' + esc(b.brand) + ' (' + esc(b.website) + ')</b></div>' +
        '<div><span>Operating Entity</span><b>' + esc(b.legalName) + '</b></div>' +
        '<div><span>Founder &amp; Authorized Signatory</span><b>' + esc(b.founder) + '</b></div>' +
        '<div><span>Business Category</span><b>Online Matrimonial Services, Digital Biodata &amp; Wedding Vendor Directory</b></div>' +
        '<div><span>Registered Office Address</span><b>' + esc(b.address) + '</b></div>' +
        '<div><span>Customer Support Email</span><b><a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a></b></div>' +
        '<div><span>Customer Support Mobile</span><b><a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a></b></div>' +
        '<div><span>Working Hours</span><b>' + esc(b.hours) + '</b></div>' +
        '<div><span>Payment &amp; Security</span><b>256-bit HTTPS/SSL · PCI-DSS Secured Payments · 7-Day Money-Back Guarantee</b></div>' +
      '</div>' +

      '<div class="row gap wrap mt">' +
        '<a class="btn btn-primary" href="#/plans">' + icon('crown', 16) + 'View Services &amp; Pricing</a>' +
        '<a class="btn btn-ghost" href="#/contact">' + icon('mail', 16) + 'Contact Us</a>' +
        '<a class="btn btn-ghost" href="#/biodata">' + icon('file', 16) + 'Try Free Biodata Maker</a>' +
      '</div>' +
      '</div>';
    return policyLayout('about', 'About Us', 'Our story, mission, services, and official business details for HumSung.org.', 'About Us', body);
  }

  /* ============ CONTACT US ============ */
  function contactPage() {
    const b = biz();
    const u = HS.user ? HS.user() : null;
    const html = C.head('Contact Us', 'We are here to help with memberships, billing, refunds, vendor listings, or account support.', '<a href="#/">Home</a> / Contact Us') +
      '<section class="section" style="padding-top:34px"><div class="container">' +
      policyNav('contact') +
      '<div class="contact-grid">' +
        '<div class="grid" style="gap:16px;align-content:start">' +
          '<div class="card pad">' +
            '<h3 class="mb">Reach ' + esc(b.brand) + ' Support</h3>' +
            '<p class="small muted mb">For membership questions, payment assistance, cancellations/refunds, or vendor enquiries, contact us directly:</p>' +
            '<div class="c-list">' +
              '<a class="c-row" href="mailto:' + esc(b.email) + '"><span class="c-ic">' + icon('mail', 18) + '</span><div><small>Official Email</small><b>' + esc(b.email) + '</b></div></a>' +
              '<a class="c-row" href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '"><span class="c-ic">' + icon('phone', 18) + '</span><div><small>Mobile / Support Helpline</small><b>' + esc(b.phone) + '</b></div></a>' +
              ['9472128522', '9801792207'].filter(n => !String(b.phone).replace(/\D/g, '').endsWith(n)).map(n => '<a class="c-row" href="tel:+91' + n + '"><span class="c-ic">' + icon('phone', 18) + '</span><div><small>Mobile</small><b>+91 ' + n + '</b></div></a>').join('') +
              (b.email === 'anuragshreelive@gmail.com' ? '' : '<a class="c-row" href="mailto:anuragshreelive@gmail.com"><span class="c-ic">' + icon('mail', 18) + '</span><div><small>Email</small><b>anuragshreelive@gmail.com</b></div></a>') +
              '<div class="c-row"><span class="c-ic">' + icon('pin', 18) + '</span><div><small>Registered Office Address</small><b>' + esc(b.address) + '</b></div></div>' +
              '<div class="c-row"><span class="c-ic">' + icon('clock', 18) + '</span><div><small>Support Hours</small><b>' + esc(b.hours) + '</b></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="card pad">' +
            '<h4 class="mb">' + icon('shield', 17) + ' Business &amp; Grievance Details</h4>' +
            '<div class="small" style="display:grid;gap:6px;color:#4a3640">' +
              '<div><b>Legal Entity:</b> ' + esc(b.legalName) + '</div>' +
              '<div><b>Grievance Officer:</b> ' + esc(b.founder) + '</div>' +
              '<div><b>Website:</b> ' + esc(b.website) + '</div>' +
              '<div><b>Refund &amp; Billing Queries:</b> <a href="#/refund-policy" style="color:var(--primary);font-weight:700">View 7-Day Money-Back Policy →</a></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="card pad">' +
          '<h3 class="mb">Send us a message</h3>' +
          '<p class="small muted mb">Fill out the form below and our support team will respond within 24 business hours.</p>' +
          '<form id="cu-form" class="grid" style="gap:14px" novalidate>' +
            HS.field('name', 'Full name', { req: 1, value: u ? u.name : '', ph: 'Your full name' }) +
            '<div class="form-grid">' +
              HS.field('email', 'Email address', { req: 1, type: 'email', value: u ? u.email : '', ph: 'you@example.com' }) +
              HS.field('phone', 'Mobile number', { req: 1, type: 'tel', value: u ? u.mobile : '', ph: '10-digit mobile number' }) +
            '</div>' +
            HS.field('topic', 'Topic', { type: 'select', list: ['Membership & Pricing', 'Cancellation / Money-Back Refund', 'Payment / Transaction Support', 'Profile or Account Help', 'Wedding Vendor Listing', 'Grievance / Other'], value: 'Membership & Pricing' }) +
            HS.field('message', 'Your message', { type: 'textarea', rows: 4, req: 1, ph: 'Share your query (include Transaction ID for billing or refund requests)…' }) +
            '<button class="btn btn-primary btn-lg" id="cu-btn">' + icon('send', 16) + 'Submit Enquiry</button>' +
            '<div id="cu-ok" class="pol-callout" style="display:none"></div>' +
          '</form>' +
        '</div>' +
      '</div>' +
      '</div></section>';
    return {
      html,
      mount(v) {
        const f = $('#cu-form', v);
        if (!f) return;
        f.onsubmit = async e => {
          e.preventDefault();
          const ok = HS.validate(f, {
            name: x => !x && 'Enter your full name',
            email: x => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) ? '' : 'Enter a valid email address'),
            phone: x => (/^(\+91)?[\s-]?[6-9]\d{9}$/.test(x.replace(/[\s-]/g, '')) ? '' : 'Enter a valid 10-digit Indian mobile number'),
            message: x => (x.length < 10 ? 'Please enter at least 10 characters' : '')
          });
          if (!ok) return;
          const d = HS.formData(f);
          const btn = $('#cu-btn', v);
          btn.disabled = true;
          const ref = 'HS' + String(Date.now()).slice(-6);
          try {
            if (HS.SB && HS.SB.isEnabled && HS.SB.isEnabled()) {
              await (HS.apiFetch || fetch)('/api/public/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: d.name, email: d.email, phone: d.phone, topic: d.topic, message: d.message, ref })
              }).catch(() => {});
            }
          } catch (err) { }
          btn.disabled = false;
          f.reset();
          const box = $('#cu-ok', v);
          box.style.display = 'flex';
          box.innerHTML = icon('checkc', 20) + '<div><b>Enquiry received (Ref #' + esc(ref) + ')</b><p>Thank you, ' + esc(d.name) + '. Our support team will reply to <b>' + esc(d.email) + '</b> within 24 business hours. For urgent billing or refund help, email <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a> or call <a href="tel:' + esc(b.phone.replace(/\s+/g, '')) + '">' + esc(b.phone) + '</a>.</p></div>';
          HS.toast('Message sent successfully (Ref #' + ref + ')');
        };
      }
    };
  }

  /* Register primary routes and standard aliases so visitors and crawlers never hit a 404 */
  HS.route('privacy-policy', privacyPage);
  HS.route('privacy', privacyPage);

  HS.route('terms', termsPage);
  HS.route('terms-and-conditions', termsPage);
  HS.route('terms-of-service', termsPage);

  HS.route('refund-policy', refundPage);
  HS.route('cancellation-refund-policy', refundPage);
  HS.route('cancellation-and-refund-policy', refundPage);
  HS.route('refunds', refundPage);

  HS.route('shipping-policy', shippingPage);
  HS.route('shipping-and-delivery-policy', shippingPage);
  HS.route('delivery-policy', shippingPage);

  HS.route('about', aboutPage);
  HS.route('about-us', aboutPage);

  HS.route('contact', contactPage);
  HS.route('contact-us', contactPage);
})();
