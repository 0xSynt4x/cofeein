/** components/caffeine-ring/caffeine-ring.js **/
Component({
  properties: {
    currentCaffeine: {
      type: Number,
      value: 0,
      observer: function(newVal) {
        this.updateProgress()
      }
    },
    dailyLimit: {
      type: Number,
      value: 400
    },
    safeSleepLimit: {
      type: Number,
      value: 50
    },
    halfLifeHours: {
      type: Number,
      value: 5
    }
  },

  data: {
    progressAngle: 0,
    progressColor: '#4CD964',
    statusText: '安全',
    statusClass: 'safe',
    hoursUntilSafe: 0,
    safeTimeText: ''
  },

  lifetimes: {
    attached() {
      this.updateProgress()
    }
  },

  methods: {
    updateProgress() {
      const { currentCaffeine, dailyLimit, safeSleepLimit, halfLifeHours } = this.properties

      // 计算进度百分比（相对于每日上限）
      const percent = Math.min(currentCaffeine / dailyLimit, 1)
      const angle = percent * 360

      // 确定状态颜色
      let color = '#4CD964' // 绿色 - 安全
      let statusText = '安全'
      let statusClass = 'safe'

      if (currentCaffeine >= dailyLimit * 0.9) {
        color = '#FF5A5F' // 红色 - 严重超标
        statusText = '严重超标'
        statusClass = 'danger'
      } else if (currentCaffeine >= dailyLimit * 0.7) {
        color = '#FFB84D' // 橙色 - 警告
        statusText = '接近上限'
        statusClass = 'warning'
      } else if (currentCaffeine > safeSleepLimit) {
        color = '#FFB84D'
        statusText = '偏高'
        statusClass = 'warning'
      }

      // 计算安全时间（使用正确的半衰期）
      let hoursUntilSafe = 0
      let safeTimeText = ''

      if (currentCaffeine > safeSleepLimit) {
        // 使用传入的半衰期参数，而非硬编码
        const ratio = currentCaffeine / safeSleepLimit
        const halfLifesNeeded = Math.log2(ratio)
        hoursUntilSafe = halfLifeHours * halfLifesNeeded

        const safeDate = new Date()
        safeDate.setHours(safeDate.getHours() + hoursUntilSafe)
        const hours = String(safeDate.getHours()).padStart(2, '0')
        const minutes = String(safeDate.getMinutes()).padStart(2, '0')
        safeTimeText = `${hours}:${minutes}`
      }

      this.setData({
        progressAngle: angle,
        progressColor: color,
        statusText,
        statusClass,
        hoursUntilSafe,
        safeTimeText
      })
    }
  }
})
