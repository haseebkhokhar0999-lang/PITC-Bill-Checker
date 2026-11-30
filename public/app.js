/**
 * Check Bill Online - Frontend JavaScript
 * High-performance, bug-free, fully responsive, integrating city and company synchronization
 */

// All Major Pakistani Cities Mapped to Electricity Distribution Companies
const PAKISTAN_CITIES = [
  { city: 'Lahore', disco: 'lesco', region: 'Punjab' },
  { city: 'Multan', disco: 'mepco', region: 'South Punjab' },
  { city: 'Islamabad', disco: 'iesco', region: 'Federal Capital' },
  { city: 'Rawalpindi', disco: 'iesco', region: 'Punjab' },
  { city: 'Faisalabad', disco: 'fesco', region: 'Punjab' },
  { city: 'Gujranwala', disco: 'gepco', region: 'Punjab' },
  { city: 'Sialkot', disco: 'gepco', region: 'Punjab' },
  { city: 'Peshawar', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Hyderabad', disco: 'hesco', region: 'Sindh' },
  { city: 'Quetta', disco: 'qesco', region: 'Balochistan' },
  { city: 'Sukkur', disco: 'sepco', region: 'Sindh' },
  { city: 'Sargodha', disco: 'fesco', region: 'Punjab' },
  { city: 'Bahawalpur', disco: 'mepco', region: 'South Punjab' },
  { city: 'Sahiwal', disco: 'mepco', region: 'Punjab' },
  { city: 'Dera Ghazi Khan', disco: 'mepco', region: 'South Punjab' },
  { city: 'Rahim Yar Khan', disco: 'mepco', region: 'South Punjab' },
  { city: 'Gujrat', disco: 'gepco', region: 'Punjab' },
  { city: 'Mardan', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Swat', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Abbottabad', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Kasur', disco: 'lesco', region: 'Punjab' },
  { city: 'Sheikhupura', disco: 'lesco', region: 'Punjab' },
  { city: 'Okara', disco: 'lesco', region: 'Punjab' },
  { city: 'Nankana Sahib', disco: 'lesco', region: 'Punjab' },
  { city: 'Jhelum', disco: 'iesco', region: 'Punjab' },
  { city: 'Attock', disco: 'iesco', region: 'Punjab' },
  { city: 'Chakwal', disco: 'iesco', region: 'Punjab' },
  { city: 'Jhang', disco: 'fesco', region: 'Punjab' },
  { city: 'Toba Tek Singh', disco: 'fesco', region: 'Punjab' },
  { city: 'Chiniot', disco: 'fesco', region: 'Punjab' },
  { city: 'Mianwali', disco: 'fesco', region: 'Punjab' },
  { city: 'Bhakkar', disco: 'fesco', region: 'Punjab' },
  { city: 'Hafizabad', disco: 'gepco', region: 'Punjab' },
  { city: 'Narowal', disco: 'gepco', region: 'Punjab' },
  { city: 'Mandi Bahauddin', disco: 'gepco', region: 'Punjab' },
  { city: 'Mirpurkhas', disco: 'hesco', region: 'Sindh' },
  { city: 'Nawabshah', disco: 'hesco', region: 'Sindh' },
  { city: 'Badin', disco: 'hesco', region: 'Sindh' },
  { city: 'Thatta', disco: 'hesco', region: 'Sindh' },
  { city: 'Larkana', disco: 'sepco', region: 'Sindh' },
  { city: 'Ghotki', disco: 'sepco', region: 'Sindh' },
  { city: 'Jacobabad', disco: 'sepco', region: 'Sindh' },
  { city: 'Khairpur', disco: 'sepco', region: 'Sindh' },
  { city: 'Kohat', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Bannu', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Dera Ismail Khan', disco: 'pesco', region: 'Khyber Pakhtunkhwa' },
  { city: 'Gwadar', disco: 'qesco', region: 'Balochistan' },
  { city: 'Khuzdar', disco: 'qesco', region: 'Balochistan' },
  { city: 'Turbat', disco: 'qesco', region: 'Balochistan' }
];

// DISCO Mapping & Prefix Registry
const DISCOS = [
  { code: 'lesco', name: 'LESCO', fullName: 'Lahore Electric Supply Company', defaultCity: 'Lahore', sampleRef: '06113530462901' },
  { code: 'mepco', name: 'MEPCO', fullName: 'Multan Electric Power Company', defaultCity: 'Multan', sampleRef: '15112310123401' },
  { code: 'fesco', name: 'FESCO', fullName: 'Faisalabad Electric Supply Company', defaultCity: 'Faisalabad', sampleRef: '13112340123401' },
  { code: 'iesco', name: 'IESCO', fullName: 'Islamabad Electric Supply Company', defaultCity: 'Islamabad', sampleRef: '08112340567801' },
  { code: 'gepco', name: 'GEPCO', fullName: 'Gujranwala Electric Power Company', defaultCity: 'Gujranwala', sampleRef: '20112340123401' },
  { code: 'pesco', name: 'PESCO', fullName: 'Peshawar Electric Supply Company', defaultCity: 'Peshawar', sampleRef: '26112340123401' },
  { code: 'hesco', name: 'HESCO', fullName: 'Hyderabad Electric Supply Company', defaultCity: 'Hyderabad', sampleRef: '24112340123401' },
  { code: 'qesco', name: 'QESCO', fullName: 'Quetta Electric Supply Company', defaultCity: 'Quetta', sampleRef: '29112340123401' },
  { code: 'sepco', name: 'SEPCO', fullName: 'Sukkur Electric Power Company', defaultCity: 'Sukkur', sampleRef: '23112340123401' }
];

// Exact Mapping: Electricity Company (DISCO) -> City
const DISCO_CITY_MAP = {
  LESCO: 'Lahore',
  MEPCO: 'Multan',
  FESCO: 'Faisalabad',
  IESCO: 'Islamabad',
  GEPCO: 'Gujranwala',
  PESCO: 'Peshawar',
  HESCO: 'Hyderabad',
  SEPCO: 'Sukkur',
  QESCO: 'Quetta',
  lesco: 'Lahore',
  mepco: 'Multan',
  fesco: 'Faisalabad',
  iesco: 'Islamabad',
  gepco: 'Gujranwala',
  pesco: 'Peshawar',
  hesco: 'Hyderabad',
  sepco: 'Sukkur',
  qesco: 'Quetta'
};

// Urdu DISCO Translations Registry
const DISCO_NAMES_URDU = {
  lesco: { name: 'لیسکو', fullName: 'لاہور الیکٹرک سپلائی کمپنی', city: 'لاہور' },
  mepco: { name: 'میپکو', fullName: 'ملتان الیکٹرک پاور کمپنی', city: 'ملتان' },
  fesco: { name: 'فیسکو', fullName: 'فیصل آباد الیکٹرک سپلائی کمپنی', city: 'فیصل آباد' },
  iesco: { name: 'آئیسکو', fullName: 'اسلام آباد الیکٹرک سپلائی کمپنی', city: 'اسلام آباد' },
  gepco: { name: 'گیپکو', fullName: 'گوجرانوالہ الیکٹرک پاور کمپنی', city: 'گوجرانوالہ' },
  pesco: { name: 'پیسکو', fullName: 'پشاور الیکٹرک سپلائی کمپنی', city: 'پشاور' },
  hesco: { name: 'حیسکو', fullName: 'حیدرآباد الیکٹرک سپلائی کمپنی', city: 'حیدرآباد' },
  qesco: { name: 'کیسکو', fullName: 'کوئٹہ الیکٹرک سپلائی کمپنی', city: 'کوئٹہ' },
  sepco: { name: 'سیپکو', fullName: 'سکھر الیکٹرک پاور کمپنی', city: 'سکھر' },
  hazeco: { name: 'ہیزیکو', fullName: 'ہزارہ الیکٹرک سپلائی کمپنی', city: 'ہزارہ' },
  tesco: { name: 'ٹیسکو', fullName: 'قبائلی علاقہ جات الیکٹرک سپلائی کمپنی', city: 'قبائلی علاقہ جات' }
};

// Official PITC Reference Number Starting Digit Prefixes
const DISCO_PREFIXES = {
  lesco: ['01', '03', '11'],
  mepco: ['13', '04', '31'],
  fesco: ['06', '08'],
  iesco: ['14', '16'],
  gepco: ['12'],
  pesco: ['17', '19'],
  hesco: ['22', '24'],
  sepco: ['26', '28'],
  qesco: ['29'],
  hazeco: [],
  tesco: []
};

// Bilingual Display Names for All DISCOs
const DISCO_FULL_NAMES = {
  lesco: { en: 'LESCO — Lahore', ur: 'لیسکو — لاہور' },
  mepco: { en: 'MEPCO — Multan', ur: 'میپکو — ملتان' },
  fesco: { en: 'FESCO — Faisalabad', ur: 'فیسکو — فیصل آباد' },
  iesco: { en: 'IESCO — Islamabad', ur: 'آئیسکو — اسلام آباد' },
  gepco: { en: 'GEPCO — Gujranwala', ur: 'گیپکو — گوجرانوالہ' },
  pesco: { en: 'PESCO — Peshawar', ur: 'پیسکو — پشاور' },
  hesco: { en: 'HESCO — Hyderabad', ur: 'حیسکو — حیدرآباد' },
  sepco: { en: 'SEPCO — Sukkur', ur: 'سیپکو — سکھر' },
  qesco: { name: 'QESCO — Quetta', ur: 'کیسکو — کوئٹہ', en: 'QESCO — Quetta' },
  hazeco: { en: 'HAZECO — Hazara', ur: 'ہیزیکو — ہزارہ' },
  tesco: { en: 'TESCO — Tribal Areas', ur: 'ٹیسکو — قبائلی علاقہ جات' }
};

// UI Translations Dictionary (English & Urdu)
const TRANSLATIONS = {
  en: {
    // Header
    brandTitle: "Check Bill Online",
    brandSubtitle: "Check All Your Bills Online",
    navHome: "Home",
    navBillCheck: "Bill Check",
    navHowItWorks: "How It Works",
    navFaq: "FAQ",
    navTerms: "Terms",
    navPrivacy: "Privacy",
    navArticles: "Articles",
    searchCityPlaceholder: "Search your city...",

    // Homepage Hero
    badgeWapda: "WAPDA & DISCOs",
    badgeOfficial: "Bill Checking",
    heroTitle: 'Electricity Bill <span class="highlight-blue">Check Online</span>',
    heroSubtitle: "Pick your company below to check your electricity, gas, phone, or water bill. It is fast, safe, and free.",
    popularProviders: "Pick Your Company:",

    // DISCO Action Buttons
    checkBillAction: "Check Bill &rarr;",

    // Why Section
    whyTitle: "Why Check Your Bill Online?",
    whyDesc: "Get your electricity bill details in seconds. No waiting, no hassle.",
    featFastTitle: "Fast &amp; Easy",
    featFastDesc: "Get your bill in seconds",
    featSecureTitle: "Safe and Private",
    featSecureDesc: "Your data is safe with us",
    featAccessTitle: "Open Day and Night",
    featAccessDesc: "Check anytime, anywhere",

    // How It Works
    howMainTitle: "How It Works",
    howSubTitle: "Check your bill on the official PITC website in 3 easy steps.",
    step1Title: "Pick Your Company",
    step1Desc: "Click your electricity company (MEPCO, LESCO, FESCO, etc.) or gas, phone, or water card.",
    step2Title: "Enter Number &amp; Click Check",
    step2Desc: "Type your 14-digit reference number and click Check Bill. It opens bill.pitc.com.pk in a new tab.",
    step3Title: "Solve CAPTCHA &amp; Print on PITC",
    step3Desc: "Solve the quick CAPTCHA on bill.pitc.com.pk to see your original bill. You can print or Save as PDF right there.",
    step4Title: "Print Original Bill (اصل بل کا پرنٹ)",
    step4Desc: "Print Original Bill (اصل بل کا پرنٹ).",

    // FAQ Section
    faqBadge: "Help Center",
    faqBadgeUrdu: "سوالات و جوابات",
    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Everything you need to know about checking, verifying, paying, and printing electricity bills in Pakistan.",
    faqViewAll: "View All FAQs & Knowledge Base &rarr;",

    // Footer
    footerTitle: "Check Bill Online",
    footerSubtitle: "All Pakistani DISCOs & WAPDA",
    footerServing: "Made for a Better Pakistan 🇵🇰 💚",
    footerCopy: "© 2026 Check Bill Online. All rights reserved.",
    footerHome: "Home",
    footerBillCheck: "Bill Check",
    footerFaq: "FAQ",
    footerTerms: "Terms & Conditions",
    footerPrivacy: "Privacy Policy",
    footerAbout: "About Us",
    footerContact: "Contact",

    // DISCO Dedicated Pages
    refInputPlaceholder: "Enter 14-digit reference number",
    btnCheckBill: "Check Bill",
    otherDiscosTitle: "Check Other Electricity Distribution Companies",
    otherDiscosDesc: "Quickly access bill checking for any other Pakistani electric supply company:"
  },
  ur: {
    // Header
    brandTitle: "Check Bill Online",
    brandSubtitle: "آن لائن بجلی کا بل چیک کریں",
    navHome: "ہوم",
    navBillCheck: "بل چیک",
    navHowItWorks: "طریقہ کار",
    navFaq: "سوالات",
    navTerms: "شرائط",
    navPrivacy: "پرائیویسی",
    navArticles: "مضامین",
    searchCityPlaceholder: "اپنا شہر تلاش کریں...",

    // Homepage Hero
    badgeWapda: "واپڈا اور ڈسکوز",
    badgeOfficial: "بل تصدیق",
    heroTitle: 'بجلی کا بل <span class="highlight-blue">آن لائن چیک کریں</span>',
    heroSubtitle: "اپنا بل چیک کرنے کے لیے نیچے دی گئی اپنی بجلی کمپنی پر کلک کریں۔<br>تیز، محفوظ اور آسان — سب ایک ہی جگہ۔",
    popularProviders: "مقبول کمپنیاں:",

    // DISCO Action Buttons
    checkBillAction: "بل چیک کریں &larr;",

    // Why Section
    whyTitle: "آن لائن بل کیوں چیک کریں؟",
    whyDesc: "سیکنڈوں میں اپنے بجلی کے بل کی تفصیلات حاصل کریں۔ بغیر انتظار، بغیر کسی پریشانی کے۔",
    featFastTitle: "تیز اور آسان",
    featFastDesc: "چند سیکنڈز میں اپنا بل حاصل کریں",
    featSecureTitle: "100٪ محفوظ",
    featSecureDesc: "آپ کا ڈیٹا ہمارے پاس محفوظ ہے",
    featAccessTitle: "24/7 دستیابی",
    featAccessDesc: "کسی بھی وقت، کہیں بھی چیک کریں",

    // How It Works
    howMainTitle: "یہ کیسے کام کرتا ہے",
    howSubTitle: "3 آسان مراحل میں سرکاری PITC ویب سائٹ پر اپنا بل چیک کریں۔",
    step1Title: "اپنی کمپنی منتخب کریں",
    step1Desc: "اپنی بجلی کمپنی (MEPCO، LESCO، FESCO وغیرہ) یا گیس، فون یا پانی کے کارڈ پر کلک کریں۔",
    step2Title: "نمبر درج کریں اور چیک پر کلک کریں",
    step2Desc: "اپنا 14 ہندسوں کا ریفرنس نمبر لکھیں اور چیک بل پر کلک کریں۔ یہ نئے ٹیب میں bill.pitc.com.pk کھولے گا۔",
    step3Title: "PITC پر کیپچا حل کریں اور پرنٹ کریں",
    step3Desc: "اپنا اصل بل دیکھنے کے لیے bill.pitc.com.pk پر کیپچا حل کریں۔ آپ وہیں سے بل پرنٹ یا PDF محفوظ کر سکتے ہیں۔",
    step4Title: "Print Original Bill (اصل بل کا پرنٹ)",
    step4Desc: "Print Original Bill (اصل بل کا پرنٹ)۔",

    // FAQ Section
    faqBadge: "امدادی مرکز",
    faqBadgeUrdu: "سوالات و جوابات",
    faqTitle: "اکثر پوچھے جانے والے سوالات",
    faqSubtitle: "پاکستان میں بجلی کے بل چیک کرنے، تصدیق کرنے اور ادا کرنے کی تمام تفصیلات۔",
    faqViewAll: "تمام سوالات و معلومات دیکھیں &larr;",

    // Footer
    footerTitle: "Check Bill Online",
    footerSubtitle: "تمام پاکستانی ڈسکوز اور واپڈا",
    footerServing: "بہتر پاکستان کے لیے 🇵🇰 💚",
    footerCopy: "© 2026 Check Bill Online۔ جملہ حقوق محفوظ ہیں۔",
    footerHome: "ہوم",
    footerBillCheck: "بل چیک",
    footerFaq: "سوالات",
    footerTerms: "شرائط و ضوابط",
    footerPrivacy: "پرائیویسی پالیسی",
    footerAbout: "ہمارے بارے میں",
    footerContact: "رابطہ",

    // DISCO Dedicated Pages
    refInputPlaceholder: "14 ہندسوں کا ریفرنس نمبر درج کریں",
    btnCheckBill: "بل چیک کریں",
    otherDiscosTitle: "دیگر بجلی کی کمپنیوں کے بل دیکھیں",
    otherDiscosDesc: "پاکستان کی کسی بھی دوسری بجلی تقسیم کار کمپنی کا بل چیک کرنے کے لیے منتخب کریں:"
  }
};

// Application State
const state = {
  selectedCompany: localStorage.getItem('bijli_company') || 'lesco',
  selectedCity: localStorage.getItem('bijli_city') || 'Lahore',
  currentBill: null,
  theme: localStorage.getItem('bijli_theme') || 'light',
  lang: localStorage.getItem('bijli_lang') || 'en'
};

// DOM References
const refInput = document.getElementById('refNoInput');
const companySelectDropdown = document.getElementById('companySelectDropdown');
const billForm = document.getElementById('billSearchForm');
const btnSubmit = document.getElementById('btnSubmitBill');
const btnSubmitText = document.getElementById('btnSubmitText');
const alertContainer = document.getElementById('alertContainer');
const resultsArea = document.getElementById('resultsArea');
const billResultSection = document.getElementById('billResultSection');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const langToggleBtn = document.getElementById('langToggleBtn');

// City Dropdown DOM Elements
const cityDropdownWrap = document.getElementById('cityDropdownWrap');
const cityDropdownBtn = document.getElementById('cityDropdownBtn');
const selectedCityText = document.getElementById('selectedCityText');
const cityMenuPopover = document.getElementById('cityMenuPopover');
const citySearchInput = document.getElementById('citySearchInput');
const cityOptionsList = document.getElementById('cityOptionsList');

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  // Check if dedicated DISCO page
  const pageDisco = document.body.dataset.disco;
  if (pageDisco) {
    state.selectedCompany = pageDisco;
  }

  // 1. Apply theme
  applyTheme(state.theme);

  // 2. Initialize and apply language
  applyLanguage(state.lang);

  // 3. Language toggle listener
  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      const newLang = state.lang === 'ur' ? 'en' : 'ur';
      applyLanguage(newLang);
    });
  }

  // 4. Initialize and render city dropdown
  initCityDropdown();

  // 5. Set initial active company & city
  if (pageDisco) {
    selectCompany(state.selectedCompany, false);
  } else {
    // Homepage initial load: NO card or chip must be pre-selected
    state.selectedCompany = null;
    document.querySelectorAll('.provider-pill').forEach(pill => pill.classList.remove('active'));
    document.querySelectorAll('.disco-card').forEach(card => card.classList.remove('active'));
    updatePrefixHint(companySelectDropdown ? companySelectDropdown.value : 'lesco');
  }

  // 6. Synchronize company select dropdown in search bar & handle changes anywhere
  if (companySelectDropdown) {
    if (state.selectedCompany) {
      companySelectDropdown.value = state.selectedCompany;
    }
    const handleCompanyChange = (e) => {
      selectCompany(e.target.value, false);
    };
    companySelectDropdown.addEventListener('change', handleCompanyChange);
    companySelectDropdown.addEventListener('input', handleCompanyChange);
  }

  // Handle dropdown changes for any company select elements across the site
  document.addEventListener('change', (e) => {
    if (e.target && (e.target.id === 'companySelectDropdown' || 
                     e.target.name === 'company' || 
                     (e.target.classList && (
                       e.target.classList.contains('company-select') ||
                       e.target.classList.contains('company-dropdown') ||
                       e.target.classList.contains('company-inline-select')
                     )))) {
      selectCompany(e.target.value, false);
    }
  });

  // Whenever user clicks Popular Providers chips or DISCO cards anywhere on the site
  document.addEventListener('click', (e) => {
    const pill = e.target.closest('.provider-pill');
    if (pill) {
      const disco = (pill.dataset.disco || 
                     (pill.getAttribute('href') ? pill.getAttribute('href').replace(/^\/|-bill$/g, '') : '') ||
                     pill.textContent).trim().toLowerCase();
      if (DISCO_CITY_MAP[disco]) {
        selectCompany(disco, false);
      }
      return;
    }

    const card = e.target.closest('.disco-card');
    if (card) {
      const disco = (card.getAttribute('data-disco') || 
                     (card.id ? card.id.replace('disco-card-', '') : '') ||
                     (card.getAttribute('href') ? card.getAttribute('href').replace(/^\/|-bill$/g, '') : '') ||
                     (card.querySelector('.disco-title') ? card.querySelector('.disco-title').textContent : '')).trim().toLowerCase();
      if (DISCO_CITY_MAP[disco]) {
        selectCompany(disco, false);
      }
      return;
    }
  });

  // 7. Input formatting (removes invalid chars, allows digits and optional U/R suffix)
  if (refInput) {
    refInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/[^0-9a-zA-Z]/g, '').toUpperCase();
      if (val.length > 15) val = val.slice(0, 15);
      e.target.value = val;
    });
  }

  // 8. Form submit listener
  if (billForm) {
    billForm.addEventListener('submit', handleBillSubmit);
  }

  // 9. Theme toggle listener
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      applyTheme(newTheme);
    });
  }
});

