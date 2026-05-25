<template>
  <div class="sales-overview">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>销售数据看板</h2>
        <p>实时监控销售动态，掌握经营状况</p>
      </div>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="handleDateChange"
        />
        <el-button type="primary" @click="fetchData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报表
        </el-button>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon total-sales-icon">
          <el-icon><Money /></el-icon>
        </div>
        <div class="metric-content">
          <div class="metric-label">总销售额</div>
          <div class="metric-value">¥{{ formatMoney(totalSales) }}</div>
          <div class="metric-trend" :class="salesGrowth >= 0 ? 'up' : 'down'">
            <el-icon><ArrowUp v-if="salesGrowth >= 0" /><ArrowDown v-else /></el-icon>
            <span>{{ Math.abs(salesGrowth) }}%</span>
            <span class="trend-text">较上期</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon total-orders-icon">
          <el-icon><ShoppingCart /></el-icon>
        </div>
        <div class="metric-content">
          <div class="metric-label">总订单数</div>
          <div class="metric-value">{{ formatNumber(totalOrders) }}</div>
          <div class="metric-trend" :class="ordersGrowth >= 0 ? 'up' : 'down'">
            <el-icon><ArrowUp v-if="ordersGrowth >= 0" /><ArrowDown v-else /></el-icon>
            <span>{{ Math.abs(ordersGrowth) }}%</span>
            <span class="trend-text">较上期</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon-avg">
          <el-icon><Wallet /></el-icon>
        </div>
        <div class="metric-content">
          <div class="metric-label">客单价</div>
          <div class="metric-value">¥{{ formatMoney(avgOrderValue) }}</div>
          <div class="metric-trend">
            <span class="trend-text">平均每单金额</span>
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon-customers">
          <el-icon><User /></el-icon>
        </div>
        <div class="metric-content">
          <div class="metric-label">活跃用户</div>
          <div class="metric-value">{{ formatNumber(activeUsers) }}</div>
          <div class="metric-trend" :class="userGrowth >= 0 ? 'up' : 'down'">
            <el-icon><ArrowUp v-if="userGrowth >= 0" /><ArrowDown v-else /></el-icon>
            <span>{{ Math.abs(userGrowth) }}%</span>
            <span class="trend-text">较上期</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 销售趋势图 -->
    <div class="chart-card">
      <div class="chart-header">
        <h3>销售趋势分析</h3>
        <el-radio-group v-model="trendPeriod" size="small" @change="handlePeriodChange">
          <el-radio-button label="week">近7天</el-radio-button>
          <el-radio-button label="month">近30天</el-radio-button>
          <el-radio-button label="quarter">近90天</el-radio-button>
        </el-radio-group>
      </div>
      <div ref="trendChart" class="chart-container"></div>
    </div>

    <!-- 两列布局 -->
    <div class="two-columns">
      <!-- 热门水果排行 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>🍎 热门水果销量排行</h3>
          <span class="subtitle">TOP10</span>
        </div>
        <div ref="topProductsChart" class="chart-container-sm"></div>
      </div>

      <!-- 品类分布 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>📊 品类销售占比</h3>
        </div>
        <div ref="categoryChart" class="chart-container-sm"></div>
      </div>
    </div>

    <!-- 第二行两列 -->
    <div class="two-columns">
      <!-- 每日订单量 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>📦 每日订单量趋势</h3>
        </div>
        <div ref="ordersChart" class="chart-container-sm"></div>
      </div>

      <!-- 销售额区间分布 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>💰 销售额区间分布</h3>
        </div>
        <div ref="distributionChart" class="chart-container-sm"></div>
      </div>
    </div>

    <!-- 销售明细表格 -->
    <div class="table-card">
      <div class="table-header">
        <h3>📋 销售明细</h3>
        <div class="table-actions">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索商品名称"
            clearable
            style="width: 200px"
            @keyup.enter="searchData"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select v-model="categoryFilter" placeholder="全部分类" clearable @change="searchData">
            <el-option label="浆果类" value="浆果类" />
            <el-option label="热带水果" value="热带水果" />
            <el-option label="柑橘类" value="柑橘类" />
            <el-option label="核果类" value="核果类" />
            <el-option label="进口水果" value="进口水果" />
            <el-option label="国产水果" value="国产水果" />
            <el-option label="仁果类" value="仁果类" />
            <el-option label="瓜类" value="瓜类" />
          </el-select>
        </div>
      </div>

      <el-table :data="tableData" v-loading="tableLoading" stripe border style="width: 100%">
        <el-table-column prop="rank" label="排名" width="70" align="center">
          <template #default="{ $index }">
            <span class="rank-badge" :class="{ 'top3': $index < 3 }">{{ $index + 1 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="商品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="品类" width="100" />
        <el-table-column prop="sales" label="销量(kg/个)" width="120" align="center">
          <template #default="{ row }">
            <span class="sales-num">{{ formatNumber(row.sales) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="revenue" label="销售额(元)" width="140" align="center">
          <template #default="{ row }">
            <span class="revenue-num">¥{{ formatMoney(row.revenue) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="share" label="占比" width="100" align="center">
          <template #default="{ row }">
            <el-progress :percentage="row.share" :stroke-width="6" :show-text="false" />
            <span class="share-text">{{ row.share }}%</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Money, ShoppingCart, Wallet, User, Refresh, Download, Search, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import axios from 'axios'
import * as echarts from 'echarts'

// ==================== 数据状态 ====================
const loading = ref(false)
const tableLoading = ref(false)
const dateRange = ref([])
const trendPeriod = ref('week')
const searchKeyword = ref('')
const categoryFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tableData = ref([])

// 指标数据
const totalSales = ref(0)
const totalOrders = ref(0)
const avgOrderValue = ref(0)
const activeUsers = ref(0)
const salesGrowth = ref(0)
const ordersGrowth = ref(0)
const userGrowth = ref(0)

// 图表数据
const salesTrendData = ref({ dates: [], sales: [] })
const ordersTrendData = ref({ dates: [], orders: [] })
const productRankingData = ref([])
const categoryDistributionData = ref([])

// 图表实例
const trendChart = ref(null)
const topProductsChart = ref(null)
const categoryChart = ref(null)
const ordersChart = ref(null)
const distributionChart = ref(null)
let trendInstance = null
let topProductsInstance = null
let categoryInstance = null
let ordersInstance = null
let distributionInstance = null

// API基础路径
const API_BASE = '/admin/data/sales'

// ==================== 数据获取 ====================

// 获取图表数据
const fetchChartData = async () => {
  loading.value = true
  try {
    const params = {
      period: trendPeriod.value,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1]
    }
    Object.keys(params).forEach(key => params[key] === undefined && delete params[key])

    const response = await axios.get(API_BASE, { params })
    const res = response.data

    if (res.code === 200) {
      const data = res.data

      // 指标卡片
      totalSales.value = data.totalSales || 0
      totalOrders.value = data.totalOrders || 0
      avgOrderValue.value = data.avgOrderValue || 0
      activeUsers.value = data.activeUsers || 0
      salesGrowth.value = data.salesGrowth || 0
      ordersGrowth.value = data.ordersGrowth || 0
      userGrowth.value = data.userGrowth || 0

      // 趋势数据
      salesTrendData.value = data.salesTrend || { dates: [], sales: [] }
      ordersTrendData.value = data.ordersTrendData || { dates: [], orders: [] }
      productRankingData.value = data.productRanking || []
      categoryDistributionData.value = data.categoryDistribution || []

      // 渲染图表
      await nextTick()
      renderCharts()
    } else {
      ElMessage.error(res.message || '获取数据失败')
      loadMockChartData()
    }
  } catch (error) {
    console.error('获取图表数据失败:', error)
    ElMessage.error('加载数据失败')
    loadMockChartData()
  } finally {
    loading.value = false
  }
}

// 获取表格数据
const fetchTableData = async () => {
  tableLoading.value = true
  try {
    const params = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      period: trendPeriod.value,
      startDate: dateRange.value?.[0],
      endDate: dateRange.value?.[1],
      keyword: searchKeyword.value || undefined,
      category: categoryFilter.value || undefined
    }
    Object.keys(params).forEach(key => params[key] === undefined && delete params[key])

    const response = await axios.get(`${API_BASE}/detail`, { params })
    const res = response.data

    if (res.code === 200) {
      tableData.value = res.data?.list || []
      total.value = res.data?.total || 0
    } else {
      loadMockTableData()
    }
  } catch (error) {
    console.error('获取表格数据失败:', error)
    loadMockTableData()
  } finally {
    tableLoading.value = false
  }
}

// 刷新所有数据
const fetchData = async () => {
  await fetchChartData()
  await fetchTableData()
}

// ==================== 模拟数据（后端未实现时使用） ====================

const loadMockChartData = () => {
  totalSales.value = 5667.4
  totalOrders.value = 13
  avgOrderValue.value = 435.95
  activeUsers.value = 0
  salesGrowth.value = 186.2
  ordersGrowth.value = -43.5
  userGrowth.value = 0

  salesTrendData.value = {
    dates: ['04-02', '04-03', '04-04', '04-05', '04-06'],
    sales: [1229.7, 665, 1043.7, 925.5, 1803.5]
  }
  ordersTrendData.value = {
    dates: ['04-02', '04-03', '04-04', '04-05', '04-06'],
    orders: [2, 2, 2, 3, 4]
  }
  productRankingData.value = [
    { name: '海南金钻凤梨', value: 2394 },
    { name: '山东烟台苹果', value: 1669.5 },
    { name: '四川爱媛果冻橙', value: 995 },
    { name: '云南蜜桔', value: 554.7 },
    { name: 'sjamldaa', value: 712 },
    { name: '山东枣庄大吉利', value: 10 }
  ]
  categoryDistributionData.value = [
    { name: '进口水果', value: 59.8, revenue: 3389 },
    { name: '仁果类', value: 17.7, revenue: 1001.7 },
    { name: '国产水果', value: 12.7, revenue: 722 },
    { name: '浆果类', value: 9.8, revenue: 554.7 }
  ]

  nextTick(() => renderCharts())
}

const loadMockTableData = () => {
  tableData.value = [
    { rank: 1, productName: '海南金钻凤梨', categoryName: '进口水果', sales: 60, revenue: 2394, share: 42.2 },
    { rank: 2, productName: '山东烟台苹果', categoryName: '仁果类', sales: 105, revenue: 1669.5, share: 29.5 },
    { rank: 3, productName: '四川爱媛果冻橙', categoryName: '进口水果', sales: 50, revenue: 995, share: 17.6 },
    { rank: 4, productName: 'sjamldaa', categoryName: '国产水果', sales: 8, revenue: 712, share: 12.6 },
    { rank: 5, productName: '云南蜜桔', categoryName: '浆果类', sales: 43, revenue: 554.7, share: 9.8 },
    { rank: 6, productName: '山东枣庄大吉利', categoryName: '国产水果', sales: 250, revenue: 10, share: 0.2 }
  ]
  total.value = 6
}

// ==================== 图表渲染 ====================

const renderCharts = () => {
  renderTrendChart()
  renderTopProductsChart()
  renderCategoryChart()
  renderOrdersChart()
  renderDistributionChart()
}

const renderTrendChart = () => {
  if (!trendChart.value) return
  if (trendInstance) trendInstance.dispose()
  trendInstance = echarts.init(trendChart.value)

  trendInstance.setOption({
    tooltip: { trigger: 'axis' },
    grid: { top: 30, left: 50, right: 20, bottom: 20 },
    xAxis: { type: 'category', data: salesTrendData.value.dates },
    yAxis: { type: 'value', name: '销售额(元)' },
    series: [{
      name: '销售额',
      type: 'line',
      data: salesTrendData.value.sales,
      smooth: true,
      areaStyle: { color: 'rgba(103, 194, 58, 0.3)' },
      lineStyle: { color: '#67C23A', width: 3 },
      symbol: 'circle',
      symbolSize: 8,
      itemStyle: { color: '#67C23A' }
    }]
  })
}

const renderTopProductsChart = () => {
  if (!topProductsChart.value) return
  if (topProductsInstance) topProductsInstance.dispose()
  topProductsInstance = echarts.init(topProductsChart.value)

  const names = productRankingData.value.map(p => p.name)
  const values = productRankingData.value.map(p => p.value)

  topProductsInstance.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '15%', right: '5%', top: 20, bottom: 20 },
    xAxis: { type: 'value', name: '销售额(元)' },
    yAxis: { type: 'category', data: names, axisLabel: { fontSize: 11 } },
    series: [{
      type: 'bar',
      data: values,
      itemStyle: { borderRadius: [0, 4, 4, 0], color: '#E6A23C' }
    }]
  })
}

const renderCategoryChart = () => {
  if (!categoryChart.value) return
  if (categoryInstance) categoryInstance.dispose()
  categoryInstance = echarts.init(categoryChart.value)

  categoryInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left', top: 'center', textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: '55%',
      center: ['55%', '50%'],
      data: categoryDistributionData.value,
      label: { show: true, formatter: '{d}%', fontSize: 11 },
      emphasis: { scale: true }
    }]
  })
}

