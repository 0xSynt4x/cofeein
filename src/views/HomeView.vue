<template>
  <div class="page-container">
    <div class="top-nav">
      <div class="user-greeting">
        <span class="greeting-text">{{ greeting }}</span>
        <span class="date-text">{{ currentDate }}</span>
      </div>
      <div class="avatar-placeholder">☕</div>
    </div>

    <div class="dashboard-area">
      <CaffeineRing
        :currentCaffeine="currentCaffeine"
        :dailyLimit="dailyLimit"
        :safeSleepLimit="safeSleepLimit"
        :halfLifeHours="halfLifeHours"
      />
    </div>

    <div class="records-area">
      <div class="section-header">
        <span class="section-title">今日摄入</span>
        <span class="section-subtitle" v-if="todayRecords.length > 0">共 {{ todayRecords.length }} 杯</span>
      </div>

      <div class="records-scroll" v-if="todayRecords.length > 0">
        <div class="record-card" v-for="(item, index) in todayRecords" :key="index">
          <div class="record-icon-wrap">
            <span class="record-icon">{{ item.category === 'coffee' ? '☕' : (item.category === 'tea' ? '🍵' : '🥤') }}</span>
          </div>
          <div class="record-info">
            <span class="record-name">{{ item.drinkName }}</span>
            <span class="record-time">{{ formatTime(item.consumeTime) }} · {{ item.size === 'LARGE' ? '大杯' : (item.size === 'SMALL' ? '小杯' : '中杯') }}</span>
          </div>
          <div class="record-value">
            <span class="val">+{{ item.caffeineAmount }}</span>
            <span class="unit">mg</span>
          </div>
        </div>
        <div class="bottom-spacer"></div>
      </div>

      <div class="empty-state" v-else>
        <div class="empty-icon">🍃</div>
        <span class="empty-title">今天还没喝过饮料</span>
        <span class="empty-desc">保持清醒，适度饮用</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import CaffeineRing from '../components/CaffeineRing.vue'
import { storage } from '../utils/storage.js'
import { caffeineUtils } from '../utils/caffeine.js'

const currentDate = ref('')
const greeting = ref('')
const currentCaffeine = ref(0)
const dailyLimit = ref(400)
const safeSleepLimit = ref(50)
const halfLifeHours = ref(5)
const todayRecords = ref([])

let updateTimer = null

const updateDate = () => {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const weekday = weekdays[now.getDay()]

  currentDate.value = `${month}月${day}日 星期${weekday}`
  const hour = now.getHours()
  if (hour < 6) greeting.value = '夜深了'
  else if (hour < 9) greeting.value = '早上好'
  else if (hour < 12) greeting.value = '上午好'
  else if (hour < 14) greeting.value = '中午好'
  else if (hour < 18) greeting.value = '下午好'
  else if (hour < 22) greeting.value = '晚上好'
  else greeting.value = '夜深了'
}

const loadSettings = () => {
  const settings = storage.getSettings()
  halfLifeHours.value = settings.halfLifeHours
  dailyLimit.value = settings.dailyLimit
  safeSleepLimit.value = settings.safeSleepLimit
}

const loadTodayRecords = () => {
  todayRecords.value = storage.getDailyRecords()
}

const updateCaffeineDisplay = () => {
  const records = storage.getDailyRecords()
  currentCaffeine.value = caffeineUtils.getCurrentCaffeine(records, halfLifeHours.value)
}

const formatTime = (timeStr) => {
  const date = new Date(timeStr)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const handleClearToday = () => {
  if (confirm('确定要清空今日所有摄入记录吗？')) {
    storage.clearTodayRecords()
    loadTodayRecords()
    updateCaffeineDisplay()
  }
}

onMounted(() => {
  updateDate()
  loadSettings()
  loadTodayRecords()
  updateCaffeineDisplay()

  // 每分钟更新一次当前咖啡因
  updateTimer = setInterval(() => {
    updateCaffeineDisplay()
  }, 60000)
})

onUnmounted(() => {
  if (updateTimer) {
    clearInterval(updateTimer)
  }
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.user-greeting {
  display: flex;
  flex-direction: column;
}

.greeting-text {
  font-size: 24px;
  font-weight: bold;
}

.date-text {
  font-size: 14px;
  color: var(--text-sub);
  margin-top: 4px;
}

.avatar-placeholder {
  font-size: 32px;
}

.dashboard-area {
  margin-bottom: 30px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
}

.section-subtitle {
  font-size: 14px;
  color: var(--text-sub);
}

.record-card {
  display: flex;
  align-items: center;
  background-color: var(--panel-bg);
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 12px;
}

.record-icon-wrap {
  width: 48px;
  height: 48px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 16px;
  font-size: 24px;
}

.record-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.record-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.record-time {
  font-size: 12px;
  color: var(--text-sub);
}

.record-value {
  display: flex;
  align-items: baseline;
  color: var(--primary);
}

.val {
  font-size: 20px;
  font-weight: bold;
}

.unit {
  font-size: 12px;
  margin-left: 2px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 0;
  color: var(--text-sub);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-title {
  font-size: 16px;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
}
</style>