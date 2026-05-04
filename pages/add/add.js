// pages/add/add.js
const storage = require('../../utils/storage.js')
const DRINK_DB = require('../../utils/drink-db.js')

Page({
  data: {
    categories: [],
    currentCategory: 'coffee',
    allDrinks: [],
    filteredDrinks: [],
    selectedDrink: null,
    selectedSize: 'MEDIUM',
    baseAmount: 0,
    showCustom: false,
    customAmount: '',
    previewAmount: 0,
    selectedTime: ''
  },

  onLoad() {
    this.initCategories()
    this.loadAllDrinks()
    this.setDefaultTime()
  },

  initCategories() {
    this.setData({
      categories: DRINK_DB.getCategories()
    })
  },

  loadAllDrinks() {
    const allDrinks = DRINK_DB.getAllDrinks()
    this.setData({
      allDrinks
    })
    this.filterDrinksByCategory(this.data.currentCategory)
  },

  setDefaultTime() {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    this.setData({
      selectedTime: `${hours}:${minutes}`
    })
  },

  filterDrinksByCategory(category) {
    const drinks = DRINK_DB.getDrinksByCategory(category)
    this.setData({
      filteredDrinks: drinks,
      selectedDrink: null
    })
  },

  handleCategoryChange(e) {
    const category = e.currentTarget.dataset.category
    this.setData({
      currentCategory: category
    })
    this.filterDrinksByCategory(category)
  },

  handleSelectDrink(e) {
    const drink = e.currentTarget.dataset.drink
    this.setData({
      selectedDrink: drink,
      baseAmount: drink.baseCaffeine,
      selectedSize: 'MEDIUM',
      previewAmount: drink.baseCaffeine,
      showCustom: false,
      customAmount: ''
    })
    this.calculatePreview()
  },

  handleSizeChange(e) {
    const size = e.currentTarget.dataset.size
    this.setData({
      selectedSize: size
    })
    this.calculatePreview()
  },

  handleTimeChange(e) {
    this.setData({
      selectedTime: e.detail.value
    })
  },

  toggleCustom() {
    this.setData({
      showCustom: !this.data.showCustom
    })
  },

  handleCustomInput(e) {
    this.setData({
      customAmount: e.detail.value
    })
    this.calculatePreview()
  },

  calculatePreview() {
    const { selectedDrink, selectedSize, showCustom, customAmount } = this.data

    let finalAmount
    if (showCustom && customAmount) {
      finalAmount = parseFloat(customAmount)
    } else if (selectedDrink && selectedDrink.sizes && selectedDrink.sizes.length > 0) {
      // 多杯型饮品：根据杯型索引直接取值（SMALL→中杯, MEDIUM→大杯, LARGE→超大杯）
      const sizeIndexMap = { 'SMALL': 0, 'MEDIUM': 1, 'LARGE': 2 }
      const sizeIndex = sizeIndexMap[selectedSize] || 0
      finalAmount = selectedDrink.sizes[sizeIndex].total
    } else {
      // 单一杯型饮品：基于基础值和乘数计算
      const multiplier = DRINK_DB.getServingMultiplier(selectedSize)
      finalAmount = Math.round(selectedDrink.baseCaffeine * multiplier)
    }

    if (isNaN(finalAmount) || finalAmount <= 0) {
      finalAmount = selectedDrink.baseCaffeine
    }

    this.setData({
      previewAmount: finalAmount
    })
  },

  handleClosePanel() {
    this.setData({
      selectedDrink: null,
      showCustom: false
    })
  },

  handleConfirm() {
    const { selectedDrink, selectedSize, previewAmount, selectedTime } = this.data

    if (!selectedDrink) {
      wx.showToast({
        title: '请选择饮品',
        icon: 'none'
      })
      return
    }

    // 解析时间
    const [hours, minutes] = selectedTime.split(':').map(Number)
    const consumeDate = new Date()
    consumeDate.setHours(hours, minutes, 0, 0)

    // 检查是否选择了未来时间
    if (consumeDate > new Date()) {
      wx.showModal({
        title: '时间提示',
        content: '摄入时间在当前时间之后，确认继续吗？',
        confirmColor: '#FF6B9D'
      }).then(res => {
        if (res.confirm) {
          this.saveRecord(consumeDate)
        }
      })
      return
    }

    this.saveRecord(consumeDate)
  },

  saveRecord(recordDate) {
    const { selectedDrink, selectedSize, previewAmount, showCustom, customAmount } = this.data

    // 使用自定义值或标准计算
    const finalAmount = showCustom && customAmount ? parseFloat(customAmount) : previewAmount

    const record = storage.createRecord(
      selectedDrink.id,
      selectedDrink.name,
      selectedDrink.baseCaffeine,
      selectedSize,
      finalAmount
    )

    // 使用传入的 recordDate
    record.consumeTime = recordDate.getTime()

    const success = storage.addRecord(record)

    if (success) {
      wx.showToast({
        title: '添加成功',
        icon: 'success',
        duration: 1500
      })

      // 触发全局更新事件
      const app = getApp()
      app.refreshCaffeineFromStorage()

      // 清空选择并返回首页
      setTimeout(() => {
        this.setData({
          selectedDrink: null,
          showCustom: false,
          selectedSize: 'MEDIUM',
          customAmount: ''
        })
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } else {
      wx.showToast({
        title: '添加失败',
        icon: 'error'
      })
    }
  }
})
