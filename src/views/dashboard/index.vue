<template>
  <div class="dashboard">
    <!-- 顶部四张统计卡片 -->
    <div class="stat-grid">
      <div v-for="item in stats" :key="item.label" class="stat-card">
        <div class="stat-info">
          <p class="stat-label">{{ item.label }}</p>
          <p class="stat-value">{{ item.value }}</p>
          <p class="stat-trend" :class="item.delta >= 0 ? 'is-up' : 'is-down'">
            <span>较昨日</span>
            <span>{{ item.delta >= 0 ? '+' : '' }}{{ item.delta }}%</span>
            <el-icon class="trend-icon">
              <component :is="item.delta >= 0 ? CaretTop : CaretBottom" />
            </el-icon>
          </p>
        </div>
        <img :src="item.icon" class="stat-icon" :alt="item.label" />
      </div>
    </div>

    <div class="bottom-grid">
      <!-- 数据趋势 -->
      <section class="panel chart-panel">
        <header class="panel-header">
          <h3 class="panel-title">数据趋势</h3>
          <div class="range-tabs">
            <button
              v-for="opt in rangeOptions"
              :key="opt.key"
              class="range-tab"
              :class="{ active: range === opt.key }"
              @click="range = opt.key"
            >
              {{ opt.label }}
            </button>
          </div>
        </header>

        <div class="chart-wrap">
          <svg :viewBox="`0 0 ${W} ${H}`" class="chart-svg">
            <!-- 横向网格线 + 左侧刻度 -->
            <g v-for="tick in ticksLeft" :key="`l-${tick}`">
              <line
                :x1="LEFT"
                :x2="W - RIGHT"
                :y1="yLeft(tick)"
                :y2="yLeft(tick)"
                class="grid-line"
              />
              <text :x="LEFT - 10" :y="yLeft(tick) + 4" class="axis-text" text-anchor="end">
                {{ tick.toLocaleString() }}
              </text>
            </g>

            <!-- 右侧刻度 -->
            <text
              v-for="tick in ticksRight"
              :key="`r-${tick}`"
              :x="W - RIGHT + 10"
              :y="yRight(tick) + 4"
              class="axis-text"
              text-anchor="start"
            >
              {{ tick }}
            </text>

            <!-- 柱状：访问量 -->
            <rect
              v-for="(bar, i) in bars"
              :key="`bar-${i}`"
              :x="bar.x"
              :y="bar.y"
              :width="bar.w"
              :height="bar.h"
              rx="3"
              class="bar"
            />

            <!-- 折线：用户数 / 订单量 -->
            <polyline :points="pathUsers" class="line line-users" />
            <polyline :points="pathOrders" class="line line-orders" />

            <!-- 折线节点圆点 -->
            <circle
              v-for="(p, i) in pointsUsers"
              :key="`pu-${i}`"
              :cx="p.x"
              :cy="p.y"
              r="3.5"
              class="dot dot-users"
              :class="{ 'is-active': activeIndex === i }"
            />
            <circle
              v-for="(p, i) in pointsOrders"
              :key="`po-${i}`"
              :cx="p.x"
              :cy="p.y"
              r="3.5"
              class="dot dot-orders"
              :class="{ 'is-active': activeIndex === i }"
            />

            <!-- X 轴文字（数据多时抽样显示） -->
            <text
              v-for="item in visibleXLabels"
              :key="`x-${item.index}`"
              :x="item.x"
              :y="H - 12"
              class="axis-text"
              text-anchor="middle"
            >
              {{ item.label }}
            </text>

            <!-- 鼠标热区：用于 hover 显示提示框 -->
            <rect
              v-for="(band, i) in hitBands"
              :key="`hit-${i}`"
              :x="band.x"
              :y="TOP"
              :width="band.w"
              :height="PLOT_H"
              fill="transparent"
              @mouseenter="activeIndex = i"
              @mouseleave="activeIndex = null"
            />
          </svg>

          <!-- 悬浮提示框 -->
          <div
            v-if="activeItem"
            class="chart-tip"
            :style="{ left: tipLeft, top: tipTop }"
          >
            <p class="tip-title">{{ activeItem.label }}</p>
            <p class="tip-row">
              <span class="legend-dot dot-bar"></span>访问量
              <b>{{ activeItem.visits.toLocaleString() }}</b>
            </p>
            <p class="tip-row">
              <span class="legend-dot dot-users"></span>用户数
              <b>{{ activeItem.users }}</b>
            </p>
            <p class="tip-row">
              <span class="legend-dot dot-orders"></span>订单量
              <b>{{ activeItem.orders }}</b>
            </p>
          </div>
        </div>

        <ul class="chart-legend">
          <li><span class="legend-dot dot-bar"></span>访问量</li>
          <li><span class="legend-dot dot-users"></span>用户数</li>
          <li><span class="legend-dot dot-orders"></span>订单量</li>
        </ul>
      </section>

      <!-- 最新动态 -->
      <section class="panel activity-panel">
        <header class="panel-header">
          <h3 class="panel-title">最新动态</h3>
          <a class="link-more" href="javascript:void(0)">查看更多</a>
        </header>

        <ul class="activity-list">
          <li v-for="item in activities" :key="item.title" class="activity-item">
            <span class="activity-icon" :class="item.theme">
              <el-icon><component :is="item.icon" /></el-icon>
            </span>
            <div class="activity-body">
              <p class="activity-title">{{ item.title }}</p>
              <p class="activity-desc">{{ item.desc }}</p>
            </div>
            <span class="activity-time">{{ item.time }}</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { CaretTop, CaretBottom, UserFilled, Document, ShoppingBag, Bell } from '@element-plus/icons-vue'

