// pages/index/index.js
const storage = require('../../utils/storage.js')
const caffeine = require('../../utils/caffeine.js')

Page({
  data: {
    currentDate: '',
    greeting: '',
    currentCaffeine: 0,
    dailyLimit: 400,
    safeSleepLimit: 50,
    todayRecords: [],
    updateTimer: null
  },

  onLoad() {
    this.updateDate()
    this.loadSettings()
    this.loadTodayRecords()
    this.updateCaffeineDisplay()
    this.boundHandleGlobalUpdate = this.handleGlobalUpdate.bind(this)
  },

  onShow() {
    // 页面显示时刷新数据
    this.loadTodayRecords()
    this.updateCaffeineDisplay()

    // 监听全局咖啡因更新事件
    getApp().on('caffeineUpdate', this.boundHandleGlobalUpdate)
  },

  onHide() {
    getApp().off('caffeineUpdate', this.boundHandleGlobalUpdate)
  },

  onUnload() {
    getApp().off('caffeineUpdate', this.boundHandleGlobalUpdate)
    if (this.data.updateTimer) {
      clearInterval(this.data.updateTimer)
    }
  },

  updateDate() {
    const now = new Date()
    const month = now.getMonth() + 1
    const day = now.getDate()
    const weekdays = ['日', '一', '二', '三', '四', '五', '六']
    const weekday = weekdays[now.getDay()]

    this.setData({
      currentDate: `${month}月${day}日 星期${weekday}`,
      greeting: this.getGreeting(now.getHours())
    })
  },

  getGreeting(hour) {
    if (hour < 6) return '夜深了'
    if (hour < 9) return '早上好'
    if (hour < 12) return '上午好'
    if (hour < 14) return '中午好'
    if (hour < 18) return '下午好'
    if (hour < 22) return '晚上好'
    return '夜深了'
  },

  loadSettings() {
    const settings = storage.getSettings()
    this.setData({
      halfLifeHours: settings.halfLifeHours,
      dailyLimit: settings.dailyLimit,
      safeSleepLimit: settings.safeSleepLimit
    })
  },

  loadTodayRecords() {
    const records = storage.getDailyRecords()

    // 格式化时间显示
    const formattedRecords = records.map(record => {
      const date = new Date(record.consumeTime)
      const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      return {
        ...record,
        timeStr
      }
    })

    this.setData({
      todayRecords: formattedRecords
    })
  },

  updateCaffeineDisplay() {
    const records = storage.getDailyRecords()
    const app = getApp()
    const current = caffeine.getCurrentCaffeine(records, app.globalData.halfLifeHours)

    this.setData({
      currentCaffeine: current
    })
  },

  handleGlobalUpdate(data) {
    this.setData({
      currentCaffeine: data.currentCaffeine
    })
  },

  handleClearToday() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空今日所有摄入记录吗？',
      confirmColor: '#FF5A5F',
      success: (res) => {
        if (res.confirm) {
          storage.clearTodayRecords()
          this.loadTodayRecords()
          this.updateCaffeineDisplay()
          wx.showToast({
            title: '已清空',
            icon: 'success',
            duration: 1500
          })
        }
      }
    })
  }
})
