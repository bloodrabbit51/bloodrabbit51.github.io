/*
  site.js — no frameworks this time (sorry, 2019 Vue.js, you were never actually used).
  Everything here is small on purpose.
*/
(function () {
  'use strict';

  // ---------------------------------------------------------------
  // Pixel sprites. Hand-placed, one character per pixel.
  // <canvas data-sprite="car" data-scale="4"></canvas>
  // ---------------------------------------------------------------
  var PALETTE = {
    K: '#212529', D: '#495057', G: '#9b9b9b', W: '#8fd3ff', B: '#209cee',
    R: '#e76e55', Y: '#f7d51d', O: '#f08a24', L: '#92cc41', P: '#ffffff', S: '#f2c9a0'
  };

  var SPRITES = {
    car: [
      '....RRRRRRR.....',
      '...RWWWRWWWR....',
      '..RWWWWRWWWWR...',
      'RRRRRRRRRRRRRRR.',
      'RRRRRRRRRRRRRRRY',
      'RRDDDRRRRRDDDRRR',
      '.DKGKD...DKGKD..',
      '..KKK.....KKK...'
    ],
    bike: [
      '..........KKK...',
      '.....RRR...K....',
      '...RRRRRRRRK....',
      '..KKK.DDD.KKK...',
      '.K...KDDDK...K..',
      '.K.G.K...K.G.K..',
      '.K...K...K...K..',
      '..KKK.....KKK...'
    ],
    crab: [
      '.O.........O.',
      'OO.........OO',
      '.O..O...O..O.',
      '..O.K...K.O..',
      '..OOOOOOOOO..',
      '.OOOOOOOOOOO.',
      'OOOOOOOOOOOOO',
      '.OOOOOOOOOOO.',
      '..O.O...O.O..',
      '.O..O...O..O.'
    ],
    lock: [
      '...GGGG...',
      '..GG..GG..',
      '..G....G..',
      '..G....G..',
      '.YYYYYYYY.',
      '.YYYYYYYY.',
      '.YYYKKYYY.',
      '.YYYKKYYY.',
      '.YYYYKYYY.',
      '.YYYYYYYY.'
    ],
    chip: [
      '..G.G.G.G..',
      '.DDDDDDDDD.',
      'GDDDDDDDDDG',
      '.DDLLLLLDD.',
      'GDDLDDDLDDG',
      '.DDLLLLLDD.',
      'GDDDDDDDDDG',
      '.DDDDDDDDD.',
      '..G.G.G.G..'
    ],
    camera: [
      '...DDD......',
      'DDDDDDDDDDDD',
      'DGGDDWWDDGRD',
      'DGGDWBBWDGGD',
      'DGGDWBBWDGGD',
      'DGGDDWWDDGGD',
      'DDDDDDDDDDDD'
    ],
    heart: [
      '.RR.RR.',
      'RRRRRRR',
      'RRRRRRR',
      '.RRRRR.',
      '..RRR..',
      '...R...'
    ],
    trophy: [
      '.YYYYYYYY.',
      'YYYYYYYYYY',
      'Y.YYYYYY.Y',
      '.YYYYYYYY.',
      '..YYYYYY..',
      '...YYYY...',
      '....YY....',
      '....YY....',
      '..DDDDDD..',
      '.DDDDDDDD.'
    ],
    scroll: [
      '.PPPPPPPPP.',
      'GPPPPPPPPPG',
      '.PKKKKKKP..',
      '.PPPPPPPP..',
      '.PKKKKPPP..',
      '.PPPPPPPP..',
      '.PKKKKKKP..',
      'GPPPPPPPPPG',
      '.PPPPPPPPP.'
    ],
    pencil: [
      '........RR',
      '.......RRR',
      '......YYR.',
      '.....YYY..',
      '....YYY...',
      '...YYY....',
      '..YYY.....',
      '.SSY......',
      '.KS.......',
      'K.........'
    ],
    shuttle: [
      '.G.G.G.G.',
      '.GGGGGGG.',
      '..GPGPG..',
      '..GGGGG..',
      '...GPG...',
      '...GGG...',
      '...KKK...',
      '...RRR...',
      '....R....'
    ],
    pad: [
      '.DDDDDDDDDDDD.',
      'DDDDDDDDDDDDDD',
      'DDGDDDDDDDRDDD',
      'DGGGDDDDDRDRDD',
      'DDGDDDDDDDRDDD',
      'DDDDDDDDDDDDDD',
      '.DDD......DDD.'
    ],
    gear: [
      '....DD....',
      '.D.DDDD.D.',
      '..DDDDDD..',
      '.DDD..DDD.',
      'DDD....DDD',
      'DDD....DDD',
      '.DDD..DDD.',
      '..DDDDDD..',
      '.D.DDDD.D.',
      '....DD....'
    ],
    bubble: [
      '.KKKKKKKKK.',
      'KPPPPPPPPPK',
      'KPKKPKKKPPK',
      'KPPPPPPPPPK',
      'KPKKKPKKPPK',
      'KPPPPPPPPPK',
      '.KKKPKKKKK.',
      '....KK.....',
      '....K......'
    ],
    dex: [
      'KKKKKKKKKK',
      'KRRRRRRRRK',
      'KRPPRRRRRK',
      'KRPPRRRRRK',
      'KRRRRRRRRK',
      'KKKKKKKKKK',
      'KYYYYYYYYK',
      'KYKKYYYYYK',
      'KYYYYYKYYK',
      'KKKKKKKKKK'
    ]
  };

  function drawSprite(canvas) {
    var rows = SPRITES[canvas.getAttribute('data-sprite')];
    if (!rows) return;
    var s = parseInt(canvas.getAttribute('data-scale') || '4', 10);
    var flip = canvas.hasAttribute('data-flip');
    var w = rows[0].length, h = rows.length;
    canvas.width = w * s;
    canvas.height = h * s;
    var ctx = canvas.getContext('2d');
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var c = PALETTE[rows[y][x]];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect((flip ? w - 1 - x : x) * s, y * s, s, s);
      }
    }
    if (!canvas.hasAttribute('aria-label')) canvas.setAttribute('aria-hidden', 'true');
  }
  Array.prototype.forEach.call(document.querySelectorAll('canvas[data-sprite]'), drawSprite);

  // ---------------------------------------------------------------
  // Boot text on the title screen, typed out once.
  // ---------------------------------------------------------------
  var boot = document.getElementById('boot');
  if (boot) {
    var lines = [
      '> LOADING SAVE FILE ... DRDEX_2019.SAV',
      '> LAST PLAYED: ' + (new Date().getFullYear() - 2019) + ' YEARS AGO',
      '> APPLYING PATCH v2.0 ... OK'
    ];
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      boot.innerHTML = lines.join('<br>');
    } else {
      var li = 0, ci = 0, out = '';
      boot.textContent = '';
      (function type() {
        if (li >= lines.length) return;
        if (ci < lines[li].length) {
          ci++;
          boot.innerHTML = out + lines[li].slice(0, ci);
          setTimeout(type, 18 + Math.random() * 30);
        } else {
          out += lines[li] + '<br>';
          li++; ci = 0;
          setTimeout(type, 260);
        }
      })();
    }
  }

  // ---------------------------------------------------------------
  // Editor tabs: 2019 vs 2026.
  // ---------------------------------------------------------------
  var tabs = document.querySelectorAll('.editor-tabs [role="tab"]');
  Array.prototype.forEach.call(tabs, function (tab) {
    tab.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      var status = document.getElementById('editor-file');
      if (status) status.textContent = tab.getAttribute('data-status');
    });
  });

  // Line numbers for each code pane.
  Array.prototype.forEach.call(document.querySelectorAll('.editor-body'), function (pane) {
    var code = pane.querySelector('.code');
    var gutter = pane.querySelector('.gutter');
    if (!code || !gutter) return;
    var n = code.textContent.replace(/\n$/, '').split('\n').length;
    var nums = [];
    for (var i = 1; i <= n; i++) nums.push(i);
    gutter.textContent = nums.join('\n');
    gutter.style.whiteSpace = 'pre';
  });

  // ---------------------------------------------------------------
  // Nav: mark the section you're in.
  // ---------------------------------------------------------------
  var navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    Array.prototype.forEach.call(navLinks, function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Array.prototype.forEach.call(navLinks, function (a) { a.classList.remove('is-here'); });
        if (byId[e.target.id]) byId[e.target.id].classList.add('is-here');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  // ---------------------------------------------------------------
  // CONTINUE? 9..0
  // ---------------------------------------------------------------
  var count = document.getElementById('continue-count');
  if (count && 'IntersectionObserver' in window) {
    var timer = null, n = 9;
    var start = function () {
      if (timer) return;
      n = 9;
      count.classList.remove('over');
      count.textContent = n;
      timer = setInterval(function () {
        n--;
        if (n < 0) {
          clearInterval(timer);
          count.classList.add('over');
          count.innerHTML = 'GAME OVER<span class="kidding">...kidding. My inbox doesn\'t time out.</span>';
          return;
        }
        count.textContent = n;
      }, 1000);
    };
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) start();
    }, { threshold: 0.6 }).observe(count);
    var again = document.getElementById('continue-again');
    if (again) again.addEventListener('click', function () { clearInterval(timer); timer = null; start(); });
  }

  // ---------------------------------------------------------------
  // Patch notes dialog
  // ---------------------------------------------------------------
  var notesBtn = document.getElementById('open-patch-notes');
  var notes = document.getElementById('patch-notes');
  if (notesBtn && notes && typeof notes.showModal === 'function') {
    notesBtn.addEventListener('click', function () { notes.showModal(); });
  } else if (notesBtn) {
    notesBtn.style.display = 'none';
  }

  // ---------------------------------------------------------------
  // You know the one.  ↑ ↑ ↓ ↓ ← → ← → B A
  // ---------------------------------------------------------------
  var seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var pos = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = (k === seq[pos]) ? pos + 1 : (k === seq[0] ? 1 : 0);
    if (pos === seq.length) {
      pos = 0;
      toast('+30 LIVES. Still not enough for a full AUTOSAR build.');
    }
  });

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<div class="nes-container is-rounded"></div>';
    t.firstChild.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { t.remove(); }, 400);
    }, 3800);
  }
})();