const renderOrdersChart = () => {
  if (!ordersChart.value) return
  if (ordersInstance) ordersInstance.dispose()
  ordersInstance = echarts.init(ordersChart.value)

  ordersInstance.setOption({
    tooltip: { trigger: 'axis' },
    grid: { top: 30, left: 50, right: 20, bottom: 20 },
    xAxis: { type: 'category', data: ordersTrendData.value.dates },
    yAxis: { type: 'value', name: '订单数(单)' },
    series: [{
      name: '订单量',
      type: 'bar',
      data: ordersTrendData.value.orders,
      itemStyle: { borderRadius: [4, 4, 0, 0], color: '#409EFF' }
    }]
  })
}

const renderDistributionChart = () => {
  if (!distributionChart.value) return
  if (distributionInstance) distributionInstance.dispose()
  distributionInstance = echarts.init(distributionChart.value)

  distributionInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left', textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { name: '0-50元', value: 25 },
        { name: '50-100元', value: 35 },
        { name: '100-200元', value: 25 },
        { name: '200元以上', value: 15 }
      ],
      label: { show: true, formatter: '{b}: {d}%' }
    }]
  })
}

// ==================== 辅助函数 ====================

const formatNumber = (num) => {
  if (!num) return '0'
  if (num >= 10000) return (num / 10000).toFixed(1) + 'w'
  return num.toLocaleString()
}

