<template>
  <div class="page-container">
    <h2>记录饮品</h2>
    
    <div class="category-tabs">
      <div 
        class="tab-pill" 
        v-for="cat in categories" 
        :key="cat.value"
        :class="{ active: currentCategory === cat.value }"
        @click="handleCategoryChange(cat.value)"
      >
        {{ cat.label }}
      </div>
    </div>

    <div class="drink-list">
      <div 
        class="drink-item" 
        v-for="drink in filteredDrinks" 
        :key="drink.drinkId"
        @click="handleSelectDrink(drink)"
      >
        <div class="drink-info">
          <span class="drink-icon">{{ getIcon(drink.category) }}</span>
          <div class="drink-text">
            <span class="drink-name">{{ drink.name }}</span>
            <span class="drink-brand">{{ drink.brand }}</span>
          </div>
        </div>
        <div class="drink-caffeine-tag">{{ drink.baseCaffeine }}mg</div>
      </div>
    </div>

    <!-- Bottom sheet -->
    <div class="overlay" v-if="selectedDrink" @click="handleClosePanel"></div>
    <div class="bottom-sheet" :class="{ show: selectedDrink }">
      <div class="sheet-header" v-if="selectedDrink">
        <div class="selected-drink-info">
          <span class="selected-name">{{ selectedDrink.name }}</span>
          <span class="selected-brand">{{ selectedDrink.brand }}</span>
        </div>
        <div class="close-btn" @click="handleClosePanel">×</div>
      </div>

      <div class="sheet-body" v-if="selectedDrink">
        <div class="config-section">
          <label>选择杯型</label>
          <div class="size-selector">
            <div class="size-item" :class="{ active: selectedSize === 'SMALL' }" @click="handleSizeChange('SMALL')">中杯</div>
            <div class="size-item" :class="{ active: selectedSize === 'MEDIUM' }" @click="handleSizeChange('MEDIUM')">大杯</div>
            <div class="size-item" :class="{ active: selectedSize === 'LARGE' }" @click="handleSizeChange('LARGE')">超大杯</div>
          </div>
        </div>

        <div class="config-section">
          <label>饮用时间</label>
          <input type="time" v-model="selectedTime" class="time-input" />
        </div>

        <div class="preview-card">
          <div class="preview-info">
            <span class="preview-title">预估摄入咖啡因</span>
            <span class="preview-desc">基于标准配方估算</span>
          </div>
          <div class="preview-val-wrap">
            <span class="preview-val">{{ previewAmount }}</span>
            <span class="preview-unit">mg</span>
          </div>
        </div>
      </div>

      <div class="sheet-footer">
        <div class="btn-confirm" @click="handleConfirm">记录这杯</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { storage } from '../utils/storage.js'
import * as DRINK_DB from '../utils/drink-db.js'

const categories = ref([])
const currentCategory = ref('coffee')
const allDrinks = ref({})
const filteredDrinks = ref([])
const selectedDrink = ref(null)
const selectedSize = ref('MEDIUM')
const previewAmount = ref(0)
const selectedTime = ref('')

onMounted(() => {
  categories.value = DRINK_DB.getCategories()
  allDrinks.value = DRINK_DB.getAllDrinks()
  filterDrinksByCategory(currentCategory.value)
  
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  selectedTime.value = `${hours}:${minutes}`
})

const getIcon = (category) => {
  if (category === 'coffee') return '☕'
  if (category === 'tea') return '🍵'
  if (category === 'energyDrink') return '⚡'
  return '🥤'
}

const filterDrinksByCategory = (category) => {
  filteredDrinks.value = DRINK_DB.getDrinksByCategory(category)
}

const handleCategoryChange = (category) => {
  currentCategory.value = category
  filterDrinksByCategory(category)
}

const handleSelectDrink = (drink) => {
  selectedDrink.value = drink
  selectedSize.value = 'MEDIUM'
  calculatePreview(drink, 'MEDIUM')
}

const handleSizeChange = (size) => {
  selectedSize.value = size
  calculatePreview(selectedDrink.value, size)
}

const calculatePreview = (drink, size) => {
  if (!drink) return
  let finalAmount = 0
  if (drink.sizes && drink.sizes.length > 0) {
    const sizeIndexMap = { 'SMALL': 0, 'MEDIUM': 1, 'LARGE': 2 }
    const sizeIndex = Math.min(sizeIndexMap[size], drink.sizes.length - 1)
    finalAmount = drink.sizes[sizeIndex].total
  } else {
    const multiplier = DRINK_DB.getServingMultiplier(size)
    finalAmount = Math.round(drink.baseCaffeine * multiplier)
  }
  previewAmount.value = finalAmount
}

