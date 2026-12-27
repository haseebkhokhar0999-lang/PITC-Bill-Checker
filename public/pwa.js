(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  let deferredInstallPrompt = null;

  function isStandaloneMode() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function notifyInstallHint(message) {
    const toast = document.getElementById('toastNotification');
    const msgEl = document.getElementById('toastMessage');
    if (toast && msgEl) {
      msgEl.textContent = message;
      toast.classList.add('show');
      clearTimeout(toast._pwaTimer);
      toast._pwaTimer = setTimeout(() => {
        toast.classList.remove('show');
      }, 4000);
      return;
    }

    let banner = document.getElementById('pwaInstallToast');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'pwaInstallToast';
      banner.setAttribute('role', 'status');
      banner.style.cssText =
        'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#0f172a;color:#ffffff;' +
        'padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;z-index:2000;' +
        'box-shadow:0 8px 24px rgba(0,0,0,0.2);max-width:90vw;text-align:center;';
      document.body.appendChild(banner);
    }
    banner.textContent = message;
    banner.style.display = 'block';
    clearTimeout(banner._pwaTimer);
    banner._pwaTimer = setTimeout(() => {
      banner.style.display = 'none';
    }, 4000);
  }

  function initInstallButton() {
    const installBtn = document.getElementById('installAppBtn');
    if (!installBtn) return;

    if (isStandaloneMode()) {
      installBtn.style.display = 'none';
      return;
    }

    installBtn.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try {
          const result = await deferredInstallPrompt.userChoice;
          if (result && result.outcome === 'accepted') {
            installBtn.style.display = 'none';
          }
        } catch (_) {}
        deferredInstallPrompt = null;
        return;
      }

      const isIos = /(iphone|ipad|ipod)/i.test(navigator.userAgent);
      const isUr =
        (document.documentElement.getAttribute('lang') || '').toLowerCase() === 'ur' ||
        document.body.getAttribute('data-lang') === 'ur';

      if (isIos) {
        notifyInstallHint(
          isUr
            ? 'سفاری میں Share بٹن دبائیں اور "Add to Home Screen" منتخب کریں۔'
            : 'In Safari, tap Share and select "Add to Home Screen" to install.'
        );
      } else {
        notifyInstallHint(
          isUr
            ? 'براؤزر مینو کھولیں اور "Install app" یا "Add to Home screen" منتخب کریں۔'
            : 'Open your browser menu and select "Install app" or "Add to Home screen".'
        );
      }
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const installBtn = document.getElementById('installAppBtn');
    if (installBtn && !isStandaloneMode()) {
      installBtn.style.display = '';
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const installBtn = document.getElementById('installAppBtn');
    if (installBtn) {
      installBtn.style.display = 'none';
    }
    notifyInstallHint('Check Bill Online app installed.');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInstallButton);
  } else {
    initInstallButton();
  }

  function initTopTickerBar() {
    if (document.getElementById('topTickerBar') || !document.body) return;

    function getGregorianDate(now) {
      try {
        return new Intl.DateTimeFormat('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Karachi'
        }).format(now);
      } catch (_) {
        return now.toDateString();
      }
    }

    const HIJRI_MONTHS = [
      'Muharram',
      'Safar',
      'Rabi al-Awwal',
      'Rabi al-Thani',
      'Jumada al-Awwal',
      'Jumada al-Thani',
      'Rajab',
      'Shaban',
      'Ramadan',
      'Shawwal',
      'Dhul-Qadah',
      'Dhul-Hijjah'
    ];

    function formatHijriWithLocale(now, locale) {
      const parts = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        timeZone: 'Asia/Karachi'
      }).formatToParts(now);
      let day = '';
      let monthNum = 0;
      let year = '';
      for (let i = 0; i < parts.length; i++) {
        if (parts[i].type === 'day') day = String(parseInt(parts[i].value, 10));
        else if (parts[i].type === 'month') monthNum = parseInt(parts[i].value, 10);
        else if (parts[i].type === 'year') year = String(parseInt(parts[i].value, 10));
      }
      if (!day || !(monthNum >= 1 && monthNum <= 12) || !year) return '';
      return HIJRI_MONTHS[monthNum - 1] + ' ' + day + ', ' + year + ' AH';
    }

    function getHijriDate(now) {
      try {
        return formatHijriWithLocale(now, 'en-u-ca-islamic') || formatHijriWithLocale(now, 'en-u-ca-islamic-umalqura');
      } catch (_) {
        try {
          return formatHijriWithLocale(now, 'en-u-ca-islamic-umalqura');
        } catch (__) {
          return '';
        }
      }
    }

    function getPakistanTime(now) {
      try {
        return new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
          timeZone: 'Asia/Karachi'
        }).format(now) + ' PKT';
      } catch (_) {
        return now.toLocaleTimeString();
      }
    }

    function buildGroup(isClone) {
      const group = document.createElement('div');
      group.className = 'top-ticker-group';
      if (isClone) group.setAttribute('aria-hidden', 'true');

      const now = new Date();
      const hijri = getHijriDate(now);
      const items = [
        { cls: 'ticker-date', text: '📅 ' + getGregorianDate(now) },
        { cls: 'ticker-hijri', text: '🌙 ' + (hijri || getGregorianDate(now)) },
        { cls: 'ticker-clock', text: '🕒 ' + getPakistanTime(now) },
        { cls: '', text: 'December 2026 to February 2027 bills: FCA Rs 2.86 + QTA Rs 1.19 per unit' },
        { cls: '', text: 'Check your electricity, gas, PTCL and WASA bill online — free' },
        { cls: '', text: 'Electricity complaint helpline: 118, SMS: 8118' },
        { cls: '', text: 'Protected tariff: 200 units or less every month for 6 months' }
      ];

      items.forEach((item) => {
        const span = document.createElement('span');
        span.className = 'top-ticker-item' + (item.cls ? ' ' + item.cls : '');
        span.textContent = item.text;
        group.appendChild(span);

        const dot = document.createElement('span');
        dot.className = 'top-ticker-dot';
        dot.setAttribute('aria-hidden', 'true');
        group.appendChild(dot);
      });

      return group;
    }

    const bar = document.createElement('div');
    bar.id = 'topTickerBar';
    bar.className = 'top-ticker-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Live updates ticker');

    const track = document.createElement('div');
    track.className = 'top-ticker-track';
    track.appendChild(buildGroup(false));
    track.appendChild(buildGroup(true));
    bar.appendChild(track);

    bar.addEventListener('touchstart', () => bar.classList.add('is-paused'), { passive: true });
    bar.addEventListener('touchend', () => bar.classList.remove('is-paused'), { passive: true });
    bar.addEventListener('touchcancel', () => bar.classList.remove('is-paused'), { passive: true });

    document.body.classList.add('has-top-ticker');
    document.body.insertBefore(bar, document.body.firstChild);

    setInterval(() => {
      const now = new Date();
      const dateStr = '📅 ' + getGregorianDate(now);
      const hijriStr = '🌙 ' + (getHijriDate(now) || getGregorianDate(now));
      const clockStr = '🕒 ' + getPakistanTime(now);
      bar.querySelectorAll('.ticker-date').forEach((el) => { el.textContent = dateStr; });
      bar.querySelectorAll('.ticker-hijri').forEach((el) => { el.textContent = hijriStr; });
      bar.querySelectorAll('.ticker-clock').forEach((el) => { el.textContent = clockStr; });
    }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTopTickerBar);
  } else {
    initTopTickerBar();
  }
})();