// Language Management Function
function applyLanguage(lang) {
  state.lang = lang;
  localStorage.setItem('bijli_lang', lang);
  const isUr = lang === 'ur';

  // 1. Update HTML attributes for RTL/LTR & language
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', isUr ? 'rtl' : 'ltr');
  document.body.setAttribute('data-lang', lang);

  // 2. Update all Language Toggle Buttons UI
  document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
    const enText = btn.querySelector('.lang-text-en');
    const urText = btn.querySelector('.lang-text-ur');
    if (enText && urText) {
      if (isUr) {
        enText.classList.remove('active');
        urText.classList.add('active');
      } else {
        enText.classList.add('active');
        urText.classList.remove('active');
      }
    }
  });

  // 3. Update Elements with data-i18n
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      if (dict[key].includes('<') && dict[key].includes('>')) {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });

  // 4. Update Elements with data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) {
      el.placeholder = dict[key];
    }
  });

  // 5. Update Elements with data-en & data-ur attributes
  document.querySelectorAll('[data-en][data-ur]').forEach(el => {
    el.textContent = isUr ? el.getAttribute('data-ur') : el.getAttribute('data-en');
  });

  // 6. Update DISCO Cards Action Buttons
  document.querySelectorAll('.btn-disco-action').forEach(btn => {
    btn.innerHTML = isUr ? 'بل چیک کریں &larr;' : 'Check Bill &rarr;';
  });

  // 7. Update DISCO Cards Fullnames
  document.querySelectorAll('.disco-card').forEach(card => {
    const disco = card.getAttribute('data-disco') || (card.id ? card.id.replace('disco-card-', '') : '');
    const fullnameEl = card.querySelector('.disco-fullname');
    if (fullnameEl && DISCO_NAMES_URDU[disco]) {
      if (isUr) {
        if (!fullnameEl.getAttribute('data-orig-en')) {
          fullnameEl.setAttribute('data-orig-en', fullnameEl.textContent);
        }
        fullnameEl.textContent = DISCO_NAMES_URDU[disco].fullName;
      } else if (fullnameEl.getAttribute('data-orig-en')) {
        fullnameEl.textContent = fullnameEl.getAttribute('data-orig-en');
      }
    }
  });

  // 8. Update Input Placeholders and Submit Button on DISCO Form Pages
  if (refInput) {
    refInput.placeholder = isUr ? '14 ہندسوں کا ریفرنس نمبر درج کریں' : 'Enter 14-digit reference number';
  }
  if (citySearchInput) {
    citySearchInput.placeholder = isUr ? 'اپنا شہر تلاش کریں...' : 'Search your city...';
  }
  if (btnSubmitText) {
    const disco = state.selectedCompany || 'lesco';
    if (isUr) {
      const urName = DISCO_NAMES_URDU[disco] ? DISCO_NAMES_URDU[disco].name : disco.toUpperCase();
      btnSubmitText.textContent = `${urName} کا بل چیک کریں`;
    } else {
      btnSubmitText.textContent = `Check ${disco.toUpperCase()} Bill`;
    }
  }

  // 9. Update DISCO Articles Language Visibility (English & Urdu)
  document.querySelectorAll('.disco-article-lang-en').forEach(el => {
    el.style.display = isUr ? 'none' : 'block';
  });
  document.querySelectorAll('.disco-article-lang-ur').forEach(el => {
    el.style.display = isUr ? 'block' : 'none';
  });

  // 10. Update Dynamic Prefix Hint Language
  updatePrefixHint(state.selectedCompany);
}