const formatMoney = (num) => {
  if (!num) return '0'
  if (num >= 10000) return (num / 10000).toFixed(1) + 'w'
  return num.toLocaleString()
}

// ==================== 事件处理 ====================

const handleDateChange = () => {
  currentPage.value = 1
  fetchData()
}

const handlePeriodChange = () => {
  currentPage.value = 1
  fetchData()
}

const searchData = () => {
  currentPage.value = 1
  fetchTableData()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  fetchTableData()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchTableData()
}

const exportReport = () => {
  ElMessage.success('报表导出功能开发中...')
}

// 窗口大小变化重新渲染图表
const handleResize = () => {
  [trendInstance, topProductsInstance, categoryInstance, ordersInstance, distributionInstance].forEach(chart => chart?.resize())
}

// ==================== 生命周期 ====================

onMounted(() => {
  fetchData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  ;[trendInstance, topProductsInstance, categoryInstance, ordersInstance, distributionInstance].forEach(chart => chart?.dispose())
})
</script>

<style scoped>
.sales-overview {
  padding: 20px;
  background: #f0f2f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.header-title h2 {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.header-title p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* 指标卡片 */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  transition: transform 0.2s;
}

.metric-card:hover { transform: translateY(-2px); }

.metric-icon, .metric-icon-avg, .metric-icon-customers {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  color: white;
}

