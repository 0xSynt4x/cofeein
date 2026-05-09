<template>
  <div class="page-container">
    <div class="header">
      <div class="back-btn" @click="$emit('navigate', 'settings')">← 返回</div>
      <span class="page-title">权威咖啡因数据参考</span>
      <span class="page-desc">为了确保本项目数据的严谨性、科学性，MyCofinee 的核心计算模型及相关建议均参考了权威机构的官方数据。</span>
    </div>

    <div class="accordion">
      <!-- Section 1 -->
      <div class="accordion-item">
        <div class="accordion-header" @click="toggleSection(0)">
          <span class="accordion-title">一、 每日安全摄入上限（权威指南）</span>
          <span class="accordion-icon">{{ activeIndex === 0 ? '−' : '+' }}</span>
        </div>
        <div class="accordion-content" :class="{ show: activeIndex === 0 }">
          <div class="content-text">权威机构对不同人群的咖啡因安全摄入量有明确的界定：</div>
          <div class="content-group">
            <div class="content-subtitle">1. 健康成年人</div>
            <div class="content-bullet"><span class="bold">FDA 与 EFSA 统一标准</span>：健康成年人每天的安全咖啡因摄入量上限为 400毫克（mg）。这大约相当于4小杯（每杯约240ml/8盎司）现萃黑咖啡的量。</div>
            <div class="content-bullet"><span class="bold">单次摄入上限（EFSA数据）</span>：建议成年人单次摄入咖啡因的剂量不应超过 200毫克。</div>
            <div class="content-bullet"><span class="bold">急性中毒（FDA警告）</span>：短时间内快速摄入 1,200毫克 咖啡因可能会导致癫痫等严重的毒性反应。</div>
          </div>
          <div class="content-group">
            <div class="content-subtitle">2. 孕妇及哺乳期女性</div>
            <div class="content-bullet"><span class="bold">FDA 与 EFSA 建议</span>：孕期或哺乳期女性的每日咖啡因摄入量应严格控制在 200毫克 以下。</div>
          </div>
          <div class="content-group">
            <div class="content-subtitle">3. 儿童与青少年</div>
            <div class="content-bullet"><span class="bold">EFSA（欧洲食品安全局）</span>：建议儿童和青少年的每日安全摄入量为 不超过 3毫克/公斤（体重）。</div>
            <div class="content-bullet"><span class="bold">美国儿科学会与FDA</span>：不建议儿童摄入咖啡因；12岁至18岁的青少年每日咖啡因摄入量不应超过 100毫克。</div>
          </div>
        </div>
      </div>

      <!-- Section 2 -->
      <div class="accordion-item">
        <div class="accordion-header" @click="toggleSection(1)">
          <span class="accordion-title">二、 常见饮料咖啡因含量（权威数据）</span>
          <span class="accordion-icon">{{ activeIndex === 1 ? '−' : '+' }}</span>
        </div>
        <div class="accordion-content" :class="{ show: activeIndex === 1 }">
          <div class="content-text">以下数据源自美国农业部（USDA）数据库及妙佑医疗国际（Mayo Clinic）的统计，以标准杯 240毫升（8盎司） 为基准（浓缩咖啡除外）：</div>
          <div class="content-bullet">☕ <span class="bold">现萃咖啡（Brewed Coffee）</span>：约 96 mg / 240ml</div>
          <div class="content-bullet">☕ <span class="bold">意式浓缩咖啡（Espresso）</span>：约 63 - 64 mg / 30ml (1盎司)</div>
          <div class="content-bullet">❄️ <span class="bold">冷萃咖啡（Cold Brew）</span>：受浸泡时间影响很大，星巴克470ml杯型约含 196 mg</div>
          <div class="content-bullet">💧 <span class="bold">脱咖啡因咖啡（Decaf Coffee）</span>：并非完全没有，约 1 - 2 mg / 240ml</div>
          <div class="content-bullet">🫖 <span class="bold">红茶（Brewed Black Tea）</span>：约 47 - 48 mg / 240ml</div>
          <div class="content-bullet">🍵 <span class="bold">绿茶（Brewed Green Tea）</span>：约 28 - 29 mg / 240ml</div>
          <div class="content-bullet">🥤 <span class="bold">可乐（Cola）</span>：约 33 mg / 240ml</div>
          <div class="content-bullet">⚡ <span class="bold">能量饮料（Energy Drinks）</span>：常见品牌约含 79 - 100 mg / 240ml（大罐装可达 100-300 mg）</div>
          <div class="content-note">*(注：实际含量会因咖啡豆/茶叶品种、烘焙程度和萃取时间有所波动，但上述数值是医学界与营养学界通用的标准参考值)*</div>
        </div>
      </div>

      <!-- Section 3 -->
      <div class="accordion-item">
        <div class="accordion-header" @click="toggleSection(2)">
          <span class="accordion-title">三、 咖啡因的半衰期与代谢</span>
          <span class="accordion-icon">{{ activeIndex === 2 ? '−' : '+' }}</span>
        </div>
        <div class="accordion-content" :class="{ show: activeIndex === 2 }">
          <div class="content-text">咖啡因的代谢主要在肝脏中通过细胞色素 P450 1A2 (CYP1A2) 酶进行。它的半衰期（体内咖啡因浓度降至一半所需的时间）因人而异：</div>
          <div class="content-group">
            <div class="content-subtitle">1. 健康成年人</div>
            <div class="content-bullet">平均半衰期在 3 到 7 小时 之间，通常以 5 小时 左右为平均参考值。</div>
          </div>
          <div class="content-group">
            <div class="content-subtitle">2. 孕妇人群</div>
            <div class="content-bullet">由于孕期体内激素变化抑制了代谢酶的活性，孕妇代谢咖啡因的速度会大幅减慢。在妊娠晚期，半衰期甚至可延长至 15 到 16 小时。</div>
          </div>
          <div class="content-group">
            <div class="content-subtitle">3. 新生儿与早产儿</div>
            <div class="content-bullet">由于肝脏和肾脏功能尚未发育完全，新生儿的咖啡因半衰期极长，通常在 65 到 130 小时 之间，早产儿甚至可达 100 小时以上。</div>
          </div>
          <div class="content-group">
            <div class="content-subtitle">4. 其他影响因素</div>
            <div class="content-bullet"><span class="bold">口服避孕药</span>：由于甾体激素共用代谢酶，服用口服避孕药的女性咖啡因半衰期通常会延长一倍。</div>
            <div class="content-bullet"><span class="bold">吸烟者</span>：重度吸烟会加速咖啡因的清除，使其半衰期缩短多达一半。</div>
            <div class="content-bullet"><span class="bold">肝病患者</span>：肝脏疾病会降低 P450 酶的活性，从而显著延长咖啡因的半衰期。</div>
          </div>
        </div>
      </div>

      <!-- Section 4 -->
      <div class="accordion-item">
        <div class="accordion-header" @click="toggleSection(3)">
          <span class="accordion-title">四、 数据引用出处</span>
          <span class="accordion-icon">{{ activeIndex === 3 ? '−' : '+' }}</span>
        </div>
        <div class="accordion-content" :class="{ show: activeIndex === 3 }">
          <div class="content-bullet">✅ <span class="bold">每日上限数据来源</span>：U.S. Food and Drug Administration (FDA) & European Food Safety Authority (EFSA)。</div>
          <div class="content-bullet">✅ <span class="bold">饮品含量数据来源</span>：U.S. Department of Agriculture (USDA) FoodData Central & Mayo Clinic Nutrition Health Library。</div>
          <div class="content-bullet">✅ <span class="bold">代谢与半衰期数据来源</span>：National Center for Biotechnology Information (NCBI) & 临床药代动力学相关研究。</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const activeIndex = ref(-1)

