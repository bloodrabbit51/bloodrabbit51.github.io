/*
  CAREER VALLEY
  A very short top-down walk through my career. Six areas, six seasons,
  one gate each. Everything is drawn with fillRect, one fake pixel at a time.

  Units: 1 tile = 16 units, 1 unit = 3 canvas pixels.
*/
(function () {
  'use strict';

  var root = document.getElementById('valley');
  if (!root) return;

  var cv = document.getElementById('valley-canvas');
  var ctx = cv.getContext('2d');
  var T = 16, S = 3, W = 100, H = 13, VH = 13;
  // phones get a closer camera: fewer tiles across, so everything is bigger
  var VW = (root.clientWidth || 1000) < 600 ? 11 : 20;
  cv.width = VW * T * S;
  cv.height = VH * T * S;
  cv.style.aspectRatio = cv.width + ' / ' + cv.height;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (id) { return document.getElementById(id); };
  var elStart = $('v-start'), elPause = $('v-pause'), elEnd = $('v-end');
  var elDialog = $('v-dialog'), elName = $('v-name'), elText = $('v-text'), elChoices = $('v-choices'), elNext = $('v-next');
  var elHint = $('v-hint'), elSeason = $('v-season'), elItems = $('v-items'), elBanner = $('v-banner'), elSound = $('v-sound');

  // ------------------------------------------------------------------
  // tiny seeded random, so the meadow looks the same on every visit
  // ------------------------------------------------------------------
  function rng(seed) {
    return function () {
      seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ------------------------------------------------------------------
  // the world
  // ------------------------------------------------------------------
  var SEASON = {
    spring: { label: 'SPRING', grass: '#86c95a', dark: '#6fb04a', light: '#a3d977', canopy: '#4f9a3a', hi: '#6dbb4c', deep: '#3a7a2c', flowers: ['#f6a8c8', '#fff4a3', '#ffffff'], path: '#c9a26b', pebble: '#a9824f' },
    summer: { label: 'SUMMER', grass: '#6dbb45', dark: '#58a136', light: '#88cf5c', canopy: '#3d8a2f', hi: '#57a83c', deep: '#2c6b22', flowers: ['#e76e55', '#f7d51d', '#ffffff'], path: '#d1a96f', pebble: '#a9824f' },
    autumn: { label: 'AUTUMN', grass: '#c2ad55', dark: '#a99443', light: '#d6c46e', canopy: '#d9792b', hi: '#f0a33c', deep: '#a8521f', flowers: ['#c4462f', '#7a4b2a', '#f0a33c'], path: '#b98f5a', pebble: '#8e6a3f' },
    winter: { label: 'WINTER', grass: '#e8eff4', dark: '#cbd8e1', light: '#ffffff', canopy: '#3f6b5a', hi: '#ffffff', deep: '#2d5144', flowers: ['#cbd8e1', '#ffffff', '#9fb3c2'], path: '#b8c3cc', pebble: '#94a3af' }
  };

  var AREAS = [
    { x: 0, w: 16, season: 'spring', when: 'UNTIL 2017', name: 'LNMIIT, JAIPUR', role: 'BTech, Electronics & Communication',
      b: { label: 'LNMIIT', w: 6, h: 4, roof: '#7b5ea7', wall: '#f3e7cf', kind: 'school' },
      sign: ['LNMIIT, JAIPUR. Electronics & Communication.', 'Robotics lab open 24/7. (Unofficially.)'] },
    { x: 16, w: 16, season: 'summer', when: '2017', name: 'CYRRUP SOLUTIONS', role: 'Intern',
      b: { label: 'CYRRUP', w: 5, h: 4, roof: '#e07b39', wall: '#efe3c8', kind: 'garage' },
      sign: ['CYRRUP SOLUTIONS · 2017.', 'Vehicle telematics, Raspberry Pis and a lot of Node.js.'] },
    { x: 32, w: 16, season: 'autumn', when: '2017 – 2019', name: 'KPIT TECHNOLOGIES', role: 'Senior Software Developer',
      b: { label: 'KPIT', w: 6, h: 4, roof: '#2a9d8f', wall: '#eef1ea', kind: 'office' },
      sign: ['KPIT TECHNOLOGIES · 2017 – 2019.', 'AUTOSAR Classic, CAN, and one big move to GitLab.'] },
    { x: 48, w: 16, season: 'winter', when: '2019 – 2021', name: 'ZF INDIA', role: 'Senior Engineer',
      b: { label: 'ZF', w: 7, h: 4, roof: '#3d5a80', wall: '#e4e8ee', kind: 'factory' },
      sign: ['ZF INDIA · 2019 – 2021.', 'CAUTION: grammars in use.'] },
    { x: 64, w: 16, season: 'spring', when: '2021 – 2024', name: 'KPIT, ROUND TWO', role: 'Senior TechLead',
      b: { label: 'KPIT', w: 5, h: 5, roof: '#2a9d8f', wall: '#eef1ea', kind: 'tower' },
      sign: ['KPIT TECHNOLOGIES · 2021 – 2024.', 'Yes, I came back.'] },
    { x: 80, w: 20, season: 'summer', when: '2024 – NOW', name: 'QORIX', role: 'Software Architect',
      b: { label: 'QORIX', w: 6, h: 4, roof: '#2b2d42', wall: '#d9dde3', kind: 'lab' },
      sign: ['QORIX · 2024 – now.', 'Adaptive AUTOSAR, Rust, and a firewall that takes its job very seriously.'] }
  ];
  AREAS.forEach(function (a, i) {
    a.i = i;
    a.pal = SEASON[a.season];
    a.b.x = a.x + 3;
    a.b.y = 6 - a.b.h;
    a.b.door = a.b.x + Math.floor(a.b.w / 2);
    a.gate = i < 5 ? a.x + a.w - 1 : -1;
  });
  var FIREWALL = 92;
  var TREE = { x: 96, y: 5 };   // the Edge AI tree, 2 tiles wide


  // Props that tell each area's story. solid ones block walking; talk is what E shows.
  var THEME = [
    // LNMIIT: robots, soldering, and Unity games
    { kind: 'bench', x: 10, y: 6, w: 2, solid: true, talk: ['SOLDERING BENCH', ['Smells like flux and deadlines.', 'Half the projects on the side quests page started on a bench like this.']] },
    { kind: 'arcade', x: 13, y: 7, solid: true, talk: ['ARCADE', ['SPACE SHOOTER · BLOCK BREAKER · PING PONG', 'All three made in Unity in college. HIGH SCORE: SHM 999999.']] },
    { kind: 'shelf', x: 3, y: 10, solid: true, talk: ['WAREHOUSE SHELF', ['e-Yantra, IIT Bombay: a warehouse-managing robot.', 'It still knows where every box goes.']] },
    { kind: 'shelf', x: 12, y: 10, solid: true, talk: ['WAREHOUSE SHELF', ['The robot brings boxes here. The robot takes boxes away.', 'This was very exciting at 2 a.m.']] },
    // Cyrrup: telematics, fuel monitoring, the cloud
    { kind: 'pump', x: 28, y: 7, solid: true, talk: ['FUEL MONITOR', ['No fuel theft detected.', 'If there were, the Node.js backend would already know.']] },
    { kind: 'rack', x: 30, y: 5, solid: true, talk: ['SERVER RACK', ['Moving the platform to AWS...', '...87%. Still 87%. It got there.']] },
    // KPIT: CAN bus, ECUs, diagnostics, CI
    { kind: 'bus', x: 35, y: 10, w: 11 },
    { kind: 'ecu', x: 35, y: 10, solid: true, talk: ['ECU', ['BSW Mode Management says: RUN.', 'Diagnostics: no DTCs. A good day.']] },
    { kind: 'ecu', x: 40, y: 10, solid: true, talk: ['ECU', ['Frames come in, frames go out.', 'AUTOSAR R4.2.1, R4.2.2 and R4.3.1, all supported.']] },
    { kind: 'ecu', x: 45, y: 10, solid: true, talk: ['ECU', ['This one just blinks.', 'Every bus has one.']] },
    { kind: 'tester', x: 43, y: 6, solid: true, talk: ['DIAG TESTER', ['The virtual diagnostic platform.', 'Node.js backend, web GUI, live CAN frames. No hardware needed.']] },
    { kind: 'pipeline', x: 42, y: 2, w: 4, solid: true, talk: ['CI PIPELINE', ['BUILD → TEST → DEPLOY', 'The AUTOSAR stack, moved to GitLab. The YAML was mine.']] },
    // ZF: rule checking, grammars, containers
    { kind: 'belt', x: 52, y: 10, w: 7 },
    { kind: 'checker', x: 59, y: 10, solid: true, talk: ['RULE CHECKER', ['ARXML goes in. The DSL rules decide.', 'Pass or fail, with the error right there in the editor.']] },
    { kind: 'ast', x: 58, y: 5, w: 2, h: 2, solid: true, talk: ['ICE SCULPTURE', ['An abstract syntax tree, carved in ice.', 'Operator precedence: correct.']] },
    { kind: 'containers', x: 61, y: 6, w: 2, solid: true, talk: ['CONTAINERS', ['Dockerized toolchains.', 'Automated with YAML, Python and Azure DevOps.']] },
    // KPIT round two: RTE plugins, Sender-Receiver, leading a team
    { kind: 'mailbox', x: 73, y: 4, solid: true, label: 'S', col: '#3d7cc9', talk: ['SENDER', ['Sender-Receiver, end to end.', 'Including the C templates the generator emits.']] },
    { kind: 'mailbox', x: 78, y: 4, solid: true, label: 'R', col: '#e76e55', talk: ['RECEIVER', ['Message received.', 'Exactly what the Sender sent. As designed.']] },
    { kind: 'plugins', x: 66, y: 10, w: 5, solid: true, talk: ['RTE PLUGINS', ['The RTE, split into plugins and packages.', 'Each one builds and ships on its own.']] },
    { kind: 'board', x: 75, y: 7, solid: true, talk: ['WHITEBOARD', ['Boxes. Arrows. "SOLID" underlined twice.', 'Someone drew a crab in the corner. Foreshadowing.']] },
    // Qorix: security, shared memory, AI helpers
    { kind: 'pipe', x: 89, y: 4, w: 7, talk: ['SHARED MEMORY', ['iceoryx2 shared memory between the apps and the Model Manager.', 'Zero copies were made.']] },
    { kind: 'ids', x: 90, y: 10, solid: true, talk: ['IdsM SENSOR', ['Filters security events, reports them to the IdsR.', 'It saw that, by the way.']] },
    { kind: 'ids', x: 94, y: 10, solid: true, talk: ['IdsM SENSOR', ['Still watching.', 'Freshness: fine. MAC: fine. You: suspicious.']] }
  ];

  function areaAt(tx) {
    for (var i = AREAS.length - 1; i >= 0; i--) if (tx >= AREAS[i].x) return AREAS[i];
    return AREAS[0];
  }

  var ground = [], solid = [], deco = [], trees = [], props = [];
  (function buildMap() {
    var r = rng(51);
    for (var y = 0; y < H; y++) {
      ground[y] = []; solid[y] = []; deco[y] = [];
      for (var x = 0; x < W; x++) { ground[y][x] = 'g'; solid[y][x] = false; deco[y][x] = null; }
    }
    function block(x, y) { if (y >= 0 && y < H && x >= 0 && x < W) solid[y][x] = true; }
    for (x = 0; x < W; x++) {
      [0, 1, 11, 12].forEach(function (yy) { trees.push({ x: x, y: yy, v: r() }); block(x, yy); });
      ground[8][x] = 'p'; ground[9][x] = 'p';
    }
    for (y = 2; y <= 10; y++) {
      if (y < 8 || y > 9) {
        trees.push({ x: 0, y: y, v: r() }); block(0, y);
        trees.push({ x: W - 1, y: y, v: r() }); block(W - 1, y);
      }
    }
    block(0, 8); block(0, 9); block(W - 1, 8); block(W - 1, 9);
    AREAS.forEach(function (a) {
      var b = a.b;
      trees = trees.filter(function (t) { return !(t.y >= b.y && t.x >= b.x && t.x < b.x + b.w); });
      for (var yy = b.y; yy <= 5; yy++) for (var xx = b.x; xx < b.x + b.w; xx++) block(xx, yy);
      ground[6][b.door] = 'p'; ground[7][b.door] = 'p';
      props.push({ kind: 'sign', x: a.x + 1, y: 7, area: a });
      block(a.x + 1, 7);
    });
    // campus pond, frozen pond at ZF
    for (y = 3; y <= 5; y++) for (x = 10; x <= 13; x++) { ground[y][x] = 'w'; block(x, y); }
    for (y = 3; y <= 4; y++) for (x = 59; x <= 62; x++) { ground[y][x] = 'i'; block(x, y); }
    // test car outside the Cyrrup garage, snowman at ZF
    props.push({ kind: 'car', x: 25, y: 6 }); block(25, 6); block(26, 6);
    props.push({ kind: 'snowman', x: 50, y: 10 }); block(50, 10);
    // things that belong to each stage of the story
    THEME.forEach(function (p) {
      props.push(p);
      if (!p.solid) return;
      for (var yy = p.y; yy < p.y + (p.h || 1); yy++) for (var xx = p.x; xx < p.x + (p.w || 1); xx++) block(xx, yy);
    });
    // the Edge AI tree
    block(TREE.x, 6); block(TREE.x + 1, 6); block(TREE.x, 7); block(TREE.x + 1, 7);
    // decoration on plain grass
    for (y = 2; y <= 10; y++) for (x = 1; x < W - 1; x++) {
      if (ground[y][x] !== 'g' || solid[y][x]) continue;
      var q = r();
      if (q < 0.09) deco[y][x] = { t: 'flower', c: Math.floor(r() * 3), ox: Math.floor(r() * 10) + 2, oy: Math.floor(r() * 10) + 2 };
      else if (q < 0.17) deco[y][x] = { t: 'tuft', ox: Math.floor(r() * 12) + 1, oy: Math.floor(r() * 12) + 2 };
      else if (q < 0.19) deco[y][x] = { t: 'rock', ox: Math.floor(r() * 10) + 2, oy: Math.floor(r() * 10) + 3 };
    }
  })();

  // ------------------------------------------------------------------
  // drawing helpers
  // ------------------------------------------------------------------
  function P(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x * S), Math.round(y * S), Math.round(w * S), Math.round(h * S));
  }

  var PAL = {
    K: '#212529', D: '#495057', G: '#9b9b9b', W: '#8fd3ff', B: '#209cee', R: '#e76e55',
    Y: '#f7d51d', O: '#f08a24', L: '#92cc41', P: '#ffffff', S: '#f2c9a0', C: '#5fd4ff', N: '#2b7a3a'
  };
  var ICONS = {
    iron: ['.........G', '........G.', '.......D..', '......D...', '.....D....', '....RR....', '...RRR....', '..RRR.....', '.RRR......', '.RR.......'],
    pi: ['NNNNNNNNNN', 'NYNNNNNNYN', 'NNKKKNNGGN', 'NNKKKNNGGN', 'NNKKKNNNNN', 'NNNNNNDDDN', 'NYNNNNDDDN', 'NNNNNNNNNN'],
    can: ['KKKKKKKKKK', 'KPPPPPPPPK', 'KKPPPPPPKK', 'KPKPRRPKPK', 'KPPKRRKPPK', 'KPPPPPPPPK', 'KKKKKKKKKK'],
    scroll: ['.PPPPPPPPP.', 'GPPPPPPPPPG', '.PKKKKKKP..', '.PPPPPPPP..', '.PKKKKPPP..', '.PPPPPPPP..', '.PKKKKKKP..', 'GPPPPPPPPPG', '.PPPPPPPPP.'],
    team: ['.KK...KK..', 'KSSK.KSSK.', 'KSSK.KSSK.', '.KK...KK..', 'BBBB.RRRR.', 'BBBB.RRRR.', 'BBBB.RRRR.'],
    shield: ['BBBBBBBB', 'BPPPPPPB', 'BPPBBPPB', 'BPBPPBPB', 'BPPBBPPB', '.BPPPPB.', '..BPPB..', '...BB...'],
    crab: ['.O.........O.', 'OO.........OO', '.O..O...O..O.', '..O.K...K.O..', '..OOOOOOOOO..', '.OOOOOOOOOOO.', 'OOOOOOOOOOOOO', '.OOOOOOOOOOO.', '..O.O...O.O..', '.O..O...O..O.'],
    crab2: ['.O.........O.', '.OO.......OO.', '.O..O...O..O.', '..O.K...K.O..', '..OOOOOOOOO..', '.OOOOOOOOOOO.', 'OOOOOOOOOOOOO', '.OOOOOOOOOOO.', '.O..O...O..O.', '..O.O...O.O..'],
    car: ['....RRRRRRR.....', '...RWWWRWWWR....', '..RWWWWRWWWWR...', 'RRRRRRRRRRRRRRR.', 'RRRRRRRRRRRRRRRY', 'RRDDDRRRRRDDDRRR', '.DKGKD...DKGKD..', '..KKK.....KKK...']
  };
  // draw a pixel map at canvas coords with pixel size p (canvas px)
  function drawMap(c, rows, cx, cy, p, flip) {
    var w = rows[0].length;
    for (var y = 0; y < rows.length; y++) for (var x = 0; x < w; x++) {
      var col = PAL[rows[y][x]];
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(Math.round(cx + (flip ? w - 1 - x : x) * p), Math.round(cy + y * p), p, p);
    }
  }

  // People are 12 x 16 fake pixels. dir: 0 down, 1 left, 2 right, 3 up. step: 0 idle, 1/2 walk frames.
  function drawPerson(c, cx, cy, p, dir, step, L) {
    function R(x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(cx + x * p), Math.round(cy + y * p), w * p, h * p); }
    c.fillStyle = 'rgba(0,0,0,.2)';
    c.fillRect(Math.round(cx + 2 * p), Math.round(cy + 15 * p), 8 * p, 2 * p);
    if (L.robot) {
      R(5, -1, 2, 2, Math.floor(Date.now() / 400) % 2 ? '#e76e55' : '#7a2e22');
      R(5, 1, 2, 1, '#6c757d');
      R(2, 2, 8, 6, '#9aa3ab'); R(2, 2, 8, 1, '#c3c9ce');
      R(3, 4, 6, 2, '#5fd4ff');
      if (dir !== 3) { R(4, 4, 1, 1, '#fff'); R(7, 4, 1, 1, '#fff'); }
      R(2, 8, 8, 5, '#7d868e'); R(4, 9, 4, 2, '#f7d51d');
      R(1, 9, 1, 3, '#9aa3ab'); R(10, 9, 1, 3, '#9aa3ab');
      R(3, 13 + (step === 1 ? -1 : 0), 2, 3, '#495057'); R(7, 13 + (step === 2 ? -1 : 0), 2, 3, '#495057');
      return;
    }
    var side = dir === 1 || dir === 2;
    // legs
    var l1 = step === 1 ? -1 : 0, l2 = step === 2 ? -1 : 0;
    if (side) {
      var f = dir === 1 ? -1 : 1;
      R(4 + (step === 1 ? f : 0), 13, 2, 3, L.pants); R(6 + (step === 2 ? f : 0), 13, 2, 3, L.pants);
      R(4 + (step === 1 ? f : 0), 15, 2, 1, '#212529'); R(6 + (step === 2 ? f : 0), 15, 2, 1, '#212529');
    } else {
      R(3, 13 + l1, 2, 3 - l1, L.pants); R(7, 13 + l2, 2, 3 - l2, L.pants);
      R(3, 15, 2, 1, '#212529'); R(7, 15, 2, 1, '#212529');
    }
    // body
    R(2, 7, 8, 6, L.shirt);
    R(2, 12, 8, 1, 'rgba(0,0,0,.18)');
    if (L.badge && dir !== 3) R(7, 8, 2, 2, '#f7d51d');
    if (side) {
      var ax = dir === 1 ? 4 : 6;
      R(ax, 8 + (step ? 1 : 0), 2, 3, L.shirt); R(ax, 11 + (step ? 1 : 0), 2, 1, L.skin);
      R(ax, 8, 2, 3, 'rgba(0,0,0,.12)');
    } else {
      R(1, 7, 1, 4, L.shirt); R(10, 7, 1, 4, L.shirt);
      R(1, 11 + (step === 1 ? -1 : 0), 1, 1, L.skin); R(10, 11 + (step === 2 ? -1 : 0), 1, 1, L.skin);
    }
    // head
    R(3, 2, 6, 5, L.skin);
    R(3, 1, 6, 2, L.hair);
    if (dir === 3) {
      R(3, 1, 6, 5, L.hair);
    } else if (dir === 0) {
      R(2, 2, 1, L.long ? 5 : 2, L.hair); R(9, 2, 1, L.long ? 5 : 2, L.hair);
      R(4, 4, 1, 1, '#212529'); R(7, 4, 1, 1, '#212529');
      if (L.glasses) { R(3, 4, 3, 1, 'rgba(255,255,255,.55)'); R(6, 4, 3, 1, 'rgba(255,255,255,.55)'); R(4, 4, 1, 1, '#212529'); R(7, 4, 1, 1, '#212529'); }
    } else if (dir === 1) {
      R(7, 2, 3, L.long ? 5 : 3, L.hair);
      R(4, 4, 1, 1, '#212529');
    } else {
      R(2, 2, 3, L.long ? 5 : 3, L.hair);
      R(7, 4, 1, 1, '#212529');
    }
    if (L.hat) { R(2, 0, 8, 2, L.hat); R(dir === 1 ? 1 : (dir === 2 ? 3 : 2), 2, 8, 1, L.hat); }
  }

  // ------------------------------------------------------------------
  // pre-render the static map once
  // ------------------------------------------------------------------
  var mapCv = document.createElement('canvas');
  mapCv.width = W * T * S;
  mapCv.height = H * T * S;
  var m = mapCv.getContext('2d');

  function isPath(x, y) { return y >= 0 && y < H && x >= 0 && x < W && ground[y][x] === 'p'; }

  function drawTree(c, X, Y, pal, v) {
    var canopy = pal.canopy, hi = pal.hi;
    if (pal === SEASON.autumn && v > 0.6) { canopy = '#c4462f'; hi = '#e07b39'; }
    if (pal === SEASON.autumn && v < 0.2) { canopy = '#e0b23a'; hi = '#f3d36a'; }
    P(c, X + 6, Y + 9, 4, 7, '#7a4b2a'); P(c, X + 6, Y + 9, 1, 7, '#5e3a20');
    P(c, X + 3, Y - 6, 10, 2, canopy);
    P(c, X + 1, Y - 4, 14, 11, canopy);
    P(c, X + 0, Y - 1, 16, 7, canopy);
    P(c, X + 3, Y - 4, 5, 3, hi); P(c, X + 2, Y - 1, 2, 2, hi); P(c, X + 10, Y - 2, 2, 1, hi);
    P(c, X + 1, Y + 6, 14, 2, pal.deep);
    if (pal === SEASON.spring && v > 0.45) {
      [[3, -3], [9, -4], [12, 0], [5, 2], [1, 2], [8, 1], [11, 4]].forEach(function (d) { P(c, X + d[0], Y + d[1], 2, 2, '#f6a8c8'); P(c, X + d[0], Y + d[1], 1, 1, '#fff0f6'); });
    }
    if (pal === SEASON.winter) {
      P(c, X + 3, Y - 6, 10, 2, '#ffffff'); P(c, X + 1, Y - 4, 14, 2, '#ffffff');
      P(c, X + 0, Y - 1, 3, 1, '#ffffff'); P(c, X + 13, Y - 1, 3, 1, '#ffffff'); P(c, X + 6, Y + 1, 4, 1, '#ffffff');
    }
  }

  function drawBuilding(c, a) {
    var b = a.b, X = b.x * T, Y = b.y * T, Wd = b.w * T, Ht = (6 - b.y) * T;
    var roofH = b.kind === 'lab' ? 10 : (b.kind === 'tower' ? 18 : 22);
    var dark = 'rgba(0,0,0,.22)';
    P(c, X + 2, Y + Ht, Wd, 3, 'rgba(0,0,0,.18)');
    P(c, X + 1, Y + roofH, Wd - 2, Ht - roofH, b.wall);
    for (var py = Y + roofH + 4; py < Y + Ht; py += 6) P(c, X + 1, py, Wd - 2, 1, 'rgba(0,0,0,.05)');
    P(c, X + 1, Y + Ht - 2, Wd - 2, 2, dark);
    P(c, X + 1, Y + roofH, 1, Ht - roofH, dark); P(c, X + Wd - 2, Y + roofH, 1, Ht - roofH, dark);

    // roof
    if (b.kind === 'lab') {
      P(c, X - 1, Y, Wd + 2, roofH, b.roof);
      P(c, X - 1, Y + roofH - 2, Wd + 2, 2, '#111');
      P(c, X + Wd - 14, Y - 10, 2, 10, '#6c757d'); P(c, X + Wd - 16, Y - 12, 6, 2, '#9aa3ab');
      P(c, X + 6, Y - 4, 18, 4, '#3a3d55'); P(c, X + 7, Y - 3, 16, 2, '#5fd4ff');  // solar-ish panel
    } else if (b.kind === 'factory') {
      for (var sx = 0; sx < Wd; sx += 16) {
        for (var k = 0; k < 8; k++) P(c, X + sx + k * 2, Y + 12 - k, 2, roofH - 12 + k, b.roof);
        P(c, X + sx + 14, Y + 4, 2, roofH - 4, '#2c4462');
        P(c, X + sx + 1, Y + 12, 12, 1, 'rgba(255,255,255,.25)');
      }
      P(c, X - 1, Y + roofH - 2, Wd + 2, 2, '#22324a');
      P(c, X + Wd - 12, Y - 12, 7, 16, '#8a8f96'); P(c, X + Wd - 13, Y - 13, 9, 2, '#6c757d');
      P(c, X + Wd - 12, Y - 8, 7, 2, '#e76e55');
    } else {
      for (var ry = 0; ry < roofH; ry++) {
        var inset = Math.max(0, Math.floor((roofH - ry) / 3) - 2);
        if (b.kind === 'tower') inset = Math.max(0, 4 - ry);
        P(c, X - 2 + inset, Y + ry, Wd + 4 - inset * 2, 1, b.roof);
        if (ry % 4 === 3) P(c, X - 2 + inset, Y + ry, Wd + 4 - inset * 2, 1, 'rgba(0,0,0,.18)');
      }
      for (var sy = 3; sy < roofH; sy += 4) for (var sx2 = (sy % 8 === 3 ? 2 : 6); sx2 < Wd; sx2 += 8) P(c, X + sx2, Y + sy - 3, 1, 3, 'rgba(0,0,0,.12)');
      P(c, X - 2, Y + roofH - 2, Wd + 4, 2, 'rgba(0,0,0,.35)');
      if (b.kind === 'school') { P(c, X + Wd / 2 - 1, Y - 14, 1, 12, '#5e3a20'); P(c, X + Wd / 2, Y - 14, 8, 5, '#f7d51d'); }
      if (b.kind === 'tower') { P(c, X + Wd / 2 - 1, Y - 12, 1, 12, '#5e3a20'); P(c, X + Wd / 2, Y - 12, 8, 5, '#e76e55'); }
      if (b.kind === 'garage') { P(c, X + Wd - 14, Y + Ht - 20, 12, 18, '#9aa3ab'); for (var gy = 0; gy < 18; gy += 3) P(c, X + Wd - 14, Y + Ht - 20 + gy, 12, 1, '#6c757d'); }
    }

    // windows
    var glass = b.kind === 'lab' ? '#f7d51d' : '#9fd3f5';
    function win(wx, wy) {
      P(c, wx - 1, wy - 1, 10, 10, '#5e3a20'); P(c, wx, wy, 8, 8, glass);
      P(c, wx + 3, wy, 1, 8, '#5e3a20'); P(c, wx, wy + 3, 8, 1, '#5e3a20');
      P(c, wx + 1, wy + 1, 2, 1, 'rgba(255,255,255,.7)');
    }
    for (var col = b.x; col < b.x + b.w; col++) {
      if (col === b.door) continue;
      if (b.kind === 'garage' && col >= b.x + b.w - 1) continue;
      win(col * T + 4, Y + Ht - 15);
      if (b.kind === 'tower') win(col * T + 4, Y + roofH + 14);
    }
    // door
    var dX = b.door * T + 3;
    P(c, dX - 1, Y + Ht - 15, 12, 15, '#4a2d18'); P(c, dX, Y + Ht - 14, 10, 14, '#8a5530');
    P(c, dX + 1, Y + Ht - 13, 3, 12, 'rgba(255,255,255,.12)'); P(c, dX + 7, Y + Ht - 7, 1, 1, '#f7d51d');
    P(c, dX - 2, Y + Ht, 14, 1, '#9aa0a6');
    // sign board
    c.font = (7 * S) + 'px "Press Start 2P", monospace';
    c.textBaseline = 'top';
    var tw = c.measureText(b.label).width / S;
    var bx = X + Wd / 2 - tw / 2 - 3;
    P(c, bx, Y + roofH + 2, tw + 6, 11, '#2b2118');
    P(c, bx, Y + roofH + 12, tw + 6, 1, '#000');
    c.fillStyle = b.kind === 'lab' ? '#f7d51d' : '#ffffff';
    c.fillText(b.label, Math.round((bx + 3) * S), Math.round((Y + roofH + 4) * S));
  }

  function drawProp(c, p) {
    var X = p.x * T, Y = p.y * T, i;
    switch (p.kind) {
      case 'bench':
        P(c, X + 1, Y + 15, 30, 1, 'rgba(0,0,0,.15)');
        P(c, X + 2, Y + 10, 2, 6, '#5e3a20'); P(c, X + 28, Y + 10, 2, 6, '#5e3a20');
        P(c, X, Y + 6, 32, 4, '#8a5530'); P(c, X, Y + 6, 32, 1, '#b07a45');
        P(c, X + 3, Y + 2, 11, 4, '#2b7a3a'); P(c, X + 4, Y + 3, 2, 2, '#212529'); P(c, X + 8, Y + 3, 3, 1, '#f7d51d'); P(c, X + 12, Y + 3, 1, 2, '#9b9b9b');
        P(c, X + 17, Y + 1, 3, 5, '#6c757d'); P(c, X + 20, Y + 4, 7, 1, '#e76e55'); P(c, X + 27, Y + 4, 3, 1, '#c3c9ce');
        return;
      case 'arcade':
        P(c, X + 2, Y + 15, 13, 1, 'rgba(0,0,0,.2)');
        P(c, X + 1, Y - 9, 14, 25, '#3d3a6b'); P(c, X + 1, Y - 9, 2, 25, '#5a56a0');
        P(c, X + 2, Y - 8, 12, 3, '#f7d51d'); P(c, X + 4, Y - 7, 8, 1, '#e76e55');
        P(c, X + 3, Y - 4, 10, 9, '#0b0d10');
        P(c, X + 1, Y + 6, 14, 3, '#2a2850');
        P(c, X + 4, Y + 4, 1, 3, '#212529'); P(c, X + 3, Y + 3, 3, 2, '#e76e55');
        P(c, X + 9, Y + 6, 2, 1, '#5fd4ff'); P(c, X + 12, Y + 6, 1, 1, '#92cc41');
        return;
      case 'shelf':
        P(c, X + 1, Y + 15, 14, 1, 'rgba(0,0,0,.2)');
        P(c, X + 1, Y - 7, 14, 23, '#7a4b2a'); P(c, X + 2, Y - 6, 12, 21, '#5e3a20');
        P(c, X + 2, Y - 1, 12, 1, '#8a5530'); P(c, X + 2, Y + 6, 12, 1, '#8a5530');
        P(c, X + 3, Y - 5, 5, 4, '#c9a26b'); P(c, X + 9, Y - 4, 4, 3, '#e0b36a');
        P(c, X + 3, Y + 2, 4, 4, '#c9a26b'); P(c, X + 8, Y + 1, 5, 5, '#b98f5a');
        P(c, X + 3, Y + 9, 10, 5, '#c9a26b'); P(c, X + 7, Y + 9, 1, 5, '#a9824f');
        return;
      case 'pump':
        P(c, X + 2, Y + 15, 12, 1, 'rgba(0,0,0,.2)');
        P(c, X + 3, Y - 5, 10, 20, '#e76e55'); P(c, X + 3, Y - 5, 2, 20, '#f2907c');
        P(c, X + 4, Y - 2, 8, 5, '#111'); P(c, X + 5, Y - 1, 2, 1, '#92cc41'); P(c, X + 8, Y - 1, 3, 1, '#92cc41');
        P(c, X + 13, Y + 1, 2, 9, '#212529'); P(c, X + 12, Y + 10, 3, 2, '#212529');
        P(c, X + 2, Y + 14, 12, 2, '#6c757d');
        return;
      case 'rack':
        P(c, X + 2, Y + 15, 12, 1, 'rgba(0,0,0,.2)');
        P(c, X + 2, Y - 7, 12, 23, '#2b2d42'); P(c, X + 2, Y - 7, 12, 1, '#4a4d6a');
        for (i = 0; i < 4; i++) P(c, X + 3, Y - 5 + i * 5, 10, 3, '#3a3d55');
        return;
      case 'bus':
        for (i = 0; i < (p.w * T); i += 4) {
          P(c, X + i, Y + 11 + (i % 8 === 0 ? 0 : 2), 4, 1, '#f7d51d');
          P(c, X + i, Y + 13 - (i % 8 === 0 ? 0 : 2), 4, 1, '#92cc41');
        }
        return;
      case 'ecu':
        P(c, X + 2, Y + 14, 12, 2, 'rgba(0,0,0,.2)');
        P(c, X + 2, Y + 3, 12, 11, '#9aa3ab'); P(c, X + 2, Y + 3, 12, 2, '#c3c9ce');
        P(c, X + 4, Y + 7, 7, 2, '#495057'); P(c, X + 4, Y + 10, 5, 1, '#495057');
        P(c, X + 5, Y + 13, 6, 2, '#212529');
        return;
      case 'tester':
        P(c, X + 3, Y + 15, 10, 1, 'rgba(0,0,0,.2)');
        P(c, X + 7, Y + 7, 2, 8, '#495057'); P(c, X + 4, Y + 14, 8, 2, '#495057');
        P(c, X, Y - 5, 16, 13, '#212529'); P(c, X + 1, Y - 4, 14, 10, '#0c2a18');
        return;
      case 'pipeline':
        P(c, X, Y + 8, p.w * T, 4, '#6c757d'); P(c, X, Y + 8, p.w * T, 1, '#9aa3ab');
        [4, 24, 44].forEach(function (bx) { P(c, X + bx, Y + 1, 16, 14, '#2b2d42'); P(c, X + bx, Y + 1, 16, 2, '#4a4d6a'); P(c, X + bx + 3, Y + 11, 10, 1, '#6c757d'); });
        return;
      case 'belt':
        P(c, X, Y + 6, p.w * T, 8, '#495057'); P(c, X, Y + 6, p.w * T, 2, '#2b2f33');
        for (i = 2; i < p.w * T; i += 8) P(c, X + i, Y + 12, 4, 2, '#9aa0a6');
        P(c, X, Y + 14, p.w * T, 2, 'rgba(0,0,0,.18)');
        return;
      case 'checker':
        P(c, X + 1, Y + 15, 15, 1, 'rgba(0,0,0,.2)');
        P(c, X + 1, Y - 7, 14, 23, '#3d5a80'); P(c, X + 1, Y - 7, 14, 2, '#5b7aa3');
        P(c, X + 1, Y + 5, 4, 8, '#111');
        P(c, X + 5, Y - 4, 7, 7, '#111');
        P(c, X + 7, Y - 11, 1, 4, '#9aa3ab'); P(c, X + 6, Y - 12, 3, 1, '#e76e55');
        P(c, X + 1, Y - 9, 14, 2, '#ffffff');
        return;
      case 'ast':
        P(c, X + 1, Y + 28, 30, 4, '#ffffff'); P(c, X + 3, Y + 27, 26, 1, '#ffffff');
        var node = function (nx, ny, ch) { P(c, X + nx, Y + ny, 7, 6, '#9fc9dd'); P(c, X + nx + 1, Y + ny + 1, 5, 4, '#e3f4fb'); if (ch === '+') { P(c, X + nx + 3, Y + ny + 1, 1, 4, '#3d5a80'); P(c, X + nx + 1, Y + ny + 3, 5, 1, '#3d5a80'); } else { P(c, X + nx + 2, Y + ny + 2, 3, 2, '#3d5a80'); } };
        for (i = 0; i < 6; i++) { P(c, X + 14 - i * 1.4, Y + 6 + i, 1, 1, '#9fc9dd'); P(c, X + 18 + i * 1.4, Y + 6 + i, 1, 1, '#9fc9dd'); }
        for (i = 0; i < 6; i++) { P(c, X + 7 - i * 0.6, Y + 17 + i, 1, 1, '#9fc9dd'); P(c, X + 11 + i * 0.6, Y + 17 + i, 1, 1, '#9fc9dd'); }
        node(13, 0, '+'); node(5, 11, '*'); node(21, 11, 'x'); node(1, 21, 'a'); node(11, 21, 'b');
        return;
      case 'containers':
        P(c, X + 1, Y + 15, 31, 1, 'rgba(0,0,0,.2)');
        var box = function (bx, by, bw, col, rib) { P(c, X + bx, Y + by, bw, 9, col); for (var r = 2; r < bw; r += 3) P(c, X + bx + r, Y + by + 1, 1, 7, rib); P(c, X + bx, Y + by, bw, 1, '#ffffff'); };
        box(0, 6, 32, '#e76e55', '#b8432b'); box(2, -3, 28, '#209cee', '#1678b8'); box(7, -12, 18, '#2a9d8f', '#1f7a6f');
        return;
      case 'mailbox':
        P(c, X + 4, Y + 15, 9, 1, 'rgba(0,0,0,.2)');
        P(c, X + 7, Y + 5, 2, 11, '#7a4b2a');
        P(c, X + 2, Y - 3, 12, 9, p.col); P(c, X + 2, Y - 3, 12, 2, 'rgba(255,255,255,.3)'); P(c, X + 3, Y, 5, 5, 'rgba(0,0,0,.2)');
        P(c, X + 13, Y - 6, 1, 6, '#f7d51d'); P(c, X + 14, Y - 6, 3, 2, '#f7d51d');
        c.font = (5 * S) + 'px "Press Start 2P", monospace'; c.fillStyle = '#ffffff'; c.textBaseline = 'top';
        c.fillText(p.label, Math.round((X + 8.5) * S), Math.round((Y - 0.5) * S));
        return;
      case 'plugins':
        ['#209cee', '#92cc41', null, '#f7d51d', '#7b5ea7'].forEach(function (col, k) {
          if (!col) { P(c, X + k * 16 + 1, Y + 13, 14, 2, 'rgba(0,0,0,.2)'); return; }
          P(c, X + k * 16 + 1, Y + 3, 14, 12, col); P(c, X + k * 16 + 1, Y + 3, 14, 2, 'rgba(255,255,255,.35)');
          P(c, X + k * 16 + 15, Y + 7, 2, 4, col);
          P(c, X + k * 16 + 1, Y + 7, 2, 4, 'rgba(0,0,0,.25)');
        });
        return;
      case 'board':
        P(c, X + 2, Y + 15, 12, 1, 'rgba(0,0,0,.2)');
        P(c, X + 2, Y + 7, 1, 9, '#6c757d'); P(c, X + 13, Y + 7, 1, 9, '#6c757d');
        P(c, X - 1, Y - 7, 18, 15, '#9aa0a6'); P(c, X, Y - 6, 16, 13, '#ffffff');
        P(c, X + 1, Y - 5, 4, 3, '#209cee'); P(c, X + 11, Y - 5, 4, 3, '#92cc41'); P(c, X + 6, Y + 1, 4, 3, '#e76e55');
        P(c, X + 5, Y - 4, 6, 1, '#212529'); P(c, X + 3, Y - 2, 1, 4, '#212529'); P(c, X + 3, Y + 2, 3, 1, '#212529'); P(c, X + 12, Y - 2, 1, 4, '#212529'); P(c, X + 10, Y + 2, 2, 1, '#212529');
        P(c, X + 1, Y + 5, 7, 1, '#212529'); P(c, X + 1, Y + 6, 7, 1, '#212529');
        P(c, X + 12, Y + 4, 3, 2, '#f08a24');
        return;
      case 'pipe':
        P(c, X, Y + 6, p.w * T, 5, '#6c757d'); P(c, X, Y + 6, p.w * T, 1, '#9aa3ab'); P(c, X, Y + 11, p.w * T, 1, 'rgba(0,0,0,.25)');
        for (i = 0; i <= p.w; i++) P(c, X + i * T - 1, Y + 5, 2, 7, '#495057');
        return;
      case 'ids':
        P(c, X + 5, Y + 15, 6, 1, 'rgba(0,0,0,.2)');
        P(c, X + 7, Y - 1, 2, 16, '#495057');
        P(c, X + 3, Y - 6, 10, 6, '#2b2d42'); P(c, X + 3, Y - 6, 10, 1, '#4a4d6a'); P(c, X + 11, Y - 5, 2, 3, '#e76e55');
        return;
    }
    if (p.kind === 'sign') {
      P(c, X + 3, Y + 10, 2, 6, '#5e3a20'); P(c, X + 11, Y + 10, 2, 6, '#5e3a20');
      P(c, X + 1, Y + 2, 14, 9, '#5e3a20'); P(c, X + 2, Y + 3, 12, 7, '#b07a45');
      P(c, X + 4, Y + 5, 8, 1, '#5e3a20'); P(c, X + 4, Y + 7, 6, 1, '#5e3a20');
    } else if (p.kind === 'car') {
      drawMap(c, ICONS.car, X * S, (Y + 4) * S, 2 * S);
      P(c, X + 21, Y + 4, 6, 3, '#2b7a3a');   // the Pi taped on
    } else if (p.kind === 'snowman') {
      P(c, X + 2, Y + 15, 12, 1, 'rgba(0,0,0,.12)');
      P(c, X + 2, Y + 8, 12, 7, '#ffffff'); P(c, X + 3, Y + 7, 10, 1, '#ffffff');
      P(c, X + 4, Y + 2, 8, 6, '#ffffff'); P(c, X + 5, Y - 3, 6, 5, '#ffffff');
      P(c, X + 6, Y - 2, 1, 1, '#212529'); P(c, X + 9, Y - 2, 1, 1, '#212529');
      P(c, X + 7, Y, 3, 1, '#f08a24');
      P(c, X + 4, Y - 5, 8, 2, '#212529'); P(c, X + 6, Y - 9, 4, 4, '#212529');
      P(c, X + 7, Y + 4, 1, 1, '#212529'); P(c, X + 7, Y + 6, 1, 1, '#212529');
      P(c, X + 1, Y + 3, 3, 1, '#7a4b2a'); P(c, X + 12, Y + 3, 3, 1, '#7a4b2a');
      P(c, X + 14, Y - 4, 1, 8, '#7a4b2a'); P(c, X + 11, Y - 6, 7, 4, '#ffffff'); P(c, X + 12, Y - 5, 5, 1, '#2a9d8f');
    }
  }

  function renderMap() {
    var r = rng(7);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var a = areaAt(x), pal = a.pal, X = x * T, Y = y * T, g = ground[y][x];
      if (g === 'p') {
        P(m, X, Y, T, T, pal.path);
        for (var k = 0; k < 4; k++) P(m, X + Math.floor(r() * 15), Y + Math.floor(r() * 15), 1, 1, pal.pebble);
        if (!isPath(x, y - 1)) for (var i = 0; i < 16; i += 2) P(m, X + i, Y, 2, r() < 0.5 ? 1 : 2, pal.grass);
        if (!isPath(x, y + 1)) for (i = 0; i < 16; i += 2) P(m, X + i, Y + 15 - (r() < 0.5 ? 0 : 1), 2, 2, pal.grass);
        if (!isPath(x - 1, y)) P(m, X, Y, 1, T, pal.grass);
        if (!isPath(x + 1, y)) P(m, X + 15, Y, 1, T, pal.grass);
      } else if (g === 'w') {
        P(m, X, Y, T, T, '#3b86c6');
        P(m, X + 2 + Math.floor(r() * 6), Y + 4 + Math.floor(r() * 8), 4, 1, '#66a9e0');
        if (ground[y - 1][x] !== 'w') P(m, X, Y, T, 2, '#2d6aa0');
        if (ground[y + 1][x] !== 'w') P(m, X, Y + 14, T, 2, '#c9a26b');
        if (ground[y][x - 1] !== 'w') P(m, X, Y, 2, T, '#2d6aa0');
        if (ground[y][x + 1] !== 'w') P(m, X + 14, Y, 2, T, '#2d6aa0');
      } else if (g === 'i') {
        P(m, X, Y, T, T, '#cfeaf5');
        P(m, X + 2, Y + 3, 6, 1, '#ffffff'); P(m, X + 8, Y + 10, 5, 1, '#ffffff'); P(m, X + 4, Y + 8, 3, 1, '#9fc9dd');
        if (ground[y - 1][x] !== 'i') P(m, X, Y, T, 1, '#9fc9dd');
        if (ground[y + 1][x] !== 'i') P(m, X, Y + 15, T, 1, '#9fc9dd');
      } else {
        P(m, X, Y, T, T, pal.grass);
        for (k = 0; k < 6; k++) P(m, X + Math.floor(r() * 15), Y + Math.floor(r() * 15), 1, 1 + (r() < 0.5 ? 1 : 0), pal.dark);
        if (r() < 0.3) P(m, X + Math.floor(r() * 14), Y + Math.floor(r() * 14), 2, 1, pal.light);
        var d = deco[y][x];
        if (d && d.t === 'flower') {
          var fc = pal.flowers[d.c];
          P(m, X + d.ox, Y + d.oy, 1, 1, fc); P(m, X + d.ox + 2, Y + d.oy + 1, 1, 1, fc); P(m, X + d.ox + 1, Y + d.oy + 3, 1, 1, fc);
          P(m, X + d.ox + 1, Y + d.oy + 1, 1, 1, pal === SEASON.winter ? '#ffffff' : '#f7d51d');
        } else if (d && d.t === 'tuft') {
          P(m, X + d.ox, Y + d.oy, 1, 2, pal.deep); P(m, X + d.ox + 2, Y + d.oy - 1, 1, 3, pal.deep); P(m, X + d.ox + 4, Y + d.oy, 1, 2, pal.deep);
        } else if (d && d.t === 'rock') {
          P(m, X + d.ox, Y + d.oy, 4, 3, '#8d949b'); P(m, X + d.ox + 1, Y + d.oy, 2, 1, '#b8bec4'); P(m, X + d.ox, Y + d.oy + 3, 4, 1, 'rgba(0,0,0,.15)');
        }
      }
    }
    AREAS.forEach(function (a) { drawBuilding(m, a); });
    props.forEach(function (p) { drawProp(m, p); });
    trees.sort(function (a, b) { return a.y - b.y; }).forEach(function (t) { drawTree(m, t.x * T, t.y * T, areaAt(t.x).pal, t.v); });
  }

  // ------------------------------------------------------------------
  // sound: tiny square-wave blips, off by default
  // ------------------------------------------------------------------
  var sfxOn = false, ac = null;
  function blip(freq, dur, type, vol, slide) {
    if (!sfxOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.linearRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol || 0.04, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* no audio, no problem */ }
  }
  function tune(notes, gap) { notes.forEach(function (n, i) { setTimeout(function () { blip(n, 0.09); }, i * (gap || 80)); }); }
  elSound.addEventListener('click', function () {
    sfxOn = !sfxOn;
    elSound.textContent = 'SFX: ' + (sfxOn ? 'ON' : 'OFF');
    elSound.setAttribute('aria-pressed', sfxOn ? 'true' : 'false');
    if (sfxOn) tune([523, 659, 784]);
  });

  // ------------------------------------------------------------------
  // state
  // ------------------------------------------------------------------
  var st, player, followers, trail, particles, gates, fw, items, critters, keys = {};
  var LOOKS = {
    me: { hair: '#151515', skin: '#b97a52', shirt: '#e76e55', pants: '#2b3a55' },
    prof: { hair: '#c9ccd1', skin: '#d9a77c', shirt: '#8a5a3c', pants: '#4a4a4a', glasses: true },
    cyr: { hair: '#2b1d14', skin: '#b9805a', shirt: '#3d7cc9', pants: '#2b3a55', hat: '#e07b39' },
    kpit: { hair: '#1d1d1d', skin: '#c68863', shirt: '#2a9d8f', pants: '#34495e' },
    bot: { robot: true },
    boss: { hair: '#4a2f1f', skin: '#e0b08a', shirt: '#f7d51d', pants: '#2b3a55', long: true },
    guard: { hair: '#111', skin: '#a86f4c', shirt: '#1f2a44', pants: '#111', hat: '#1f2a44', badge: true }
  };

  function reset() {
    st = { items: { iron: 0, pi: 0, can: 0, scroll: 0, team: 0, shield: 0 }, talked: {}, fwDown: false, done: false, area: -1 };
    player = { x: 3 * T + 8, y: 9 * T + 4, dir: 2, step: 0, anim: 0, moving: false };
    followers = []; trail = []; particles = [];
    gates = [0, 1, 2, 3, 4].map(function () { return { open: false, t: 0 }; });
    fw = { down: false, t: 0 };
    items = [
      { kind: 'pi', x: 29 * T + 8, y: 3 * T + 8, got: false },
      { kind: 'can', x: 46 * T + 8, y: 4 * T + 8, got: false, drift: 0 },
      { kind: 'can', x: 38 * T + 8, y: 10 * T + 2, got: false, drift: 2 },
      { kind: 'can', x: 33 * T + 8, y: 4 * T + 8, got: false, drift: 4 }
    ];
    critters = [
      { kind: 'cat', x: 1 * T + 8, y: 10 * T + 10 },
      { kind: 'crab', x: 85 * T, y: 10 * T + 8, vx: 14, minX: 81 * T, maxX: 88 * T }
    ];
    elEnd.hidden = true;
    renderItems();
  }

  var NPCS = [
    { id: 'prof', name: 'THE PROFESSOR', look: LOOKS.prof, x: 8, y: 7, area: 0,
      isNew: function () { return !st.items.iron; },
      talk: function () {
        if (st.items.iron) return say(this.name, ['East is where the industry is. Off you go.']);
        say(this.name, [
          'Ah. The ECE student who lives in the robotics lab.',
          'A voice-controlled bot, a smartwatch, three Unity games... and a warehouse robot for e-Yantra at IIT Bombay.',
          'Take this. You will need it for cars.'
        ], { done: function () { give('iron', 'SOLDERING IRON'); openGate(0); } });
      } },
    { id: 'cyr', name: 'CYRRUP LEAD', look: LOOKS.cyr, x: 23, y: 7, area: 1,
      isNew: function () { return !st.talked.cyr || (st.items.pi && !gates[1].open); },
      talk: function () {
        if (gates[1].open) return say(this.name, ['Driver scores are looking great. Go see the AUTOSAR people.']);
        if (st.items.pi) {
          return say(this.name, [
            'That is the one! Now teach it to watch drivers: alertness, alcohol, fuel.',
            'Plus a Node.js backend for driver scores and fuel-theft alerts. Then we move it all to AWS.',
            'Welcome to automotive, intern.'
          ], { done: function () { openGate(1); } });
        }
        st.talked.cyr = true;
        say(this.name, ['Intern! Our Raspberry Pi rolled into the grass somewhere north of here.', 'Can you find it? It sparkles. Most of them do.']);
      } },
    { id: 'kpit', name: 'DIAGNOSTICS ENGINEER', look: LOOKS.kpit, x: 40, y: 7, area: 2,
      isNew: function () { return !st.talked.kpit || (st.items.can >= 3 && !gates[2].open); },
      talk: function () {
        if (gates[2].open) return say(this.name, ['All frames accounted for. ZF is just past the trees.']);
        if (st.items.can >= 3) {
          return say(this.name, [
            '0x7DF, 0x7E0, 0x7E8. All present. The bus is happy again.',
            'You will build BSW Mode Management and Diagnostics for AUTOSAR R4.2.1 to R4.3.1.',
            'And a virtual diagnostic platform, so we can watch CAN frames live. In a browser.'
          ], { done: function () { openGate(2); } });
        }
        st.talked.kpit = true;
        say(this.name, ['The wind blew three CAN frames off the bus!', 'Catch them before they time out. (' + st.items.can + '/3)']);
      } },
    { id: 'bot', name: 'RULE-CHECKER BOT', look: LOOKS.bot, x: 56, y: 7, area: 3,
      isNew: function () { return !gates[3].open; },
      talk: function () {
        var self = this;
        if (gates[3].open) return say(this.name, ['BEEP. All 40,000 lines VALID. BOOP.']);
        say(this.name, ['BEEP. 40,000 lines of ARXML need checking against rules.', 'CHOOSE YOUR WEAPON:'], {
          choices: [
            { label: 'Write 400 if-statements', reply: ['BZZT. Wrong. Your future self is crying. Try again.'], wrong: true },
            { label: 'Design a DSL with Xtext', reply: [
              'CORRECT. Grammar, scoping, a type checker, validators in the editor.',
              'And an Xtend generator that compiles every rule into Java. Runs in the tool and on the CLI.',
              'You earned this: GRAMMAR SCROLL.'
            ], done: function () { give('scroll', 'GRAMMAR SCROLL'); openGate(3); } },
            { label: 'Read it by hand', reply: ['BZZT. Coffee supply insufficient. Try again.'], wrong: true }
          ],
          retry: function () { self.talk(); }
        });
      } },
    { id: 'boss', name: 'ENGINEERING MANAGER', look: LOOKS.boss, x: 71, y: 7, area: 4,
      isNew: function () { return !gates[4].open; },
      talk: function () {
        if (gates[4].open) return say(this.name, ['Your party is behind you. Literally. Go.']);
        say(this.name, [
          'Welcome back! You are TechLead now. You own the RTE architecture.',
          'Split it into plugins. Build Sender-Receiver end to end, templates and all.',
          'Oh, and these fifteen people are yours.'
        ], { done: function () { give('team', 'PARTY +15'); spawnTeam(); openGate(4); } });
      } },
    { id: 'guard', name: 'SecOC GUARD', look: LOOKS.guard, x: 91, y: 7, area: 5,
      isNew: function () { return !st.fwDown; },
      talk: function () {
        var self = this;
        if (st.fwDown) return say(this.name, ['Authentic and fresh. The Edge AI tree is just ahead.']);
        say(this.name, [
          'HALT. This is the Adaptive AUTOSAR firewall.',
          'The last message I accepted had freshness counter 41. Which one gets through?'
        ], {
          choices: [
            { label: 'Counter 41 · MAC ok', reply: ['That is a REPLAY. Nice try, attacker.'], wrong: true },
            { label: 'Counter 42 · MAC ok', reply: [
              'Fresh and authentic. Of course you knew. You designed this stack.',
              'SecOC and IdsM, Rust cores behind C++ interfaces, joined by a thin C ABI.'
            ], done: function () { give('shield', 'SecOC PASS'); dropFirewall(); } },
            { label: 'Counter 42 · MAC broken', reply: ['Bad MAC. Reported to IdsM. Shame.'], wrong: true }
          ],
          retry: function () { self.talk(); }
        });
      } }
  ];

  function interactables() {
    var list = [];
    NPCS.forEach(function (n) { list.push({ x: n.x * T + 8, y: n.y * T + 12, npc: n, isNew: n.isNew() }); });
    props.forEach(function (p) {
      var a = p.area;
      if (p.kind === 'sign') list.push({ x: p.x * T + 8, y: p.y * T + 12, talk: function () { say('SIGN', a.sign); } });
      if (p.kind === 'car') list.push({ x: p.x * T + 16, y: p.y * T + 12, talk: function () { say('TEST CAR', ['A test car with a Raspberry Pi taped to the OBD port.', 'Very professional. Very 2017.']); } });
      if (p.talk) list.push({ x: (p.x + (p.w || 1) / 2) * T, y: (p.y + (p.h || 1)) * T - 4, talk: function () { say(p.talk[0], p.talk[1]); } });
      if (p.kind === 'snowman') list.push({ x: p.x * T + 8, y: p.y * T + 12, talk: function () { say('SNOWMAN', ['It is holding a sign: "ARXML IS VALID".', 'It has never been wrong.']); } });
    });
    critters.forEach(function (c) {
      if (c.kind === 'cat') list.push({ x: c.x, y: c.y, talk: function () { say('CAMPUS CAT', ['Zzz...', 'It has attended more lectures than some students.']); blip(880, 0.12, 'triangle'); } });
      if (c.kind === 'crab') list.push({ x: c.x + 6, y: c.y, talk: function () { say('A CRAB', ['*click click*', 'I am a Rust core behind a C ABI. Memory safe. Very sideways.']); } });
    });
    if (st.fwDown) list.push({ x: (TREE.x + 1) * T, y: 8 * T, isNew: !st.done, talk: finale });
    return list;
  }

  // ------------------------------------------------------------------
  // dialog
  // ------------------------------------------------------------------
  var dlg = { open: false };
  function say(name, lines, opt) {
    opt = opt || {};
    dlg = { open: true, name: name, lines: lines, i: 0, shown: 0, opt: opt, choiceIdx: 0, choosing: false };
    elName.textContent = name;
    elText.textContent = '';
    elChoices.innerHTML = '';
    elDialog.hidden = false;
    elNext.style.visibility = 'hidden';
    blip(660, 0.05);
  }
  function lineDone() { return dlg.shown >= dlg.lines[dlg.i].length; }
  function showChoices() {
    dlg.choosing = true;
    dlg.choiceAt = now;
    elChoices.innerHTML = '';
    dlg.opt.choices.forEach(function (ch, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nes-btn' + (idx === dlg.choiceIdx ? ' is-primary' : '');
      b.textContent = (idx + 1) + '. ' + ch.label;
      b.addEventListener('click', function (e) { e.stopPropagation(); pick(idx); });
      elChoices.appendChild(b);
    });
  }
  function highlightChoice() {
    Array.prototype.forEach.call(elChoices.children, function (b, i) { b.classList.toggle('is-primary', i === dlg.choiceIdx); });
  }
  function pick(idx) {
    var ch = dlg.opt.choices[idx], retry = dlg.opt.retry, name = dlg.name;
    if (!ch) return;
    if (ch.wrong) {
      blip(140, 0.25, 'sawtooth', 0.05, 90);
      shake = 0.3;
      say(name, ch.reply, { done: retry });
    } else {
      tune([523, 659, 784, 1047]);
      say(name, ch.reply, { done: ch.done });
    }
  }
  function advance() {
    if (!dlg.open) return;
    if (dlg.choosing) { if (now - dlg.choiceAt > 0.4) pick(dlg.choiceIdx); return; }
    if (!lineDone()) { dlg.shown = dlg.lines[dlg.i].length; return; }
    if (dlg.i < dlg.lines.length - 1) { dlg.i++; dlg.shown = 0; blip(520, 0.04); return; }
    if (dlg.opt.choices) return;
    closeDialog();
  }
  function closeDialog() {
    var done = dlg.opt && dlg.opt.done;
    dlg = { open: false };
    elDialog.hidden = true;
    cooldown = 0.2;
    if (done) done();
    renderHint();
  }
  function dialogTick(dt) {
    if (!dlg.open) return;
    var line = dlg.lines[dlg.i];
    if (dlg.shown < line.length) {
      var before = Math.floor(dlg.shown);
      dlg.shown = Math.min(line.length, dlg.shown + dt * 45);
      if (Math.floor(dlg.shown) !== before && before % 3 === 0) blip(380 + Math.random() * 60, 0.02, 'square', 0.015);
    }
    elText.textContent = line.slice(0, Math.floor(dlg.shown));
    var last = dlg.i === dlg.lines.length - 1;
    if (lineDone() && last && dlg.opt.choices && !dlg.choosing) showChoices();
    elNext.style.visibility = lineDone() && !(last && dlg.opt.choices) ? 'visible' : 'hidden';
  }
  elDialog.addEventListener('click', function () { advance(); });

  // ------------------------------------------------------------------
  // events in the world
  // ------------------------------------------------------------------
  var cooldown = 0, shake = 0, popups = [];
  function give(kind, label) {
    st.items[kind] = kind === 'can' ? st.items.can : 1;
    if (kind === 'team') st.items.team = 15;
    popups.push({ text: '+ ' + label, x: player.x, y: player.y - 22, t: 0 });
    tune([784, 988, 1175]);
    renderItems();
  }
  // (there used to be gates. Now finishing an area just throws confetti.)
  function openGate(i) {
    if (gates[i].open) return;
    gates[i].open = true;
    gates[i].t = 0;
    var cols = ['#f7d51d', '#e76e55', '#5fd4ff', '#92cc41'];
    for (var k = 0; k < 4; k++) dust(player.x, player.y - 12, cols[k], 6);
    tune([523, 784, 1047]);
    window.dispatchEvent(new CustomEvent('pixel-coin'));
    renderHint();
  }
  function dropFirewall() {
    st.fwDown = true;
    fw.t = 0;
    for (var y = 3; y <= 9; y++) dust(FIREWALL * T + 8, y * T + 8, '#ff3b3b', 5);
    blip(900, 0.5, 'sawtooth', 0.04, 100);
    window.dispatchEvent(new CustomEvent('pixel-coin'));
    renderHint();
  }
  function spawnTeam() {
    var shirts = ['#209cee', '#92cc41', '#f7d51d', '#e76e55', '#7b5ea7', '#2a9d8f', '#f08a24'];
    var skins = ['#b97a52', '#d9a77c', '#8d5a3b', '#e0b08a', '#c68863'];
    var hairs = ['#151515', '#3b2416', '#5a3a22', '#1d1d1d', '#c9a24a'];
    for (var i = 0; i < 15; i++) {
      followers.push({ look: { hair: hairs[i % hairs.length], skin: skins[(i * 3) % skins.length], shirt: shirts[i % shirts.length], pants: '#2b3a55', long: i % 3 === 1 } });
      dust(player.x + (Math.random() - 0.5) * 30, player.y, shirts[i % shirts.length], 2);
    }
  }
  function finale() {
    if (st.done) return say('EDGE AI TREE', ['It hums quietly. Models in, answers out, over shared memory.']);
    say('EDGE AI TREE', [
      'The Edge AI Service Layer hums. Vehicle apps ask, on-device models answer, over iceoryx2 shared memory.',
      'Deadlines. Heartbeats. Reconnects. Exactly-once results. You designed every one of them.',
      'Your team writes and tests modules with an agentic AI workflow now. The prompts come from your architecture.',
      '▶ YOU ARE HERE.'
    ], { done: function () {
      st.done = true;
      window.dispatchEvent(new CustomEvent('pixel-coin'));
      tune([523, 659, 784, 1047, 784, 1047, 1319], 110);
      fireworks = 4;
      setTimeout(function () { elEnd.hidden = false; }, 1600);
    } });
  }

  // ------------------------------------------------------------------
  // HUD
  // ------------------------------------------------------------------
  function renderItems() {
    elItems.innerHTML = '';
    [['iron', 'Soldering iron'], ['pi', 'Raspberry Pi'], ['can', 'CAN frames'], ['scroll', 'Grammar scroll'], ['team', 'Your team'], ['shield', 'SecOC pass']].forEach(function (it) {
      var have = st.items[it[0]];
      var slot = document.createElement('span');
      slot.className = 'v-slot' + (have ? '' : ' empty');
      slot.title = it[1];
      var c = document.createElement('canvas');
      var rows = ICONS[it[0]];
      c.width = rows[0].length * 2; c.height = rows.length * 2;
      if (have) drawMap(c.getContext('2d'), rows, 0, 0, 2);
      slot.appendChild(c);
      if (it[0] === 'can' && have) { var n = document.createElement('b'); n.textContent = have; slot.appendChild(n); }
      if (it[0] === 'team' && have) { var n2 = document.createElement('b'); n2.textContent = '15'; slot.appendChild(n2); }
      elItems.appendChild(slot);
    });
  }
  // the hint follows whichever area you're standing in; nothing is required
  function hintText() {
    if (st.done) return 'You reached the present. Thanks for playing!';
    var i = st.area < 0 ? 0 : st.area;
    var next = 'Poke at things with E, or keep walking east';
    if (i === 0) return st.items.iron ? next : 'Say hi to the Professor (press E)';
    if (i === 1) return gates[1].open ? next : (st.items.pi ? 'Bring the Pi back to the Cyrrup lead' : (st.talked.cyr ? 'Find the sparkling Raspberry Pi' : 'Say hi to the Cyrrup lead'));
    if (i === 2) return gates[2].open ? next : (st.items.can >= 3 ? 'Give the CAN frames back' : (st.talked.kpit ? 'Catch the CAN frames (' + st.items.can + '/3)' : 'Talk to the diagnostics engineer'));
    if (i === 3) return gates[3].open ? next : 'The rule-checker bot needs advice';
    if (i === 4) return gates[4].open ? next : 'Your old manager wants a word';
    return st.fwDown ? 'Touch the Edge AI tree' : 'Answer the SecOC guard, or just walk through';
  }
  function renderHint() { elHint.textContent = '▸ ' + hintText(); }
  var bannerTimer;
  function enterArea(a) {
    st.area = a.i;
    renderHint();
    elSeason.textContent = a.pal.label + ' · ' + a.when;
    elBanner.innerHTML = '<b>' + a.pal.label + ' · ' + a.when + '</b><span>' + a.name + ' — ' + a.role + '</span>';
    elBanner.classList.remove('show'); void elBanner.offsetWidth; elBanner.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { elBanner.classList.remove('show'); }, 2600);
  }

  // ------------------------------------------------------------------
  // movement
  // ------------------------------------------------------------------
  function blockedTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= W || ty >= H) return true;
    if (solid[ty][tx]) return true;
    for (var n = 0; n < NPCS.length; n++) if (NPCS[n].x === tx && NPCS[n].y === ty) return true;
    return false;
  }
  function blocked(x, y) {
    var pts = [[x - 4, y - 3], [x + 4, y - 3], [x - 4, y], [x + 4, y]];
    for (var i = 0; i < pts.length; i++) if (blockedTile(Math.floor(pts[i][0] / T), Math.floor(pts[i][1] / T))) return true;
    return false;
  }

  // when walking straight into a corner, nudge sideways toward the nearest gap
  var lastZap = -9;
  function slide(axis, target, step) {
    for (var k = 1; k <= 7; k++) {
      for (var sgn = -1; sgn <= 1; sgn += 2) {
        if (axis === 'y' && !blocked(target, player.y + sgn * k)) { player.y += sgn * Math.min(step, k); return; }
        if (axis === 'x' && !blocked(player.x + sgn * k, target)) { player.x += sgn * Math.min(step, k); return; }
      }
    }
  }

  function update(dt) {
    var t = now;
    cooldown = Math.max(0, cooldown - dt);
    shake = Math.max(0, shake - dt);
    dialogTick(dt);

    var dx = 0, dy = 0;
    if (!dlg.open && running()) {
      if (keys.left) dx -= 1;
      if (keys.right) dx += 1;
      if (keys.up) dy -= 1;
      if (keys.down) dy += 1;
    }
    player.moving = !!(dx || dy);
    if (player.moving) {
      if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
      var sp = 92;
      if (Math.abs(dx) > Math.abs(dy)) player.dir = dx < 0 ? 1 : 2; else player.dir = dy < 0 ? 3 : 0;
      var nx = player.x + dx * sp * dt, ny = player.y + dy * sp * dt;
      var px0 = player.x;
      if (!blocked(nx, player.y)) player.x = nx; else if (!dy) slide('y', nx, sp * dt);
      if (!blocked(player.x, ny)) player.y = ny; else if (!dx) slide('x', ny, sp * dt);
      // the firewall doesn't stop you, but it does notice you
      var fx0 = FIREWALL * T + 8;
      if (!st.fwDown && (px0 - fx0) * (player.x - fx0) < 0 && now - lastZap > 1.2) {
        lastZap = now;
        for (var z = 0; z < 3; z++) dust(fx0, player.y - 8, '#ff3b3b', 5);
        popups.push({ text: 'BZZT! IdsM logged that.', x: player.x, y: player.y - 24, t: 0 });
        shake = 0.25;
        blip(180, 0.2, 'sawtooth', 0.05, 90);
      }
      player.anim += dt;
      player.step = Math.floor(player.anim * 8) % 4 === 1 ? 1 : (Math.floor(player.anim * 8) % 4 === 3 ? 2 : 0);
      trail.push({ x: player.x, y: player.y, dir: player.dir });
      if (trail.length > 200) trail.shift();
      if (Math.random() < 0.15) dust(player.x, player.y, 'rgba(0,0,0,.15)', 1);
    } else {
      player.step = 0;
    }

    var a = areaAt(Math.floor(player.x / T));
    if (started && a.i !== st.area) enterArea(a);

    // pickups
    items.forEach(function (it, k) {
      if (it.got) return;
      if (it.kind === 'can') { it.ox = Math.cos(t * 1.3 + it.drift) * 6; it.oy = Math.sin(t * 2 + it.drift) * 3; } else { it.ox = 0; it.oy = 0; }
      var ix = it.x + it.ox, iy = it.y + it.oy;
      if (Math.abs(ix - player.x) < 11 && Math.abs(iy - (player.y - 6)) < 13) {
        it.got = true;
        dust(ix, iy, '#f7d51d', 10);
        if (it.kind === 'pi') give('pi', 'RASPBERRY PI');
        if (it.kind === 'can') { st.items.can++; give('can', 'CAN FRAME ' + st.items.can + '/3'); }
        renderHint();
      }
    });

    // critters
    critters.forEach(function (c) {
      if (c.kind !== 'crab') return;
      c.x += c.vx * dt;
      if (c.x < c.minX || c.x > c.maxX) c.vx *= -1;
    });

    // followers walk in the player's footsteps
    followers.forEach(function (f, i) {
      var p = trail[trail.length - 1 - (i + 1) * 6] || trail[0] || player;
      f.x = p.x; f.y = p.y; f.dir = p.dir;
    });

    gates.forEach(function (g) { if (g.open) g.t += dt; });
    if (st.fwDown) fw.t += dt;

    // camera
    var target = player.x - VW * T / 2;
    camX = Math.max(0, Math.min(W * T - VW * T, target));

    weather(dt, t);
    if (fireworks > 0 && Math.random() < dt * 3) { fireworks -= dt * 1.2; boom(); }
    particles = particles.filter(function (p) {
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.g) p.vy += p.g * dt;
      if (p.sway) p.x += Math.sin(t * 3 + p.seed) * p.sway * dt;
      return p.life > 0;
    });
    popups = popups.filter(function (p) { p.t += dt; return p.t < 1.4; });
  }

  // ------------------------------------------------------------------
  // particles
  // ------------------------------------------------------------------
  var fireworks = 0;
  function dust(x, y, col, n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 40, g: 90, life: 0.5 + Math.random() * 0.4, col: col, s: 2 });
  }
  function boom() {
    var x = camX + 40 + Math.random() * (VW * T - 80), y = 20 + Math.random() * 70;
    var cols = ['#f7d51d', '#e76e55', '#5fd4ff', '#92cc41', '#ffffff', '#f6a8c8'];
    var col = cols[Math.floor(Math.random() * cols.length)];
    for (var i = 0; i < 26; i++) {
      var ang = i / 26 * Math.PI * 2, sp = 40 + Math.random() * 30;
      particles.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 30, life: 1 + Math.random() * 0.5, col: col, s: 2 });
    }
    blip(200 + Math.random() * 200, 0.3, 'triangle', 0.04, 60);
  }
  var weatherAcc = 0;
  function weather(dt, t) {
    if (reduce) return;
    var a = areaAt(Math.floor((camX + VW * T / 2) / T));
    weatherAcc += dt;
    var rate = { spring: 0.12, summer: 0.25, autumn: 0.1, winter: 0.04 }[a.season];
    while (weatherAcc > rate) {
      weatherAcc -= rate;
      var x = camX + Math.random() * (VW * T + 60) - 30;
      if (a.season === 'spring') particles.push({ x: x, y: -4, vx: 10 + Math.random() * 8, vy: 14 + Math.random() * 6, sway: 14, seed: Math.random() * 9, life: 14, col: Math.random() < 0.7 ? '#f6a8c8' : '#fff0f6', s: 2 });
      if (a.season === 'summer') particles.push({ x: x, y: 40 + Math.random() * 150, vx: 0, vy: -3, sway: 8, seed: Math.random() * 9, life: 3 + Math.random() * 2, col: a.i === 5 ? '#5fd4ff' : '#fff3a3', s: 1, blink: true });
      if (a.season === 'autumn') particles.push({ x: x, y: -4, vx: -6 + Math.random() * 12, vy: 16 + Math.random() * 8, sway: 20, seed: Math.random() * 9, life: 14, col: ['#e07b39', '#c4462f', '#f0a33c'][Math.floor(Math.random() * 3)], s: 2, leaf: true });
      if (a.season === 'winter') particles.push({ x: x, y: -4, vx: -3, vy: 12 + Math.random() * 10, sway: 10, seed: Math.random() * 9, life: 18, col: '#ffffff', s: Math.random() < 0.3 ? 2 : 1 });
    }
    // ZF chimney smoke
    var z = AREAS[3].b;
    if (Math.random() < dt * 4) particles.push({ x: (z.x + z.w) * T - 9, y: z.y * T - 13, vx: 4, vy: -10, sway: 6, seed: Math.random() * 9, life: 2.5, col: 'rgba(160,168,176,.8)', s: 3 });
  }

  // ------------------------------------------------------------------
  // rendering
  // ------------------------------------------------------------------

  // ------------------------------------------------------------------
  // the moving bits of each area's props
  // ------------------------------------------------------------------
  function lerp(a, b, k) { return a + (b - a) * k; }
  function drawLive(t) {
    var X, Y, k, q, i;
    var step = function (rate) { return Math.floor(t * rate); };

    // LNMIIT arcade: invaders shuffle, a ship shoots
    X = 13 * T; Y = 7 * T;
    var sh = step(2) % 2;
    for (i = 0; i < 3; i++) Q(X + 4 + i * 3 + sh, Y - 3, 2, 1, i === 1 ? '#e76e55' : '#92cc41');
    Q(X + 5 + sh, Y - 1, 2, 1, '#92cc41'); Q(X + 9 + sh, Y - 1, 2, 1, '#92cc41');
    q = (t * 1.5) % 1;
    Q(X + 8, Y + 3 - q * 6, 1, 1, '#f7d51d');
    Q(X + 7, Y + 3, 3, 1, '#5fd4ff');
    // soldering sparks
    X = 10 * T; Y = 6 * T;
    if (step(8) % 5 === 0) { Q(X + 30, Y + 3, 1, 1, '#f7d51d'); Q(X + 31, Y + 2, 1, 1, '#ffffff'); Q(X + 29, Y + 2, 1, 1, '#f08a24'); }
    if (step(3) % 4 === 1) Q(X + 29, Y - 1 - (t * 4) % 3, 1, 1, 'rgba(200,200,200,.7)');

    // Cyrrup: data packets from the test car up to a little cloud
    var cx = 26 * T + Math.round(Math.sin(t * 0.6) * 3), cy = 2 * T - 2;
    Q(cx + 2, cy + 18, 24, 2, 'rgba(0,0,0,.08)');
    Q(cx, cy + 5, 28, 7, '#ffffff'); Q(cx + 4, cy + 1, 10, 5, '#ffffff'); Q(cx + 13, cy, 10, 6, '#ffffff'); Q(cx + 2, cy + 11, 24, 1, '#d7e3ea');
    for (k = 0; k < 3; k++) {
      q = (t * 0.5 + k / 3) % 1;
      var px = lerp(25 * T + 20, cx + 14, q), py = lerp(6 * T + 2, cy + 10, q);
      Q(Math.round(px / 2) * 2, Math.round(py / 2) * 2, 3, 3, k === 1 ? '#5fd4ff' : '#f7d51d');
    }
    // fuel pump light and rack LEDs
    Q(28 * T + 6, 7 * T - 7, 4, 2, step(2) % 2 ? '#92cc41' : '#2b7a3a');
    for (i = 0; i < 4; i++) {
      Q(30 * T + 10, 5 * T - 4 + i * 5, 2, 1, (step(5) + i * 3) % 4 ? '#92cc41' : '#1d3a1d');
      Q(30 * T + 4, 5 * T - 4 + i * 5, 4, 1, (step(3) + i) % 3 ? '#5fd4ff' : '#24405a');
    }

    // KPIT: CAN frames travelling along the bus
    for (k = 0; k < 4; k++) {
      q = (t * 0.22 + k / 4) % 1;
      X = Math.round((35 * T + q * 11 * T) / 2) * 2;
      Q(X - 1, 10 * T + 9, 6, 6, '#212529'); Q(X, 10 * T + 10, 4, 4, k % 2 ? '#ffffff' : '#f7d51d');
    }
    [35, 40, 45].forEach(function (ex, n) { Q(ex * T + 11, 10 * T + 5, 2, 1, (step(4) + n) % 3 ? '#92cc41' : '#e76e55'); });
    // diag tester: scrolling bars
    X = 43 * T; Y = 6 * T;
    for (i = 0; i < 4; i++) { var bw = 2 + Math.floor((Math.sin(t * 3 + i * 1.7) + 1) * 5); Q(X + 2, Y - 3 + i * 2, bw, 1, i === 0 ? '#f7d51d' : '#92cc41'); }
    // CI pipeline: build, test, deploy light up in turn
    var stage = step(1.4) % 5;
    [4, 24, 44].forEach(function (bx, n) {
      var col = n < stage ? '#92cc41' : (n === stage ? (step(6) % 2 ? '#f7d51d' : '#a08a12') : '#495057');
      Q(42 * T + bx + 5, 2 * T + 4, 6, 5, col);
    });

    // ZF: ARXML boxes ride the belt into the checker
    X = 52 * T; Y = 10 * T;
    var off = Math.floor(t * 16) % 8;
    for (i = -off; i < 7 * T; i += 8) if (i >= 0) Q(X + i, Y + 6, 3, 1, '#6c757d');
    for (k = 0; k < 3; k++) {
      q = (t * 0.14 + k / 3) % 1;
      var bx2 = Math.round((X + q * (7 * T - 4)) / 2) * 2;
      Q(bx2, Y - 1, 11, 8, '#ffffff'); Q(bx2, Y - 1, 11, 1, '#cbd8e1');
      Q(bx2 + 2, Y + 1, 7, 1, '#9aa3ab'); Q(bx2 + 2, Y + 3, 5, 1, '#9aa3ab');
      c2('<>', bx2 + 1, Y - 1);
    }
    var pass = step(1.2) % 3 !== 2;
    X = 59 * T; Y = 10 * T;
    if (pass) { Q(X + 6, Y - 1, 1, 1, '#92cc41'); Q(X + 7, Y, 1, 1, '#92cc41'); Q(X + 8, Y - 1, 1, 1, '#92cc41'); Q(X + 9, Y - 2, 1, 1, '#92cc41'); Q(X + 10, Y - 3, 1, 1, '#92cc41'); }
    else { for (i = 0; i < 4; i++) { Q(X + 6 + i, Y - 3 + i, 1, 1, '#e76e55'); Q(X + 9 - i, Y - 3 + i, 1, 1, '#e76e55'); } }
    // the ice AST glints
    if (step(2) % 3 === 0) Q(58 * T + 16 + (step(2) % 2) * 8, 5 * T + 2, 1, 1, '#ffffff');

    // KPIT round two: a letter flies Sender -> Receiver
    q = (t * 0.35) % 1;
    var ex2 = lerp(73 * T + 8, 78 * T + 8, q), ey = 4 * T - 6 - Math.sin(q * Math.PI) * 22;
    Q(Math.round(ex2) - 3, Math.round(ey), 7, 5, '#ffffff'); Q(Math.round(ex2) - 3, Math.round(ey), 7, 1, '#212529');
    Q(Math.round(ex2), Math.round(ey) + 2, 1, 1, '#e76e55');
    // the missing plugin pops up and snaps back in
    var lift = [0, -3, -6, -3][step(2) % 4];
    X = 66 * T + 2 * T; Y = 10 * T;
    Q(X + 1, Y + 3 + lift, 14, 12, '#e76e55'); Q(X + 1, Y + 3 + lift, 14, 2, 'rgba(255,255,255,.35)'); Q(X + 15, Y + 7 + lift, 2, 4, '#e76e55');

    // Qorix: pulses in the shared-memory pipe, IDS sensors sweep
    for (k = 0; k < 3; k++) { q = (t * 0.45 + k / 3) % 1; Q(Math.round((89 * T + q * 7 * T) / 2) * 2, 4 * T + 7, 5, 3, '#5fd4ff'); }
    [90, 94].forEach(function (ix, n) {
      var sw = Math.sin(t * 1.5 + n * 2);
      for (i = 1; i < 6; i++) Q(ix * T + 12 + i * 3, 10 * T - 4 + Math.round(sw * i * 1.4), 1, 1, 'rgba(231,110,85,' + (0.8 - i * 0.12) + ')');
    });
  }
  function c2() { /* tiny tag on the ARXML boxes, drawn as two pixels */
    var x = arguments[1], y = arguments[2];
    Q(x + 8, y + 5, 1, 1, '#3d5a80');
  }

  // little AI helper drones that buzz around the Edge AI tree
  function drawDrones(t) {
    var cx = (TREE.x + 1) * T, cy = TREE.y * T - 6;
    for (var k = 0; k < 2; k++) {
      var a = t * 1.1 + k * Math.PI;
      var x = Math.round(cx + Math.cos(a) * 34), y = Math.round(cy + Math.sin(a * 2) * 6 - k * 6);
      Q(x - 1, y + 18, 6, 1, 'rgba(0,0,0,.15)');
      Q(x, y, 5, 3, '#9aa3ab'); Q(x + 1, y + 1, 3, 1, '#5fd4ff');
      var r = Math.floor(t * 12) % 2;
      Q(x - 2 + r, y - 1, 3, 1, '#495057'); Q(x + 4 - r, y - 1, 3, 1, '#495057');
      if (Math.floor(t * 2 + k) % 3 === 0) { Q(x + 7, y - 4, 1, 1, '#92cc41'); Q(x + 8, y - 3, 1, 1, '#92cc41'); Q(x + 9, y - 5, 1, 1, '#92cc41'); Q(x + 10, y - 6, 1, 1, '#92cc41'); }
    }
  }

  var camX = 0, now = 0;
  function Q(x, y, w, h, col) {   // dynamic draw in world units
    ctx.fillStyle = col;
    ctx.fillRect(Math.round((x - camX) * S), Math.round(y * S), Math.round(w * S), Math.round(h * S));
  }

  function draw() {
    var t = now;
    var ox = shake > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
    ctx.setTransform(1, 0, 0, 1, ox, 0);
    var cx = Math.round(camX);
    camX = cx;
    ctx.drawImage(mapCv, cx * S, 0, VW * T * S, VH * T * S, 0, 0, VW * T * S, VH * T * S);

    // water sparkle
    var blink = Math.floor(t * 2) % 2;
    for (var y = 3; y <= 5; y++) for (var x = 10; x <= 13; x++) if ((x + y + blink) % 3 === 0) Q(x * T + 5 + (y % 2) * 4, y * T + 6, 2, 1, '#ffffff');

    // Qorix neon + window glow
    var qb = AREAS[5].b;
    Q(qb.x * T - 1, qb.y * T + 8, qb.w * T + 2, 2, Math.floor(t * 1.5) % 2 ? '#f7d51d' : '#5fd4ff');

    drawLive(t);

    // firewall
    var fx = FIREWALL * T;
    [2, 10].forEach(function (row) {
      Q(fx + 4, row * T + 2, 8, 13, '#495057'); Q(fx + 5, row * T + 3, 6, 2, st.fwDown ? '#92cc41' : (blink ? '#ff3b3b' : '#a32020'));
    });
    if (!st.fwDown || fw.t < 0.6) {
      var alpha = st.fwDown ? (Math.floor(fw.t * 10) % 2 ? 0.2 : 0.7) : (0.65 + 0.35 * (Math.floor(t * 12) % 2));
      ctx.globalAlpha = alpha;
      Q(fx + 6, 3 * T, 1, 7 * T, '#ff3b3b'); Q(fx + 9, 3 * T, 1, 7 * T, '#ff3b3b');
      Q(fx + 7, 3 * T, 2, 7 * T, '#ffb3b3');
      var scan = 3 * T + ((t * 60) % (7 * T));
      Q(fx + 4, scan, 8, 1, '#ffffff');
      ctx.globalAlpha = 1;
    }

    // Edge AI tree
    var TX = TREE.x * T, TY = TREE.y * T;
    var pulse = Math.floor(t * 3) % 3;
    // a stepped, roughly round glow: three overlapping bars instead of a box
    ctx.globalAlpha = 0.14 + pulse * 0.05;
    var gr = 22 + pulse * 3, gcx = TX + 16, gcy = TY + 4;
    Q(gcx - gr, gcy - gr * 0.55, gr * 2, gr * 1.1, '#5fd4ff');
    Q(gcx - gr * 0.8, gcy - gr * 0.8, gr * 1.6, gr * 1.6, '#5fd4ff');
    Q(gcx - gr * 0.55, gcy - gr, gr * 1.1, gr * 2, '#5fd4ff');
    ctx.globalAlpha = 1;
    Q(TX + 13, TY + 14, 6, 18, '#b0b8c0'); Q(TX + 13, TY + 14, 2, 18, '#e3e7ea');
    Q(TX + 9, TY + 30, 14, 2, '#8d949b');
    Q(TX + 2, TY - 8, 28, 20, '#2b9fd9'); Q(TX - 2, TY - 2, 36, 12, '#2b9fd9'); Q(TX + 6, TY - 12, 20, 4, '#2b9fd9');
    Q(TX + 6, TY - 6, 8, 5, '#5fd4ff'); Q(TX + 2, TY, 4, 3, '#5fd4ff'); Q(TX + 22, TY - 4, 5, 3, '#5fd4ff');
    for (var k = 0; k < 7; k++) {
      var on = (k + Math.floor(t * 4)) % 3 === 0;
      Q(TX + 3 + (k * 11) % 28, TY - 8 + (k * 7) % 18, 2, 2, on ? '#ffffff' : '#9ae6ff');
    }

    // items
    items.forEach(function (it) {
      if (it.got) return;
      var ix = it.x + (it.ox || 0), iy = it.y + (it.oy || 0);
      var rows = ICONS[it.kind];
      var bob = Math.floor(t * 3) % 2;
      Q(ix - 5, iy + 6, 10, 2, 'rgba(0,0,0,.15)');
      drawMap(ctx, rows, (ix - rows[0].length / 2 - camX) * S, (iy - rows.length / 2 - bob) * S, S);
      if (Math.floor(t * 4 + it.x) % 4 === 0) { Q(ix + 6, iy - 8, 1, 3, '#ffffff'); Q(ix + 5, iy - 7, 3, 1, '#ffffff'); }
    });

    // entities, sorted by feet y
    var ents = [];
    NPCS.forEach(function (n) {
      var fx2 = n.x * T + 8, fy = n.y * T + 15;
      var d = 0;
      var near = Math.abs(player.x - fx2) < 40 && Math.abs(player.y - fy) < 40;
      if (near) d = Math.abs(player.x - fx2) > Math.abs(player.y - fy) ? (player.x < fx2 ? 1 : 2) : (player.y < fy ? 3 : 0);
      ents.push({ y: fy, f: function () { drawPerson(ctx, (fx2 - 6 - camX) * S, (fy - 16 - (Math.floor(t * 2 + n.x) % 2)) * S, S, d, 0, n.look); } });
    });
    followers.forEach(function (f, i) {
      ents.push({ y: f.y - 0.1, f: function () {
        var p = 2, st2 = player.moving ? (Math.floor(now * 8 + i) % 2 ? 1 : 2) : 0;
        drawPerson(ctx, (f.x - 4 - camX) * S, (f.y - 11) * S, p, f.dir, st2, f.look);
      } });
    });
    critters.forEach(function (c) {
      ents.push({ y: c.y, f: function () {
        if (c.kind === 'cat') {
          Q(c.x - 6, c.y - 6, 12, 6, '#f08a24'); Q(c.x - 6, c.y - 8, 4, 3, '#f08a24'); Q(c.x - 6, c.y - 9, 1, 1, '#f08a24'); Q(c.x - 3, c.y - 9, 1, 1, '#f08a24');
          Q(c.x - 1, c.y - 4, 6, 1, '#c96a18'); Q(c.x + 5, c.y - 3, 3, 2, '#f08a24'); Q(c.x - 5, c.y - 7, 1, 1, '#212529');
          var zz = Math.floor(now * 1.5) % 3;
          ctx.font = (5 * S) + 'px "Press Start 2P", monospace'; ctx.fillStyle = '#212529';
          ctx.fillText('z', Math.round((c.x - 2 + zz * 2 - camX) * S), Math.round((c.y - 14 - zz * 3) * S));
        } else {
          drawMap(ctx, Math.floor(now * 6) % 2 ? ICONS.crab : ICONS.crab2, (c.x - camX) * S, (c.y - 10) * S, S * 0.67);
        }
      } });
    });
    ents.push({ y: 10 * T + 15, f: function () {
      // e-Yantra warehouse robot shuttling a box between the shelves
      var q = (Math.sin(t * 0.7) + 1) / 2, bx = Math.round(lerp(4 * T + 2, 11 * T, q)), by = 10 * T;
      var carrying = Math.cos(t * 0.7) > 0;
      Q(bx + 1, by + 14, 13, 2, 'rgba(0,0,0,.18)');
      Q(bx + 1, by + 6, 13, 8, '#f7d51d'); Q(bx + 1, by + 6, 13, 2, '#fff07a');
      Q(bx + 3, by + 8, 3, 2, '#212529'); Q(bx + 9, by + 8, 3, 2, '#212529');
      Q(bx + 2, by + 13, 3, 3, '#212529'); Q(bx + 10, by + 13, 3, 3, '#212529');
      Q(bx + 7, by + 2, 1, 4, '#495057'); Q(bx + 6, by + 1, 3, 1, Math.floor(t * 4) % 2 ? '#e76e55' : '#7a2e22');
      if (carrying) { Q(bx + 3, by + 1, 9, 5, '#c9a26b'); Q(bx + 7, by + 1, 1, 5, '#a9824f'); }
    } });
    ents.push({ y: player.y, f: function () { drawPerson(ctx, (player.x - 6 - camX) * S, (player.y - 16) * S, S, player.dir, player.step, LOOKS.me); } });
    ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.f(); });

    drawDrones(t);

    // particles
    particles.forEach(function (p) {
      if (p.blink && Math.floor((now + p.seed) * 4) % 2) return;
      Q(p.x, p.y, p.leaf ? p.s + 1 : p.s, p.s, p.col);
    });

    // interaction bubble
    var tgt = nearest();
    if (tgt && !dlg.open && running()) {
      var bx = tgt.x - 5, by = tgt.y - 34 - (Math.floor(now * 3) % 2);
      Q(bx, by, 11, 11, '#212529'); Q(bx + 1, by + 1, 9, 9, '#ffffff');
      Q(bx + 4, by + 11, 3, 2, '#212529');
      if (tgt.isNew) { Q(bx + 5, by + 2, 1, 5, '#e76e55'); Q(bx + 5, by + 8, 1, 1, '#e76e55'); }
      else { ctx.font = (6 * S) + 'px "Press Start 2P", monospace'; ctx.fillStyle = '#212529'; ctx.fillText('E', Math.round((bx + 2.5 - camX) * S), Math.round((by + 2.5) * S)); }
    }
    // "!" over NPCs with something new, even from afar
    NPCS.forEach(function (n) {
      if (!n.isNew() || (tgt && tgt.npc === n)) return;
      var bx = n.x * T + 6, by = n.y * T - 22 - (Math.floor(now * 3) % 2);
      Q(bx, by, 3, 7, '#e76e55'); Q(bx, by + 8, 3, 3, '#e76e55');
    });

    // floating pickup text
    ctx.font = (6 * S) + 'px "Press Start 2P", monospace';
    popups.forEach(function (p) {
      var yy = p.y - p.t * 14;
      ctx.fillStyle = '#212529';
      ctx.fillText(p.text, Math.round((p.x - 30 - camX) * S + 3), Math.round(yy * S + 3));
      ctx.fillStyle = '#f7d51d';
      ctx.fillText(p.text, Math.round((p.x - 30 - camX) * S), Math.round(yy * S));
    });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function nearest() {
    var best = null, bd = 26;
    interactables().forEach(function (it) {
      var d = Math.hypot(it.x - player.x, it.y - (player.y - 4));
      if (d < bd) { bd = d; best = it; }
    });
    return best;
  }
  function interact() {
    if (dlg.open) return advance();
    if (cooldown > 0 || !running()) return;
    var it = nearest();
    if (!it) return;
    if (it.npc) {
      var n = it.npc;
      player.dir = Math.abs(player.x - it.x) > Math.abs(player.y - it.y) ? (player.x < it.x ? 2 : 1) : (player.y < it.y ? 0 : 3);
      n.talk();
    } else it.talk();
  }

  // ------------------------------------------------------------------
  // loop, start / pause
  // ------------------------------------------------------------------
  var started = false, paused = false, visible = false, last = 0, raf = 0;
  function running() { return started && !paused; }
  function loop(ts) {
    raf = 0;
    var dt = Math.min(0.05, (ts - last) / 1000 || 0);
    last = ts;
    now += dt;
    update(dt);
    draw();
    if (visible) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  function pause() {
    if (!started || paused) return;
    paused = true;
    keys = {};
    elPause.hidden = false;
  }
  function resume() {
    if (!started) return;
    paused = false;
    elPause.hidden = true;
    root.focus({ preventScroll: true });
  }
  $('v-play').addEventListener('click', function () {
    started = true;
    paused = false;
    elStart.hidden = true;
    root.focus({ preventScroll: true });
    renderHint();
    enterArea(AREAS[0]);
    blip(523, 0.08); setTimeout(function () { blip(784, 0.12); }, 90);
  });
  elPause.addEventListener('click', resume);
  $('v-again').addEventListener('click', function () { reset(); elEnd.hidden = true; enterArea(AREAS[0]); renderHint(); root.focus({ preventScroll: true }); });
  $('v-wander').addEventListener('click', function () { elEnd.hidden = true; root.focus({ preventScroll: true }); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (!visible || es[0].intersectionRatio < 0.35) pause();
      kick();
    }, { threshold: [0, 0.35] }).observe(root);
  } else { visible = true; kick(); }
  window.addEventListener('blur', pause);

  // ------------------------------------------------------------------
  // input
  // ------------------------------------------------------------------
  var KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
  document.addEventListener('keydown', function (e) {
    if (!running()) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (dlg.open && dlg.choosing) {
      if (e.key === 'ArrowUp' || e.key === 'w') { dlg.choiceIdx = (dlg.choiceIdx + dlg.opt.choices.length - 1) % dlg.opt.choices.length; highlightChoice(); e.preventDefault(); return; }
      if (e.key === 'ArrowDown' || e.key === 's') { dlg.choiceIdx = (dlg.choiceIdx + 1) % dlg.opt.choices.length; highlightChoice(); e.preventDefault(); return; }
      if (/^[1-3]$/.test(e.key)) { pick(parseInt(e.key, 10) - 1); e.preventDefault(); return; }
    }
    if (KEYMAP[e.key]) { keys[KEYMAP[e.key]] = true; e.preventDefault(); return; }
    if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
      if (e.target && e.target.tagName === 'BUTTON' && !root.contains(e.target)) return;
      e.preventDefault();
      if (!e.repeat) interact();
      return;
    }
    if (e.key === 'Escape') { pause(); }
  });
  document.addEventListener('keyup', function (e) { if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = false; });

  // on-screen pad for touch
  Array.prototype.forEach.call(document.querySelectorAll('#v-pad [data-k]'), function (b) {
    var k = b.getAttribute('data-k');
    function on(e) { e.preventDefault(); if (!started) return; if (paused) resume(); if (k === 'act') interact(); else keys[k] = true; }
    function off(e) { e.preventDefault(); if (k !== 'act') keys[k] = false; }
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointerleave', off);
    b.addEventListener('pointercancel', off);
  });

  // read-only peek for debugging in the console: document.getElementById('valley')._peek()
  root._peek = function () { return { x: player.x, y: player.y, items: st.items, gates: gates.map(function (g) { return g.open; }), fw: st.fwDown, done: st.done, dialog: dlg.open, line: dlg.i, choosing: dlg.choosing, paused: paused, started: started }; };

  // ------------------------------------------------------------------
  // go
  // ------------------------------------------------------------------
  reset();
  var fontReady = document.fonts && document.fonts.load ? document.fonts.load((7 * S) + 'px "Press Start 2P"') : Promise.resolve();
  Promise.race([fontReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
    renderMap();
    kick();
  });
})();
