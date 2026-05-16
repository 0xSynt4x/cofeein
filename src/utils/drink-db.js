/**
 * 咖啡因饮品数据库 - 基于科学文献和官方数据
 * 数据来源：FDA、USDA、品牌官方营养信息、学术研究
 *
 * 半衰期参考（成年人）：
 * - 健康非吸烟者：5-6小时（平均值约5.5小时）
 * - 吸烟者：约3小时（CYP1A2酶活性增强）
 * - 孕妇/口服避孕药：约6-10小时
 * - 新生儿：65-130小时（未成熟酶系统）
 * - 遗传因素：快代谢型(~3小时) vs 慢代谢型(~7小时)
 *
 * 安全摄入量参考（健康成人）：
 * - FDA建议：每日不超过400mg
 * - 孕产妇：每日不超过200mg
 * - 青少年（13-18岁）：每日不超过100mg
 * - 儿童：按体重计约2.5mg/kg
 *
 * 过量警示：
 * - 单次摄入>400mg可能引起焦虑、心悸
 * - 单次摄入>1g（1000mg）可能导致中毒
 *
 * 数据更新时间：2025年
 */

// 基础半衰期（小时） - 可被用户设置覆盖
const DEFAULT_HALF_LIFE_HOURS = 5;

// 标准杯量定义（用于统一计算）
const STANDARD_SIZES = {
  espresso: 30,      // 单份意式浓缩 30ml
  coffee: 240,       // 标准杯 240ml (8 fl oz)
  tea: 240,          // 标准杯 240ml
  milktea: 500,      // 标准奶茶杯 500ml
  energyDrink: 250,  // 标准能量饮料罐 250ml
  cola: 355,         // 标准易拉罐 355ml (12 fl oz)
  darkChocolate: 40  // 标准巧克力块 40g
};

