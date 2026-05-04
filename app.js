// 全局应用逻辑
App({
  globalData: {
    currentCaffeine: 0,
    halfLifeHours: 5,
    dailyLimit: 400,
    safeSleepLimit: 50,
    updateInterval: null,
    eventListeners: {}  // 事件监听器存储
  },

  onLaunch() {
    this.loadSettings()
    this.startCaffeineUpdater()
  },

  onShow() {
    // 从后台返回时刷新数据
    this.refreshCaffeineFromStorage()
  },

  onHide() {
    this.stopCaffeineUpdater()
  },

  // 事件订阅
  on(eventName, callback) {
    if (!this.globalData.eventListeners[eventName]) {
      this.globalData.eventListeners[eventName] = []
    }
    this.globalData.eventListeners[eventName].push(callback)
  },

  // 事件取消订阅
  off(eventName, callback) {
    if (!this.globalData.eventListeners[eventName]) return
    this.globalData.eventListeners[eventName] = this.globalData.eventListeners[eventName].filter(cb => cb !== callback)
  },

  // 触发事件
  trigger(eventName, data) {
    if (!this.globalData.eventListeners[eventName]) return
    this.globalData.eventListeners[eventName].forEach(callback => {
      try {
        callback(data)
      } catch (e) {
        console.error('Event callback error:', e)
      }
    })
  },

  loadSettings() {
    try {
      const settings = wx.getStorageSync('settings')
      if (settings) {
        this.globalData.halfLifeHours = Number(settings.halfLifeHours) || 5
        this.globalData.dailyLimit = Number(settings.dailyLimit) || 400
        this.globalData.safeSleepLimit = Number(settings.safeSleepLimit) || 50
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
  },

  startCaffeineUpdater() {
    this.stopCaffeineUpdater()
    // 每30秒更新一次，减少计算频率但保持实时感
    this.globalData.updateInterval = setInterval(() => {
      this.refreshCaffeineFromStorage()
    }, 30000)
  },

  stopCaffeineUpdater() {
    if (this.globalData.updateInterval) {
      clearInterval(this.globalData.updateInterval)
      this.globalData.updateInterval = null
    }
  },

  refreshCaffeineFromStorage() {
    const storage = require('./utils/storage.js')
    const caffeine = require('./utils/caffeine.js')

    try {
      const todayRecords = storage.getDailyRecords()
      const currentCaffeine = caffeine.getCurrentCaffeine(todayRecords, this.globalData.halfLifeHours)
      this.globalData.currentCaffeine = currentCaffeine

      // 发送全局事件通知首页更新
      this.trigger('caffeineUpdate', { currentCaffeine })
    } catch (e) {
      console.error('Failed to refresh caffeine:', e)
    }
  },

  getCurrentCaffeine() {
    return this.globalData.currentCaffeine
  },

  setHalfLife(hours) {
    this.globalData.halfLifeHours = hours
    this.saveSettings()
    this.refreshCaffeineFromStorage()
  },

  setDailyLimit(limit) {
    this.globalData.dailyLimit = limit
    this.saveSettings()
  },

  setSafeSleepLimit(limit) {
    this.globalData.safeSleepLimit = limit
    this.saveSettings()
  },

  saveSettings() {
    try {
      wx.setStorageSync('settings', {
        halfLifeHours: this.globalData.halfLifeHours,
        dailyLimit: this.globalData.dailyLimit,
        safeSleepLimit: this.globalData.safeSleepLimit
      })
    } catch (e) {
      console.error('Failed to save settings:', e)
    }
  }
})
