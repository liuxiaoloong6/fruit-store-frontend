<template>
  <div class="merchant-statistics">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>📊 数据可视化</h2>
        <p>销售数据分析、商品销量排行</p>
      </div>
      <div class="header-right">
        <el-radio-group v-model="dateRange" size="small" @change="handleDateRangeChange">
          <el-radio-button label="week">本周</el-radio-button>
          <el-radio-button label="month">本月</el-radio-button>
          <el-radio-button label="quarter">本季度</el-radio-button>
          <el-radio-button label="year">本年</el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="refreshData" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 销售总额卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="24">
        <el-card class="stat-card sales-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon sales">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ formatMoney(statistics.totalSales || 0) }}</div>
              <div class="stat-title">销售总额</div>
              <div class="stat-trend" v-if="statistics.salesTrend">
                <span :class="statistics.salesTrend >= 0 ? 'trend-up' : 'trend-down'">
                  {{ statistics.salesTrend >= 0 ? '+' : '' }}{{ statistics.salesTrend }}%
                </span>
                <span class="trend-text">较上期</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 销售趋势图 -->
    <el-card class="chart-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>销售趋势</span>
          <el-radio-group v-model="chartType" size="small">
            <el-radio-button value="sales">销售额</el-radio-button>
            <el-radio-button value="orders">订单数</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div ref="trendChartRef" class="chart-container"></div>
    </el-card>

    <!-- 商品销量排行 -->
    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>🍎 商品销量排行</span>
          <el-button type="primary" link @click="viewAllProducts">查看全部</el-button>
        </div>
      </template>
      <el-table
        :data="topProducts"
        style="width: 100%"
        v-loading="productsLoading"
        border
        stripe
      >
        <el-table-column type="index" label="排名" width="70" align="center">
          <template #default="scope">
            <span :class="['rank', getRankClass(scope.$index)]">{{ scope.$index + 1 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="商品图片" width="80" align="center">
          <template #default="scope">
            <el-image
              v-if="scope.row.image"
              :src="scope.row.image"
              fit="cover"
              style="width: 50px; height: 50px; border-radius: 8px;"
            />
            <div v-else class="no-image">无</div>
          </template>
        </el-table-column>
        <el-table-column prop="productName" label="商品名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="salesCount" label="销量" width="120" align="center" sortable>
          <template #default="scope">
            <span class="sales-count">{{ scope.row.salesCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="salesAmount" label="销售额" width="140" align="center" sortable>
          <template #default="scope">
            <span class="amount">¥{{ formatMoney(scope.row.salesAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="进度" min-width="150">
          <template #default="scope">
            <el-progress
              :percentage="getSalesPercentage(scope.row)"
              :color="getProgressColor(scope.$index)"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Money, Refresh } from '@element-plus/icons-vue'
import axios from 'axios'
import * as echarts from 'echarts'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const productsLoading = ref(false)
const trendChartRef = ref(null)
let trendChart = null

// 统计数据
const statistics = ref({
  totalSales: 0,
  salesTrend: 0
})

// 热门商品
const topProducts = ref([])

// 日期范围
const dateRange = ref('month')

// 图表类型
const chartType = ref('sales')

// 图表数据
const trendData = ref({
  dates: [],
  sales: [],
  orders: []
})

// ==================== 辅助函数 ====================
const formatMoney = (value) => {
  if (!value && value !== 0) return '0.00'
  return Number(value).toFixed(2)
}

const getRankClass = (index) => {
  if (index === 0) return 'rank-1'
  if (index === 1) return 'rank-2'
  if (index === 2) return 'rank-3'
  return ''
}

const getSalesPercentage = (row) => {
  if (!topProducts.value.length || !row.salesAmount) return 0
  const maxSales = Math.max(...topProducts.value.map(p => p.salesAmount || 0))
  if (maxSales === 0) return 0
  return Math.round((row.salesAmount / maxSales) * 100)
}

const getProgressColor = (index) => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#9c27b0']
  return colors[index % colors.length]
}

// ==================== 图表初始化 ====================
const initTrendChart = () => {
  if (!trendChartRef.value) return
  if (trendChart) trendChart.dispose()

  trendChart = echarts.init(trendChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: chartType.value === 'sales' ? ['销售额'] : ['订单数'],
      top: 0,
      right: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.value.dates,
      axisLabel: { rotate: 30 }
    },
    yAxis: {
      type: 'value',
      name: chartType.value === 'sales' ? '销售额 (元)' : '订单数 (个)'
    },
    series: [
      {
        name: chartType.value === 'sales' ? '销售额' : '订单数',
        type: 'bar',
        data: chartType.value === 'sales' ? trendData.value.sales : trendData.value.orders,
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#409eff' },
              { offset: 1, color: '#79bbff' }
            ]
          }
        },
        label: {
          show: true,
          position: 'top',
          formatter: (params) => {
            return chartType.value === 'sales' ? '¥' + params.value : params.value
          }
        }
      }
    ]
  }

  trendChart.setOption(option)
}

const handleResize = () => {
  if (trendChart) trendChart.resize()
}

// ==================== API 请求 ====================
// 获取销售总额
const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/statistics/overview', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { range: dateRange.value }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取销售趋势
const fetchSalesTrend = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/statistics/sales-trend', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { range: dateRange.value }
    })

    if (response.data.code === 200) {
      trendData.value = response.data.data
      initTrendChart()
    }
  } catch (error) {
    console.error('获取销售趋势失败:', error)
  }
}