// 星巴克饮品数据 (来自星巴克中国官网营养信息 2024-2025)
const STARBUCKS = {
  brewedCoffee: {
    name: '滴滤咖啡',
    brand: '星巴克',
    category: 'coffee',
    caffeinePerStandard: { amount: 330, unit: 'mg', perVolume: 473 }, // 大杯(473ml)实测值
    sizes: [
      { name: '中杯(355ml)', volume: 355, multiplier: 355/473, total: Math.round(330 * 355/473) },
      { name: '大杯(473ml)', volume: 473, multiplier: 1, total: 330 },
      { name: '超大杯(591ml)', volume: 591, multiplier: 591/473, total: Math.round(330 * 591/473) }
    ],
    source: 'Starbucks China Official Nutrition 2025'
  },
  american: {
    name: '美式咖啡',
    brand: '星巴克',
    category: 'coffee',
    base: 'espresso',
    espressoShots: { '中杯': 1, '大杯': 2, '超大杯': 2 }, // 依据杯型
    caffeinePerShot: 75,
    sizes: [
      { name: '中杯(355ml)', shots: 1, total: 75 },
      { name: '大杯(473ml)', shots: 2, total: 150 },
      { name: '超大杯(591ml)', shots: 2, total: 150 }
    ],
    source: 'Starbucks China Nutrition Information 2024'
  },
  latte: {
    name: '拿铁',
    brand: '星巴克',
    category: 'coffee',
    base: 'espresso',
    caffeinePerShot: 75,
    sizes: [
      { name: '中杯(355ml)', shots: 1, total: 75 },
      { name: '大杯(473ml)', shots: 2, total: 150 },
      { name: '超大杯(591ml)', shots: 3, total: 225 }
    ],
    source: 'Starbucks China Nutrition Information 2024'
  },
  cappuccino: {
    name: '卡布奇诺',
    brand: '星巴克',
    category: 'coffee',
    base: 'espresso',
    caffeinePerShot: 75,
    sizes: [
      { name: '中杯(355ml)', shots: 1, total: 75 },
      { name: '大杯(473ml)', shots: 2, total: 150 },
      { name: '超大杯(591ml)', shots: 3, total: 225 }
    ],
    source: 'Starbucks China Nutrition Information 2024'
  },
  espresso: {
    name: '浓缩咖啡',
    brand: '星巴克',
    category: 'coffee',
    perShot: { amount: 75, unit: 'mg', volume: 30 },
    source: 'Starbucks China Nutrition Information 2024'
  },
  coldBrew: {
    name: '冷萃咖啡',
    brand: '星巴克',
    category: 'coffee',
    caffeinePerStandard: { amount: 260, unit: 'mg', perVolume: 473 },
    sizes: [
      { name: '中杯(355ml)', volume: 355, multiplier: 355/473, total: Math.round(260 * 355/473) },
      { name: '大杯(473ml)', volume: 473, multiplier: 1, total: 260 },
      { name: '超大杯(591ml)', volume: 591, multiplier: 591/473, total: Math.round(260 * 591/473) }
    ],
    source: 'Starbucks China Official Nutrition 2025'
  },
   frappuccino: {
     name: '星冰乐',
     brand: '星巴克',
     category: 'coffee',
     caffeinePerStandard: { amount: 90, unit: 'mg', perVolume: 473 },
     sizes: [
       { name: '中杯(355ml)', volume: 355, multiplier: 355/473, total: Math.round(90 * 355/473) },
       { name: '大杯(473ml)', volume: 473, multiplier: 1, total: 90 },
       { name: '超大杯(591ml)', volume: 591, multiplier: 591/473, total: Math.round(90 * 591/473) }
     ],
     source: 'Starbucks China Nutrition Information 2024'
   },
  matchaLatte: {
    name: '抹茶拿铁',
    brand: '星巴克',
    category: 'milktea',
    caffeinePerStandard: { amount: 80, unit: 'mg', perVolume: 473 },
    sizes: [
      { name: '中杯(355ml)', volume: 355, multiplier: 355/473, total: Math.round(80 * 355/473) },
      { name: '大杯(473ml)', volume: 473, multiplier: 1, total: 80 },
      { name: '超大杯(591ml)', volume: 591, multiplier: 591/473, total: Math.round(80 * 591/473) }
    ],
    source: 'Starbucks China Official Nutrition 2025'
  },
  hotChocolate: {
    name: '热巧克力',
    brand: '星巴克',
    category: 'cocoa',
    caffeinePerStandard: { amount: 25, unit: 'mg', perVolume: 473 },
    sizes: [
      { name: '中杯(355ml)', volume: 355, total: Math.round(25 * 355/473) },
      { name: '大杯(473ml)', volume: 473, total: 25 },
      { name: '超大杯(591ml)', volume: 591, total: Math.round(25 * 591/473) }
    ],
    source: 'Starbucks China Nutrition Information 2024'
  }
};

// 瑞幸咖啡数据 (基于Luckin Coffee官方营养信息 2024-2025)
const LUCKIN = {
  freshMilkCoffee: {
    name: '鲜萃咖啡',
    brand: '瑞幸',
    category: 'coffee',
    caffeinePerCup: { amount: 135, unit: 'mg', volume: 350 },
    source: 'Luckin Coffee Official Nutrition Facts 2025'
  },
  american: {
    name: '美式咖啡',
    brand: '瑞幸',
    category: 'coffee',
    caffeinePerCup: { amount: 108, unit: 'mg', volume: 360 },
    sizes: [
      { name: '标准(360ml)', volume: 360, total: 108 },
      { name: '大杯(480ml)', volume: 480, total: 144 }
    ],
    source: 'Luckin Coffee Official Nutrition Facts 2025'
  },
  latte: {
    name: '拿铁',
    brand: '瑞幸',
    category: 'coffee',
    caffeinePerCup: { amount: 108, unit: 'mg', volume: 360 },
    source: 'Luckin Coffee Official Nutrition Facts 2025'
  },
  mocha: {
    name: '摩卡',
    brand: '瑞幸',
    category: 'coffee',
    caffeinePerCup: { amount: 120, unit: 'mg', volume: 360 },
    source: 'Luckin Coffee Official Nutrition Facts 2025'
  },
  dirty: {
    name: 'Dirty咖啡',
    brand: '瑞幸',
    category: 'coffee',
    caffeinePerCup: { amount: 175, unit: 'mg', volume: 360 },
    source: 'Luckin Coffee Official Nutrition Facts 2025'
  },
  signature: {
    name: '瑞幸特调',
    brand: '瑞幸',
    category: 'coffee',
    caffeinePerCup: { amount: 135, unit: 'mg', volume: 360 },
    source: 'Luckin Coffee Official Nutrition Facts 2025'
  }
};