import iconUser from '@/assets/icons/png/stat-user.png'
import iconVisitor from '@/assets/icons/png/stat-visitor.png'
import iconOrder from '@/assets/icons/png/stat-order.png'
import iconTodo from '@/assets/icons/png/stat-todo.png'

// 组件名要和路由 name 一致，keep-alive 的 include 才能命中
defineOptions({ name: 'Dashboard' })

/* ---------------- 顶部统计卡片 ---------------- */
const stats = [
  { label: '总用户数', value: '12,580', delta: 12, icon: iconUser },
  { label: '今日访问', value: '3,682', delta: 8, icon: iconVisitor },
  { label: '订单数量', value: '982', delta: 15, icon: iconOrder },
  { label: '待办事项', value: '16', delta: -3, icon: iconTodo },
]

/* ---------------- 最新动态 ---------------- */
const activities = [
  {
    title: '新用户注册',
    desc: '张三 刚刚注册了账号',
    time: '1分钟前',
    theme: 'is-green',
    icon: UserFilled,
  },
  {
    title: '新订单生成',
    desc: '订单号：202405070001',
    time: '10分钟前',
    theme: 'is-blue',
    icon: Document,
  },
  {
    title: '商品库存预警',
    desc: '商品「智能手表」库存不足',
    time: '30分钟前',
    theme: 'is-orange',
    icon: ShoppingBag,
  },
  {
    title: '系统通知',
    desc: '系统将于今晚 23:00 进行维护升级',
    time: '1小时前',
    theme: 'is-purple',
    icon: Bell,
  },
]

/* ---------------- 图表基础尺寸 ---------------- */
const W = 720
const H = 320
const LEFT = 56
const RIGHT = 56
const TOP = 24
const BOTTOM = 40
const PLOT_W = W - LEFT - RIGHT
const PLOT_H = H - TOP - BOTTOM

/* ---------------- 图表数据（Mock） ---------------- */
type Dataset = { labels: string[]; visits: number[]; users: number[]; orders: number[] }

const range = ref<'7d' | '30d' | '12m'>('7d')
const rangeOptions = [
  { key: '7d' as const, label: '近7天' },
  { key: '30d' as const, label: '近30天' },
  { key: '12m' as const, label: '近12个月' },
]