// 获取热门商品
const fetchTopProducts = async () => {
  productsLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/statistics/top-products', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: { range: dateRange.value, limit: 10 }
    })

    if (response.data.code === 200) {
      topProducts.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取热门商品失败:', error)
  } finally {
    productsLoading.value = false
  }
}

// 刷新所有数据
const refreshData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchStatistics(),
      fetchSalesTrend(),
      fetchTopProducts()
    ])
    ElMessage.success('数据已刷新')
  } catch (error) {
    console.error('刷新数据失败:', error)
    ElMessage.error('刷新数据失败')
  } finally {
    loading.value = false
  }
}

// ==================== 事件处理 ====================
const handleDateRangeChange = () => {
  refreshData()
}

const viewAllProducts = () => {
  router.push('/merchant/products')
}

// ==================== 监听图表类型变化 ====================
watch(chartType, () => {
  if (trendChart) {
    const option = {
      yAxis: {
        name: chartType.value === 'sales' ? '销售额 (元)' : '订单数 (个)'
      },
      series: [
        {
          data: chartType.value === 'sales' ? trendData.value.sales : trendData.value.orders
        }
      ]
    }
    trendChart.setOption(option)
  }
})

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')

  if (!token || userType !== 'MERCHANT') {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  refreshData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (trendChart) trendChart.dispose()
})
</script>

<style scoped>
.merchant-statistics {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.header-left h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #333;
}

.header-left p {
  margin: 0;
  color: #999;
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

/* 销售总额卡片 */
.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-card .stat-value,
.stat-card .stat-title,
.stat-card .trend-text,
.stat-card .trend-up,
.stat-card .trend-down {
  color: white;
}

.stat-card .trend-up,
.stat-card .trend-down {
  background: rgba(255,255,255,0.2);
  padding: 2px 8px;
  border-radius: 20px;
  display: inline-block;
}

.sales-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 30px;
}

.stat-icon {
  width: 70px;
  height: 70px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  background: rgba(255,255,255,0.2);
}

.stat-icon.sales {
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  line-height: 1.2;
}

.stat-title {
  font-size: 16px;
  opacity: 0.9;
  margin-top: 5px;
}

.stat-trend {
  margin-top: 8px;
}

.trend-up, .trend-down {
  font-weight: bold;
  font-size: 14px;
}

.trend-up {
  color: #67c23a;
}

.trend-down {
  color: #f56c6c;
}

.trend-text {
  font-size: 12px;
  margin-left: 4px;
  opacity: 0.8;
}

/* 图表卡片 */
.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 400px;
  width: 100%;
}

/* 表格卡片 */
.table-card {
  margin-top: 20px;
}

/* 商品排行 */
.rank {
  display: inline-block;
  width: 28px;
  height: 28px;
  line-height: 28px;
  text-align: center;
  border-radius: 50%;
  background-color: #f5f7fa;
  font-weight: bold;
}
.rank-1 { background: linear-gradient(135deg, #ffd700, #ffb347); color: white; }
.rank-2 { background: linear-gradient(135deg, #c0c0c0, #a8a8a8); color: white; }
.rank-3 { background: linear-gradient(135deg, #cd7f32, #b87333); color: white; }

.sales-count {
  font-weight: bold;
  color: #409eff;
  font-size: 16px;
}

.amount {
  color: #f56c6c;
  font-weight: bold;
}

.no-image {
  width: 50px;
  height: 50px;
  background-color: #f5f7fa;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 12px;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-statistics {
    padding: 10px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-right {
    width: 100%;
    flex-direction: column;
  }

  .header-right .el-radio-group,
  .header-right .el-button {
    width: 100%;
  }

  .stat-value {
    font-size: 28px;
  }

  .stat-icon {
    width: 50px;
    height: 50px;
    font-size: 28px;
  }

  .stat-item {
    gap: 20px;
  }

  .chart-container {
    height: 250px;
  }
}
</style>
