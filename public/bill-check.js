/**
 * Check Bill Online - Bill Submission & PITC Verification Helpers
 * Loaded only on pages that include the bill search form (#billSearchForm).
 */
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


document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('billSearchForm');
  const compSelect = document.getElementById('companySelectDropdown');
  if (compSelect) {
    updatePrefixHint(compSelect.value || 'lesco');
  }
  if (form && !form.dataset.billBound) {
    form.dataset.billBound = '1';
    form.addEventListener('submit', handleBillSubmit);
  }
});

if (typeof window !== 'undefined') {
  window.updatePrefixHint = updatePrefixHint;
  window.clearAlert = clearAlert;
  window.retryWithCompany = retryWithCompany;
  window.openPitcDirectBill = openPitcDirectBill;
}
