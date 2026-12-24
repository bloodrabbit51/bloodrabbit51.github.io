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
    R: '#e76e55', Y: '#f7d51d', O: '#f08a24', L: '#92cc41', P: '#ffffff', S: '#f2c9a0', M: '#f3eccd', N: '#cfc6a3'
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

  // Extra animation frames. Most are the base sprite with a few pixels moved.
  SPRITES.car2 = SPRITES.car.slice(0, 5).concat([
    'RRDGDRRRRRDGDRRR',
    '.DKKKD...DKKKD..',
    '..KGK.....KGK...'
  ]);
  SPRITES.crab2 = ['.O.........O.', '.OO.......OO.'].concat(SPRITES.crab.slice(2, 8), [
    '.O..O...O..O.',
    '..O.O...O.O..'
  ]);
  SPRITES.bike2 = SPRITES.bike.slice(0, 4).concat([
    '.K.G.KDDDK.G.K..',
    '.K...K...K...K..'
  ], SPRITES.bike.slice(6));
  SPRITES.pad2 = SPRITES.pad.map(function (r) { return r.replace(/R/g, 'Y'); });
  SPRITES.coin1 = [
    '..YYYY..', '.YPYYYY.', 'YPYYYYOY', 'YPYYYYOY',
    'YPYYYYOY', 'YPYYYYOY', '.YYYYOY.', '..YYYY..'
  ];
  SPRITES.coin2 = [
    '...YY...', '..YPYY..', '..YPYO..', '..YPYO..',
    '..YPYO..', '..YPYO..', '..YYYO..', '...YY...'
  ];
  SPRITES.coin3 = [
    '...YY...', '...YO...', '...YO...', '...YO...',
    '...YO...', '...YO...', '...YO...', '...YY...'
  ];
  SPRITES.moon = [
    '..MMMM..', '.MMMMNM.', 'MMNMMMMM', 'MMMMMMNM',
    'MMMMMMMM', 'MNMMMMMM', '.MMMNMM.', '..MMMM..'
  ];

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add(reduce ? 'still' : 'moving');

  function paint(canvas, name) {
    var rows = SPRITES[name];
    if (!rows) return;
    var s = parseInt(canvas.getAttribute('data-scale') || '4', 10);
    var flip = canvas.hasAttribute('data-flip');
    var w = rows[0].length, h = rows.length;
    if (canvas.width !== w * s) canvas.width = w * s;
    if (canvas.height !== h * s) canvas.height = h * s;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var c = PALETTE[rows[y][x]];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect((flip ? w - 1 - x : x) * s, y * s, s, s);
      }
    }
  }

  // data-frames="crab,crab2" data-fps="4" flips through frames like a flipbook.
  function drawSprite(canvas) {
    var frames = (canvas.getAttribute('data-frames') || '').split(',').filter(Boolean);
    paint(canvas, canvas.getAttribute('data-sprite') || frames[0]);
    if (!canvas.hasAttribute('aria-label')) canvas.setAttribute('aria-hidden', 'true');
    if (frames.length > 1 && !reduce) {
      var i = 0, fps = parseFloat(canvas.getAttribute('data-fps') || '4');
      setInterval(function () {
        i = (i + 1) % frames.length;
        paint(canvas, frames[i]);
      }, 1000 / fps);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('canvas[data-sprite], canvas[data-frames]'), drawSprite);

  function makeSprite(frames, scale, fps) {
    var c = document.createElement('canvas');
    c.setAttribute('data-frames', frames);
    c.setAttribute('data-scale', scale || 3);
    if (fps) c.setAttribute('data-fps', fps);
    drawSprite(c);
    return c;
  }

  // Pixel confetti: little squares thrown out, pulled down, snapped to steps.
  function burst(x, y, colors, n) {
    if (reduce) return;
    for (var i = 0; i < (n || 18); i++) {
      var p = document.createElement('span');
      p.className = 'px-bit';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.background = colors[i % colors.length];
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2;
      var dist = 30 + Math.random() * 70;
      var dx = Math.round(Math.cos(ang) * dist / 4) * 4;
      var dy = Math.round(Math.sin(ang) * dist / 4) * 4 - 30;
      var anim = p.animate([
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: 'translate(' + dx * 0.7 + 'px,' + (dy - 16) + 'px)', opacity: 1, offset: 0.5 },
        { transform: 'translate(' + dx + 'px,' + (dy + 48) + 'px)', opacity: 0 }
      ], { duration: 700 + Math.random() * 300, easing: 'steps(10)' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }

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
  // Line numbers, then the code types itself once it scrolls into view.
  // ---------------------------------------------------------------
  Array.prototype.forEach.call(document.querySelectorAll('.editor-body'), function (pane) {
    var code = pane.querySelector('.code');
    var gutter = pane.querySelector('.gutter');
    if (!code || !gutter) return;
    var n = code.textContent.replace(/\n$/, '').split('\n').length;
    var nums = [];
    for (var i = 1; i <= n; i++) nums.push(i);
    gutter.textContent = nums.join('\n');
    gutter.style.whiteSpace = 'pre';

    if (reduce || !('IntersectionObserver' in window)) return;
    var status = document.getElementById('editor-file');
    var doneText = status ? status.textContent : '';
    var walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT, null);
    var nodes = [], full = [];
    while (walker.nextNode()) { nodes.push(walker.currentNode); full.push(walker.currentNode.nodeValue); }
    pane.style.minHeight = pane.offsetHeight + 'px';   // no layout jump while typing
    nodes.forEach(function (t) { t.nodeValue = ''; });

    var ni = 0, ci = 0, started = false, timer;
    function finish() {
      clearInterval(timer);
      nodes.forEach(function (t, k) { t.nodeValue = full[k]; });
      if (status) status.textContent = doneText;
      ni = nodes.length;
    }
    function tick() {
      for (var k = 0; k < 3; k++) {
        if (ni >= nodes.length) { finish(); return; }
        ci++;
        nodes[ni].nodeValue = full[ni].slice(0, ci);
        if (ci >= full[ni].length) { ni++; ci = 0; }
      }
    }
    new IntersectionObserver(function (es, obs) {
      if (!es[0].isIntersecting || started) return;
      started = true;
      obs.disconnect();
      if (status) status.textContent = 'about_me.rs · typing... (click to skip)';
      timer = setInterval(tick, 16);
    }, { threshold: 0.35 }).observe(pane);
    pane.addEventListener('click', function () { if (started) finish(); });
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

  // ---------------------------------------------------------------
  // Title screen: stars, a moon, scrolling hills, car exhaust.
  // ---------------------------------------------------------------
  var crt = document.querySelector('.crt');
  if (crt) {
    var sky = document.createElement('div');
    sky.className = 'sky';
    sky.setAttribute('aria-hidden', 'true');
    for (var st = 0; st < 26; st++) {
      var star = document.createElement('i');
      star.style.left = Math.floor(Math.random() * 98) + '%';
      star.style.top = Math.floor(Math.random() * 62) + '%';
      star.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      star.style.animationDuration = (1.6 + Math.random() * 2.4).toFixed(2) + 's';
      if (Math.random() < 0.25) star.className = 'big';
      sky.appendChild(star);
    }
    var moon = makeSprite('moon', 5);
    moon.className = 'moon';
    sky.appendChild(moon);
    crt.insertBefore(sky, crt.firstChild);

    // Hills: drawn once into a canvas, tiled as a background that scrolls in 1-pixel steps.
    var hills = crt.querySelector('.hills');
    if (hills) {
      var hc = document.createElement('canvas');
      var W = 80, H = 14, S = 4;
      hc.width = W * S; hc.height = H * S;
      var g = hc.getContext('2d');
      for (var x = 0; x < W; x++) {
        // two sine bumps that repeat exactly every 80 px, so the tile is seamless
        var t = x / W * Math.PI * 2;
        var far = Math.round(7 + 3 * Math.sin(t * 2) + 2 * Math.sin(t * 3 + 1));
        var near = Math.round(4 + 2.5 * Math.sin(t + 2) + 1.5 * Math.sin(t * 4));
        g.fillStyle = '#23282d';
        g.fillRect(x * S, (H - far) * S, S, far * S);
        g.fillStyle = '#2f363c';
        g.fillRect(x * S, (H - near) * S, S, near * S);
        if (x % 13 === 5) { g.fillStyle = '#92cc41'; g.fillRect(x * S, (H - near - 1) * S, S, S); }
      }
      hills.style.backgroundImage = 'url(' + hc.toDataURL() + ')';
      hills.style.backgroundSize = (W * S) + 'px ' + (H * S) + 'px';
    }

    var car = crt.querySelector('.car');
    if (car && !reduce) {
      setInterval(function () {
        var puff = document.createElement('span');
        puff.className = 'puff';
        car.appendChild(puff);
        setTimeout(function () { puff.remove(); }, 700);
      }, 260);
    }
  }

  // ---------------------------------------------------------------
  // Coins: one per quest you scroll past. The HUD keeps score.
  // ---------------------------------------------------------------
  var hud = document.getElementById('hud');
  var coinCount = document.getElementById('coin-count');
  var coins = 0, questCoins = 0;
  function addCoin(n) {
    coins += n || 1;
    if (coinCount) {
      coinCount.textContent = (coins < 10 ? '0' : '') + coins;
      if (hud) { hud.classList.remove('ding'); void hud.offsetWidth; hud.classList.add('ding'); }
    }
  }
  window.addEventListener('pixel-coin', function () { addCoin(); });
  var quests = document.querySelectorAll('.quest');
  if (quests.length && 'IntersectionObserver' in window) {
    var qio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        qio.unobserve(e.target);
        e.target.classList.add('visited');
        if (reduce) { addCoin(); questCoins++; return; }
        var pop = document.createElement('span');
        pop.className = 'coin-pop';
        pop.appendChild(makeSprite('coin1,coin2,coin3,coin2', 4, 12));
        var label = document.createElement('b');
        label.textContent = e.target.classList.contains('current') ? '1UP' : '+100';
        pop.appendChild(label);
        e.target.appendChild(pop);
        setTimeout(function () {
          addCoin();
          questCoins++;
          if (questCoins === quests.length) toast('ALL QUESTS CLEARED. Achievement: read a whole resume.');
        }, 450);
        setTimeout(function () { pop.remove(); }, 1300);
      });
    }, { threshold: 0.3 });
    Array.prototype.forEach.call(quests, function (q) { qio.observe(q); });
  }
  var titleScreen = document.getElementById('start');
  if (hud && titleScreen && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      hud.classList.toggle('show', !es[0].isIntersecting);
    }, { threshold: 0.1 }).observe(titleScreen);
  }

  // The crab. You can poke it.
  Array.prototype.forEach.call(document.querySelectorAll('.crab-btn'), function (btn) {
    var lines = ['*click click*', 'hi.', 'borrowed, not stolen', 'no unsafe here', 'ok that tickles', '*sideways shuffle*'];
    var li = 0;
    btn.addEventListener('click', function () {
      var r = btn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, ['#f08a24', '#f7d51d', '#e76e55'], 14);
      btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop');
      var say = btn.querySelector('.crab-says');
      if (say) { say.textContent = lines[li++ % lines.length]; }
      addCoin();
    });
  });

  // Reveal: section titles wipe in, inventory slots pop in one after another.
  if ('IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        rio.unobserve(e.target);
        e.target.classList.add('seen');
      });
    }, { threshold: 0.2 });
    Array.prototype.forEach.call(document.querySelectorAll('.section-head, .bag, .off-clock > *'), function (el) {
      el.classList.add('reveal');
      rio.observe(el);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.bag'), function (bag) {
      Array.prototype.forEach.call(bag.querySelectorAll('.slot'), function (slot, i) {
        slot.style.setProperty('--i', i);
      });
    });
  }

  // Continue screen buttons throw pixels.
  Array.prototype.forEach.call(document.querySelectorAll('.continue .nes-btn'), function (b) {
    b.addEventListener('click', function () {
      var r = b.getBoundingClientRect();
      var red = b.id === 'continue-again';
      burst(r.left + r.width / 2, r.top + r.height / 2,
        red ? ['#e76e55', '#b8432b', '#ffffff'] : ['#f7d51d', '#92cc41', '#209cee', '#ffffff'], 26);
    });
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
