<template>
  <div class="page-container">
    <div class="header">
      <span class="page-title">系统设置</span>
    </div>

    <div class="settings-group">
      <div class="group-title">参数配置</div>
      
      <div class="setting-card">
        <div class="setting-header">
          <div class="setting-info">
            <span class="setting-name">代谢半衰期</span>
            <span class="setting-desc">个体差异，一般为4-6小时</span>
          </div>
          <span class="setting-val">{{halfLifeHours}} 小时</span>
        </div>
        <input type="range" class="slider-control" min="3" max="8" step="0.5" v-model.number="halfLifeHours" @change="saveSettings" />
      </div>

      <div class="setting-card">
        <div class="setting-header">
          <div class="setting-info">
            <span class="setting-name">每日安全上限</span>
            <span class="setting-desc">成人建议不超过400mg</span>
          </div>
          <span class="setting-val">{{dailyLimit}} mg</span>
        </div>
        <input type="range" class="slider-control slider-warning" min="200" max="600" step="50" v-model.number="dailyLimit" @change="saveSettings" />
      </div>

      <div class="setting-card">
        <div class="setting-header">
          <div class="setting-info">
            <span class="setting-name">睡眠安全线</span>
            <span class="setting-desc">睡前体内需低于此浓度</span>
          </div>
          <span class="setting-val">{{safeSleepLimit}} mg</span>
        </div>
        <input type="range" class="slider-control slider-safe" min="0" max="100" step="10" v-model.number="safeSleepLimit" @change="saveSettings" />
      </div>
    </div>

    <div class="settings-group">
      <div class="group-title">数据与系统</div>
      
      <div class="action-list">
        <div class="action-item" @click="$emit('navigate', 'about')">
          <div class="action-left">
            <span class="action-icon">📖</span>
            <span class="action-name">关于与科学参考</span>
          </div>
          <span class="action-arrow">›</span>
        </div>

        <div class="action-item" @click="handleExportData">
          <div class="action-left">
            <span class="action-icon">📄</span>
            <span class="action-name">导出数据</span>
          </div>
          <span class="action-arrow">›</span>
        </div>
        
        <div class="action-item" @click="handleClearAll">
          <div class="action-left">
            <span class="action-icon">🗑️</span>
            <span class="action-name text-danger">清除所有记录</span>
          </div>
          <span class="action-arrow">›</span>
        </div>
      </div>
    </div>

    <div class="footer-info">
      <span class="app-name">MyCofinee v1.0.0</span>
      <span class="app-desc">保持清醒，健康饮用</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { storage } from '../utils/storage.js'

const halfLifeHours = ref(5)
const dailyLimit = ref(400)
const safeSleepLimit = ref(50)

onMounted(() => {
  const settings = storage.getSettings()
  halfLifeHours.value = settings.halfLifeHours
  dailyLimit.value = settings.dailyLimit
  safeSleepLimit.value = settings.safeSleepLimit
})

const saveSettings = () => {
  storage.saveSettings({
    halfLifeHours: halfLifeHours.value,
    dailyLimit: dailyLimit.value,
    safeSleepLimit: safeSleepLimit.value
  })
}

const handleExportData = () => {
  const records = storage.getAllRecords()
  if (records.length === 0) {
    alert('暂无数据')
    return
  }
  let csv = '日期,时间,饮品名称,咖啡因含量(mg)\n'
  records.forEach(record => {
    const date = new Date(record.consumeTime)
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    csv += `${dateStr},${timeStr},${record.drinkName},${record.caffeineAmount}\n`
  })
  alert(`已记录 ${records.length} 条数据。开发阶段暂不支持文件导出功能，请在控制台查看。`)
  console.log(csv)
}

const handleClearAll = () => {
  if (confirm('此操作将删除所有历史记录，包括今日记录，确定要继续吗？')) {
    storage.clearTodayRecords()
    localStorage.removeItem('mycofinee_records_all')
    alert('已清除')
  }
}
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

.settings-group {
  margin-bottom: 30px;
}

.group-title {
  font-size: 14px;
  color: var(--text-sub);
  margin-bottom: 12px;
  padding-left: 4px;
}

.setting-card {
  background-color: var(--panel-bg);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.setting-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.setting-info {
  display: flex;
  flex-direction: column;
}

.setting-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.setting-desc {
  font-size: 12px;
  color: var(--text-sub);
}

.setting-val {
  font-size: 16px;
  color: var(--primary);
  font-weight: bold;
}

.slider-control {
  width: 100%;
  accent-color: var(--primary);
}

.slider-warning {
  accent-color: #FFB84D;
}

.slider-safe {
  accent-color: #4CD964;
}

.action-list {
  background-color: var(--panel-bg);
  border-radius: 12px;
  overflow: hidden;
}

.action-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
}

.action-item:last-child {
  border-bottom: none;
}

.action-left {
  display: flex;
  align-items: center;
}

.action-icon {
  font-size: 20px;
  margin-right: 12px;
}

.action-name {
  font-size: 16px;
}

.action-arrow {
  color: var(--text-sub);
  font-size: 20px;
}

.text-danger {
  color: #FF5A5F;
}

.footer-info {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.app-name {
  font-size: 14px;
  color: var(--text-sub);
  margin-bottom: 4px;
}

.app-desc {
  font-size: 12px;
  color: #666;
}
</style>