/* 四大家族 & 单人角色；TYPE_CHAR 是固定映射（全局一致） */
(function () {
  var FAMILIES = {
    tanghulu: {
      id: 'tanghulu',
      name: '糖葫芦大家族',
      group: 'assets/chars/family-tanghulu.webp',
      w: 1600, h: 1200
    },
    choupi: {
      id: 'choupi',
      name: '臭屁家族',
      group: 'assets/chars/family-choupi.webp',
      w: 1600, h: 1200
    },
    kuming: {
      id: 'kuming',
      name: '苦命鸳鸯',
      group: 'assets/chars/family-kuming.webp',
      w: 1600, h: 900
    },
    plastic: {
      id: 'plastic',
      name: '塑料姐妹',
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

  /* 固定映射：16 型 → 角色 id（6 / 6 / 2 / 2），由一次随机洗牌得到后永不变 */
  var TYPE_CHAR = {
    ESTP: 'tanghulu-1',
    ENFJ: 'tanghulu-2',
    ENFP: 'tanghulu-3',
    INFP: 'tanghulu-4',
    ISFP: 'tanghulu-5',
    ENTJ: 'tanghulu-6',

    ISTP: 'choupi-1',
    ISTJ: 'choupi-2',
    ESFJ: 'choupi-3',
    ENTP: 'choupi-4',
    INTJ: 'choupi-5',
    ESFP: 'choupi-6',

    ISFJ: 'kuming-1',
    ESTJ: 'kuming-2',

    INFJ: 'plastic-1',
    INTP: 'plastic-2'
  };

  window.CHAR_FAMILIES = FAMILIES;
  window.CHARS = CHARS;
  window.TYPE_CHAR = TYPE_CHAR;
  window.charOfType = function (code) {
    var id = TYPE_CHAR[code];
    var c = id && CHARS[id];
    if (!c) return null;
    var f = FAMILIES[c.family];
    return { id: id, char: c, family: f };
  };
})();
