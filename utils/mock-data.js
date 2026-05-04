/**
 * Mock数据生成器
 * 用于调试和演示，生成测试用的摄入记录
 */

const storage = require('./storage.js')
const DRINK_DB = require('./drink-db.js')

/**
 * 生成过去7天的测试数据
 */
function generateMockData() {
  console.log('开始生成Mock数据...')

  // 清空现有数据
  try {
    wx.removeStorageSync('caffeine_records')
  } catch (e) {}

  const now = Date.now()
  const oneDay = 24 * 60 * 60 * 1000

  // 收集所有饮品列表（包含 baseCaffeine）
  const allDrinksList = []
  const allBrands = DRINK_DB.getAllDrinks()
  Object.keys(allBrands).forEach(brandKey => {
    Object.keys(allBrands[brandKey]).forEach(drinkKey => {
      const drink = allBrands[brandKey][drinkKey]
      allDrinksList.push({
        brand: brandKey,
        drinkId: drinkKey,
        name: drink.name,
        baseCaffeine: DRINK_DB.getBaseCaffeine(drink)
      })
    })
  })

  // 生成过去7天的数据
  for (let day = 0; day < 7; day++) {
    const dayStart = now - (day * oneDay)

    // 每天随机1-4条记录
    const recordCount = Math.floor(Math.random() * 4) + 1

    for (let i = 0; i < recordCount; i++) {
      // 随机选择饮品
      const drink = allDrinksList[Math.floor(Math.random() * allDrinksList.length)]

      // 随机摄入时间 (8:00 - 20:00)
      const hour = Math.floor(Math.random() * 12) + 8
      const minute = Math.floor(Math.random() * 60)
      const consumeTime = dayStart + (hour * 60 * 60 * 1000) + (minute * 60 * 1000)

      // 随机杯型
      const sizes = ['SMALL', 'MEDIUM', 'LARGE']
      const size = sizes[Math.floor(Math.random() * sizes.length)]

      // 计算摄入量
      const baseCaffeine = drink.baseCaffeine
      const multiplier = DRINK_DB.getServingMultiplier(size)
      const caffeineAmount = Math.round(baseCaffeine * multiplier)

      // 创建记录
      const record = {
        id: `${consumeTime}_${i}`,
        drinkName: drink.name,
        drinkId: drink.drinkId,
        caffeineAmount: caffeineAmount,
        size,
        consumeTime,
        date: new Date(consumeTime).toISOString().split('T')[0]
      }

      storage.addRecord(record)
    }
  }

  console.log('Mock数据生成完成！')
   wx.showToast({
     title: 'Mock数据已生成',
     icon: 'success'
   })
 }

/**
 * 生成今日密集测试数据
 * 用于测试高负载情况下的性能
 */
function generateTodayStressTest() {
  console.log('生成今日压力测试数据...')

  try {
    wx.removeStorageSync('caffeine_records')
  } catch (e) {}

  const now = Date.now()
  const currentHour = new Date().getHours()

  // 在2小时内密集添加10条记录
  for (let i = 0; i < 10; i++) {
    const drink = { id: 'americano', name: '美式咖啡', baseCaffeine: 180, brand: '瑞幸' }
    const consumeTime = now - (i * 12 * 60 * 60 * 1000) // 每12小时一次，均匀分布在过去

    const record = {
      id: `stress_${i}`,
      drinkName: drink.name,
      drinkId: drink.id,
      caffeineAmount: drink.baseCaffeine,
      size: 'MEDIUM',
      consumeTime,
      date: new Date(consumeTime).toISOString().split('T')[0]
    }

    storage.addRecord(record)
  }

  wx.showToast({
    title: '压力测试数据已生成',
    icon: 'success'
  })
}

/**
 * 清空所有数据的调试函数
 */
function clearAllData() {
  try {
    wx.removeStorageSync('caffeine_records')
    wx.removeStorageSync('settings')
    wx.showToast({
      title: '数据已清空',
      icon: 'success'
    })
  } catch (e) {
    wx.showToast({
      title: '清除失败',
      icon: 'error'
    })
  }
}

module.exports = {
  generateMockData,
  generateTodayStressTest,
  clearAllData
}