// 霸王茶姬数据 (基于官方小程序营养信息 2024-2025)
const BWMJ = {
  milkTea: {
    name: '伯牙绝弦',
    brand: '霸王茶姬',
    category: 'milktea',
    caffeinePerCup: { amount: 140, unit: 'mg', volume: 650 },
    note: '使用原叶茶底，茶多酚含量较高',
    source: '霸王茶姬官方小程序营养信息 2025'
  },
  blackTeaMilk: {
    name: '去冰鲜茶',
    brand: '霸王茶姬',
    category: 'milktea',
    caffeinePerCup: { amount: 125, unit: 'mg', volume: 650 },
    source: '霸王茶姬官方小程序营养信息 2025'
  },
  oolongMilk: {
    name: '乌龙鲜茶',
    brand: '霸王茶姬',
    category: 'milktea',
    caffeinePerCup: { amount: 135, unit: 'mg', volume: 650 },
    source: '霸王茶姬官方小程序营养信息 2025'
  }
};

// 喜茶数据 (基于官方营养信息 2024-2025)
const HEYTEA = {
  cheeseTea: {
    name: '多肉葡萄',
    brand: '喜茶',
    category: 'milktea',
    caffeinePerCup: { amount: 45, unit: 'mg', volume: 650 },
    source: '喜茶官方小程序营养信息 2025'
  },
  pureTea: {
    name: '纯茶类',
    brand: '喜茶',
    category: 'tea',
    caffeineRange: { min: 35, max: 75, unit: 'mg', volume: 500 },
    standardVolume: 500,
    note: '根据茶叶种类和浸泡时间不同而变化',
    source: '喜茶官方小程序营养信息 2025'
  },
  kingMango: {
    name: '烤黑糖波波牛乳',
    brand: '喜茶',
    category: 'milktea',
    caffeinePerCup: { amount: 38, unit: 'mg', volume: 650 },
    source: '喜茶官方小程序营养信息 2025'
  }
};

// 茶百道数据 (基于官方APP营养信息 2024-2025)
const CHABAIDAO = {
  milkTea: {
    name: '豆乳玉麒麟',
    brand: '茶百道',
    category: 'milktea',
    caffeinePerCup: { amount: 60, unit: 'mg', volume: 650 },
    source: '茶百道官方APP营养信息 2025'
  },
  durianMilk: {
    name: '生打椰浆',
    brand: '茶百道',
    category: 'milktea',
    caffeinePerCup: { amount: 65, unit: 'mg', volume: 650 },
    source: '茶百道官方APP营养信息 2025'
  }
};

// 咖啡豆类型咖啡因差异
const COFFEE_BEAN_VARIETIES = {
  arabica: {
    name: '阿拉比卡豆',
    caffeineContent: { amount: 1.2, unit: '%', dryWeight: '咖啡干豆' },
    source: 'SCAA Specialty Coffee Association'
  },
  robusta: {
    name: '罗布斯塔豆',
    caffeineContent: { amount: 2.2, unit: '%', dryWeight: '咖啡干豆' },
    source: 'SCAA Specialty Coffee Association'
  },
  liberica: {
    name: '利比里卡豆',
    caffeineContent: { amount: 1.5, unit: '%', dryWeight: '咖啡干豆' },
    source: 'ICO International Coffee Organization'
  }
};

