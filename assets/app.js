/* ============================================================
   短板测试 · 应用逻辑
   16 型 × 8 个短板 × 8 题 = 1024 题
   ============================================================ */
(function () {
  'use strict';

  var M = window.MBTI || {};
  var TYPES = M.types || {};
  var Q = M.Q || {};
  var SCREEN = M.screen || [];

  var ORDER = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP',
    'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];

  var GROUPS = {
    NT: { name: '分析家', color: '#8f7dff' },
    NF: { name: '外交家', color: '#3ddc97' },
    SJ: { name: '守护者', color: '#5aa9ff' },
    SP: { name: '探险家', color: '#ffb454' }
  };

  var OPTS = ['完全不像我', '不太像', '一半一半', '比较像', '非常像我'];

  var DIMS = [
    { k: 'EI', a: 'E', b: 'I' },
    { k: 'SN', a: 'S', b: 'N' },
    { k: 'TF', a: 'T', b: 'F' },
    { k: 'JP', a: 'J', b: 'P' }
  ];
  var TIE = { EI: 'I', SN: 'N', TF: 'F', JP: 'P' };

  var KEY = 'mbti.shortboard.v1';
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var resumeBtn = document.getElementById('btn-resume');

  /* ---------- 题序：同一类型每次一致，但组内打散 ----------
     目的：反向题不再固定出现在每组的第 7 题，避免答题者摸出规律。
     用类型名做种子，保证刷新/续答时题序完全一致（答案靠下标对应）。 */
  function mulberry(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) >>> 0;
      var t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seedOf(str) {
    var s = 2166136261;
    for (var i = 0; i < str.length; i++) {
      s ^= str.charCodeAt(i);
      s = Math.imul(s, 16777619);
    }
    return s >>> 0;
  }

  function shuffleWith(arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  var decks = {};
  function deckFor(code) {
    if (decks[code]) return decks[code];
    var src = (Q[code] || []).slice();
    var rnd = mulberry(seedOf(code));
    var out = [];
    for (var g = 0; g < 8; g++) {
      var block = src.slice(g * 8, g * 8 + 8);
      shuffleWith(block, rnd);
      out = out.concat(block);
    }
    decks[code] = out;
    return out;
  }

  var SCREEN_DECK = shuffleWith(SCREEN.slice(), mulberry(seedOf('screen')));

  var state = {
    view: 'home',
    type: null,
    answers: null,
    qi: 0,
    kind: null,
    result: null,
    sresult: null,
    bankType: 'INTJ',
    libType: 'INTJ',
    docCode: 'INTJ',
    docStage: 3
  };

  var lock = false;
  var saved = null;
  var resumeMode = 'quiz';

  /* ---------------- 工具 ---------------- */

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  /* 老引擎兜底：不用 Array.prototype.fill / Element.closest / classList.toggle(force) */
  function nullArray(n) {
    var a = new Array(n);
    for (var i = 0; i < n; i++) a[i] = null;
    return a;
  }

  function setCls(el, cls, on) {
    if (!el || !el.classList) return;
    if (on) el.classList.add(cls); else el.classList.remove(cls);
  }

  function upTo(el, attr) {
    while (el && el.nodeType === 1) {
      if (el.getAttribute && el.getAttribute(attr) !== null) return el;
      el = el.parentNode;
    }
    return null;
  }

  function upAnchor(el) {
    while (el && el.nodeType === 1) {
      if (el.tagName === 'A' && el.getAttribute && el.getAttribute('href')) return el;
      el = el.parentNode;
    }
    return null;
  }

  function bandOf(v) {
    if (v >= 65) return 'high';
    if (v >= 40) return 'mid';
    return 'low';
  }

  function bandText(v) {
    return v >= 65 ? '高' : v >= 40 ? '中' : '低';
  }

  function overallLabel(v) {
    if (v >= 70) return '漏点密集';
    if (v >= 50) return '有明显的坑';
    if (v >= 32) return '局部有坑';
    return '相当均衡';
  }

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  function storeSave(extra) {
    try {
      if (!state.type || state.kind !== 'quiz' || !state.answers) return;
      var payload = { type: state.type, answers: state.answers, updated: Date.now() };
      if (extra) { for (var k in extra) { if (extra.hasOwnProperty(k)) payload[k] = extra[k]; } }
      localStorage.setItem(KEY, JSON.stringify(payload));
    } catch (e) { /* file:// 下可能被禁用，忽略 */ }
  }

  function storeLoad() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.type || !TYPES[o.type] || !o.answers) return null;
      if (o.answers.length !== 64) return null;
      return o;
    } catch (e) { return null; }
  }

  function storeClear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  /* ---------------- 数据校验 ---------------- */

  function totalQuestions() {
    var n = 0;
    ORDER.forEach(function (c) { n += (Q[c] || []).length; });
    return n;
  }

  function validate() {
    var p = [];
    var n = 0;
    ORDER.forEach(function (c) {
      var t = TYPES[c];
      if (!t) { p.push(c + ' 缺少元数据'); return; }
      n++;
      if (!t.themes || t.themes.length !== 8) p.push(c + ' 短板维度不是 8 个');
      var qs = Q[c] || [];
      if (qs.length !== 64) p.push(c + ' 题目数为 ' + qs.length);
      if (t.themes && qs.length && qs.length !== t.themes.length * 8) p.push(c + ' 题组与维度不对齐');
    });
    if (n !== 16) p.push('类型数为 ' + n);
    if (SCREEN.length !== 24) p.push('筛查题为 ' + SCREEN.length);
    return p;
  }

  function mountIntegrity() {
    var bad = validate();
    if (bad.length) {
      if (window.console && console.warn) console.warn('[题库校验] ' + bad.join('；'));
    } else if (window.console && console.log) {
      console.log('[题库校验] 通过：16 型 × 64 题 = ' + totalQuestions() + ' 题');
    }
    var el = document.getElementById('integrity');
    if (!el) return;
    if (bad.length) {
      el.textContent = '题库校验失败：' + bad.join('；');
      el.style.color = '#ff6f6f';
    } else {
      el.textContent = '题库校验通过：16 型 × 8 个短板 × 8 题 = ' + totalQuestions() + ' 题 · 快速筛查 24 题';
    }
  }

  /* ---------------- 首页 ---------------- */

  function typeCard(code) {
    var t = TYPES[code];
    if (!t) return '';
    return '<button class="typecard g-' + t.group + '" data-act="open" data-type="' + code + '">' +
      '<span class="n">' + pad2(ORDER.indexOf(code) + 1) + '</span>' +
      '<div class="code">' + t.code + '</div>' +
      '<div class="name"><span class="dot"></span>' + t.name + ' · ' + GROUPS[t.group].name + '</div>' +
      '<div class="line">' + t.line + '</div>' +
      '</button>';
  }

  function viewHome() {
    return '' +
      '<section class="view home">' +
        '<div class="home-hero">' +
          '<span class="kicker">16 型人格 · 短剧版</span>' +
          '<h1><span class="h1-pre">重生之</span>我的短剧风格</h1>' +
          '<p class="home-sub">24 道题测出你在短剧里是谁，<br>再用 64 道题照出你会在哪一集翻车。</p>' +
          '<div class="home-cta">' +
            '<button class="btn primary big" data-act="screen">开始测试 <span class="arrow">→</span></button>' +
          '</div>' +
          '<div class="home-meta">24 题定人格 · 64 题照短板 · 约 8 分钟</div>' +
        '</div>' +
        '<div class="home-steps">' +
          '<div><b>01</b><span>先测你是哪一型</span></div>' +
          '<div><b>02</b><span>再答你的 64 道短板题</span></div>' +
          '<div><b>03</b><span>拿到短板报告与画像</span></div>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- 类型说明 ---------------- */

  function viewIntro() {
    var t = TYPES[state.type];
    if (!t) return viewHome();
    var chips = t.themes.map(function (th) {
      return '<span class="chip-t">' + th.t + '</span>';
    }).join('');

    return '' +
      '<section class="view intro">' +
        '<span class="kicker">你的短剧人格</span>' +
        '<div class="intro-hero">' +
          '<div class="intro-code">' + t.code + '</div>' +
          '<h1 class="intro-drama">《' + t.drama + '》</h1>' +
          '<div class="intro-name">' + t.name + ' · ' + t.en + '</div>' +
        '</div>' +
        '<p class="intro-blind">' + t.blind + '</p>' +
        '<div class="theme-chips">' + chips + '</div>' +
        '<div class="intro-actions">' +
          '<button class="btn primary big" data-act="start" data-type="' + t.code + '">继续 · 64 道短板题 <span class="arrow">→</span></button>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- 答题 ---------------- */

  function startQuiz(code) {
    state.type = code;
    state.kind = 'quiz';
    state.answers = nullArray(64);
    state.qi = 0;
    state.view = 'quiz';
    state.result = null;
    var s = storeLoad();
    if (s && s.type === code) storeClear();
  }

  function startScreen() {
    state.kind = 'screen';
    state.answers = nullArray(SCREEN.length);
    state.qi = 0;
    state.view = 'screen';
    state.sresult = null;
  }

  function viewRun() {
    var isQuiz = state.kind === 'quiz';
    var t = isQuiz ? TYPES[state.type] : null;
    var total = state.answers.length;

    return '' +
      '<section class="view quiz">' +
        '<div class="quiz-top">' +
          '<div class="quiz-meta">' +
            (isQuiz
              ? '<span class="chip">' + t.code + ' · ' + t.name + '</span>'
              : '<span class="chip muted">快速筛查</span>') +
            '<span id="qgroup">' + (isQuiz ? '第 1 / 8 组' : '凭第一反应作答') + '</span>' +
          '</div>' +
          '<div class="quiz-count"><b id="qidx">1</b> / ' + total + '</div>' +
        '</div>' +
        '<div class="bar"><i id="qbar"></i></div>' +
        '<div class="qcard">' +
          '<div class="qtheme" id="qchip">' + (isQuiz ? 'GROUP 01' : 'SCREENING') + '</div>' +
          '<p class="qtext" id="qtext" aria-live="polite"></p>' +
          '<div class="opts" id="qopts"></div>' +
          '<div class="quiz-foot">' +
            '<button class="backbtn" id="qback" data-act="prev">← 上一题</button>' +
            '<span class="hint kbdhint">键盘 <kbd>1</kbd>–<kbd>5</kbd> 选择 · <kbd>←</kbd> 回退</span>' +
            '<button class="backbtn" data-act="quit">退出</button>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function paintRun() {
    var isQuiz = state.kind === 'quiz';
    var i = state.qi;
    var total = state.answers.length;
    var qtext = document.getElementById('qtext');
    var qopts = document.getElementById('qopts');
    var qbar = document.getElementById('qbar');
    var qidx = document.getElementById('qidx');
    var qchip = document.getElementById('qchip');
    var qgroup = document.getElementById('qgroup');
    var qback = document.getElementById('qback');
    if (!qtext || !qopts) return;

    var raw, label, groupLabel;
    if (isQuiz) {
      raw = deckFor(state.type)[i];
      var ti = Math.floor(i / 8);
      label = 'GROUP ' + pad2(ti + 1);
      groupLabel = '第 ' + (ti + 1) + ' / 8 组';
    } else {
      raw = SCREEN_DECK[i].s;
      label = 'SCREENING';
      groupLabel = '凭第一反应作答';
    }

    var reversed = raw.charAt(0) === '!';
    qtext.textContent = reversed ? raw.slice(1) : raw;
    qchip.textContent = label;
    if (qgroup) qgroup.textContent = groupLabel;
    qidx.textContent = String(i + 1);
    qbar.style.width = ((i + 1) / total * 100) + '%';

    var html = '';
    for (var k = 0; k < OPTS.length; k++) {
      var on = state.answers[i] === k ? ' is-on' : '';
      html += '<button class="opt' + on + '" data-opt="' + k + '">' +
        '<span class="k">' + (k + 1) + '</span>' +
        '<span class="lab">' + OPTS[k] + '</span></button>';
    }
    qopts.innerHTML = html;
    if (qback) qback.disabled = i === 0;
  }

  function answer(v) {
    if (lock) return;
    if (state.view !== 'quiz' && state.view !== 'screen') return;
    state.answers[state.qi] = v;

    var opts = document.querySelectorAll('#qopts .opt');
    for (var i = 0; i < opts.length; i++) {
      setCls(opts[i], 'is-on', i === v);
    }
    if (state.kind === 'quiz') storeSave();

    lock = true;
    setTimeout(function () {
      lock = false;
      advance();
    }, 170);
  }

  function advance() {
    if (state.qi < state.answers.length - 1) {
      state.qi++;
      paintRun();
    } else {
      finish();
    }
  }

  function prev() {
    if (lock) return;
    if (state.qi > 0) {
      state.qi--;
      paintRun();
    }
  }

  function finish() {
    if (state.kind === 'screen') {
      finishScreen();
    } else {
      finishQuiz();
    }
  }

  /* ---------------- 计分 ---------------- */

  function computeShortboard() {
    var code = state.type;
    var t = TYPES[code];
    var qs = deckFor(code);

    var themes = t.themes.map(function (th, ti) {
      var raw = 0, max = 0;
      for (var i = ti * 8; i < ti * 8 + 8; i++) {
        var v = state.answers[i];
        if (v === null || v === undefined) v = 2;
        var rev = qs[i].charAt(0) === '!';
        raw += rev ? (4 - v) : v;
        max += 4;
      }
      var score = Math.round((raw / max) * 100);
      return { t: th.t, d: th.d, hi: th.hi, tip: th.tip, score: score, band: bandOf(score) };
    });

    var sum = 0;
    themes.forEach(function (x) { sum += x.score; });
    var overall = Math.round(sum / themes.length);

    return {
      code: code,
      name: t.name,
      en: t.en,
      group: t.group,
      overall: overall,
      label: overallLabel(overall),
      themes: themes,
      stage: M.stageFromScore ? M.stageFromScore(overall) : 3
    };
  }

  function finishQuiz() {
    var r = computeShortboard();
    state.result = r;
    state.libType = r.code;
    state.view = 'result';
    storeSave({ done: true, overall: r.overall, result: r });
    if (resumeBtn) resumeBtn.hidden = true;
    setHash('#/result');
    render();
  }

  function computeScreen() {
    var scores = {};
    DIMS.forEach(function (d) { scores[d.k] = { a: 0, b: 0 }; });
    SCREEN_DECK.forEach(function (item, i) {
      var v = state.answers[i];
      if (v === null || v === undefined) v = 2;
      var s = scores[item.d];
      if (!s) return;
      if (item.p === 'E' || item.p === 'S' || item.p === 'T' || item.p === 'J') s.a += v;
      else s.b += v;
    });

    var letters = '';
    var dims = DIMS.map(function (d) {
      var s = scores[d.k];
      var tot = s.a + s.b;
      var pctA = tot ? Math.round((s.a / tot) * 100) : 50;
      var letter;
      if (s.a > s.b) letter = d.a;
      else if (s.b > s.a) letter = d.b;
      else letter = TIE[d.k];
      letters += letter;
      return { k: d.k, a: d.a, b: d.b, pctA: pctA, letter: letter };
    });

    return { code: letters, dims: dims };
  }

  function finishScreen() {
    var r = computeScreen();
    state.sresult = r;
    state.view = 'sresult';
    setHash('#/sresult');
    render();
  }

  /* ---------------- 结果页 ---------------- */

  function resultCopy(r) {
    var t = TYPES[r.code];
    var lines = [];
    lines.push('【' + r.code + ' ' + t.name + ' · 短板报告】');
    lines.push('短板暴露度：' + r.overall + ' / 100（' + r.label + '）');
    lines.push('');
    var sorted = r.themes.slice().sort(function (a, b) { return b.score - a.score; });
    sorted.forEach(function (th, i) {
      lines.push((i + 1) + '. ' + th.t + ' ' + th.score + ' — ' + th.hi);
    });
    lines.push('');
    lines.push('—— MBTI 16 型 × 64 题 · 共 1024 道短板题');
    return lines.join('\n');
  }

  function posterPicture(src, alt, w, h, sizes) {
    var sm = src.replace(/\.webp$/, '-sm.webp');
    var md = src.replace(/\.webp$/, '-md.webp');
    var jpg = src.replace(/\.webp$/, '-sm.jpg');
    return '<picture>' +
      '<source type="image/webp" srcset="' + sm + ' 800w, ' + md + ' 1200w, ' + src + ' 1600w" sizes="' + sizes + '">' +
      '<img src="' + jpg + '" width="' + w + '" height="' + h + '" alt="' + alt + '" loading="eager" fetchpriority="high" decoding="async">' +
      '</picture>';
  }

  function imageVariant(src, cssMax) {
    var w = Math.max(0, Math.min(cssMax, (window.innerWidth || 1024) - 48));
    var need = w * (window.devicePixelRatio || 1);
    if (need > 1200) return src;
    if (need > 800) return src.replace(/\.webp$/, '-md.webp');
    return src.replace(/\.webp$/, '-sm.webp');
  }

  var preloaded = {};
  function preloadImage(src) {
    if (!src || preloaded[src]) return;
    preloaded[src] = true;
    var im = new Image();
    im.decoding = 'async';
    im.src = src;
  }

  function preloadFamilyGroups() {
    if (preloaded.families) return;
    preloaded.families = true;
    var fams = window.CHAR_FAMILIES || {};
    for (var k in fams) {
      if (fams[k] && fams[k].group) preloadImage(imageVariant(fams[k].group, 780));
    }
  }

  function preloadCharacter(code) {
    var fc = window.charOfType ? window.charOfType(code) : null;
    if (fc && fc.char) preloadImage(imageVariant(fc.char.img, 860));
  }

  function viewResult() {
    var r = state.result;
    var t = TYPES[r.code];
    var stageN = r.stage || 3;
    var st = M.stageOf ? M.stageOf(stageN) : { name: '', desc: '' };
    var sorted = r.themes.slice().sort(function (a, b) { return b.score - a.score; });
    var top3 = sorted.slice(0, 3);
    var highs = r.themes.filter(function (x) { return x.band === 'high'; }).length;
    var circ = 326.73;
    var offset = circ - circ * (r.overall / 100);

    var msg;
    var top2 = sorted.slice(0, 2).map(function (x) { return '「' + x.t + '」'; }).join('和');
    if (highs >= 4) msg = '8 个方向里有 ' + highs + ' 个已经明显在漏。这不是性格问题，是这几处正在替你做决定。';
    else if (highs >= 1) msg = '有 ' + highs + ' 个方向明显暴露，其余还算稳。先把最疼的那一处处理掉，比全面改造有效得多。';
    else if (r.overall >= 50) msg = '没有哪一项爆表，但整体已经偏高 —— 属于「到处都漏一点」的类型。先把 ' + top2 + ' 收住。';
    else msg = '整体不算失衡。真正要留意的是 ' + top2 + '，它们平时不响，响的时候往往已经晚了。';

    var topCards = top3.map(function (th) {
      return '<div class="tcard">' +
        '<div class="row"><h3>' + th.t + '</h3><span class="pct">' + th.score + '</span></div>' +
        '<p>' + th.hi + '</p>' +
        '<div class="tip"><b>可以这样补：</b>' + th.tip + '</div>' +
        '</div>';
    }).join('');

    var rows = r.themes.map(function (th, i) {
      return '<div class="trow">' +
        '<div class="trow-head">' +
          '<div class="trow-title"><span class="idx">' + pad2(i + 1) + '</span>' + th.t +
            '<span class="band ' + th.band + '">' + bandText(th.score) + '</span></div>' +
          '<div class="trow-bar"><i data-w="' + th.score + '"></i></div>' +
          '<div class="trow-score">' + th.score + '</div>' +
        '</div>' +
        '<div class="trow-body">' + th.hi + '</div>' +
        '<div class="trow-body"><span style="color:var(--lo)">补法：</span>' + th.tip + '</div>' +
        '</div>';
    }).join('');

    var fc = window.charOfType ? window.charOfType(r.code) : null;
    var nm = fc ? (fc.char.full || fc.char.name) : '';
    var ncls = nm.length > 18 ? ' xlong' : (nm.length > 9 ? ' long' : '');

    return '' +
      '<section class="view result">' +
        (fc ? '<div class="poster">' + posterPicture(fc.char.img, nm, 1600, 1200, '(max-width: 640px) 100vw, 860px') + '</div>' : '') +
        '<div class="result-hero">' +
          '<span class="kicker">你的角色' + (fc ? ' · ' + fc.family.name : '') + '</span>' +
          (fc ? '<h1 class="poster-name' + ncls + '">' + nm + '</h1>' : '') +
          '<div class="persona"><span class="persona-code">' + r.code + '</span><span class="persona-name">' + r.name + ' · ' + r.en + '</span></div>' +
          '<h2 class="hero-drama">《' + t.drama + '》</h2>' +
          '<div class="hero-score"><b>' + r.overall + '</b> / 100 短板暴露度 · ' + r.label + '</div>' +
        '</div>' +
        '<p class="result-msg">' + msg + '</p>' +

        '<div class="panel" style="margin-top:26px">' +
          '<div class="panel-head"><h2>先处理这三处</h2><span>按暴露度排序</span></div>' +
          '<div class="top3">' + topCards + '</div>' +
        '</div>' +

        '<div class="themes-detail">' + rows + '</div>' +

        '<div class="report-cta">' +
          '<p class="report-cta-line">你在第 0' + stageN + ' 阶 · ' + st.name + '</p>' +
          '<a class="btn primary big" href="#/report/' + r.code + '/' + stageN + '">查看深度报告 <span class="arrow">→</span></a>' +
          '<a class="report-retest" href="#/">重新测一次</a>' +
        '</div>' +
      '</section>';
  }

  function viewScreenResult() {
    var r = state.sresult;
    var t = TYPES[r.code];
    var dimRows = r.dims.map(function (d) {
      var on = d.letter === d.a ? ' on' : '';
      var on2 = d.letter === d.b ? ' on' : '';
      return '<div class="dim">' +
        '<span class="l' + on + '">' + d.a + '</span>' +
        '<div>' +
          '<div class="dim-bar"><i data-w="' + d.pctA + '" style="width:0"></i></div>' +
          '<div class="dim-pct">' + d.pctA + '% / ' + (100 - d.pctA) + '%</div>' +
        '</div>' +
        '<span class="r' + on2 + '">' + d.b + '</span>' +
        '</div>';
    }).join('');

    var fc = window.charOfType ? window.charOfType(r.code) : null;

    return '' +
      '<section class="view sresult">' +
        (fc ? '<div class="poster">' + posterPicture(fc.family.group, fc.family.name, fc.family.w || 1600, fc.family.h || 1200, '(max-width: 640px) 100vw, 780px') + '</div>' : '') +
        '<span class="kicker">你的家族</span>' +
        (fc ? '<h1 class="poster-name">' + fc.family.name + '</h1>' : '') +
        '<div class="persona"><span class="persona-code">' + r.code + '</span><span class="persona-name">' + t.name + ' · ' + t.en + '</span></div>' +
        '<h2 class="sresult-drama">《' + t.drama + '》</h2>' +
        '<p class="sresult-sub">24 道题只够认出你的家族 —— 下面 64 道，才会揭晓你在家族里的角色。</p>' +
        '<div class="dims">' + dimRows + '</div>' +
        '<div class="actions">' +
          '<button class="btn primary big" data-act="start" data-type="' + r.code + '">继续 · 64 道短板题 <span class="arrow">→</span></button>' +
          '<button class="btn" data-act="home">重测</button>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- 雷达图 ---------------- */

  function drawRadar(canvas, items, color) {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 320;
    var h = canvas.clientHeight || w;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var cx = w / 2;
    var cy = h / 2;
    var R = Math.min(w, h) * 0.315;
    var n = items.length;

    function point(i, ratio) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [cx + Math.cos(a) * R * ratio, cy + Math.sin(a) * R * ratio];
    }

    // 网格
    for (var ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var p = point(i, ring / 4);
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(21,49,105,' + (ring === 4 ? 0.24 : 0.10) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 轴
    for (var j = 0; j < n; j++) {
      var e = point(j, 1);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(e[0], e[1]);
      ctx.strokeStyle = 'rgba(21,49,105,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 数据多边形
    ctx.beginPath();
    for (var k = 0; k < n; k++) {
      var v = Math.max(0.06, Math.min(1, items[k].score / 100));
      var q = point(k, v);
      if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
    }
    ctx.closePath();
    ctx.fillStyle = hexA(color, 0.16);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 顶点
    for (var m = 0; m < n; m++) {
      var v2 = Math.max(0.06, Math.min(1, items[m].score / 100));
      var d = point(m, v2);
      ctx.beginPath();
      ctx.arc(d[0], d[1], 2.6, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    // 标签
    var small = w < 400;
    ctx.font = (small ? '10px ' : '11.5px ') + '"PingFang SC","Microsoft YaHei UI",sans-serif';
    ctx.textBaseline = 'middle';
    for (var z = 0; z < n; z++) {
      var a2 = -Math.PI / 2 + (z * 2 * Math.PI) / n;
      var cos = Math.cos(a2);
      var sin = Math.sin(a2);
      var lx = cx + cos * (R + (small ? 16 : 26));
      var ly = cy + sin * (R + (small ? 20 : 24));
      var align = Math.abs(cos) < 0.25 ? 'center' : (cos > 0 ? 'left' : 'right');
      ctx.textAlign = align;
      var labelW = ctx.measureText(items[z].t).width;
      if (align === 'left' && lx + labelW > w - 4) lx = w - 4 - labelW;
      if (align === 'right' && lx - labelW < 4) lx = 4 + labelW;
      if (ly < 10) ly = 10;
      if (ly > h - 12) ly = h - 12;
      ctx.fillStyle = 'rgba(18,48,110,0.92)';
      ctx.fillText(items[z].t, lx, ly);
      ctx.fillStyle = hexA(color, 0.9);
      ctx.font = (small ? '9px ' : '10px ') + '"Georgia",serif';
      ctx.fillText(String(items[z].score), lx, ly + (sin < -0.4 ? -12 : 13));
      ctx.font = (small ? '10px ' : '11.5px ') + '"PingFang SC","Microsoft YaHei UI",sans-serif';
    }
  }

  function hexA(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var num = parseInt(h, 16);
    var r = (num >> 16) & 255;
    var g = (num >> 8) & 255;
    var b = num & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  function paintRadar() {
    var cv = document.getElementById('radar');
    if (!cv || !state.result) return;
    var group = TYPES[state.result.code].group;
    drawRadar(cv, state.result.themes, GROUPS[group].color);
  }

  function afterResult() {
    var fg = document.querySelector('.ring .fgc');
    if (fg) {
      var target = fg.getAttribute('data-target');
      requestAnimationFrame(function () { fg.style.strokeDashoffset = target; });
    }
    requestAnimationFrame(function () {
      var bars = document.querySelectorAll('[data-w]');
      for (var i = 0; i < bars.length; i++) {
        bars[i].style.width = bars[i].getAttribute('data-w') + '%';
      }
      paintRadar();
    });
  }

  /* ---------------- 渲染 ---------------- */

  function setGroup(code) {
    var t = code ? TYPES[code] : null;
    document.body.className = 'g-' + (t ? t.group : 'NT');
  }

  function syncNav() {
    var group = state.view === 'bank' ? 'bank'
      : (state.view === 'lib' || state.view === 'doc') ? 'reports'
      : 'test';
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) {
      setCls(links[i], 'on', links[i].getAttribute('data-nav') === group);
    }
  }

  function syncTheme() {
    var code = null;
    if (state.view === 'sresult' && state.sresult) code = state.sresult.code;
    else if (state.view === 'result' && state.result) code = state.result.code;
    else if (state.view === 'doc') code = state.docCode;
    else if (state.view === 'lib') code = state.libType;
    var fc = (code && window.charOfType) ? window.charOfType(code) : null;
    if (!fc) return;
    document.body.className += ' fam-' + fc.family.id;
  }

  function resetScroll() {
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    setTimeout(function () { window.scrollTo(0, 0); }, 60);
  }

  function render() {
    window.scrollTo(0, 0);

    if (state.view === 'home') {
      setGroup(null);
      document.title = '重生之我的短剧风格 · 16 型人格短板测试';
      app.innerHTML = viewHome();
    } else if (state.view === 'intro') {
      setGroup(state.type);
      document.title = '《' + TYPES[state.type].drama + '》 · ' + state.type;
      app.innerHTML = viewIntro();
    } else if (state.view === 'quiz' || state.view === 'screen') {
      if (state.kind === 'quiz') setGroup(state.type); else setGroup(null);
      document.title = state.kind === 'quiz' ? ('答题 · ' + state.type) : '测试中 · 重生之我的短剧风格';
      app.innerHTML = viewRun();
      paintRun();
      if (state.kind === 'screen') preloadFamilyGroups();
      else preloadCharacter(state.type);
    } else if (state.view === 'result' && state.result) {
      setGroup(state.result.code);
      document.title = '《' + TYPES[state.result.code].drama + '》 · ' + state.result.code;
      app.innerHTML = viewResult();
      afterResult();
    } else if (state.view === 'sresult' && state.sresult) {
      setGroup(state.sresult.code);
      document.title = '《' + TYPES[state.sresult.code].drama + '》 · ' + state.sresult.code;
      app.innerHTML = viewScreenResult();
      afterResult();
      preloadCharacter(state.sresult.code);
    } else if (state.view === 'bank') {
      setGroup(state.bankType);
      app.innerHTML = viewBank();
    } else if (state.view === 'lib') {
      setGroup(state.libType);
      app.innerHTML = viewLib();
    } else if (state.view === 'doc') {
      setGroup(state.docCode);
      app.innerHTML = viewDoc();
    } else {
      state.view = 'home';
      setGroup(null);
      app.innerHTML = viewHome();
    }
    var g = state.view === 'bank' ? state.bankType
      : state.view === 'lib' ? state.libType
      : state.view === 'doc' ? state.docCode
      : state.type;
    document.body.setAttribute('data-group', TYPES[g] ? TYPES[g].group : 'NT');
    syncNav();
    syncTheme();
    resetScroll();
  }

  /* ---------------- 复制 ---------------- */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('已复制到剪贴板');
      }, function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      toast('已复制到剪贴板');
    } catch (e) {
      toast('复制失败，请手动选择文字');
    }
  }

  /* ---------------- 交互 ---------------- */

  function resumeSaved() {
    if (!saved) return;
    state.type = saved.type;
    state.kind = 'quiz';
    state.answers = saved.answers.slice();
    var first = state.answers.indexOf(null);
    state.qi = first === -1 ? 63 : first;
    state.view = 'quiz';
    if (resumeBtn) resumeBtn.hidden = true;
    setHash('#/quiz/' + state.type);
    render();
  }

  function setHash(h) {
    try { history.replaceState(null, '', h); }
    catch (e) { try { location.hash = h; } catch (e2) {} }
    lastHash = h;
  }

  function go(hash) {
    if (location.hash !== hash) {
      try { location.hash = hash; } catch (e) { /* 某些沙箱环境禁用 hash 跳转 */ }
    }
    route(hash);
    refreshResumeButton();
  }

  function doAct(act, el) {
    if (act === 'home') {
      if (state.kind === 'quiz' && state.answers && state.view === 'quiz') storeSave();
      state.kind = null;
      state.answers = null;
      go('#/');
      return;
    }
    if (act === 'scroll') {
      var box = document.getElementById('types');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'open') {
      go('#/type/' + el.getAttribute('data-type'));
      return;
    }
    if (act === 'start') {
      go('#/quiz/' + (el.getAttribute('data-type') || state.type));
      return;
    }
    if (act === 'screen') { go('#/screen'); return; }
    if (act === 'prev') { prev(); return; }
    if (act === 'quit') {
      if (state.kind === 'quiz') storeSave();
      state.kind = null;
      state.answers = null;
      go('#/');
      return;
    }
    if (act === 'resume') {
      if (resumeMode === 'report' && saved && saved.result) {
        state.type = saved.type;
        state.result = saved.result;
        state.view = 'result';
        if (resumeBtn) resumeBtn.hidden = true;
        setHash('#/result');
        render();
      } else {
        resumeSaved();
      }
      return;
    }
    if (act === 'retest') { go('#/'); return; }
    if (act === 'copy') {
      if (state.result) copyText(resultCopy(state.result));
      return;
    }
    if (act === 'copybank') { copyBank(); return; }
    if (act === 'print') { window.print(); return; }
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;

    var optEl = upTo(e.target, 'data-opt');
    if (optEl) {
      if (state.view === 'quiz' || state.view === 'screen') {
        e.preventDefault();
        answer(parseInt(optEl.getAttribute('data-opt'), 10));
      }
      return;
    }

    var actEl = upTo(e.target, 'data-act');
    if (actEl) {
      e.preventDefault();
      doAct(actEl.getAttribute('data-act'), actEl);
      return;
    }

    /* 站内锚点：不依赖 hashchange，点击即渲染（某些内嵌浏览器不触发该事件） */
    var a = upAnchor(e.target);
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      var href = a.getAttribute('href');
      if (href && href.charAt(0) === '#') {
        e.preventDefault();
        go(href);
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (state.view !== 'quiz' && state.view !== 'screen') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k >= '1' && k <= '5') {
      e.preventDefault();
      answer(parseInt(k, 10) - 1);
    } else if (k === 'ArrowLeft' || k === 'Backspace') {
      e.preventDefault();
      prev();
    }
  });

  var rzTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(function () {
      if (state.view === 'result') paintRadar();
    }, 120);
  });

  /* ---------------- 启动 ---------------- */

  /* ---------------- 题库页 ---------------- */

  function viewBank() {
    var code = state.bankType;
    var t = TYPES[code];
    var qs = Q[code] || [];
    document.title = '题库 · ' + code + ' ' + t.name + ' · 64 题';

    var tabs = ORDER.map(function (c) {
      return '<a class="tab' + (c === code ? ' on' : '') + '" href="#/bank/' + c + '">' + c + '</a>';
    }).join('');

    var groups = (t.themes || []).map(function (th, gi) {
      var items = '';
      for (var i = gi * 8; i < gi * 8 + 8; i++) {
        var q = qs[i] || '';
        var rev = q.charAt(0) === '!';
        items += '<li><span class="no">' + pad2(i + 1) + '</span><span class="tx">' +
          (rev ? q.slice(1) : q) + (rev ? '<span class="rev">反向</span>' : '') + '</span></li>';
      }
      return '<section class="group">' +
        '<div class="group-head"><span class="idx">' + pad2(gi + 1) + '</span>' +
        '<h2>' + th.t + '</h2><p>' + th.d + '</p></div>' +
        '<ol class="qs">' + items + '</ol>' +
        '</section>';
    }).join('');

    return '<section class="view subpage">' +
      '<span class="kicker">题库 · 备查</span>' +
      '<h1>16 型 × 8 个短板 × 8 道题</h1>' +
      '<p class="lede">1024 道题全部摊开，方便核对、修改、增补。带「反向」标记的题是反向计分的：越同意，说明这个漏点越轻。</p>' +
      '<div class="tabs">' + tabs + '</div>' +
      '<div class="bank-head-type">' +
        '<span class="bank-code">' + t.code + '</span>' +
        '<span class="bank-name">' + t.name + '<em>' + t.en + '</em></span>' +
        '<span class="bank-cnt">' + qs.length + ' 题 · 8 组</span>' +
      '</div>' +
      '<p class="bank-blind">' + t.blind + '</p>' +
      groups +
      '<div class="subpage-actions">' +
        '<button class="btn" data-act="copybank">复制这一型的 64 道题</button>' +
        '<button class="btn" data-act="print">打印</button>' +
        '<a class="btn" href="#/quiz/' + code + '">去做这一型的题</a>' +
      '</div>' +
      '</section>';
  }

  function copyBank() {
    var t = TYPES[state.bankType];
    var qs = Q[state.bankType] || [];
    var out = [t.code + ' ' + t.name + ' · 64 道短板题', ''];
    t.themes.forEach(function (th, gi) {
      out.push('【' + pad2(gi + 1) + ' ' + th.t + '】' + th.d);
      for (var i = gi * 8; i < gi * 8 + 8; i++) {
        out.push((i + 1) + '. ' + (qs[i] || '').replace(/^!/, ''));
      }
      out.push('');
    });
    copyText(out.join('\n'));
  }

  /* ---------------- 报告库 ---------------- */

  function viewLib() {
    var code = state.libType;
    var t = TYPES[code];
    var list = (M.stages && M.stages[code]) || [];
    document.title = '深度报告 · ' + code + ' ' + t.name + ' · 六阶';

    var cards = list.map(function (r, i) {
      return '<a class="rcard" href="#/report/' + code + '/' + (i + 1) + '">' +
        '<span class="rnum"><b>0' + (i + 1) + '</b><span>' + M.stageOf(i + 1).name + '</span></span>' +
        '<span class="rbody"><h3>' + r.title + '</h3><p>' + r.lead + '</p></span>' +
        '<span class="rgo">读 →</span>' +
        '</a>';
    }).join('');

    return '<section class="view subpage">' +
      '<span class="kicker">你的六阶画像</span>' +
      '<h1>' + t.code + ' 的六个位置<br>是六个完全不同的你</h1>' +
      '<p class="lede">同一型的六个阶位不是「好一点」和「再好一点」，而是六套不同的内心戏：有的人被短板接管，有的人已经能拿它当工具。</p>' +
      '<div class="lib-head">' +
        '<span class="lib-code">' + t.code + '</span>' +
        '<span class="lib-name">' + t.name + '<em>' + t.en + '</em></span>' +
      '</div>' +
      '<p class="lib-drama">《' + t.drama + '》</p>' +
      '<p class="lib-blind">' + t.blind + '</p>' +
      '<div class="rlist">' + cards + '</div>' +
      '</section>';
  }

  /* ---------------- 单份深度报告 ---------------- */

  function viewDoc() {
    var code = state.docCode;
    var n = state.docStage;
    var type = TYPES[code];
    var list = (M.stages && M.stages[code]) || [];
    var rep = list[n - 1];
    var def = M.stageOf(n);

    if (!rep) {
      document.title = '深度报告 · ' + code;
      return '<section class="view doc"><p class="lede">这份报告还没写。</p>' +
        '<a class="btn" href="#/reports">回报告库</a></section>';
    }

    document.title = code + ' · 第 ' + n + ' 阶 ' + def.name + ' · ' + rep.title;

    var paras = (rep.paras || []).map(function (p) { return '<p>' + p + '</p>'; }).join('');

    var steps = M.stageDefs.map(function (s) {
      return '<a class="step' + (s.n === n ? ' on' : '') + '" href="#/report/' + code + '/' + s.n + '">' +
        '<i class="num">0' + s.n + '</i>' +
        '<i class="nm">' + s.name + '</i>' +
        '<i class="dsc">' + s.desc + '</i>' +
        '</a>';
    }).join('');

    var prev = n > 1
      ? '<a class="doc-prev" href="#/report/' + code + '/' + (n - 1) + '">← 第 ' + (n - 1) + ' 阶 · ' + M.stageOf(n - 1).name + '</a>'
      : '<span class="doc-prev is-off">已经是第一阶</span>';
    var next = n < 6
      ? '<a class="doc-next" href="#/report/' + code + '/' + (n + 1) + '">第 ' + (n + 1) + ' 阶 · ' + M.stageOf(n + 1).name + ' →</a>'
      : '<span class="doc-next is-off">已经是最后一阶</span>';

    return '<article class="view doc">' +
        '<div class="doc-top">' +
          '<span class="kicker">深度报告 · 六阶之 ' + n + '</span>' +
          '<span class="doc-stage">第 0' + n + ' 阶 · ' + def.name + '</span>' +
        '</div>' +
        '<div class="doc-type">' +
          '<span class="doc-code">' + type.code + '</span>' +
          '<span class="doc-name">' + type.name + '<i>' + type.en + '</i></span>' +
        '</div>' +
        '<div class="doc-drama">《' + type.drama + '》</div>' +
        '<h1 class="doc-title">' + rep.title + '</h1>' +
        '<p class="doc-lead">' + rep.lead + '</p>' +
        '<div class="prose">' + paras + '</div>' +
        '<div class="doc-panel price"><span class="lbl">你正在付出的代价</span><p>' + rep.price + '</p></div>' +
        '<div class="doc-panel door"><span class="lbl">通向下一阶的那扇门</span><p>' + rep.door + '</p></div>' +
        '<div class="ladder-head">' + code + ' 的六阶</div>' +
        '<div class="ladder">' + steps + '</div>' +
        '<nav class="doc-nav">' + prev + next + '</nav>' +
        '<div class="doc-actions">' +
          '<a class="btn" href="#/">再测一次</a>' +
        '</div>' +
      '</article>';
  }

  /* ---------------- 路由 ---------------- */

  function ensureQuiz(code) {
    if (state.kind === 'quiz' && state.type === code && state.answers && state.answers.length === 64) return;
    var s = storeLoad();
    if (s && s.type === code && !s.done && s.answers && s.answers.indexOf(null) !== -1) {
      state.kind = 'quiz';
      state.type = code;
      state.answers = s.answers.slice();
      state.qi = s.answers.indexOf(null);
      state.result = null;
      return;
    }
    startQuiz(code);
  }

  function ensureScreen() {
    if (state.kind === 'screen' && state.answers && state.answers.length === SCREEN.length) return;
    startScreen();
  }

  function ensureResult() {
    if (state.result) { state.view = 'result'; return; }
    var s = storeLoad();
    if (s && s.done && s.result) {
      state.type = s.type;
      state.result = s.result;
      state.libType = s.type;
      state.view = 'result';
      return;
    }
    state.view = 'home';
  }

  function hasCompleted() {
    if (state.result) return true;
    var s = storeLoad();
    return !!(s && s.done && s.result);
  }

  function myType() {
    if (state.result && state.result.code) return state.result.code;
    var s = storeLoad();
    if (s && s.done && s.result && s.result.code) return s.result.code;
    return 'INTJ';
  }

  function gateReports() {
    state.view = 'home';
    setHash('#/');
    render();
    toast('先做完题，才有你的报告');
  }

  var lastHash = null;

  function route(forced) {
    var raw = typeof forced === 'string' ? forced : location.hash;
    lastHash = raw;
    var parts = raw.replace(/^#\/?/, '').split('/').filter(Boolean);
    var v = parts[0] || '';

    if (v === 'type' && TYPES[parts[1]]) {
      state.type = parts[1];
      state.view = 'intro';
    } else if (v === 'quiz') {
      var code = TYPES[parts[1]] ? parts[1] : (state.type || 'INTJ');
      ensureQuiz(code);
      state.view = 'quiz';
    } else if (v === 'screen') {
      ensureScreen();
      state.view = 'screen';
    } else if (v === 'result') {
      ensureResult();
    } else if (v === 'sresult' && state.sresult) {
      state.view = 'sresult';
    } else if (v === 'bank') {
      state.bankType = TYPES[parts[1]] ? parts[1] : state.bankType;
      state.view = 'bank';
    } else if (v === 'reports') {
      if (!hasCompleted()) { gateReports(); return; }
      state.libType = myType();
      state.view = 'lib';
    } else if (v === 'report') {
      if (!hasCompleted()) { gateReports(); return; }
      state.docCode = myType();
      var n = parseInt(parts[2], 10);
      state.docStage = (n >= 1 && n <= 6) ? n : 3;
      state.view = 'doc';
    } else {
      state.view = 'home';
    }
    render();
  }

  function refreshResumeButton() {
    if (!resumeBtn) return;
    if (state.view === 'quiz' || state.view === 'screen') { resumeBtn.hidden = true; return; }
    var s = storeLoad();
    saved = s;
    if (!s) { resumeBtn.hidden = true; return; }
    if (s.done && s.result) {
      resumeMode = 'report';
      resumeBtn.hidden = false;
      resumeBtn.textContent = '查看上次报告 · ' + s.result.code;
      return;
    }
    var first = s.answers.indexOf(null);
    if (first === -1) { resumeBtn.hidden = true; return; }
    resumeMode = 'quiz';
    resumeBtn.hidden = false;
    resumeBtn.textContent = '继续 ' + s.type + ' · 已答 ' + first + '/64';
  }

  function init() {
    mountIntegrity();
    refreshResumeButton();
    route();
    window.addEventListener('hashchange', function () {
      if (location.hash === lastHash) return;
      route();
      refreshResumeButton();
    });
    // 图片预热：首页空闲时先把 4 张家族合影的小图放进缓存；
    // 有上次结果时，顺手把上次角色图也预热，点“查看上次报告”时直接出图。
    setTimeout(function () {
      preloadFamilyGroups();
      var s = storeLoad();
      if (s && s.done && s.result) preloadCharacter(s.type);
    }, 1200);
  }

  init();
})();
