/* 短剧家族角色测试：16 题认家族，12 题认角色，最后给一篇角色短板小作文。 */
(function () {
  var D = window.DRAMA;
  if (!D) return;

  var FAMILIES = D.families;
  var CHARS = D.chars;
  var MEMBERS = D.familyMembers;
  var FQ = D.familyQuestions;
  var CQ = D.charQuestions;
  var ESSAYS = D.essays;
  var TINY = window.DRAMA_TINY || {};
  var FAMILY_ORDER = ['tanghulu', 'choupi', 'kuming', 'plastic'];

  var app = document.getElementById('app');
  var resumeBtn = document.getElementById('btn-resume');
  var storeKey = 'shortdrama.v1';
  var preloaded = {};
  var state = {
    view: 'home',
    phase: null,
    family: null,
    familyAnswers: null,
    charAnswers: null,
    charId: null
  };

  function newArray(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(null);
    return a;
  }

  function firstNull(a) {
    if (!a) return -1;
    for (var i = 0; i < a.length; i++) {
      if (!a[i]) return i;
    }
    return -1;
  }

  function allAnswered(a) {
    return !!a && a.length > 0 && firstNull(a) === -1;
  }

  function pickWinner(answers, order) {
    var counts = {};
    var last = {};
    var i;
    if (answers) {
      for (i = 0; i < answers.length; i++) {
        var v = answers[i];
        if (!v) continue;
        counts[v] = (counts[v] || 0) + 1;
        last[v] = i;
      }
    }
    var best = order && order.length ? order[0] : null;
    var bestCount = -1;
    var bestLast = -1;
    if (order) {
      for (i = 0; i < order.length; i++) {
        var id = order[i];
        var c = counts[id] || 0;
        var l = last[id] === undefined ? -1 : last[id];
        if (c > bestCount || (c === bestCount && l > bestLast)) {
          best = id;
          bestCount = c;
          bestLast = l;
        }
      }
    }
    return best;
  }

  function storeLoad() {
    try {
      var raw = localStorage.getItem(storeKey);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return null;
      return s;
    } catch (e) {
      return null;
    }
  }

  function storeSave(phase) {
    try {
      localStorage.setItem(storeKey, JSON.stringify({
        phase: phase,
        family: state.family,
        familyAnswers: state.familyAnswers,
        charAnswers: state.charAnswers,
        charId: state.charId
      }));
    } catch (e) {}
  }

  function loadSaved() {
    var s = storeLoad();
    if (!s) return;
    if (s.family && FAMILIES[s.family]) state.family = s.family;
    if (Array.isArray(s.familyAnswers)) state.familyAnswers = s.familyAnswers.slice();
    if (Array.isArray(s.charAnswers)) state.charAnswers = s.charAnswers.slice();
    if (s.charId && CHARS[s.charId]) state.charId = s.charId;
    state.phase = s.phase || null;
  }

  function ensureFamilyState() {
    if (state.phase !== 'family') {
      state.familyAnswers = newArray(FQ.length);
      state.family = null;
      state.charAnswers = [];
      state.charId = null;
      state.phase = 'family';
      storeSave('family');
      return;
    }
    if (!Array.isArray(state.familyAnswers) || state.familyAnswers.length !== FQ.length) {
      state.familyAnswers = newArray(FQ.length);
      storeSave('family');
    }
  }

  function ensureCharState() {
    if (state.phase !== 'char') {
      state.charAnswers = newArray(CQ.length);
      state.charId = null;
      state.phase = 'char';
      storeSave('char');
      return;
    }
    if (!Array.isArray(state.charAnswers) || state.charAnswers.length !== CQ.length) {
      state.charAnswers = newArray(CQ.length);
      storeSave('char');
    }
  }

  function startFamily() {
    state.family = null;
    state.familyAnswers = newArray(FQ.length);
    state.charAnswers = [];
    state.charId = null;
    state.phase = 'family';
    storeSave('family');
    navigate('#/family');
  }

  function startChar() {
    if (!state.family) {
      navigate('#/');
      return;
    }
    state.charAnswers = newArray(CQ.length);
    state.charId = null;
    state.phase = 'char';
    storeSave('char');
    navigate('#/char');
  }

  function resetChar() {
    state.charAnswers = [];
    state.charId = null;
  }

  function finalizeFamily(doNavigate) {
    var winner = pickWinner(state.familyAnswers, FAMILY_ORDER);
    if (!winner) winner = FAMILY_ORDER[0];
    state.family = winner;
    state.phase = 'familyResult';
    state.charAnswers = [];
    state.charId = null;
    storeSave('familyResult');
    preloadFamilyMembers(winner);
    if (doNavigate) {
      navigate('#/family-result');
    } else {
      state.view = 'familyResult';
      replaceHash('#/family-result');
      render();
    }
  }

  function finalizeChar(doNavigate) {
    var members = MEMBERS[state.family] || [];
    var winner = pickWinner(state.charAnswers, members);
    if (!winner) winner = members[0] || null;
    state.charId = winner;
    state.phase = 'done';
    storeSave('done');
    if (doNavigate) {
      navigate('#/char-result');
    } else {
      state.view = 'charResult';
      replaceHash('#/char-result');
      render();
    }
  }

  function answerFamily(value) {
    if (state.view !== 'family') return;
    var i = firstNull(state.familyAnswers);
    if (i < 0) return;
    state.familyAnswers[i] = value;
    storeSave('family');
    if (firstNull(state.familyAnswers) < 0) finalizeFamily(true);
    else render();
  }

  function answerChar(value) {
    if (state.view !== 'char') return;
    var i = firstNull(state.charAnswers);
    if (i < 0) return;
    state.charAnswers[i] = value;
    storeSave('char');
    if (firstNull(state.charAnswers) < 0) finalizeChar(true);
    else render();
  }

  function replaceHash(h) {
    try {
      history.replaceState(null, '', h);
    } catch (e) {
      location.hash = h;
    }
  }

  function navigate(h) {
    if (location.hash === h) {
      route();
      return;
    }
    try {
      history.pushState(null, '', h);
    } catch (e) {
      location.hash = h;
      return;
    }
    route();
  }

  function goHome() {
    state.view = 'home';
    replaceHash('#/');
    render();
  }

  function route() {
    var h = location.hash || '#/';
    if (h === '#/family') {
      if ((state.phase === 'familyResult' || state.phase === 'done') && state.family) {
        state.view = 'familyResult';
        render();
        return;
      }
      ensureFamilyState();
      if (allAnswered(state.familyAnswers)) {
        finalizeFamily(false);
        return;
      }
      state.view = 'family';
      render();
      return;
    }
    if (h === '#/family-result') {
      if (!state.family) { goHome(); return; }
      state.view = 'familyResult';
      render();
      return;
    }
    if (h === '#/char') {
      if (!state.family) { goHome(); return; }
      if (state.phase === 'done' && state.charId) {
        state.view = 'charResult';
        render();
        return;
      }
      ensureCharState();
      if (allAnswered(state.charAnswers)) {
        finalizeChar(false);
        return;
      }
      state.view = 'char';
      render();
      return;
    }
    if (h === '#/char-result') {
      if (!state.charId) { goHome(); return; }
      state.view = 'charResult';
      render();
      return;
    }
    state.view = 'home';
    render();
  }

  /* ---------------- 图片 ---------------- */

  function posterPreloadVariant(src) {
    if ((window.innerWidth || 1024) <= 640) return xsSrc(src);
    if ((window.devicePixelRatio || 1) >= 2) return src;
    return src.replace(/\.webp$/, '-sm.webp');
  }

  function xsSrc(src) { return src.replace(/\.webp$/, '-xs.webp'); }
  function xsJpg(src) { return src.replace(/\.webp$/, '-xs.jpg'); }

  function tinyStyle(src) {
    var t = TINY[src];
    return t ? "background-image:url('" + t + "');background-size:cover;background-position:center;" : '';
  }

  function preload(src) {
    if (!src || preloaded[src]) return;
    preloaded[src] = true;
    var im = new Image();
    im.decoding = 'async';
    im.src = src;
  }

  function preloadFamilies() {
    for (var id in FAMILIES) {
      if (!Object.prototype.hasOwnProperty.call(FAMILIES, id)) continue;
      var f = FAMILIES[id];
      preload(xsSrc(f.group));
      if ((window.innerWidth || 1024) > 640) preload(posterPreloadVariant(f.group));
    }
  }

  function preloadFamilyMembers(famId) {
    var ids = MEMBERS[famId] || [];
    for (var i = 0; i < ids.length; i++) {
      var c = CHARS[ids[i]];
      if (!c) continue;
      preload(xsSrc(c.img));
      if ((window.innerWidth || 1024) > 640) preload(posterPreloadVariant(c.img));
    }
  }

  function posterPicture(src, alt, w, h, sizes) {
    var sm = src.replace(/\.webp$/, '-sm.webp');
    var jpg = xsJpg(src);
    return '<picture>' +
      '<source media="(max-width: 640px)" type="image/webp" srcset="' + xsSrc(src) + '">' +
      '<source type="image/webp" srcset="' + sm + ' 800w, ' + src + ' 1600w" sizes="' + sizes + '">' +
      '<img src="' + jpg + '" width="' + w + '" height="' + h + '" alt="' + alt + '" loading="eager" fetchpriority="high" decoding="async">' +
      '</picture>';
  }

  function pickPicture(src) {
    return '<picture style="' + tinyStyle(src) + '">' +
      '<source type="image/webp" srcset="' + xsSrc(src) + '">' +
      '<img src="' + xsJpg(src) + '" alt="" loading="eager" decoding="async">' +
      '</picture>';
  }

  /* ---------------- 页面 ---------------- */

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function viewHome() {
    return '<section class="view home">' +
      '<div class="home-hero">' +
        '<span class="kicker">短剧家族角色测试</span>' +
        '<h1><span class="h1-pre">重生之</span>我的短剧风格</h1>' +
        '<p class="home-sub">16 道搞怪题，先认出你的短剧家族；<br>再答 12 道，认出家族里的那张图。<br>最后领一篇只属于你的短板小作文。</p>' +
        '<div class="home-cta"><button class="btn primary big" data-act="start">开始测试 <span class="arrow">→</span></button></div>' +
        '<p class="home-meta">16 题认家族 · 12 题认角色 · 约 2 分钟</p>' +
        '<div class="home-steps">' +
          '<div><b>01</b><span>16 题，先认家族</span></div>' +
          '<div><b>02</b><span>12 题，再认角色</span></div>' +
          '<div><b>03</b><span>领你的短板小作文</span></div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function familyPickHtml(f) {
    return '<button class="pick" type="button" data-pick="' + f.id + '">' +
      pickPicture(f.group) +
      '<span class="pick-name">' + esc(f.name) + '</span>' +
      '<span class="pick-tag">' + esc(f.tag) + '</span>' +
    '</button>';
  }

  function charPickHtml(id, c) {
    return '<button class="pick" type="button" data-pick="' + esc(id) + '">' +
      pickPicture(c.img) +
      '<span class="pick-name">' + esc(c.name) + '</span>' +
    '</button>';
  }

  function viewFamilyTest() {
    var i = firstNull(state.familyAnswers);
    if (i < 0) i = FQ.length - 1;
    var q = FQ[i] || FQ[0];
    var pct = Math.round(i / FQ.length * 100);
    var picks = '';
    for (var k = 0; k < FAMILY_ORDER.length; k++) {
      var f = FAMILIES[FAMILY_ORDER[k]];
      if (!f) continue;
      picks += familyPickHtml(f);
    }
    return '<section class="view quiz">' +
      '<div class="quiz-top">' +
        '<div class="quiz-meta"><span class="chip">认家族</span><span>选出最像你的那个家族</span></div>' +
        '<span class="quiz-count"><b>' + (i + 1) + '</b> / ' + FQ.length + '</span>' +
      '</div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="qcard">' +
        '<div class="qtheme">家族测试 · 第 ' + (i + 1) + ' 题</div>' +
        '<h2 class="qtext">' + esc(q.q) + '</h2>' +
        '<div class="pickgrid">' + picks + '</div>' +
        '<div class="quiz-foot">' +
          '<button class="backbtn" type="button" data-act="home">退出</button>' +
          '<span class="hint">点图片，直接下一题</span>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function viewCharTest() {
    var fam = FAMILIES[state.family];
    if (!fam) return viewHome();
    var i = firstNull(state.charAnswers);
    if (i < 0) i = CQ.length - 1;
    var q = CQ[i] || CQ[0];
    var pct = Math.round(i / CQ.length * 100);
    var ids = MEMBERS[state.family] || [];
    var picks = '';
    for (var k = 0; k < ids.length; k++) {
      var c = CHARS[ids[k]];
      if (!c) continue;
      picks += charPickHtml(ids[k], c);
    }
    return '<section class="view quiz">' +
      '<div class="quiz-top">' +
        '<div class="quiz-meta"><span class="chip">认角色</span><span>' + esc(fam.name) + '</span></div>' +
        '<span class="quiz-count"><b>' + (i + 1) + '</b> / ' + CQ.length + '</span>' +
      '</div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="qcard">' +
        '<div class="qtheme">角色测试 · 第 ' + (i + 1) + ' 题</div>' +
        '<h2 class="qtext">' + esc(q.q) + '</h2>' +
        '<div class="pickgrid">' + picks + '</div>' +
        '<div class="quiz-foot">' +
          '<button class="backbtn" type="button" data-act="home">退出</button>' +
          '<span class="hint">选一个家族成员，直接下一题</span>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function viewFamilyResult() {
    var fam = FAMILIES[state.family];
    if (!fam) return viewHome();
    return '<section class="view sresult">' +
      '<div class="poster" style="' + tinyStyle(fam.group) + '">' + posterPicture(fam.group, fam.name, fam.w, fam.h, '780px') + '</div>' +
      '<span class="kicker">你的家族 · ' + esc(fam.tag) + '</span>' +
      '<h1 class="poster-name">' + esc(fam.name) + '</h1>' +
      '<p class="sresult-sub family-line">' + esc(fam.line) + '</p>' +
      '<div class="actions">' +
        '<button class="btn primary" type="button" data-act="continue">继续 · 12 道角色题 <span class="arrow">→</span></button>' +
        '<button class="btn" type="button" data-act="home">重新测一次</button>' +
      '</div>' +
    '</section>';
  }

  function viewCharResult() {
    var fam = FAMILIES[state.family];
    var c = CHARS[state.charId];
    if (!fam || !c) return viewHome();
    var nm = c.full || c.name;
    var ncls = nm.length > 18 ? ' xlong' : (nm.length > 9 ? ' long' : '');
    var essay = ESSAYS[state.charId] || '';
    return '<section class="view result">' +
      '<div class="poster" style="' + tinyStyle(c.img) + '">' + posterPicture(c.img, nm, 1600, 1200, '800px') + '</div>' +
      '<div class="result-hero">' +
        '<span class="kicker">你的角色 · ' + esc(fam.name) + '</span>' +
        '<h1 class="poster-name' + ncls + '">' + esc(nm) + '</h1>' +
      '</div>' +
      '<section class="panel essay">' +
        '<div class="panel-head"><h2>你的短板</h2><span>' + esc(fam.tag) + '</span></div>' +
        '<p>' + esc(essay) + '</p>' +
      '</section>' +
      '<div class="report-cta">' +
        '<button class="btn primary" type="button" data-act="home">重新测一次 <span class="arrow">→</span></button>' +
        '<span class="report-cta-line">换一批答案，换一张图。</span>' +
      '</div>' +
    '</section>';
  }

  function setTheme(famId) {
    var keep = [];
    var classes = document.body.className ? document.body.className.split(/\s+/) : [];
    for (var i = 0; i < classes.length; i++) {
      if (classes[i] && classes[i].indexOf('fam-') !== 0) keep.push(classes[i]);
    }
    if (famId) keep.push('fam-' + famId);
    document.body.className = keep.join(' ');
  }

  function resetScroll() {
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    setTimeout(function () { window.scrollTo(0, 0); }, 60);
  }

  function refreshResume() {
    if (!resumeBtn) return;
    var s = storeLoad();
    if (!s || state.view !== 'home') {
      resumeBtn.hidden = true;
      return;
    }
    resumeBtn.hidden = false;
    resumeBtn.textContent = s.phase === 'done' ? '查看上次结果' : '继续上次';
  }

  function render() {
    var view = state.view;
    var html = '';
    var title = '重生之我的短剧风格 · 短剧家族角色测试';
    var theme = null;

    if (view === 'family') {
      theme = null;
      title = '认家族 · 我的短剧风格';
      html = viewFamilyTest();
    } else if (view === 'char') {
      theme = state.family;
      title = '认角色 · 我的短剧风格';
      html = viewCharTest();
    } else if (view === 'familyResult') {
      theme = state.family;
      title = (state.family ? FAMILIES[state.family].name : '你的家族') + ' · 我的短剧风格';
      html = viewFamilyResult();
      preloadFamilyMembers(state.family);
    } else if (view === 'charResult') {
      theme = state.family;
      title = (state.charId && CHARS[state.charId] ? CHARS[state.charId].name : '你的角色') + ' · 我的短剧风格';
      html = viewCharResult();
      preloadFamilyMembers(state.family);
    } else {
      state.view = 'home';
      title = '重生之我的短剧风格 · 短剧家族角色测试';
      html = viewHome();
      setTimeout(function () {
        if (state.view === 'home') {
          preloadFamilies();
        }
      }, 500);
    }

    app.innerHTML = html;
    setTheme(theme);
    document.title = title;
    refreshResume();
    resetScroll();
  }

  function resumeSaved() {
    var s = storeLoad();
    if (!s) return;
    loadSaved();
    if (s.phase === 'done' && s.charId) navigate('#/char-result');
    else if (s.phase === 'familyResult' && s.family) navigate('#/family-result');
    else if (s.phase === 'char' && s.family) navigate('#/char');
    else if (s.family) navigate('#/family-result');
    else navigate('#/family');
  }

  function closest(el, selector) {
    while (el && el !== document) {
      if (el.nodeType === 1) {
        if (el.matches) {
          if (el.matches(selector)) return el;
        } else if (el.msMatchesSelector) {
          if (el.msMatchesSelector(selector)) return el;
        }
      }
      el = el.parentNode;
    }
    return null;
  }

  app.addEventListener('click', function (e) {
    var pick = closest(e.target, '[data-pick]');
    if (pick) {
      var val = pick.getAttribute('data-pick');
      if (state.view === 'family') answerFamily(val);
      else if (state.view === 'char') answerChar(val);
      return;
    }
    var act = closest(e.target, '[data-act]');
    if (!act) return;
    var name = act.getAttribute('data-act');
    if (name === 'start') startFamily();
    else if (name === 'continue') startChar();
    else if (name === 'home') goHome();
  });

  if (resumeBtn) resumeBtn.addEventListener('click', resumeSaved);

  document.addEventListener('keydown', function (e) {
    if (state.view !== 'family' && state.view !== 'char') return;
    var n = parseInt(e.key, 10);
    if (!n || n < 1 || n > 9) return;
    var picks = app.querySelectorAll('.pick');
    if (picks && picks[n - 1]) {
      e.preventDefault();
      picks[n - 1].click();
    }
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);

  loadSaved();
  route();
  setTimeout(function () {
    if (state.view === 'home') preloadFamilies();
  }, 700);
})();
