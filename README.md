# MyCofinee - 咖啡因追踪小程序

一个轻量级的微信小程序，帮助用户追踪每日咖啡因摄入量，预测咖啡因代谢情况，并提供安全摄入建议。

## 项目结构

```
mycofinee/
├── app.js              # 全局应用逻辑
├── app.json            # 页面路由与配置
├── app.wxss            # 全局样式
├── sitemap.json        # 小程序索引配置
├── assets/             # 图标资源
│   ├── home.png
│   ├── home-active.png
│   ├── add.png
│   ├── add-active.png
│   ├── history.png
│   ├── history-active.png
│   ├── settings.png
│   └── settings-active.png
├── utils/
│   ├── caffeine.js     # 咖啡因代谢计算引擎
│   ├── storage.js      # 本地存储封装
│   ├── drink-db.js     # 饮品咖啡因数据库
│   └── mock-data.js    # 测试数据生成器
├── pages/
│   ├── index/          # 仪表盘首页
│   ├── add/            # 添加摄入记录
│   ├── history/        # 历史统计分析
│   └── settings/       # 设置
└── components/
    └── caffeine-ring/  # 环形进度条组件
```

## 核心功能

### 1. 实时仪表盘 (首页)
- 环形进度条可视化当前体内咖啡因含量
- 实时计算代谢情况，每30秒自动更新
- 显示预计安全入睡时间
- 今日摄入记录列表

### 2. 添加记录
- 按分类(咖啡/茶/奶茶/功能饮料)浏览饮品
- 支持大/中/小杯选择
- 时间选择器支持回溯输入
- 自定义咖啡因含量（可选）

### 3. 历史统计
- 近7天摄入趋势图表（柱状图）
- 每日详细记录与总摄入量
- 显示最常饮用的饮品
- 超过安全阈值时高亮显示

### 4. 设置
- 调整咖啡因半衰期(3-8小时)
- 每日摄入上限设置
- 睡眠安全阈值设置
- 数据导出/清除

## 技术实现

### 代谢算法
采用一级消除动力学模型:
```
剩余量 = 初始量 × (0.5 ^ (经过时间 / 半衰期))
```
成人半衰期默认5小时。

### 数据持久化
使用微信小程序本地存储 API (`wx.setStorageSync` / `wx.getStorageSync`)，零服务器成本。

### 组件通信
- 全局状态管理通过 `app.js` 的 `globalData`
- 页面间使用 `wx.switchTab` 导航
- 组件事件通过 `wx.eventCenter` 广播

## 开发与调试

### 使用微信开发者工具打开项目
1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入项目，选择 `mycofinee` 目录
3. 填写 AppID（测试号或正式 AppID）
4. 点击编译运行

### 生成测试数据
在 `app.js` 的 `onLaunch` 中添加:
```javascript
const mock = require('./utils/mock-data.js')
mock.generateMockData()
```

或在控制台运行:
```javascript
const mock = require('./utils/mock-data.js')
mock.generateMockData()
```

### 清空所有数据
```javascript
const mock = require('./utils/mock-data.js')
mock.clearAllData()
```

## 注意事项

1. **数据准确性**：饮品咖啡因含量基于公开资料，实际数值可能因配方、制作方式、地区差异而有所不同。详细科学依据请参考 [权威咖啡因数据参考](DATA_REFERENCE.md)。
2. **代谢模型**：个体代谢速度存在差异，半衰期可手动调整以适应个人情况。
3. **图标资源**：TabBar 图标默认使用占位符，实际发布前请替换为合适的 PNG 图标（建议尺寸 81×81 px）。

## 后续优化方向

- [ ] 云端同步与多设备登录
- [ ] 更多饮品品牌数据库
- [ ] 代谢曲线可视化（Canvas绘制）
- [ ] 智能提醒（摄入过量、安全睡前提醒）
- [ ] 健康报告生成与分享

## 许可证

MIT License - 本项目仅供学习参考使用。