// Theme Management
function applyTheme(theme) {
  state.theme = theme;
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem('bijli_theme', theme);
}

// Initialize City Dropdown Menu
function initCityDropdown() {
  if (!cityDropdownBtn || !cityMenuPopover || !cityOptionsList) return;

  // Render all cities
  renderCityOptions(PAKISTAN_CITIES);

  // Toggle popover on button click
  cityDropdownBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = cityDropdownWrap.classList.contains('open');
    if (isOpen) {
      closeCityDropdown();
    } else {
      openCityDropdown();
    }
  });

  // Filter cities as user types in search box
  if (citySearchInput) {
    citySearchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      const filtered = PAKISTAN_CITIES.filter(c => 
        c.city.toLowerCase().includes(q) || 
        c.disco.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      );
      renderCityOptions(filtered);
    });

    citySearchInput.addEventListener('click', (e) => e.stopPropagation());
  }

  // Close dropdown on outside click
  document.addEventListener('click', (e) => {
    if (!cityDropdownWrap.contains(e.target)) {
      closeCityDropdown();
    }
  });
}

function openCityDropdown() {
  cityDropdownWrap.classList.add('open');
  if (citySearchInput) {
    citySearchInput.value = '';
    renderCityOptions(PAKISTAN_CITIES);
    setTimeout(() => citySearchInput.focus(), 50);
  }
}

