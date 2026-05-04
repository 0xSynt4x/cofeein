/**
 * 咖啡因代谢计算引擎
 * 基于一级消除动力学模型（半衰期衰减）
 */

/**
 * 计算当前体内剩余咖啡因总量
 * @param {Array} records - 今日摄入记录数组
 * @param {Number} halfLifeHours - 半衰期（小时），默认5
 * @returns {Number} 当前剩余咖啡因总量 (mg)
 */
function getCurrentCaffeine(records, halfLifeHours = 5) {
  if (!records || records.length === 0) {
    return 0
  }

  const now = Date.now()
  const halfLifeMs = halfLifeHours * 60 * 60 * 1000

  let totalCaffeine = 0

  records.forEach(record => {
    const timeElapsed = now - record.consumeTime // 经过的毫秒数
    const halfLifesPassed = timeElapsed / halfLifeMs

    // 剩余量 = 初始量 × (0.5 ^ (经过时间 / 半衰期))
    const remaining = record.caffeineAmount * Math.pow(0.5, halfLifesPassed)

    // 只累加大于0.01mg的量，避免无限小的浮点数累加
    if (remaining > 0.01) {
      totalCaffeine += remaining
    }
  })

  // 保留1位小数
  return Math.round(totalCaffeine * 10) / 10
}

/**
 * 计算指定时间点的咖啡因量
 * @param {Number} consumeTime - 摄入时间戳
 * @param {Number} amount - 摄入量 (mg)
 * @param {Number} targetTime - 目标时间戳
 * @param {Number} halfLifeHours - 半衰期（小时）
 * @returns {Number} 目标时刻剩余咖啡因
 */
function getCaffeineAtTime(consumeTime, amount, targetTime, halfLifeHours = 5) {
  const timeElapsed = targetTime - consumeTime
  if (timeElapsed <= 0) return amount

  const halfLifeMs = halfLifeHours * 60 * 60 * 1000
  const halfLifesPassed = timeElapsed / halfLifeMs
  const remaining = amount * Math.pow(0.5, halfLifesPassed)

  return Math.round(remaining * 10) / 10
}

/**
 * 计算咖啡因完全代谢所需时间（降至阈值以下）
 * @param {Number} amount - 当前摄入量 (mg)
 * @param {Number} threshold - 目标阈值 (mg)，默认50mg（睡眠安全线）
 * @param {Number} halfLifeHours - 半衰期（小时）
 * @returns {Number} 需要的时间（小时）
 */
function getTimeToThreshold(amount, threshold = 50, halfLifeHours = 5) {
  if (amount <= threshold) return 0

  // amount * (0.5 ^ (t / halfLife)) = threshold
  // => 0.5 ^ (t / halfLife) = threshold / amount
  // => (t / halfLife) = log2(amount / threshold)
  // => t = halfLife * log2(amount / threshold)

  const ratio = amount / threshold
  const halfLifesNeeded = Math.log2(ratio)
  const hours = halfLifeHours * halfLifesNeeded

  return Math.ceil(hours * 10) / 10 // 保留1位小数
}

/**
 * 预测入睡安全时间
 * @param {Array} currentRecords - 当前已摄入记录
 * @param {Number} safeLimit - 安全阈值 (mg)
 * @param {Number} halfLifeHours - 半衰期
 * @param {Number} desiredSleepTime - 期望入睡时间戳（可选）
 * @returns {Object} 预测结果
 */
function predictSleepSafety(records, safeLimit = 50, halfLifeHours = 5, desiredSleepTime = null) {
  const currentCaffeine = getCurrentCaffeine(records, halfLifeHours)

  if (currentCaffeine <= safeLimit) {
    return {
      safe: true,
      message: '当前咖啡因已低于安全阈值，可以安心入睡',
      hoursUntilSafe: 0,
      safeTime: new Date()
    }
  }

  const hoursToSafe = getTimeToThreshold(currentCaffeine, safeLimit, halfLifeHours)

  let safeTime = new Date()
  safeTime.setHours(safeTime.getHours() + hoursToSafe)

  if (desiredSleepTime) {
    const desiredTime = new Date(desiredSleepTime)
    if (desiredTime > safeTime) {
      return {
        safe: false,
        message: `咖啡因将在 ${hoursToSafe.toFixed(1)} 小时后降至安全线，建议 ${safeTime.getHours()}:${String(safeTime.getMinutes()).padStart(2, '0')} 后再入睡`,
        hoursUntilSafe: hoursToSafe,
        safeTime,
        canSleepAtDesired: true
      }
    } else {
      return {
        safe: false,
        message: `为确保安全，请在 ${safeTime.getHours()}:${String(safeTime.getMinutes()).padStart(2, '0')} 前完成摄入，才能安心在期望时间入睡`,
        hoursUntilSafe: hoursToSafe,
        safeTime,
        canSleepAtDesired: false
      }
    }
  }

  return {
    safe: false,
    message: `咖啡因将在 ${hoursToSafe.toFixed(1)} 小时后降至安全水平，建议 ${safeTime.getHours()}:${String(safeTime.getMinutes()).padStart(2, '0')} 后再入睡`,
    hoursUntilSafe: hoursToSafe,
    safeTime
  }
}

/**
 * 计算今日已摄入的咖啡因总量（不考虑代谢）
 */
function getTotalConsumed(records) {
  if (!records || records.length === 0) return 0
  return records.reduce((sum, r) => sum + r.caffeineAmount, 0)
}

/**
 * 获取代谢曲线数据点
 * 用于绘制未来几小时的代谢趋势图
 */
function getMetabolismCurve(records, halfLifeHours = 5, hoursAhead = 8) {
  const now = Date.now()
  const points = []

  // 当前点
  points.push({
    time: now,
    caffeine: getCurrentCaffeine(records, halfLifeHours)
  })

  // 未来每小时一个点
  for (let i = 1; i <= hoursAhead; i++) {
    const futureTime = now + i * 60 * 60 * 1000
    let caffeineAtFuture = 0

    records.forEach(record => {
      const remaining = getCaffeineAtTime(record.consumeTime, record.caffeineAmount, futureTime, halfLifeHours)
      caffeineAtFuture += remaining
    })

    points.push({
      time: futureTime,
      caffeine: Math.round(caffeineAtFuture * 10) / 10,
      hourOffset: i
    })
  }

  return points
}

module.exports = {
  getCurrentCaffeine,
  getCaffeineAtTime,
  getTimeToThreshold,
  predictSleepSafety,
  getTotalConsumed,
  getMetabolismCurve
}
