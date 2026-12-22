document.addEventListener('DOMContentLoaded', () => {
  /* ========== PAGE LOADER ========== */
  (function () {
    if (document.querySelector('.nanni-loader')) return;
    var loader = document.createElement('div');
    loader.className = 'nanni-loader';
    loader.setAttribute('aria-hidden', 'true');
    loader.innerHTML =
      '<div class="nanni-loader-inner">' +
      '<span class="nanni-loader-star"></span>' +
      '<div class="nanni-loader-text">loading archive</div>' +
      '<div class="nanni-loader-sub">nanni-archive</div>' +
      '<div class="nanni-loader-bar">' +
      '<span></span>' +
      '</div>' +
      '</div>';
    document.body.appendChild(loader);

    function hideLoader() {
      loader.classList.add('is-done');
      setTimeout(function () {
        if (loader.parentNode) loader.parentNode.removeChild(loader);
      }, 520);
    }

    if (document.readyState === 'complete') {
      setTimeout(hideLoader, 420);
    } else {
      window.addEventListener('load', function () {
        setTimeout(hideLoader, 320);
      });
      setTimeout(hideLoader, 2000);
    }
  })();

  /* ========== SOUNDS (stronger + cuter) ========== */
  var soundEnabled = true;
  try {
    if (localStorage.getItem('nanni-sound') === 'off') soundEnabled = false;
  } catch (e) {}

  var audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {}
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  var SOUND_BOOST = 15;

  var master = null;
  function getMaster(ctx) {
    if (!master) {
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -6;
      comp.knee.value = 0;
      comp.ratio.value = 20;
      comp.attack.value = 0.001;
      comp.release.value = 0.1;
      comp.connect(ctx.destination);
      master = comp;
    }
    return master;
  }

  function blip(freq, dur, vol, type, slideTo) {
    if (!soundEnabled) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(
          slideTo,
          ctx.currentTime + (dur || 0.1),
        );
      }
      gain.gain.setValueAtTime((vol || 0.08) * SOUND_BOOST, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.1));
      osc.connect(gain);
      gain.connect(getMaster(ctx));
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + (dur || 0.1) + 0.02);
    } catch (e) {}
  }

  function playPop() {
    blip(880, 0.07, 0.09, 'sine');
    setTimeout(function () {
      blip(1320, 0.06, 0.06, 'sine');
    }, 40);
  }
  function playSoft() {
    blip(520, 0.1, 0.07, 'triangle', 780);
  }
  function playCopy() {
    blip(980, 0.06, 0.08, 'sine');
    setTimeout(function () {
      blip(1400, 0.08, 0.07, 'sine');
    }, 50);
    setTimeout(function () {
      blip(1800, 0.07, 0.05, 'sine');
    }, 100);
  }
  function playNav() {
    blip(640, 0.06, 0.07, 'triangle');
    setTimeout(function () {
      blip(860, 0.07, 0.05, 'triangle');
    }, 45);
  }
  function playToggle() {
    blip(600, 0.07, 0.08, 'sine', 900);
    setTimeout(function () {
      blip(1100, 0.08, 0.06, 'sine');
    }, 60);
  }

  window.nanniSound = {
    click: playPop,
    soft: playSoft,
    copy: playCopy,
    nav: playNav,
    toggle: playToggle,
    enabled: function () {
      return soundEnabled;
    },
    toggleSound: function () {
      soundEnabled = !soundEnabled;
      try {
        localStorage.setItem('nanni-sound', soundEnabled ? 'on' : 'off');
      } catch (e) {}
      return soundEnabled;
    },
  };

  document.addEventListener(
    'click',
    function (e) {
      var t = e.target.closest(
        'a, button, .btn-card, .theme-btn, .nav a, .nav-group-btn, ' +
          '.quote-note, .menu-card, .rec-like-btn, .mini-card, .rank-item, .rest-item, .champ, ' +
          'input[type="checkbox"], label, .tag, .card-go-btn, .promo-card, ' +
          '.promo-card-short, .cal-day, .archive-win, .filter-btn, .btn-filter',
      );
      if (!t) return;
      if (t.classList.contains('sound-toggle')) return;
      if (t.classList.contains('theme-btn')) playToggle();
      else if (t.closest('.nav')) playNav();
      else if (t.classList.contains('quote-note')) playCopy();
      else playPop();
    },
    true,
  );

  /* ========== DRAMATIC PAGE TRANSITION ========== */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (
      !link ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.button !== 0
    )
      return;

    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('http') ||
      href.startsWith('mailto') ||
      link.target === '_blank' ||
      link.hasAttribute('download')
    )
      return;

    if (link.classList.contains('archive-card')) {
      if (!e.target.closest('.card-go-btn')) return;
    }

    e.preventDefault();
    playSoft();
    document.body.classList.add('page-is-exiting');
    setTimeout(function () {
      window.location.href = href;
    }, 420);
    setTimeout(function () {
      document.body.classList.remove('page-is-exiting');
    }, 3000);
  });

  document.body.addEventListener('animationend', (e) => {
    if (e.target === document.body && e.animationName === 'pagePopIn') {
      document.body.style.animation = 'none';
      document.body.style.transform = 'none';
      document.body.style.filter = 'none';
    }
  });

  setTimeout(function () {
    if (document.body.style.animation !== 'none') {
      document.body.style.animation = 'none';
      document.body.style.transform = 'none';
      document.body.style.filter = 'none';
    }
  }, 900);
});