function closeCityDropdown() {
  cityDropdownWrap.classList.remove('open');
}

// Render City Option Items in Dropdown
function renderCityOptions(cities) {
  if (!cityOptionsList) return;

  if (cities.length === 0) {
    cityOptionsList.innerHTML = `
      <div style="padding: 12px; text-align: center; color: var(--text-muted); font-size: 12px;">
        No cities found
      </div>
    `;
    return;
  }

  cityOptionsList.innerHTML = cities.map(c => `
    <div class="city-option-item ${c.city === state.selectedCity ? 'active' : ''}" 
         onclick="selectCity('${c.city}', '${c.disco}')">
      <span>📍 ${c.city}</span>
      <span class="city-disco-tag">${c.disco.toUpperCase()}</span>
    </div>
  `).join('');
}

// Select City Handler
function selectCity(cityName, discoCode) {
  state.selectedCity = cityName;
  localStorage.setItem('bijli_city', cityName);

  if (selectedCityText) {
    selectedCityText.textContent = cityName;
  }

  closeCityDropdown();

  // Switch active company to the city's DISCO
  selectCompany(discoCode, false);
}

// Master Function: Select Company & Synchronize Entire UI
function selectCompany(code, shouldScroll = false) {
  if (!code) return;
  const normalizedCode = String(code).toLowerCase().trim();
  state.selectedCompany = normalizedCode;
  localStorage.setItem('bijli_company', normalizedCode);

  // 1. Update Company Select Dropdown in Search Bar
  if (companySelectDropdown) {
    companySelectDropdown.value = normalizedCode;
  }
  document.querySelectorAll('select#companySelectDropdown, select[name="company"], select.company-select, select.company-inline-select').forEach(sel => {
    sel.value = normalizedCode;
  });

  // 2. Update Submit Button Text
  if (btnSubmitText) {
    if (state.lang === 'ur') {
      const urName = DISCO_NAMES_URDU[normalizedCode] ? DISCO_NAMES_URDU[normalizedCode].name : normalizedCode.toUpperCase();
      btnSubmitText.textContent = `${urName} کا بل چیک کریں`;
    } else {
      btnSubmitText.textContent = `Check ${normalizedCode.toUpperCase()} Bill`;
    }
  }

  // 3. Update Popular Providers Pills
  document.querySelectorAll('.provider-pill').forEach(pill => {
    const disco = (pill.dataset.disco || 
                   (pill.getAttribute('href') ? pill.getAttribute('href').replace(/^\/|-bill$/g, '') : '') ||
                   pill.textContent).trim().toLowerCase();
    if (disco === normalizedCode) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });

  // 4. Update DISCO Cards Highlight
  document.querySelectorAll('.disco-card').forEach(card => {
    const disco = (card.getAttribute('data-disco') || 
                   (card.id ? card.id.replace('disco-card-', '') : '') ||
                   (card.getAttribute('href') ? card.getAttribute('href').replace(/^\/|-bill$/g, '') : '')).trim().toLowerCase();
    if (disco === normalizedCode) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });

  // 5. Automatically update header city selector to that company's city from exact mapping
  const mappedCity = DISCO_CITY_MAP[normalizedCode] || DISCO_CITY_MAP[normalizedCode.toUpperCase()];
  if (mappedCity) {
    state.selectedCity = mappedCity;
    localStorage.setItem('bijli_city', mappedCity);
    if (selectedCityText) {
      selectedCityText.textContent = mappedCity;
    }
  }

  // 6. Automatically update Dynamic Prefix Hint Box
  updatePrefixHint(normalizedCode);

  // 7. Smooth scroll and focus if user clicked a card
  if (shouldScroll) {
    const hero = document.getElementById('heroSection');
    if (hero) hero.scrollIntoView({ behavior: 'smooth' });
    if (refInput) {
      refInput.focus();
    }
  }
}

