/**
 * 本地存储工具模块
 * 负责所有数据的持久化存储与读取
 */

const DRINK_DB = require('./drink-db.js')

// 存储键名常量
const STORAGE_KEYS = {
  RECORDS: 'caffeine_records',
  SETTINGS: 'settings',
  DAILY_TOTAL: 'daily_total_cache'
}

/**
 * 生成唯一ID
 */
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 创建一条摄入记录
 */
function createRecord(drinkId, drinkName, caffeineAmount, size = 'MEDIUM', customCafeine = null) {
  const multiplier = DRINK_DB.getServingMultiplier(size)
  const finalAmount = customCafeine !== null ? customCafeine : Math.round(caffeineAmount * multiplier)

  return {
    id: generateId(),
    drinkName,
    drinkId,
    caffeineAmount: finalAmount,
    size,
    consumeTime: Date.now(),
    date: new Date().toISOString().split('T')[0] // YYYY-MM-DD
  }
}

/**
 * 添加记录到本地存储
 */
function addRecord(record) {
  try {
    const records = getAllRecords()
    records.push(record)

    // 按时间倒序排序
    records.sort((a, b) => b.consumeTime - a.consumeTime)

    wx.setStorageSync(STORAGE_KEYS.RECORDS, records)
    return true
  } catch (e) {
    console.error('Failed to add record:', e)
    return false
  }
}

/**
 * 获取所有记录
 */
function getAllRecords() {
  try {
    const records = wx.getStorageSync(STORAGE_KEYS.RECORDS)
    return Array.isArray(records) ? records : []
  } catch (e) {
    console.error('Failed to get records:', e)
    return []
  }
}

/**
 * 获取指定日期记录
 */
function getRecordsByDate(dateStr) {
  const records = getAllRecords()
  return records.filter(r => r.date === dateStr)
}

/**
 * 获取今日记录
 */
function getDailyRecords() {
  const today = new Date().toISOString().split('T')[0]
  return getRecordsByDate(today)
}

/**
 * 删除记录
 */
function deleteRecord(recordId) {
  try {
    const records = getAllRecords()
    const filtered = records.filter(r => r.id !== recordId)
    wx.setStorageSync(STORAGE_KEYS.RECORDS, filtered)
    return true
  } catch (e) {
    console.error('Failed to delete record:', e)
    return false
  }
}

/**
 * 清除今日所有记录
 */
function clearTodayRecords() {
  try {
    const records = getAllRecords()
    const today = new Date().toISOString().split('T')[0]
    const filtered = records.filter(r => r.date !== today)
    wx.setStorageSync(STORAGE_KEYS.RECORDS, filtered)
    return true
  } catch (e) {
    console.error('Failed to clear records:', e)
    return false
  }
}

/**
 * 获取历史记录（按日期分组）
 */
function getHistoryGroupedByDate(days = 7) {
  const records = getAllRecords()
  const grouped = {}

  records.forEach(record => {
    if (!grouped[record.date]) {
      grouped[record.date] = []
    }
    grouped[record.date].push(record)
  })

  // 计算每日总量
  const dailyTotals = []
  for (const date in grouped) {
    const total = grouped[date].reduce((sum, r) => sum + r.caffeineAmount, 0)
    dailyTotals.push({
      date,
      total,
      count: grouped[date].length,
      records: grouped[date]
    })
  }

  // 按日期排序
  dailyTotals.sort((a, b) => new Date(b.date) - new Date(a.date))

  return dailyTotals.slice(0, days)
}

/**
 * 获取用户设置
 */
function getSettings() {
  try {
    const settings = wx.getStorageSync(STORAGE_KEYS.SETTINGS)
    if (settings) {
      return {
        halfLifeHours: Number(settings.halfLifeHours) || 5,
        dailyLimit: Number(settings.dailyLimit) || 400,
        safeSleepLimit: Number(settings.safeSleepLimit) || 50
      }
    }
    return {
      halfLifeHours: 5,
      dailyLimit: 400,
      safeSleepLimit: 50
    }
  } catch (e) {
    console.error('Failed to get settings:', e)
    return {
      halfLifeHours: 5,
      dailyLimit: 400,
      safeSleepLimit: 50
    }
  }
}

/**
 * 保存用户设置
 */
function saveSettings(settings) {
  try {
    wx.setStorageSync(STORAGE_KEYS.SETTINGS, settings)
    return true
  } catch (e) {
    console.error('Failed to save settings:', e)
    return false
  }
}

/**
 * 获取统计数据
 */
function getStats() {
  const records = getAllRecords()
  const todayRecords = getDailyRecords()
  const todayTotal = todayRecords.reduce((sum, r) => sum + r.caffeineAmount, 0)

  // 本周记录
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const weekRecords = records.filter(r => new Date(r.consumeTime) >= oneWeekAgo)

  return {
    totalRecords: records.length,
    todayTotal,
    todayCount: todayRecords.length,
    weekTotal: weekRecords.reduce((sum, r) => sum + r.caffeineAmount, 0),
    averageDaily: records.length > 0
      ? records.reduce((sum, r) => sum + r.caffeineAmount, 0) / getUniqueDatesCount(records)
      : 0,
    topDrink: getTopDrink(records)
  }
}

function getUniqueDatesCount(records) {
  const dates = new Set(records.map(r => r.date))
  return dates.size
}

function getTopDrink(records) {
  const counts = {}
  records.forEach(r => {
    counts[r.drinkName] = (counts[r.drinkName] || 0) + 1
  })
  let maxName = null
  let maxCount = 0
  for (const name in counts) {
    if (counts[name] > maxCount) {
      maxCount = counts[name]
      maxName = name
    }
  }
  return maxName
}

module.exports = {
  STORAGE_KEYS,
  createRecord,
  addRecord,
  getAllRecords,
  getRecordsByDate,
  getDailyRecords,
  deleteRecord,
  clearTodayRecords,
  getHistoryGroupedByDate,
  getSettings,
  saveSettings,
  getStats
}
