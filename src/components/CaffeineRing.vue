<template>
  <div class="ring-wrapper">
    <div class="ring-bg">
      <!-- 外圈发光效果 -->
      <div class="ring-glow" :style="{ boxShadow: `0 0 20px 5px ${progressColor}33` }"></div>
      
      <!-- 进度条 -->
      <div class="ring-progress-container">
        <div class="ring-progress" :style="{
          background: `conic-gradient(
            ${progressColor} ${progressAngle}deg,
            transparent ${progressAngle}deg
          )`
        }"></div>
      </div>
      
      <!-- 内圈 -->
      <div class="ring-inner">
        <div class="caffeine-content">
          <span class="caffeine-val">{{currentCaffeine}}</span>
          <span class="caffeine-unit">mg</span>
        </div>
        <div class="caffeine-desc">当前体内咖啡因</div>
      </div>
    </div>

    <div :class="['status-badge', statusClass]">
      <div class="status-dot" :style="{ backgroundColor: progressColor }"></div>
      <span class="status-text">{{statusText}}</span>
    </div>

    <div class="time-tip" v-if="hoursUntilSafe > 0">
      <span class="tip-icon">🌙</span>
      <span>预计 <span class="highlight">{{safeTimeText}}</span> 降至睡眠安全线</span>
    </div>
    <div class="time-tip" v-else>
      <span class="tip-icon">✨</span>
      <span>当前咖啡因水平不会影响睡眠</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentCaffeine: {
    type: Number,
    default: 0
  },
  dailyLimit: {
    type: Number,
    default: 400
  },
  safeSleepLimit: {
    type: Number,
    default: 50
  },
  halfLifeHours: {
    type: Number,
    default: 5
  }
})

const state = computed(() => {
  const currentCaffeine = props.currentCaffeine
  const dailyLimit = props.dailyLimit
  const safeSleepLimit = props.safeSleepLimit
  const halfLifeHours = props.halfLifeHours

  const percent = Math.min(currentCaffeine / dailyLimit, 1)
  const angle = percent * 360

  let color = '#4CD964'
  let statusText = '安全'
  let statusClass = 'safe'

  if (currentCaffeine >= dailyLimit * 0.9) {
    color = '#FF5A5F'
    statusText = '严重超标'
    statusClass = 'danger'
  } else if (currentCaffeine >= dailyLimit * 0.7) {
    color = '#FFB84D'
    statusText = '接近上限'
    statusClass = 'warning'
  } else if (currentCaffeine > safeSleepLimit) {
    color = '#FFB84D'
    statusText = '偏高'
    statusClass = 'warning'
  }

  let hoursUntilSafe = 0
  let safeTimeText = ''

  if (currentCaffeine > safeSleepLimit) {
    const ratio = currentCaffeine / safeSleepLimit
    const halfLifesNeeded = Math.log2(ratio)
    hoursUntilSafe = halfLifeHours * halfLifesNeeded

    const safeDate = new Date()
    safeDate.setHours(safeDate.getHours() + hoursUntilSafe)
    const hours = String(safeDate.getHours()).padStart(2, '0')
    const minutes = String(safeDate.getMinutes()).padStart(2, '0')
    safeTimeText = `${hours}:${minutes}`
  }

  return {
    progressAngle: angle,
    progressColor: color,
    statusText,
    statusClass,
    hoursUntilSafe,
    safeTimeText
  }
})

const progressAngle = computed(() => state.value.progressAngle)
const progressColor = computed(() => state.value.progressColor)
const statusText = computed(() => state.value.statusText)
const statusClass = computed(() => state.value.statusClass)
const hoursUntilSafe = computed(() => state.value.hoursUntilSafe)
const safeTimeText = computed(() => state.value.safeTimeText)
</script>

<style scoped>
.ring-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0;
}

.ring-bg {
  position: relative;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: #242424;
  box-shadow: inset 5px 5px 10px rgba(0,0,0,0.5), inset -5px -5px 10px rgba(255,255,255,0.05);
  display: flex;
  justify-content: center;
  align-items: center;
}

.ring-glow {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  transition: box-shadow 0.5s ease;
}

.ring-progress-container {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  transform: rotate(-90deg);
  overflow: hidden;
  mask-image: radial-gradient(transparent 58%, black 60%);
  -webkit-mask-image: radial-gradient(transparent 58%, black 60%);
}

.ring-progress {
  width: 100%;
  height: 100%;
  transition: background 0.5s ease;
}

.ring-inner {
  position: relative;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: linear-gradient(145deg, #2a2a2a, #1f1f1f);
  box-shadow: 5px 5px 10px rgba(0,0,0,0.4), -5px -5px 10px rgba(255,255,255,0.03);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 2;
}

.caffeine-content {
  display: flex;
  align-items: baseline;
  justify-content: center;
}

.caffeine-val {
  font-size: 48px;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1;
  text-shadow: 0 2px 6px rgba(0,0,0,0.3);
  font-family: 'DIN Alternate', -apple-system, sans-serif;
}

.caffeine-unit {
  font-size: 14px;
  color: #888888;
  margin-left: 4px;
  font-weight: 500;
}

.caffeine-desc {
  margin-top: 6px;
  font-size: 12px;
  color: #888888;
  letter-spacing: 1px;
}

.status-badge {
  margin-top: 25px;
  padding: 7px 18px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,0.05);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-right: 6px;
  box-shadow: 0 0 4px currentColor;
}

.status-text {
  font-size: 13px;
  color: #E0E0E0;
  font-weight: 500;
}

.time-tip {
  margin-top: 12px;
  font-size: 13px;
  color: #A0A0A0;
  display: flex;
  align-items: center;
  background: rgba(0,0,0,0.2);
  padding: 8px 16px;
  border-radius: 8px;
}

.tip-icon {
  margin-right: 6px;
  font-size: 14px;
}

.highlight {
  color: #FFB84D;
  font-weight: bold;
  margin: 0 3px;
}
</style>