// Dynamic Prefix Hint Function
function updatePrefixHint(company) {
  const hintEl = document.getElementById('prefixHintText');
  if (!hintEl) return;
  const compSelect = document.getElementById('companySelectDropdown');
  const comp = (company || (compSelect ? compSelect.value : '') || (state && state.selectedCompany) || 'lesco').toLowerCase();
  const prefixes = DISCO_PREFIXES[comp] || [];
  const isUr = (typeof state !== 'undefined' && state.lang === 'ur') || (document.body && document.body.getAttribute('data-lang') === 'ur');

  if (prefixes.length > 0) {
    hintEl.textContent = isUr
      ? `اس کمپنی کے ریفرنس نمبر ان سے شروع ہوتے ہیں: ${prefixes.join('، ')}`
      : `Reference numbers for this company start with: ${prefixes.join(', ')}`;
  } else {
    hintEl.textContent = isUr
      ? 'اس کمپنی کے شروعاتی ہندسے تصدیق شدہ نہیں ہیں — کوئی بھی 14 ہندسوں کا نمبر درج کریں۔'
      : 'Starting digits not confirmed for this company — enter any 14-digit number.';
  }
}

// Handle Direct PITC Bill Submission (Client-Side, No Backend API Recall)
function handleBillSubmit(e) {
  const form = (e && e.target && e.target.tagName === 'FORM') ? e.target : document.getElementById('billSearchForm');
  const refInputEl = document.getElementById('refNoInput');
  const compSelectEl = document.getElementById('companySelectDropdown');

  const raw = (refInputEl ? refInputEl.value : '').trim();
  const digits = raw.replace(/[^0-9]/g, '');
  const company = (compSelectEl ? compSelectEl.value : (state.selectedCompany || 'lesco')).toLowerCase();
  const isUr = (typeof state !== 'undefined' && state.lang === 'ur') || (document.body && document.body.getAttribute('data-lang') === 'ur');

  // Check 1: 10-14 digit number check
  if (!digits || !/^\d{10,14}$/.test(digits)) {
    if (e && e.preventDefault) e.preventDefault();
    const msg = isUr ? '10 سے 14 ہندسوں کا درست نمبر درج کریں۔' : 'Please enter a 10-14 digit reference number.';
    if (typeof showAlert === 'function') showAlert(msg, 'warning');
    if (refInputEl) refInputEl.focus();
    return false;
  }

  // Check 2: Exactly 14 digits required
  if (digits.length !== 14) {
    if (e && e.preventDefault) e.preventDefault();
    const msg = isUr 
      ? `نمبر ${digits.length} ہندسوں کا ہے — پورا 14 ہندسوں کا نمبر درج کریں، ورنہ "Bill Not Found" آئے گا۔`
      : `The reference number is ${digits.length} digits — please enter the full 14-digit number, otherwise "Bill Not Found" will appear.`;
    if (typeof showAlert === 'function') showAlert(msg, 'warning');
    if (refInputEl) refInputEl.focus();
    return false;
  }

  // Check 3: Starting Prefix Validation
  const prefixes = DISCO_PREFIXES[company] || [];
  const startTwo = digits.substring(0, 2);
  if (prefixes.length > 0 && prefixes.indexOf(startTwo) === -1) {
    const compInfo = DISCO_FULL_NAMES[company];
    const compDisplayName = compInfo ? (isUr ? compInfo.ur : compInfo.en) : company.toUpperCase();
    const confirmMsg = isUr
      ? `نمبر ${startTwo} سے شروع ہوتا ہے، لیکن ${compDisplayName} کے نمبر عام طور پر ${prefixes.join('/')} سے شروع ہوتے ہیں۔ کیا پھر بھی کھولنا چاہتے ہیں؟`
      : `Number starts with ${startTwo}, but ${compDisplayName} reference numbers usually start with ${prefixes.join('/')}. Open anyway?`;
    if (!confirm(confirmMsg)) {
      if (e && e.preventDefault) e.preventDefault();
      return false;
    }
  }

  if (typeof clearAlert === 'function') clearAlert();

  const targetUrl = `https://bill.pitc.com.pk/gbill.aspx?refno=${digits}`;
  if (form) {
    form.action = targetUrl;
    form.method = 'POST';
    form.target = '_blank';
  } else {
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }
  return true;
}