const toggleSection = (index) => {
  activeIndex.value = activeIndex.value === index ? -1 : index
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: #1A1A1A;
  color: #FFFFFF;
  padding: 20px;
  box-sizing: border-box;
}

.header {
  margin-bottom: 20px;
}

.back-btn {
  color: #FF6B9D;
  margin-bottom: 16px;
  font-size: 16px;
  cursor: pointer;
  display: inline-block;
}

.page-title {
  display: block;
  font-size: 20px;
  font-weight: 700;
  color: #FF6B9D;
  margin-bottom: 8px;
}

.page-desc {
  display: block;
  font-size: 14px;
  color: #999999;
  line-height: 1.6;
}

.accordion {
  border-radius: 8px;
  overflow: hidden;
  background-color: #262626;
}

.accordion-item {
  border-bottom: 1px solid #333333;
}

.accordion-item:last-child {
  border-bottom: none;
}

.accordion-header {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #2D2D2D;
  cursor: pointer;
}

.accordion-title {
  font-size: 16px;
  font-weight: 600;
  color: #FFFFFF;
}

.accordion-icon {
  font-size: 18px;
  color: #FF6B9D;
  font-weight: 300;
}

.accordion-content {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease-out;
  background-color: #262626;
}

.accordion-content.show {
  max-height: 1500px;
  transition: max-height 0.5s ease-in;
  overflow-y: auto;
}

.content-text {
  padding: 12px 16px 4px;
  font-size: 14px;
  color: #CCCCCC;
  line-height: 1.6;
}

.content-group {
  padding: 8px 16px;
}

.content-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #FFB84D;
  margin-bottom: 6px;
}

.content-bullet {
  font-size: 14px;
  color: #CCCCCC;
  line-height: 1.6;
  margin-bottom: 6px;
  padding-left: 8px;
  position: relative;
}

.content-bullet::before {
  content: "•";
  position: absolute;
  left: 0;
  color: #666666;
}

.content-note {
  font-size: 12px;
  color: #888888;
  padding: 8px 16px 16px;
  font-style: italic;
  line-height: 1.5;
}

.bold {
  font-weight: 600;
  color: #EEEEEE;
}
</style>