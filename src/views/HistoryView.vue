<template>
  <div class="page-container">
    <div class="header">
      <span class="page-title">历史分析</span>
    </div>

    <div class="overview-cards">
      <div class="data-card">
        <span class="card-label">本周总计</span>
        <div class="card-val-wrap">
          <span class="card-val">{{ stats.weekTotal }}</span>
          <span class="card-unit">mg</span>
        </div>
      </div>
      <div class="data-card">
        <span class="card-label">日均摄入</span>
        <div class="card-val-wrap">
          <span class="card-val">{{ stats.averageDaily }}</span>
          <span class="card-unit">mg</span>
        </div>
      </div>
    </div>

    <div class="chart-box">
      <div class="box-header">
        <span class="box-title">近7天趋势</span>
      </div>
      <div class="bar-chart">
        <div class="bar-item" v-for="item in chartData" :key="item.date">
          <div class="bar-track">
            <div class="bar-fill" :style="{ height: item.percent + '%', background: item.color }"></div>
          </div>
          <span class="bar-date">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <div class="history-list">
      <div class="box-header">
        <span class="box-title">每日明细</span>
      </div>
      
      <div class="daily-group" v-for="day in historyData" :key="day.date">
        <div class="daily-header">
          <div class="daily-date-info">
            <span class="daily-date">{{ day.dateDisplay }}</span>
            <span class="daily-count">{{ day.count }}杯</span>
          </div>
          <span class="daily-total" :class="{ 'text-danger': day.total >= 400 }">{{ day.total }}mg</span>
        </div>
        
        <div class="daily-records">
          <div class="record-row" v-for="record in day.records" :key="record.id">
            <div class="row-left">
              <div class="row-dot"></div>
              <span class="row-name">{{ record.drinkName }}</span>
            </div>
            <span class="row-amount">+{{ record.caffeineAmount }}</span>
          </div>
        </div>
      </div>

      <div class="empty-state" v-if="historyData.filter(d => d.count > 0).length === 0">
        <span class="empty-icon">📊</span>
        <span class="empty-text">暂无足够的数据</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { storage } from '../utils/storage.js'

const stats = ref({
  weekTotal: 0,
  averageDaily: 0
})
const chartData = ref([])
const historyData = ref([])

const loadHistory = () => {
  const history = storage.getHistoryGroupedByDate(7)
  const currentStats = storage.getStats()

  stats.value = {
    weekTotal: currentStats.weekTotal,
    averageDaily: currentStats.averageDaily.toFixed(1)
  }

  const maxTotal = Math.max(...history.map(d => d.total), 400)
  const labels = []
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    labels.push(`${date.getMonth() + 1}/${date.getDate()}`)
  }

  const reversedHistory = [...history].reverse()
  chartData.value = reversedHistory.map((day, index) => ({
    date: day.date,
    label: labels[index] || '',
    total: day.total,
    percent: (day.total / maxTotal) * 100,
    color: day.total >= 400 ? '#FF5A5F' : day.total >= 280 ? '#FFB84D' : '#FF6B9D'
  }))

  historyData.value = history.filter(day => day.count > 0).map(day => ({
    ...day,
    dateDisplay: formatDateDisplay(day.date)
  }))
}

const formatDateDisplay = (dateStr) => {
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const weekday = weekdays[date.getDay()]
  return `${month}月${day}日 ${weekday}`
}

onMounted(() => {
  loadHistory()
})

// Since we are not using keep-alive currently, onMounted runs on every visit
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
}

.overview-cards {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.data-card {
  flex: 1;
  background-color: var(--panel-bg);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

.card-label {
  font-size: 14px;
  color: var(--text-sub);
  margin-bottom: 8px;
}

.card-val-wrap {
  display: flex;
  align-items: baseline;
}

.card-val {
  font-size: 28px;
  font-weight: bold;
  color: var(--primary);
}

.card-unit {
  font-size: 12px;
  margin-left: 4px;
  color: var(--text-sub);
}

.chart-box {
  background-color: var(--panel-bg);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 24px;
}

.box-header {
  margin-bottom: 16px;
}

.box-title {
  font-size: 16px;
  font-weight: 500;
}

.bar-chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 150px;
  padding-top: 20px;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 14%;
}

.bar-track {
  width: 12px;
  height: 100px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  margin-bottom: 8px;
  position: relative;
  display: flex;
  align-items: flex-end;
}

.bar-fill {
  width: 100%;
  border-radius: 6px;
  min-height: 4px;
}

.bar-date {
  font-size: 10px;
  color: var(--text-sub);
}

.history-list {
  margin-bottom: 20px;
}

.daily-group {
  background-color: var(--panel-bg);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.daily-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.daily-date-info {
  display: flex;
  align-items: baseline;
}

.daily-date {
  font-size: 16px;
  font-weight: 500;
  margin-right: 8px;
}

.daily-count {
  font-size: 12px;
  color: var(--text-sub);
}

.daily-total {
  font-size: 16px;
  font-weight: bold;
}

.text-danger {
  color: #FF5A5F;
}

.daily-records {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.row-left {
  display: flex;
  align-items: center;
}

.row-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--primary);
  margin-right: 8px;
}

.row-name {
  font-size: 14px;
}

.row-amount {
  font-size: 14px;
  color: var(--text-sub);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 0;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-text {
  font-size: 14px;
  color: var(--text-sub);
}
</style>