// 1-Click Retry with Another Company
function retryWithCompany(discoCode, refNo) {
  selectCompany(discoCode, false);
  const refInputEl = document.getElementById('refNoInput');
  if (refInputEl) refInputEl.value = refNo;
  const form = document.getElementById('billSearchForm');
  if (form) form.dispatchEvent(new Event('submit'));
}

// Direct Fallback / Action Helper
function openPitcDirectBill() {
  handleBillSubmit({ preventDefault: () => {}, target: document.getElementById('billSearchForm') });
}

// Loading Spinner State, Estimated Progress Bar & Elapsed Timer
let billLoadingInterval = null;
let billLoadingHideTimeout = null;
let billLoadingStartMs = 0;

function computeEstimatedProgress(elapsedMs) {
  if (elapsedMs <= 0) return 4;
  if (elapsedMs <= 20000) {
    const ratio = elapsedMs / 20000;
    return 4 + 86 * (1 - Math.pow(1 - ratio, 1.4));
  }
  const extraSec = (elapsedMs - 20000) / 1000;
  return Math.min(95, 90 + extraSec * 0.25);
}

function getOrCreateLoadingProgressEl() {
  let wrap = document.getElementById('billCheckProgressWrap');
  if (wrap) return wrap;

  const anchor = billForm || (btnSubmit ? btnSubmit.closest('form') || btnSubmit : null);
  if (!anchor || !anchor.parentNode) return null;

  wrap = document.createElement('div');
  wrap.id = 'billCheckProgressWrap';
  wrap.className = 'bill-loading-progress-wrap';
  wrap.setAttribute('role', 'status');
  wrap.setAttribute('aria-live', 'polite');
  wrap.innerHTML = `
    <div class="bill-loading-bar-row">
      <div class="bill-loading-track" role="progressbar" aria-label="Estimated check progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="4" id="billCheckProgressTrack">
        <div class="bill-loading-fill" id="billCheckProgressFill" style="width: 4%;"></div>
      </div>
      <span class="bill-loading-timer" id="billCheckElapsedTimer" dir="ltr">0s</span>
    </div>
    <div class="bill-loading-hint">
      <span>Estimated wait &mdash; usually takes 10-20 seconds</span>
      <span class="bill-loading-hint-ur">عام طور پر 10 سے 20 سیکنڈ لگتے ہیں</span>
    </div>
  `;
  anchor.insertAdjacentElement('afterend', wrap);
  return wrap;
}

