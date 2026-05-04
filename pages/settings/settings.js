// pages/settings/settings.js
const storage = require('../../utils/storage.js')

Page({
  data: {
    halfLifeHours: 5,
    dailyLimit: 400,
    safeSleepLimit: 50
  },

  onLoad() {
    this.loadSettings()
  },

  onShow() {
    // 刷新设置，确保同步
    this.loadSettings()
  },

  loadSettings() {
    const settings = storage.getSettings()
    this.setData({
      halfLifeHours: settings.halfLifeHours,
      dailyLimit: settings.dailyLimit,
      safeSleepLimit: settings.safeSleepLimit
    })
  },

  handleHalfLifeChange(e) {
    const value = e.detail.value
    this.setData({ halfLifeHours: value })
    this.saveAllSettings()
  },

  handleDailyLimitChange(e) {
    const value = e.detail.value
    this.setData({ dailyLimit: value })
    this.saveAllSettings()
  },

  handleSafeLimitChange(e) {
    const value = e.detail.value
    this.setData({ safeSleepLimit: value })
    this.saveAllSettings()
  },

  saveAllSettings() {
    const { halfLifeHours, dailyLimit, safeSleepLimit } = this.data
    storage.saveSettings({
      halfLifeHours,
      dailyLimit,
      safeSleepLimit
    })

    // 同步更新app全局数据
    const app = getApp()
    app.setHalfLife(halfLifeHours)
    app.setDailyLimit(dailyLimit)
    app.setSafeSleepLimit(safeSleepLimit)
  },

  handleAbout() {
    wx.navigateTo({
      url: '/pages/about/about'
    })
  },

  handleExportData() {
    const records = storage.getAllRecords()

    if (records.length === 0) {
      wx.showToast({
        title: '暂无数据',
        icon: 'none'
      })
      return
    }

    // 生成CSV格式数据
    let csv = '日期,时间,饮品名称,咖啡因含量(mg),总摄入量\n'

    records.forEach(record => {
      const date = new Date(record.consumeTime)
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      csv += `${dateStr},${timeStr},${record.drinkName},${record.caffeineAmount},${record.caffeineAmount}\n`
    })

    wx.showModal({
      title: '导出数据',
      content: `已记录 ${records.length} 条数据。开发阶段暂不支持文件导出功能。`,
      showCancel: false
    })
  },

  handleClearAll() {
    wx.showModal({
      title: '确认清除',
      content: '此操作将删除所有历史记录，包括今日记录，确定要继续吗？',
      confirmColor: '#FF5A5F',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('caffeine_records')
            wx.showToast({
              title: '已清除',
              icon: 'success'
            })

            // 刷新首页
            setTimeout(() => {
              const pages = getCurrentPages()
              const indexPage = pages.find(p => p.route === 'pages/index/index')
              if (indexPage) {
                indexPage.loadTodayRecords()
                indexPage.updateCaffeineDisplay()
              }
            }, 100)
          } catch (e) {
            wx.showToast({
              title: '清除失败',
              icon: 'error'
            })
          }
        }
      }
    })
  }
})
