// pages/history/history.js
const storage = require('../../utils/storage.js')
const caffeine = require('../../utils/caffeine.js')

Page({
  data: {
    stats: {
      weekTotal: 0,
      averageDaily: 0
    },
    chartData: [],
    historyData: []
  },

  onLoad() {
    this.loadHistory()
  },

  onShow() {
    this.loadHistory()
  },

  loadHistory() {
    const history = storage.getHistoryGroupedByDate(7)
    const stats = storage.getStats()

    // 准备图表数据
    const chartData = this.prepareChartData(history)

    // 格式化历史数据
    const formattedHistory = history.map(day => ({
      ...day,
      dateDisplay: this.formatDateDisplay(day.date),
      topDrink: day.records.length > 0 ? this.getTopDrink(day.records) : null
    }))

    this.setData({
      historyData: formattedHistory,
      chartData,
      stats: {
        weekTotal: stats.weekTotal,
        averageDaily: stats.averageDaily.toFixed(1)
      }
    })
  },

  prepareChartData(history) {
    // 找到最大值用于归一化
    const maxTotal = Math.max(...history.map(d => d.total), 400) // 至少以400为满刻度

    // 生成过去7天的日期标签（包括今天）
    const labels = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const month = date.getMonth() + 1
      const day = date.getDate()
      labels.push(`${month}/${day}`)
    }

    // 构建Chart Data
    // 注意：history已经是按日期倒序排列的，需要反转来匹配从左到右的时间顺序
    const reversedHistory = [...history].reverse()

    return reversedHistory.map((day, index) => ({
      date: day.date,
      label: labels[index] || '',
      total: day.total,
      percent: (day.total / maxTotal) * 100,
      color: day.total >= 400 ? '#FF5A5F' : day.total >= 280 ? '#FFB84D' : '#FF6B9D'
    }))
  },

  getTopDrink(records) {
    const counts = {}
    records.forEach(r => {
      counts[r.drinkName] = (counts[r.drinkName] || 0) + 1
    })
    let maxName = ''
    let maxCount = 0
    for (const name in counts) {
      if (counts[name] > maxCount) {
        maxCount = counts[name]
        maxName = name
      }
    }
    return maxName
  },

  formatDateDisplay(dateStr) {
    const date = new Date(dateStr)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekday = weekdays[date.getDay()]
    return `${month}月${day}日 ${weekday}`
  }
})