function setLoading(isLoading, customText = 'Verifying Bill & Payment Status...') {
  if (!btnSubmit) return;

  if (billLoadingHideTimeout) {
    clearTimeout(billLoadingHideTimeout);
    billLoadingHideTimeout = null;
  }
  if (billLoadingInterval) {
    clearInterval(billLoadingInterval);
    billLoadingInterval = null;
  }

  if (isLoading) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = `
      <div style="width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; display: inline-block;"></div>
      <span>${customText}</span>
    `;

    const wrap = getOrCreateLoadingProgressEl();
    if (wrap) {
      wrap.classList.remove('is-completing');
      const fillEl = document.getElementById('billCheckProgressFill');
      const trackEl = document.getElementById('billCheckProgressTrack');
      const timerEl = document.getElementById('billCheckElapsedTimer');
      if (fillEl) fillEl.style.width = '4%';
      if (trackEl) trackEl.setAttribute('aria-valuenow', '4');
      if (timerEl) timerEl.textContent = '0s';

      billLoadingStartMs = Date.now();
      billLoadingInterval = setInterval(() => {
        const elapsedMs = Date.now() - billLoadingStartMs;
        const pct = computeEstimatedProgress(elapsedMs);
        const sec = Math.floor(elapsedMs / 1000);
        if (fillEl) fillEl.style.width = `${pct.toFixed(1)}%`;
        if (trackEl) trackEl.setAttribute('aria-valuenow', String(Math.round(pct)));
        if (timerEl) timerEl.textContent = `${sec}s`;
      }, 200);
    }
  } else {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = `
      <svg class="btn-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <span id="btnSubmitText">Check ${state.selectedCompany.toUpperCase()} Bill</span>
      <span class="btn-arrow">&rarr;</span>
    `;

    const wrap = document.getElementById('billCheckProgressWrap');
    if (wrap) {
      wrap.classList.add('is-completing');
      const fillEl = document.getElementById('billCheckProgressFill');
      const trackEl = document.getElementById('billCheckProgressTrack');
      if (fillEl) fillEl.style.width = '100%';
      if (trackEl) trackEl.setAttribute('aria-valuenow', '100');
      billLoadingHideTimeout = setTimeout(() => {
        const currentWrap = document.getElementById('billCheckProgressWrap');
        if (currentWrap) currentWrap.remove();
        billLoadingHideTimeout = null;
      }, 220);
    }
  }
}

