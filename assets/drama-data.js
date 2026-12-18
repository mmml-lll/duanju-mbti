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

  /* 16 句纯文字自白：用“像不像我”的 5 档作答，答完才揭晓家族。每句在数据里对应一个家族，但题面不显示。 */
  var FAMILY_QUESTIONS = [
    { q: '我爱看那种“被全家宠成团宠”的甜宠剧。', target: 'tanghulu' },
    { q: '我爱看主角用最离谱的方式复仇，越沙雕越上头。', target: 'choupi' },
    { q: '我明知道会被虐，还是忍不住点开那种虐恋短剧。', target: 'kuming' },
    { q: '我爱看真假千金互扯头花，谁先眨眼谁输。', target: 'plastic' },
    { q: '主角被欺负后，我最想看他被全家人护着狠狠打脸。', target: 'tanghulu' },
    { q: '一家人吵翻天也没关系，只要够好笑我就能追完。', target: 'choupi' },
    { q: '我爱看那种“嘴上说认命，手里还攥着对方”的拉扯。', target: 'kuming' },
    { q: '我最爱看两个“好姐妹”当面一套、背后一套。', target: 'plastic' },
    { q: '我愿意当那个被宠得理直气壮，还嘴硬说“我才没有”的人。', target: 'tanghulu' },
    { q: '我会为了一个抽象名场面，把整部短剧看完。', target: 'choupi' },
    { q: '主角越惨、越倔、越不认输，我越想看他重生翻身。', target: 'kuming' },
    { q: '那种假姐妹宫斗戏，我能嗑着瓜子看完整部。', target: 'plastic' },
    { q: '短剧只要结局一家人整整齐齐、甜甜蜜蜜，我就觉得值了。', target: 'tanghulu' },
    { q: '比起正经撒糖，我更容易被臭屁操作笑到拍桌。', target: 'choupi' },
    { q: '我能接受先苦后甜，只要最后那口糖给到位。', target: 'kuming' },
    { q: '我最吃那种表面客客气气、下一秒就翻白眼的塑料关系。', target: 'plastic' }
  ];

  /* 12 句纯文字自白，每个家族一套；每句对应自家一个成员，但题面不显示。 */
  var CHAR_QUESTIONS = {
    tanghulu: [
      { q: '我买东西先看够不够贵气，价格只能让我冷静三秒。', target: 'tanghulu-1' },
      { q: '我总觉得别人不开心时，我应该负责把气氛逗笑。', target: 'tanghulu-2' },
      { q: '我的口味和脾气都很多变，今天一个想法明天一个想法。', target: 'tanghulu-3' },
      { q: '我外表软乎乎，其实心里很挑，没那么好哄。', target: 'tanghulu-4' },
      { q: '我喜欢有存在感，哪怕别人说我太抢眼。', target: 'tanghulu-5' },
      { q: '谁难受我都想递一点甜的，最后才想起自己。', target: 'tanghulu-6' },
      { q: '我承认我喜欢排面，最好一眼看上去就很贵。', target: 'tanghulu-1' },
      { q: '别人吵架时，我常常是那个先笑出来的人。', target: 'tanghulu-2' },
      { q: '我很容易对新鲜古怪的东西上头，一上头就换季。', target: 'tanghulu-3' },
      { q: '我嘴上甜甜的，吐槽起来其实也不客气。', target: 'tanghulu-4' },
      { q: '我爱憎分明，喜欢的东西会一直挂在嘴边。', target: 'tanghulu-5' },
      { q: '我总把自己排在最后，忙完了才发现没人问我累不累。', target: 'tanghulu-6' }
    ],
    choupi: [
      { q: '我走到哪都很有存在感，别人还没看到我就先感觉到我。', target: 'choupi-1' },
      { q: '我明明很接地气，但偶尔会端着点架子。', target: 'choupi-2' },
      { q: '我平时不声不响，心里其实攒了一肚子戏。', target: 'choupi-3' },
      { q: '我属于让人又爱又恨的那一类，解释也没用。', target: 'choupi-4' },
      { q: '我超会哄人，一句话就能把气氛变软。', target: 'choupi-5' },
      { q: '我说话特别直接，后劲很大。', target: 'choupi-6' },
      { q: '我说话太真实，有时候真实得让人想开窗。', target: 'choupi-1' },
      { q: '我有点偶像包袱，被夸高贵就会飘。', target: 'choupi-2' },
      { q: '我不太爆，但一开口就很容易一鸣惊人。', target: 'choupi-3' },
      { q: '我不太适合当万人迷，但很下饭。', target: 'choupi-4' },
      { q: '我委屈的时候不爱吵，只会自己慢慢发酵。', target: 'choupi-5' },
      { q: '别人嘴上嫌我，关键时刻又离不开我。', target: 'choupi-6' }
    ],
    kuming: [
      { q: '我讲究体面，什么都要摆得整整齐齐。', target: 'kuming-1' },
      { q: '我像背景板，但谁需要我就递给谁。', target: 'kuming-2' },
      { q: '我看起来漂亮，其实一碰就碎。', target: 'kuming-1' },
      { q: '我习惯让着别人，夹菜都夹最后一个。', target: 'kuming-2' },
      { q: '我很怕出错，宁可自己碎也不愿场面难看。', target: 'kuming-1' },
      { q: '我不争不抢，觉得大家会记得我的好。', target: 'kuming-2' },
      { q: '别人说我精致，我自己知道我在硬撑。', target: 'kuming-1' },
      { q: '我不太会表达，只会用行动帮忙。', target: 'kuming-2' },
      { q: '我遇到磕碰会先怪自己。', target: 'kuming-1' },
      { q: '我看起来很木，其实心里有数。', target: 'kuming-2' },
      { q: '我希望自己永远别裂开，但裂了也能当艺术。', target: 'kuming-1' },
      { q: '我希望偶尔也能夹一筷子最大的。', target: 'kuming-2' }
    ],
    plastic: [
      { q: '我走到哪都想要主角光环。', target: 'plastic-1' },
      { q: '我喜欢金光闪闪，排面要够。', target: 'plastic-2' },
      { q: '我喜欢红色、热闹、被人看见。', target: 'plastic-1' },
      { q: '我嘴上说都行，心里其实很挑。', target: 'plastic-2' },
      { q: '我嘴硬心软，别人一夸就上头。', target: 'plastic-1' },
      { q: '我看起来大气，其实很怕吃亏。', target: 'plastic-2' },
      { q: '我脾气来得快，但哄一哄就亮起来。', target: 'plastic-1' },
      { q: '我想要体面，也怕被说虚荣。', target: 'plastic-2' },
      { q: '我最怕黑，也怕没人注意我。', target: 'plastic-1' },
      { q: '我总是把最好的一面摆在外面。', target: 'plastic-2' },
      { q: '我想当最大的那盏灯。', target: 'plastic-1' },
      { q: '我希望自己卸了金边也还是亮的。', target: 'plastic-2' }
    ]
  };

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
