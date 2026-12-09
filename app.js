/* دعوة كتب كتاب — كريم وندى */
(function () {
  'use strict';

  var CONFIG = {
    eventStart: '2027-01-22T19:00:00+02:00',
    eventEnd: '2027-01-22T23:00:00+02:00',
    icsTitle: 'كتب كتاب كريم وندى',
    icsPlace: 'مسجد الرحمة — شارع الجمهورية، المنصورة',
    icsNote: 'الدخول من الباب الجانبي. الدعوة من درب.',
    shareText: 'دعوة كتب كتاب كريم وندى — الجمعة ٢٢ يناير ٢٠٢٧، مسجد الرحمة بالمنصورة.',
    arabicDigits: true,
    thanksLine: 'شكرًا يا {name}، مستنيينك الجمعة ٢٢ يناير في مسجد الرحمة.',
    music: { root: 146.83, steps: [0, 1, 4, 5, 7, 8, 11, 12], stepMs: 620 }
  };

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- اسم المدعو من الرابط ---------- */
  function guestName() {
    var raw = '';
    try { raw = new URLSearchParams(window.location.search).get('to') || ''; } catch (e) { raw = ''; }
    raw = raw.replace(/[<>{}\\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (raw.length > 60) raw = raw.slice(0, 60).trim();
    return raw;
  }

  var guest = guestName();
  var guestLine = document.getElementById('guestLine');
  if (guestLine) {
    if (guest) {
      guestLine.textContent = 'الدعوة لـ ';
      var strong = document.createElement('strong');
      strong.textContent = guest;
      guestLine.appendChild(strong);
    } else {
      guestLine.textContent = 'دعوة عامة';
    }
  }

  /* ---------- فتح الدعوة ---------- */
  var cover = document.getElementById('cover');
  var openBtn = document.getElementById('openBtn');
  var main = document.getElementById('invite');
  if (openBtn && cover) {
    openBtn.addEventListener('click', function () {
      cover.classList.add('is-open');
      cover.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () {
        cover.style.display = 'none';
        if (main) main.focus({ preventScroll: true });
      }, reduced.matches ? 40 : 1100);
      if (main) main.classList.add('is-live');
    });
  }

  /* ---------- العداد ---------- */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function digits(value) {
    var s = String(value);
    if (!CONFIG.arabicDigits) return s;
    return s.replace(/[0-9]/g, function (d) { return AR[+d]; });
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  var start = new Date(CONFIG.eventStart);
  var cells = {
    d: document.querySelector('[data-unit="d"]'),
    h: document.querySelector('[data-unit="h"]'),
    m: document.querySelector('[data-unit="m"]'),
    s: document.querySelector('[data-unit="s"]')
  };
  var live = document.getElementById('countLive');
  var ticker = null;

  function renderCountdown() {
    var diff = start.getTime() - Date.now();
    if (diff <= 0) {
      if (cells.d) cells.d.textContent = digits('00');
      if (cells.h) cells.h.textContent = digits('00');
      if (cells.m) cells.m.textContent = digits('00');
      if (cells.s) cells.s.textContent = digits('00');
      if (live) live.textContent = 'بدأت المناسبة، ربنا يتمم على خير.';
      if (ticker) { window.clearInterval(ticker); ticker = null; }
      return;
    }
    var total = Math.floor(diff / 1000);
    var d = Math.floor(total / 86400);
    var h = Math.floor((total % 86400) / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    if (cells.d) cells.d.textContent = digits(pad(d));
    if (cells.h) cells.h.textContent = digits(pad(h));
    if (cells.m) cells.m.textContent = digits(pad(m));
    if (cells.s) cells.s.textContent = digits(pad(s));
    if (live) live.textContent = 'فاضل ' + digits(d) + ' يوم و' + digits(h) + ' ساعة على كتب الكتاب.';
  }
  renderCountdown();
  ticker = window.setInterval(renderCountdown, 1000);

  /* ---------- إضافة للتقويم ---------- */
  function icsStamp(iso) {
    var d = new Date(iso);
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' +
      pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }
  function downloadIcs() {
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Darb//Invitation//AR',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + start.getTime() + '-nour@darb',
      'DTSTAMP:' + icsStamp(new Date().toISOString()) + 'Z',
      'DTSTART:' + icsStamp(CONFIG.eventStart),
      'DTEND:' + icsStamp(CONFIG.eventEnd),
      'SUMMARY:' + CONFIG.icsTitle,
      'LOCATION:' + CONFIG.icsPlace,
      'DESCRIPTION:' + CONFIG.icsNote,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'katb-ketab-karim-nada.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  var icsBtn = document.getElementById('icsBtn');
  if (icsBtn) icsBtn.addEventListener('click', downloadIcs);

  /* ---------- مشاركة واتساب ---------- */
  var waBtn = document.getElementById('waBtn');
  if (waBtn) {
    var shareUrl = window.location.origin + window.location.pathname + (guest ? '?to=' + encodeURIComponent(guest) : '');
    waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(CONFIG.shareText + ' ' + shareUrl);
  }

  /* ---------- تأكيد الحضور ---------- */
  var dialog = document.getElementById('rsvpDialog');
  var form = document.getElementById('rsvpForm');
  var done = document.getElementById('rsvpDone');
  var thanks = document.getElementById('rsvpThanks');
  var nameInput = document.getElementById('rsvpName');
  var countInput = document.getElementById('rsvpCount');
  var rsvpBtn = document.getElementById('rsvpBtn');
  var cancelBtn = document.getElementById('rsvpCancel');
  var closeBtn = document.getElementById('rsvpClose');

  if (rsvpBtn && dialog && typeof dialog.showModal === 'function') {
    rsvpBtn.addEventListener('click', function () {
      if (form) form.hidden = false;
      if (done) done.hidden = true;
      if (nameInput && guest) nameInput.value = guest;
      dialog.showModal();
    });
  }
  if (cancelBtn && dialog) cancelBtn.addEventListener('click', function () { dialog.close(); });
  if (closeBtn && dialog) closeBtn.addEventListener('click', function () { dialog.close(); });

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var who = (nameInput && nameInput.value ? nameInput.value : guest || '').trim();
      var many = countInput ? countInput.value : '1';
      if (thanks) {
        var line = CONFIG.thanksLine.replace('{name}', who || 'صاحبي');
        if (many && many !== '1') line += ' عدد الأفراد: ' + many + '.';
        thanks.textContent = line;
      }
      if (form) form.hidden = true;
      if (done) done.hidden = false;
    });
  }

  /* ---------- موسيقى اختيارية (بتتولّد في المتصفح، مش بتشتغل لوحدها) ---------- */
  var musicBtn = document.getElementById('musicBtn');
  var musicLabel = document.getElementById('musicLabel');
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var audio = null;
  var master = null;
  var timer = null;
  var index = 0;

  function noteAt(step) {
    var semis = CONFIG.music.steps[step % CONFIG.music.steps.length];
    var octave = Math.floor(step / CONFIG.music.steps.length) % 2;
    return CONFIG.music.root * Math.pow(2, semis / 12 + octave * 0.0);
  }

  function pluck(freq, when) {
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    var filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1900;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.22, when + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.9);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + 2.0);
  }

  function schedule() {
    var now = audio.currentTime + 0.05;
    pluck(noteAt(index), now);
    pluck(noteAt(index + 2), now + 0.31);
    pluck(noteAt(index + 4), now + 0.62);
    index = (index + 1) % CONFIG.music.steps.length;
  }

  function startMusic() {
    if (!AudioCtx) return;
    if (!audio) {
      audio = new AudioCtx();
      master = audio.createGain();
      master.gain.value = 0.5;
      master.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume();
    if (!timer) {
      schedule();
      timer = window.setInterval(schedule, CONFIG.music.stepMs * 3);
    }
  }
  function stopMusic() {
    if (timer) { window.clearInterval(timer); timer = null; }
    if (audio && audio.state === 'running') audio.suspend();
  }
  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      var on = musicBtn.getAttribute('aria-pressed') === 'true';
      if (on) {
        stopMusic();
        musicBtn.setAttribute('aria-pressed', 'false');
        if (musicLabel) musicLabel.textContent = 'شغّل الموسيقى';
      } else {
        startMusic();
        musicBtn.setAttribute('aria-pressed', 'true');
        if (musicLabel) musicLabel.textContent = 'اقفل الموسيقى';
      }
    });
  }

  /* ---------- ظهور تدريجي ---------- */
  var rise = document.querySelectorAll('.arch, .facts, .count-wrap, .actions, .foot');
  if ('IntersectionObserver' in window && !reduced.matches) {
    for (var i = 0; i < rise.length; i++) rise[i].classList.add('rise');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j = 0; j < rise.length; j++) io.observe(rise[j]);
  }
})();