// Alerts
function showAlert(htmlMsg, type = 'warning') {
  if (!alertContainer) return;
  alertContainer.innerHTML = `
    <div class="alert-box ${type}">
      <span style="font-size: 18px; flex-shrink: 0;">${type === 'danger' ? '⚠️' : 'ℹ️'}</span>
      <div style="flex: 1;">${htmlMsg}</div>
      <button type="button" class="btn-close-alert" onclick="clearAlert()">&times;</button>
    </div>
  `;
}

function clearAlert() {
  if (alertContainer) alertContainer.innerHTML = '';
}


// Homepage FAQ Accordion Toggle
function toggleFaqHome(btn) {
  const card = btn.closest('.faq-item-card');
  if (card) {
    card.classList.toggle('open');
  }
}

// Copy to Clipboard Toast
function copyToClipboard(text, successMsg = 'Copied to clipboard!') {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg));
  } else {
    showToast(successMsg);
  }
}

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const msgSpan = document.getElementById('toastMessage');
  if (toast && msgSpan) {
    msgSpan.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }
}

// Global exports for tests and external scripts
if (typeof window !== 'undefined') {
  window.DISCO_CITY_MAP = DISCO_CITY_MAP;
  window.selectCompany = selectCompany;
  window.selectCity = selectCity;
  window.openPitcDirectBill = openPitcDirectBill;
}