/** 固定种子的伪随机，保证每次渲染数据一致（Mock 数据不需要真随机） */
function seedRandom(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/** 生成最近 n 天的日期标签，格式 MM-DD */
function buildDayLabels(n: number) {
  const labels: string[] = []
  const today = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    labels.push(`${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  }
  return labels
}

/** 生成最近 n 个月的标签，格式 YYYY-MM 简写为 M月 */
function buildMonthLabels(n: number) {
  const labels: string[] = []
  const today = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
    labels.push(`${d.getMonth() + 1}月`)
  }
  return labels
}

function buildSeries(n: number, seedBase: number) {
  const visits: number[] = []
  const users: number[] = []
  const orders: number[] = []
  for (let i = 0; i < n; i++) {
    visits.push(2000 + Math.round(seedRandom(seedBase + i) * 1600))
    users.push(220 + Math.round(seedRandom(seedBase + i + 37) * 380))
    orders.push(150 + Math.round(seedRandom(seedBase + i + 71) * 170))
  }
  return { visits, users, orders }
}

const datasets: Record<'7d' | '30d' | '12m', Dataset> = {
  '7d': { labels: buildDayLabels(7), ...buildSeries(7, 1) },
  '30d': { labels: buildDayLabels(30), ...buildSeries(30, 101) },
  '12m': { labels: buildMonthLabels(12), ...buildSeries(12, 201) },
}

const currentData = computed(() => datasets[range.value])

/* ---------------- 坐标换算 ---------------- */
const maxLeft = computed(() => {
  const max = Math.max(...currentData.value.visits)
  return Math.max(1000, Math.ceil(max / 1000) * 1000)
})

const maxRight = computed(() => {
  const max = Math.max(...currentData.value.users, ...currentData.value.orders)
  return Math.max(200, Math.ceil(max / 200) * 200)
})

const ticksLeft = computed(() => {
  const list: number[] = []
  for (let t = 0; t <= maxLeft.value; t += 1000) list.push(t)
  return list
})

const ticksRight = computed(() => {
  const list: number[] = []
  for (let t = 0; t <= maxRight.value; t += 200) list.push(t)
  return list
})

function yLeft(v: number) {
  return TOP + PLOT_H - (v / maxLeft.value) * PLOT_H
}

function yRight(v: number) {
  return TOP + PLOT_H - (v / maxRight.value) * PLOT_H
}

/* ---------------- 柱状 ---------------- */
const bandW = computed(() => PLOT_W / currentData.value.labels.length)

const bars = computed(() => {
  const n = currentData.value.labels.length
  const barW = Math.min(bandW.value * 0.45, 28)
  return currentData.value.visits.map((v: number, i: number) => {
    const y = yLeft(v)
    // 柱数很少时也保留最小高度，避免 0 值看起来像没画
    const h = Math.max(TOP + PLOT_H - y, 2)
    return { x: LEFT + bandW.value * i + (bandW.value - barW) / 2, y, w: barW, h }
  })
})

/* ---------------- 折线 ---------------- */
function buildPoints(values: number[], scale: 'left' | 'right') {
  return values.map((v: number, i: number) => ({
    x: LEFT + bandW.value * i + bandW.value / 2,
    y: (scale === 'left' ? yLeft(v) : yRight(v)),
  }))
}

const pointsUsers = computed(() => buildPoints(currentData.value.users, 'right'))
const pointsOrders = computed(() => buildPoints(currentData.value.orders, 'right'))

const pathUsers = computed(() => pointsUsers.value.map((p) => `${p.x},${p.y}`).join(' '))
const pathOrders = computed(() => pointsOrders.value.map((p) => `${p.x},${p.y}`).join(' '))

/* ---------------- X 轴文字抽样 ---------------- */
const visibleXLabels = computed(() => {
  const labels = currentData.value.labels
  // 数据点多时隔几个显示一个，避免文字挤在一起
  const step = labels.length > 12 ? Math.ceil(labels.length / 8) : 1
  return labels
    .map((label: string, index: number) => ({
      label,
      index,
      x: LEFT + bandW.value * index + bandW.value / 2,
    }))
    .filter((item: { index: number }) => item.index % step === 0)
})

/* ---------------- 鼠标热区 + 提示框 ---------------- */
const activeIndex = ref<number | null>(null)

/** 当前 hover 的那一天数据，用 ?? 兜底满足严格模式下的下标类型检查 */
const activeItem = computed(() => {
  const i = activeIndex.value
  if (i === null) return null
  const d = currentData.value
  return {
    label: d.labels[i] ?? '',
    visits: d.visits[i] ?? 0,
    users: d.users[i] ?? 0,
    orders: d.orders[i] ?? 0,
  }
})

const hitBands = computed(() =>
  currentData.value.labels.map((_: string, i: number) => ({
    x: LEFT + bandW.value * i,
    w: bandW.value,
  })),
)

/** 提示框按 SVG 百分比定位，随容器宽度自适应 */
const tipLeft = computed(() => {
  if (activeIndex.value === null) return '0%'
  const x = LEFT + bandW.value * activeIndex.value + bandW.value / 2
  return `${(x / W) * 100}%`
})

const tipTop = computed(() => `${(TOP / H) * 100}%`)
</script>

<style lang="scss" scoped>
.dashboard {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100%;
  box-sizing: border-box;
}

/* 顶部统计卡片 */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.25s ease, transform 0.25s ease;

  &:hover {
    box-shadow: 0 6px 16px rgba(66, 185, 131, 0.15);
    transform: translateY(-2px);
  }
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.stat-value {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
  color: #909399;

  span:nth-child(2) {
    font-weight: 600;
  }

  &.is-up span:nth-child(2),
  &.is-up .trend-icon {
    color: #42b983;
  }

  &.is-down span:nth-child(2),
  &.is-down .trend-icon {
    color: #ff4d4f;
  }
}

.trend-icon {
  font-size: 12px;
}

.stat-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

/* 下方两栏 */
.bottom-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
  align-items: start;
}

.panel {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  padding: 16px 20px 20px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.range-tabs {
  display: inline-flex;
  padding: 2px;
  background: #f2f3f5;
  border-radius: 6px;
}

.range-tab {
  padding: 4px 12px;
  font-size: 12px;
  color: #606266;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;

  &.active {
    color: #fff;
    background: #42b983;
  }
}

/* 图表 */
.chart-wrap {
  position: relative;
  width: 100%;
}

.chart-svg {
  display: block;
  width: 100%;
  height: auto;
}

.grid-line {
  stroke: #ebeef5;
  stroke-width: 1;
}

.axis-text {
  font-size: 11px;
  fill: #909399;
}

.bar {
  fill: #42b983;
  opacity: 0.85;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 1;
  }
}

.line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}

.line-users {
  stroke: #2f8f64;
}

.line-orders {
  stroke: #9fe8c9;
  stroke-width: 2.5;
}

.dot {
  fill: #fff;
  stroke-width: 2;

  &.dot-users {
    stroke: #2f8f64;
  }

  &.dot-orders {
    stroke: #9fe8c9;
  }

  &.is-active {
    r: 5;
  }
}

.chart-tip {
  position: absolute;
  transform: translate(-50%, 0);
  min-width: 132px;
  padding: 10px 12px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
  font-size: 12px;
  pointer-events: none;
  z-index: 10;
}

.tip-title {
  margin-bottom: 6px;
  font-weight: 600;
  color: #1f2937;
}

.tip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  line-height: 20px;
  color: #606266;

  b {
    color: #1f2937;
  }
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 50%;
  vertical-align: middle;
}

.dot-bar {
  background: #42b983;
}

.dot-users {
  background: #2f8f64;
}

.dot-orders {
  background: #9fe8c9;
}

/* 最新动态 */
.activity-list {
  display: flex;
  flex-direction: column;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;

  & + & {
    border-top: 1px solid #ebeef5;
  }
}

.activity-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  flex-shrink: 0;
  font-size: 18px;

  &.is-green {
    color: #42b983;
    background: #e8f5ef;
  }

  &.is-blue {
    color: #409eff;
    background: #e8f2fe;
  }

  &.is-orange {
    color: #ff9a3c;
    background: #fff1e6;
  }

  &.is-purple {
    color: #9254de;
    background: #f2e9fd;
  }
}

.activity-body {
  flex: 1;
  min-width: 0;
}

.activity-title {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

.activity-desc {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-time {
  font-size: 12px;
  color: #c0c4cc;
  flex-shrink: 0;
}

.link-more {
  font-size: 12px;
  color: #42b983;
  text-decoration: none;
}

/* 响应式：窄屏折成两列 */
@media (max-width: 1280px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bottom-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