const handleClosePanel = () => {
  selectedDrink.value = null
}

const handleConfirm = () => {
  if (!selectedDrink.value) return
  
  const [hours, minutes] = selectedTime.value.split(':').map(Number)
  const consumeDate = new Date()
  consumeDate.setHours(hours, minutes, 0, 0)

  if (consumeDate > new Date()) {
    if (!confirm('摄入时间在当前时间之后，确认继续吗？')) {
      return
    }
  }

  const record = {
    id: Date.now().toString(),
    drinkName: selectedDrink.value.name,
    caffeineAmount: previewAmount.value,
    category: selectedDrink.value.category,
    size: selectedSize.value,
    consumeTime: consumeDate.getTime()
  }

  storage.addRecord(record)
  alert('添加成功')
  handleClosePanel()
}
</script>

<style scoped>
.page-container {
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.category-tabs {
  display: flex;
  overflow-x: auto;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 5px;
}

.tab-pill {
  padding: 8px 16px;
  border-radius: 20px;
  background: var(--panel-bg);
  color: var(--text-sub);
  white-space: nowrap;
  cursor: pointer;
  font-size: 14px;
}

.tab-pill.active {
  background: var(--primary);
  color: white;
}

.drink-list {
  flex: 1;
  overflow-y: auto;
}

.drink-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--panel-bg);
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 12px;
  cursor: pointer;
}

.drink-info {
  display: flex;
  align-items: center;
}

.drink-icon {
  font-size: 24px;
  margin-right: 12px;
  background: rgba(255,255,255,0.05);
  width: 44px;
  height: 44px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
}

.drink-text {
  display: flex;
  flex-direction: column;
}

.drink-name {
  font-size: 16px;
  font-weight: 500;
}

.drink-brand {
  font-size: 12px;
  color: var(--text-sub);
  margin-top: 4px;
}

.drink-caffeine-tag {
  background: rgba(255, 107, 157, 0.1);
  color: var(--primary);
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: bold;
}

/* Bottom Sheet */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.6);
  z-index: 100;
}

.bottom-sheet {
  position: fixed;
  bottom: -100%;
  left: 0;
  right: 0;
  background: var(--bg-color);
  border-radius: 20px 20px 0 0;
  z-index: 101;
  transition: bottom 0.3s ease;
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}

.bottom-sheet.show {
  bottom: 0;
}

.sheet-header {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.selected-drink-info {
  display: flex;
  flex-direction: column;
}

.selected-name {
  font-size: 18px;
  font-weight: bold;
}

.selected-brand {
  font-size: 14px;
  color: var(--text-sub);
}

.close-btn {
  font-size: 24px;
  color: var(--text-sub);
  cursor: pointer;
  width: 30px;
  height: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.sheet-body {
  padding: 20px;
  overflow-y: auto;
}

.config-section {
  margin-bottom: 24px;
}

.config-section label {
  display: block;
  font-size: 14px;
  color: var(--text-sub);
  margin-bottom: 12px;
}

.size-selector {
  display: flex;
  gap: 12px;
}

.size-item {
  flex: 1;
  background: var(--panel-bg);
  padding: 12px 0;
  text-align: center;
  border-radius: 8px;
  font-size: 14px;
  border: 1px solid transparent;
  cursor: pointer;
}

.size-item.active {
  border-color: var(--primary);
  color: var(--primary);
  background: rgba(255, 107, 157, 0.1);
}

.time-input {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: none;
  background: var(--panel-bg);
  color: white;
  font-size: 16px;
}

.preview-card {
  background: linear-gradient(135deg, rgba(255, 107, 157, 0.2), rgba(255, 107, 157, 0.05));
  padding: 16px;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(255, 107, 157, 0.3);
}

.preview-info {
  display: flex;
  flex-direction: column;
}

.preview-title {
  font-size: 16px;
  font-weight: bold;
}

.preview-desc {
  font-size: 12px;
  color: var(--text-sub);
  margin-top: 4px;
}

.preview-val-wrap {
  display: flex;
  align-items: baseline;
  color: var(--primary);
}

.preview-val {
  font-size: 28px;
  font-weight: bold;
}

.preview-unit {
  font-size: 14px;
  margin-left: 4px;
}

.sheet-footer {
  padding: 20px;
  padding-bottom: calc(20px + env(safe-area-inset-bottom));
}

.btn-confirm {
  background: var(--primary);
  color: white;
  text-align: center;
  padding: 16px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}
</style>