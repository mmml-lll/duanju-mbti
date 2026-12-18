/* 短剧家族 × 角色数据：只保留图片、16 题家族题、12 题角色题和 16 篇短板小作文。 */
(function () {
  var FAMILIES = {
    tanghulu: {
      id: 'tanghulu',
      name: '糖葫芦大家族',
      tag: '甜宠爽剧',
      line: '甜得很吵，黏得很紧。谁欺负你，全家一起上。',
      group: 'assets/chars/family-tanghulu.webp',
      w: 1600, h: 1200
    },
    choupi: {
      id: 'choupi',
      name: '臭屁家族',
      tag: '沙雕复仇',
      line: '一个比一个臭，一个比一个会演，吵起来能熏到隔壁剧组。',
      group: 'assets/chars/family-choupi.webp',
      w: 1600, h: 1200
    },
    kuming: {
      id: 'kuming',
      name: '苦命鸳鸯',
      tag: '虐恋重生',
      line: '嘴上说认命，手里还攥着对方，虐恋专业户。',
      group: 'assets/chars/family-kuming.webp',
      w: 1600, h: 900
    },
    plastic: {
      id: 'plastic',
      name: '塑料姐妹',
      tag: '真假千金',
      line: '灯一开是姐妹，灯一关全是戏，谁还没两句台词。',
      group: 'assets/chars/family-plastic.webp',
      w: 1600, h: 900
    }
  };

  var CHARS = {
    'tanghulu-1': { family: 'tanghulu', name: '迪拜巧克力', full: '迪拜巧克力脆皮山楂干噎酸奶麻糍榛子无花果糖葫芦', img: 'assets/chars/tanghulu-1-dubai.webp' },
    'tanghulu-2': { family: 'tanghulu', name: '开心果', full: '开心果冷萃麻薯雪糯米山楂厚奶皮子菠萝蜜糖葫芦', img: 'assets/chars/tanghulu-2-pistachio.webp' },
    'tanghulu-3': { family: 'tanghulu', name: '可可百力', full: '可可百力巧克力梦龙冷萃酸奶扁山楂麦丽素曲奇泰椒酸甜苦辣咸邪修万圣节版果缤纷炫彩糖葫芦', img: 'assets/chars/tanghulu-3-coco.webp' },
    'tanghulu-4': { family: 'tanghulu', name: '草莓干', full: '草莓干椰酸奶芋泥奶酪晴王青提蓝莓黄油薄脆糖葫芦', img: 'assets/chars/tanghulu-4-strawberry.webp' },
    'tanghulu-5': { family: 'tanghulu', name: '榴莲山竹', full: '榴莲山竹车厘子草莓菠萝芒果树莓蓝莓干椰酸奶石榴柚子杨枝甘露奶皮子黄油薄脆糖葫芦', img: 'assets/chars/tanghulu-5-durian.webp' },
    'tanghulu-6': { family: 'tanghulu', name: '杨枝甘露', full: '杨枝甘露冷萃酸奶雪糯米麻糍扁山楂黄油薄脆糖葫芦', img: 'assets/chars/tanghulu-6-yangzhi.webp' },

    'choupi-1': { family: 'choupi', name: '榴莲屁', full: '榴莲屁', img: 'assets/chars/choupi-1-durian.webp' },
    'choupi-2': { family: 'choupi', name: '臭鸡蛋屁', full: '臭鸡蛋屁', img: 'assets/chars/choupi-2-egg.webp' },
    'choupi-3': { family: 'choupi', name: '黄豆屁', full: '黄豆屁', img: 'assets/chars/choupi-3-bean.webp' },
    'choupi-4': { family: 'choupi', name: '臭豆腐屁', full: '臭豆腐屁', img: 'assets/chars/choupi-4-tofu.webp' },
    'choupi-5': { family: 'choupi', name: '奶油屁', full: '奶油屁', img: 'assets/chars/choupi-5-cream.webp' },
    'choupi-6': { family: 'choupi', name: '大蒜屁', full: '大蒜屁', img: 'assets/chars/choupi-6-garlic.webp' },

    'kuming-1': { family: 'kuming', name: '陶瓷筷', full: '陶瓷筷', img: 'assets/chars/kuming-1-ceramic.webp' },
    'kuming-2': { family: 'kuming', name: '木筷子', full: '木筷子', img: 'assets/chars/kuming-2-wood.webp' },

    'plastic-1': { family: 'plastic', name: '红天灯', full: '红天灯', img: 'assets/chars/plastic-1-red.webp' },
    'plastic-2': { family: 'plastic', name: '金天灯', full: '金天灯', img: 'assets/chars/plastic-2-gold.webp' }
  };

  var FAMILY_MEMBERS = {};
  for (var cid in CHARS) {
    if (!Object.prototype.hasOwnProperty.call(CHARS, cid)) continue;
    var fam = CHARS[cid].family;
    if (!FAMILY_MEMBERS[fam]) FAMILY_MEMBERS[fam] = [];
    FAMILY_MEMBERS[fam].push(cid);
  }

  /* 16 题：每题只选一个家族。选中的家族计 1 分，最后分高的就是你的家族。 */
  var FAMILY_QUESTIONS = [
    { q: '你点开一部新短剧，最想先看到哪种开场？' },
    { q: '如果短剧里只能选一个家族当你的后台，你投奔谁？' },
    { q: '家族群突然热闹起来，你最想围观哪家的聊天？' },
    { q: '公司团建改成“家族团建”，你最想去哪家？' },
    { q: '短剧里要选一个家族当你的“嘴替”，你选谁？' },
    { q: '哪个家族最适合拍成下饭喜剧？' },
    { q: '如果你来当短剧编剧，最想写哪个家族的剧本？' },
    { q: '哪个家族的饭局最可能拍成名场面？' },
    { q: '短剧里的“认亲大会”开始了，你最期待哪家上场？' },
    { q: '如果每个家族都能上一个热搜，你最想点开哪个？' },
    { q: '哪个家族看起来最不好惹？' },
    { q: '哪个家族最适合演“表面一团和气”？' },
    { q: '如果带一个家族去短剧综艺，你带谁？' },
    { q: '哪个家族最容易出“显眼包”？' },
    { q: '哪个家族最可能在最后一集反转？' },
    { q: '最后一票：你最想成为哪个家族的人？' }
  ];

  /* 12 题：选项自动取当前家族里的所有人，选中的角色计 1 分。 */
  var CHAR_QUESTIONS = [
    { q: '家族聚餐，谁最先动筷？' },
    { q: '拍全家福，谁最会抢 C 位？' },
    { q: '家族群半夜有人发疯，会是谁？' },
    { q: '如果这家人拍短剧，谁最适合演反派？' },
    { q: '谁最像“嘴上说不要，身体很诚实”？' },
    { q: '谁最容易把安慰别人变成补刀？' },
    { q: '谁最像那种突然黑化的角色？' },
    { q: '家族直播时，谁负责制造名场面？' },
    { q: '谁最容易被一条弹幕气到破防？' },
    { q: '谁最像最后一集反转的人？' },
    { q: '谁最有可能在家族里被宠坏？' },
    { q: '最后一票：这个家族里，你最想成为谁？' }
  ];

  /* 每个角色一篇短板小作文。 */
  var ESSAYS = {
    'tanghulu-1': '贵。别人吃糖葫芦是为了解馋，你吃糖葫芦是为了证明自己配得上迪拜。甜得很有排面，脆得很有预算，就是钱包一到月底就自动黑屏。建议：偶尔也吃点不镶金边的。',
    'tanghulu-2': '太会笑。家族里谁吵架你都先笑，笑到别人忘了自己在生气；可你自己不高兴时，也只会说“没事，开心果嘛”。建议：别把开心当义务，偶尔也让人哄你一次。',
    'tanghulu-3': '限定款脾气。口味多、想法多、翻脸也快，像万圣节限定一样说下架就下架。今天泰椒明天曲奇，别人刚记住你的口味，你已经换季了。建议：少改配方，多给身边人一点适应期。',
    'tanghulu-4': '外甜内酸。别人以为你是一颗软乎乎的草莓，咬开才知道你心里全是“我其实没那么好哄”。嘴甜的时候能哄全家，冷下来也能让全场安静。建议：别总用甜掩盖酸，酸也可以说出口。',
    'tanghulu-5': '太有存在感。爱的人爱死，恨的人绕道，你还没开口，味道先到。你总想证明自己值得被喜欢，结果每次出场都像在开榴莲。建议：偶尔收一收，给别人一点喘气的地方。',
    'tanghulu-6': '好心泛滥。谁难受你都想递一碗甜的，递到最后自己碗空了才发现没人问你累不累。你像杨枝甘露，清爽是给别人看的，忙乱都自己吞了。建议：先给自己留一口。',

    'choupi-1': '气场太冲。别人还没看见你，就已经先闻到你；你以为自己在低调，其实全家族都知道你来了。你心不坏，只是有时候太真实，真实得让人想开窗。建议：真诚可以，通风也很有必要。',
    'choupi-2': '偶像包袱。明明是个臭鸡蛋，还非要戴王冠；别人一夸你高贵，你就真忘了自己什么味。你怕被看轻，所以总端着。建议：偶尔承认一下——对，我就是有点臭，怎么了。',
    'choupi-3': '憋得太久。平时不声不响，一开口就一鸣惊人；大家都以为你温和，其实你心里的小黄豆早就攒了一肚子戏。建议：有屁就放，有话早说，别等全家都坐下才开口。',
    'choupi-4': '让人又爱又恨。喜欢你的觉得你上头，嫌弃你的觉得你离谱；你天生自带争议，解释也没用。你越想讨好所有人，越容易把自己熏晕。建议：别当万人迷，先当自己人的下饭搭子。',
    'choupi-5': '太软太甜。你一句话能把人哄化，也能把人气化；别人想跟你吵架，你一句“好啦”就把人泡在奶油里。可你委屈的时候，也只会在心里慢慢发酵。建议：甜不是粘住别人，偶尔也要说句硬话。',
    'choupi-6': '一张嘴就收不住。你的存在感像蒜味，真诚、直接、后劲十足；别人嘴上嫌你，真到关键时刻又离不开你。可你每次冲出去之前都不先打草稿。建议：好意可以有，话可以缓一秒。',

    'kuming-1': '太脆。你体面、漂亮、讲究，什么都要摆得整整齐齐；可一遇到磕碰就先碎给自己看。别人不是故意伤你，只是你把自己烧得太精致。建议：别总怕裂，裂了也能当艺术。',
    'kuming-2': '太老实。你蹲在碗边，谁需要你就递给谁，夹菜夹到最后一个才轮到自己；你以为不争不抢就会被记住，结果常常被当成“天然背景板”。建议：偶尔也夹一筷子最大的，别总让。',

    'plastic-1': '太亮。你走到哪都要当主角，连家族合影都要抢最大的那盏灯；别人一夸你，你就上头，一上头就请客。你怕黑，更怕没人看你。建议：偶尔把灯调暗一点，让别人也亮一次。',
    'plastic-2': '太能装。你一身金光，嘴上说“都行”，心里其实挑得很；别人以为你大气，只有你知道自己多怕亏。你想要排面，又怕被说虚荣。建议：偶尔卸一层金边，你会发现你还是亮的。'
  };

  window.DRAMA = {
    families: FAMILIES,
    chars: CHARS,
    familyMembers: FAMILY_MEMBERS,
    familyQuestions: FAMILY_QUESTIONS,
    charQuestions: CHAR_QUESTIONS,
    essays: ESSAYS
  };
})();
