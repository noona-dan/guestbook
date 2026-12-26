document.addEventListener('DOMContentLoaded', () => {
  /* CARGA */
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

  /* SONIDOS */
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

  /* Sonidos de hada: campanitas de cristal, polvo brillante y un halo suave */
  var VOLUME = 0.8;
  var bus = null;
  function getBus(ctx) {
    if (!bus) {
      bus = ctx.createGain();
      bus.gain.value = VOLUME;
      /* halo: reverberación corta generada en el navegador */
      var len = Math.floor(ctx.sampleRate * 0.7);
      var impulse = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var data = impulse.getChannelData(c);
        for (var i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        }
      }
      var reverb = ctx.createConvolver();
      var air = ctx.createBiquadFilter();
      var wet = ctx.createGain();
      reverb.buffer = impulse;
      air.type = 'highpass';
      air.frequency.value = 1800;
      wet.gain.value = 0.55;
      bus.connect(ctx.destination);
      bus.connect(air);
      air.connect(reverb);
      reverb.connect(wet);
      wet.connect(ctx.destination);
    }
    return bus;
  }

  function chime(freq, at, dur, vol) {
    if (!soundEnabled) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime + (at || 0);
    /* nota, gemela desafinada (titileo) y destello agudo */
    [[1, 1, 1], [1.003, 0.7, 1], [2, 0.18, 0.6]].forEach(function (h) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var end = t + dur * h[2];
      osc.type = 'sine';
      osc.frequency.value = freq * h[0];
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol * h[1], t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain);
      gain.connect(getBus(ctx));
      osc.start(t);
      osc.stop(end + 0.02);
    });
  }

  /* Escala pentatónica aguda */
  var NOTES = [2093, 2349.32, 2637.02, 3135.96, 3520, 4186.01, 4698.63, 5274.04, 6271.93];

  /* motitas de brillo */
  function dust(n, vol, from) {
    for (var i = 0; i < n; i++) {
      chime(5200 + Math.random() * 2800, (from || 0.04) + Math.random() * 0.16, 0.07, vol * 0.3);
    }
  }

  /* toca posiciones de la escala: paso entre notas, duración, volumen */
  function play(steps, gap, dur, vol, base) {
    steps.forEach(function (s, i) {
      chime(NOTES[(base || 0) + s], i * gap, dur, vol);
    });
  }

  /* cada figura es un gesto distinto de la misma varita */
  var FIGURES = {
    gota: function (b) { play([0, 3], 0.05, 0.22, 0.034, b); dust(1, 0.034); },
    campanita: function (b) { play([2], 0, 0.34, 0.04, b); play([4], 0, 0.2, 0.016, b); dust(2, 0.03, 0.09); },
    cascada: function (b) { play([0, 1, 2, 4], 0.032, 0.2, 0.028, b); dust(3, 0.028); },
    lluvia: function (b) { play([4, 3, 1, 0], 0.038, 0.2, 0.028, b); dust(2, 0.028); },
    aleteo: function (b) { play([2, 3, 2, 3, 4], 0.026, 0.12, 0.026, b); dust(2, 0.026); },
    salto: function (b) { play([0, 4, 2, 5], 0.042, 0.18, 0.028, b); dust(2, 0.028); },
    deseo: function (b) { play([0, 2, 3], 0.055, 0.3, 0.03, b); dust(4, 0.03, 0.14); },
    polvo: function (b) { play([3], 0, 0.14, 0.02, b); dust(7, 0.05, 0.01); },
    varita: function (b) { play([0, 1, 2, 3, 4, 5], 0.022, 0.14, 0.022, b); play([5], 0.0, 0.1, 0.01, b); dust(5, 0.028, 0.12); },
  };

  /* elige una figura y un tono al azar, sin repetir la anterior */
  var last = '';
  function magic(names) {
    var options = names.filter(function (n) { return n !== last; });
    last = options[Math.floor(Math.random() * options.length)];
    FIGURES[last](Math.floor(Math.random() * 4));
  }

  function playPop() { magic(['gota', 'campanita', 'polvo', 'aleteo']); }
  function playSoft() { magic(['gota', 'campanita', 'polvo']); }
  function playCopy() { magic(['cascada', 'deseo', 'varita']); }
  function playNav() { magic(['cascada', 'lluvia', 'salto', 'deseo']); }
  function playToggle() { magic(['varita', 'deseo', 'salto']); }
  function playCheck() { magic(['gota', 'salto', 'campanita']); }
  function playLike() { magic(['aleteo', 'deseo', 'varita']); }
  function playCard() { magic(['lluvia', 'aleteo', 'campanita', 'cascada']); }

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
      else if (t.matches('input[type="checkbox"]')) playCheck();
      else if (t.classList.contains('rec-like-btn')) playLike();
      else if (t.matches('.menu-card, .mini-card, .promo-card, .promo-card-short, .archive-win, .btn-card')) playCard();
      else if (t.matches('a[href]')) playSoft();
      else if (t.classList.contains('quote-note')) playCopy();
      else playPop();
    },
    true,
  );

  /* ANIMACIÓN */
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