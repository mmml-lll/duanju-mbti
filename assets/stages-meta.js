/* ============================================================
   阶位定义 · 六阶发展阶梯
   1 失衡 → 2 防御 → 3 僵持 → 4 胜任 → 5 成熟 → 6 通透
   ============================================================ */
(function () {
  var M = window.MBTI = window.MBTI || {};

  M.stageDefs = [
    { n: 1, name: '失衡', en: 'Collapse', desc: '短板已经在替你生活，你只是还没承认。' },
    { n: 2, name: '防御', en: 'Defense', desc: '你知道哪里不对，但你有一整套说法把它盖住。' },
    { n: 3, name: '僵持', en: 'Stalemate', desc: '一半想改，一半舍不得，能量全耗在维持。' },
    { n: 4, name: '胜任', en: 'Competence', desc: '能运转了，代价固定，你付得起。' },
    { n: 5, name: '成熟', en: 'Maturity', desc: '它还是你的一部分，但现在是你在用它。' },
    { n: 6, name: '通透', en: 'Clarity', desc: '你看见了它的来处，不再需要赢过它。' }
  ];

  /* 短板暴露度越高，越靠近失衡端。分数只代表「这次作答」，不是判决。 */
  M.stageFromScore = function (score) {
    var v = Math.max(0, Math.min(100, score || 0));
    if (v >= 80) return 1;
    if (v >= 64) return 2;
    if (v >= 48) return 3;
    if (v >= 32) return 4;
    if (v >= 16) return 5;
    return 6;
  };

  M.stageOf = function (n) {
    return M.stageDefs[Math.max(1, Math.min(6, n)) - 1];
  };
})();