.metric-icon { background: linear-gradient(135deg, #67C23A, #85CE47); }
.metric-icon-avg { background: linear-gradient(135deg, #E6A23C, #EBB563); }
.metric-icon-customers { background: linear-gradient(135deg, #409EFF, #66B1FF); }

.metric-content { flex: 1; }

.metric-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  margin-top: 8px;
}

.metric-trend.up { color: #67C23A; }
.metric-trend.down { color: #F56C6C; }
.trend-text { color: #909399; margin-left: 4px; }

/* 图表卡片 */
.chart-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #EBEEF5;
}

.chart-header h3 { margin: 0; font-size: 16px; font-weight: 600; }
.subtitle { font-size: 12px; color: #909399; }

.chart-container { height: 350px; width: 100%; }
.chart-container-sm { height: 280px; width: 100%; }

/* 两列布局 */
.two-columns {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

/* 表格卡片 */
.table-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  margin-top: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.table-header h3 { margin: 0; font-size: 16px; }

.table-actions { display: flex; gap: 12px; }

.rank-badge {
  display: inline-block;
  width: 28px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  background: #f5f7fa;
  border-radius: 8px;
  font-weight: 500;
}

.rank-badge.top3 { background: #FFD700; color: #333; }

.sales-num { color: #409EFF; font-weight: 500; }
.revenue-num { color: #67C23A; font-weight: 500; }
.share-text { margin-left: 8px; font-size: 12px; color: #909399; }

.pagination-wrapper { margin-top: 20px; display: flex; justify-content: flex-end; }

@media (max-width: 1200px) {
  .metrics-grid { grid-template-columns: repeat(2, 1fr); }
  .two-columns { grid-template-columns: 1fr; }
}
</style>