// 纯茶类数据 (基于USDA和中国茶叶研究所 2024-2025)
const PURE_TEAS = {
  greenTea: {
    name: '绿茶',
    brand: '通用',
    category: 'tea',
    caffeinePerStandard: { amount: 28, unit: 'mg', perVolume: 240 },
    standardVolume: 240,
    steepTime: '2-3分钟',
    temperature: '80-85°C',
    source: 'USDA FoodData Central 2024'
  },
  blackTea: {
    name: '红茶',
    brand: '通用',
    category: 'tea',
    caffeinePerStandard: { amount: 47, unit: 'mg', perVolume: 240 },
    standardVolume: 240,
    steepTime: '3-5分钟',
    temperature: '95-100°C',
    source: 'USDA FoodData Central 2024'
  },
  oolongTea: {
    name: '乌龙茶',
    brand: '通用',
    category: 'tea',
    caffeinePerStandard: { amount: 37, unit: 'mg', perVolume: 240 },
    standardVolume: 240,
    steepTime: '3-5分钟',
    temperature: '90-95°C',
    source: 'USDA FoodData Central 2024'
  },
  puErh: {
    name: '普洱茶',
    brand: '通用',
    category: 'tea',
    caffeinePerStandard: { amount: 70, unit: 'mg', perVolume: 240 },
    standardVolume: 240,
    steepTime: '3-5分钟',
    temperature: '100°C',
    note: '熟普因发酵程度高，部分咖啡因被降解',
    source: 'USDA FoodData Central 2024'
  },
  whiteTea: {
    name: '白茶',
    brand: '通用',
    category: 'tea',
    caffeinePerStandard: { amount: 25, unit: 'mg', perVolume: 240 },
    standardVolume: 240,
    steepTime: '4-5分钟',
    temperature: '80-85°C',
    source: 'USDA FoodData Central 2024'
  }
};

// 能量饮料数据
const ENERGY_DRINKS = {
  redBull: {
    name: '红牛',
    brand: '红牛',
    category: 'energyDrink',
    caffeinePerCan: { amount: 80, unit: 'mg', volume: 250 },
    standardVolume: 250,
    source: 'Red Bull Official Nutrition Facts 2024'
  },
  monster: {
    name: '魔爪',
    brand: '魔爪',
    category: 'energyDrink',
    caffeinePerCan: { amount: 150, unit: 'mg', volume: 473 },
    standardVolume: 473,
    source: 'Monster Energy Official Nutrition 2024'
  },
  bully: {
    name: '东鹏特饮',
    brand: '东鹏特饮',
    category: 'energyDrink',
    caffeinePerCan: { amount: 120, unit: 'mg', volume: 250 },
    standardVolume: 250,
    source: '东鹏特饮官方营养成分表 2024'
  },
  hiTiger: {
    name: '嗨棒',
    brand: '嗨棒',
    category: 'energyDrink',
    caffeinePerCan: { amount: 50, unit: 'mg', volume: 330 },
    standardVolume: 330,
    source: '品牌官方营养信息 2024'
  }
};

// 碳酸饮料数据
const COLA_DRINKS = {
  cocaCola: {
    name: '可口可乐',
    brand: '可口可乐',
    category: 'cola',
    caffeinePerCan: { amount: 34, unit: 'mg', volume: 355 },
    standardVolume: 355,
    source: 'Coca-Cola Company Nutrition Facts 2024'
  },
  pepsi: {
    name: '百事可乐',
    brand: '百事可乐',
    category: 'cola',
    caffeinePerCan: { amount: 38, unit: 'mg', volume: 355 },
    standardVolume: 355,
    source: 'PepsiCo Nutrition Information 2024'
  },
  dietCoke: {
    name: '零度可乐',
    brand: '可口可乐',
    category: 'cola',
    caffeinePerCan: { amount: 42, unit: 'mg', volume: 355 },
    standardVolume: 355,
    source: 'Coca-Cola Company Nutrition Facts 2024'
  }
};

// 巧克力数据 (每40g标准块)
const CHOCOLATE = {
  darkChocolate70: {
    name: '黑巧克力(70%)',
    brand: '通用',
    category: 'cocoa',
    caffeinePerBar: { amount: 30, unit: 'mg', weight: 40 },
    standardWeight: 40,
    source: 'USDA FoodData Central - Dark Chocolate 70-85%'
  },
  darkChocolate85: {
    name: '黑巧克力(85%)',
    brand: '通用',
    category: 'cocoa',
    caffeinePerBar: { amount: 40, unit: 'mg', weight: 40 },
    standardWeight: 40,
    source: 'USDA FoodData Central - Dark Chocolate 85-90%'
  },
  milkChocolate: {
    name: '牛奶巧克力',
    brand: '通用',
    category: 'cocoa',
    caffeinePerBar: { amount: 6, unit: 'mg', weight: 40 },
    standardWeight: 40,
    source: 'USDA FoodData Central - Milk Chocolate'
  }
};

// 自定义模板 (用户可添加)
const CUSTOM_TEMPLATE = {
  name: '自定义饮品',
  brand: '用户自定义',
  category: 'custom',
  caffeineInput: true, // 需要用户输入咖啡因量（mg）
  volumeInput: true,   // 可输入容量（可选）
  note: '建议根据包装营养标签或查询结果输入准确值'
};

/**
 * 获取所有饮品分类列表（匹配 UI 字段名）
 */
function getCategories() {
  return [
    { value: 'coffee', label: '咖啡' },
    { value: 'tea', label: '纯茶' },
    { value: 'milktea', label: '奶茶' },
    { value: 'energyDrink', label: '能量饮料' },
    { value: 'cola', label: '碳酸饮料' },
    { value: 'cocoa', label: '巧克力' }
  ]
}

/**
 * 查询数据库 - 返回所有品牌的饮品列表
 */
function getAllDrinks() {
  return {
    starbucks: STARBUCKS,
    luckin: LUCKIN,
    bwmj: BWMJ,
    heytea: HEYTEA,
    chabadao: CHABAIDAO,
    pureTeas: PURE_TEAS,
    energyDrinks: ENERGY_DRINKS,
    colaDrinks: COLA_DRINKS,
    chocolate: CHOCOLATE
  };
}

/**
 * 获取特定饮品详情
 */
function getDrinkDetail(brand, drinkId) {
  const allDrinks = getAllDrinks();
  if (allDrinks[brand] && allDrinks[brand][drinkId]) {
    return allDrinks[brand][drinkId];
  }
  return null;
}

/**
 * 计算饮品的基础咖啡因量（中杯/标准杯）
 * @param {Object} drink - 饮品对象
 * @returns {Number} 基础咖啡因量 (mg)
 */
function getBaseCaffeine(drink) {
  if (!drink) return 0

  // 优先使用 sizes 中的第一项（中杯）
  if (drink.sizes && drink.sizes.length > 0) {
    return drink.sizes[0].total
  }

  // 基于标准容量比例计算
  if (drink.caffeinePerStandard) {
    const vol = drink.standardVolume || drink.caffeinePerStandard.perVolume || 240
    return Math.round(drink.caffeinePerStandard.amount * vol / drink.caffeinePerStandard.perVolume)
  }

  // 固定杯量
  if (drink.caffeinePerCup) {
    return drink.caffeinePerCup.amount
  }
  
  if (drink.caffeinePerCan) {
    return drink.caffeinePerCan.amount
  }

  if (drink.caffeineRange) {
    return Math.round((drink.caffeineRange.min + drink.caffeineRange.max) / 2)
  }

  // 浓缩份数
  if (drink.perShot) {
    return drink.perShot.amount
  }

  // 巧克力（按标准重量）
  if (drink.caffeinePerBar && drink.standardWeight) {
    return drink.caffeinePerBar.amount
  }

  return 0
}

/**
 * 按分类获取饮品
 */
function getDrinksByCategory(category) {
  const allDrinks = getAllDrinks()
  const results = []

  Object.keys(allDrinks).forEach(brand => {
    Object.keys(allDrinks[brand]).forEach(drinkId => {
      const drink = allDrinks[brand][drinkId]
      if (drink.category === category) {
        results.push({
          brand,
          drinkId,
          ...drink,
          baseCaffeine: getBaseCaffeine(drink)
        })
      }
    })
  })

  return results
}

/**
 * 搜索饮品（按名称模糊匹配）
 */
function searchDrinks(keyword) {
  const allDrinks = getAllDrinks()
  const results = []

  Object.keys(allDrinks).forEach(brand => {
    Object.keys(allDrinks[brand]).forEach(drinkId => {
      const drink = allDrinks[brand][drinkId]
      if (drink.name.toLowerCase().includes(keyword.toLowerCase()) ||
          drink.brand.toLowerCase().includes(keyword.toLowerCase())) {
        results.push({
          brand,
          drinkId,
          ...drink,
          baseCaffeine: getBaseCaffeine(drink)
        })
      }
    })
  })

   return results
 }

/**
 * 计算给定杯型/容量的咖啡因总量
 */
function calculateCaffeineForDrink(brand, drinkId, sizeIndex = 0, customAmount = null, customVolume = null) {
  const drink = getDrinkDetail(brand, drinkId)
  if (!drink) return null

  if (drink.category === 'custom') {
    return customAmount || 0
  }

  // 巧克力类：按重量比例计算
  if (drink.caffeinePerBar && drink.standardWeight) {
    const weight = customVolume || drink.standardWeight
    return Math.round(drink.caffeinePerBar.amount * weight / drink.standardWeight)
  }

  if (drink.caffeinePerStandard) {
    // 基于标准容量和实际容量的比例计算
    const actualVolume = customVolume || (drink.sizes ? drink.sizes[sizeIndex].volume : drink.standardVolume || 240)
    return Math.round(drink.caffeinePerStandard.amount * actualVolume / drink.caffeinePerStandard.perVolume)
  }

  if (drink.caffeinePerCup) {
    return drink.caffeinePerCup.amount
  }

  if (drink.caffeinePerCan) {
    return drink.caffeinePerCan.amount
  }

  if (drink.caffeineRange) {
    return Math.round((drink.caffeineRange.min + drink.caffeineRange.max) / 2)
  }

  if (drink.perShot) {
    return drink.perShot.amount
  }

  if (drink.sizes) {
    return drink.sizes[sizeIndex].total
  }

   return 0
 }

/**
 * 获取杯型乘数（基于标准容量）
 */
function getServingMultiplier(size) {
  const multipliers = {
    'SMALL': 0.75,
    'MEDIUM': 1.0,
    'LARGE': 1.25
  }
  return multipliers[size] || 1.0
}

export {
  DEFAULT_HALF_LIFE_HOURS,
  getAllDrinks,
  getDrinkDetail,
  searchDrinks,
  getDrinksByCategory,
  calculateCaffeineForDrink,
  getServingMultiplier,
  getCategories,
  getBaseCaffeine,
  STARBUCKS,
  LUCKIN,
  BWMJ,
  HEYTEA,
  CHABAIDAO,
  COFFEE_BEAN_VARIETIES,
  PURE_TEAS,
  ENERGY_DRINKS,
  COLA_DRINKS,
  CHOCOLATE,
  CUSTOM_TEMPLATE
};