<template>
  <div class="merchant-home">
    <!-- 欢迎横幅 - 个性化 -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <div class="greeting">
          <span class="greeting-icon">🎉</span>
          <h2>欢迎回来，{{ merchantInfo?.storeName || '商家' }}！</h2>
        </div>
        <p class="greeting-text">{{ greetingMessage }}，今天是 {{ currentDate }}，祝您生意兴隆！</p>
      </div>
      <div class="banner-decoration">
        <span class="emoji">🍎</span>
        <span class="emoji">🍊</span>
        <span class="emoji">🍉</span>
        <span class="emoji">🍇</span>
      </div>
    </div>

    <!-- 快捷操作 -->
    <el-card class="quick-actions-card">
      <div class="quick-actions">
        <h3>快捷操作</h3>
        <div class="action-buttons">
          <el-button type="primary" @click="goToProducts">
            <el-icon><Plus /></el-icon>
            添加商品
          </el-button>
          <el-button type="success" @click="goToOrders">
            <el-icon><List /></el-icon>
            处理订单
          </el-button>
          <el-button type="warning" @click="goToSettings">
            <el-icon><Setting /></el-icon>
            店铺设置
          </el-button>
          <el-button type="info" @click="refreshData">
            <el-icon><Refresh /></el-icon>
            刷新数据
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><ShoppingCart /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalOrders || 0 }}</div>
              <div class="stat-title">总订单数</div>
              <div class="stat-trend" v-if="statistics.orderTrend">
                <span :class="statistics.orderTrend > 0 ? 'trend-up' : 'trend-down'">
                  {{ statistics.orderTrend > 0 ? '+' : '' }}{{ statistics.orderTrend }}%
                </span>
                <span class="trend-text">较昨日</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingOrders || 0 }}</div>
              <div class="stat-title">待处理订单</div>
              <div class="stat-tip" v-if="statistics.pendingOrders > 0">
                <el-tag type="warning" size="small">请及时处理</el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon success">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ formatMoney(statistics.totalSales || 0) }}</div>
              <div class="stat-title">总销售额</div>
              <div class="stat-trend" v-if="statistics.salesTrend">
                <span :class="statistics.salesTrend > 0 ? 'trend-up' : 'trend-down'">
                  {{ statistics.salesTrend > 0 ? '+' : '' }}{{ statistics.salesTrend }}%
                </span>
                <span class="trend-text">较昨日</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon products">
              <el-icon><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalProducts || 0 }}</div>
              <div class="stat-title">商品总数</div>
              <div class="stat-tip" v-if="statistics.lowStockCount > 0">
                <el-tag type="danger" size="small">{{ statistics.lowStockCount }}个商品库存不足</el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表和订单区域 -->
    <el-row :gutter="20">
      <!-- 销售额趋势图 -->
      <el-col :xs="24" :lg="14">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>近7天销售趋势</span>
              <el-radio-group v-model="chartType" size="small">
                <el-radio-button value="sales">销售额</el-radio-button>
                <el-radio-button value="orders">订单数</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="chartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 待处理订单 -->
      <el-col :xs="24" :lg="10">
        <el-card class="order-card">
          <template #header>
            <div class="card-header">
              <span>待处理订单</span>
              <el-button type="primary" link @click="goToOrders">查看全部</el-button>
            </div>
          </template>
          <div class="pending-orders">
            <div v-if="pendingOrders.length === 0" class="empty-state">
              <el-icon><Check /></el-icon>
              <p>暂无待处理订单</p>
            </div>
            <div v-else class="order-list">
              <div v-for="order in pendingOrders" :key="order.id" class="order-item">
                <div class="order-info">
                  <div class="order-no">{{ order.orderNo }}</div>
                  <div class="order-customer">{{ order.customerName }}</div>
                </div>
                <div class="order-amount">¥{{ formatMoney(order.amount) }}</div>
                <el-button type="primary" size="small" @click="processOrder(order.id)">处理</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 热门商品排行 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="24">
        <el-card class="hot-products-card">
          <template #header>
            <div class="card-header">
              <span>热门商品排行</span>
              <el-button type="primary" link @click="goToProducts">管理商品</el-button>
            </div>
          </template>
          <el-table :data="hotProducts" style="width: 100%" v-loading="productsLoading" border>
            <el-table-column type="index" label="排名" width="70" align="center">
              <template #default="scope">
                <span :class="['rank', getRankClass(scope.$index)]">{{ scope.$index + 1 }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" min-width="200" />
            <el-table-column prop="salesCount" label="销量" width="100" align="center" sortable>
              <template #default="scope">
                <span class="sales-count">{{ scope.row.salesCount }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="totalSales" label="销售额" width="130" align="center" sortable>
              <template #default="scope">
                ¥{{ formatMoney(scope.row.totalSales) }}
              </template>
            </el-table-column>
            <el-table-column prop="stock" label="库存" width="100" align="center">
              <template #default="scope">
                <span :class="getStockClass(scope.row.stock)">{{ scope.row.stock }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" align="center">
              <template #default="scope">
                <el-button type="primary" link @click="editProduct(scope.row)">编辑</el-button>
                <el-button type="danger" link @click="viewProduct(scope.row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 店铺信息卡片 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="24">
        <el-card class="shop-info-card">
          <template #header>
            <div class="card-header">
              <span>店铺信息</span>
              <el-button type="primary" link @click="goToSettings">编辑信息</el-button>
            </div>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="店铺名称">
              <strong class="shop-name">{{ merchantInfo?.storeName || '-' }}</strong>
            </el-descriptions-item>
            <el-descriptions-item label="联系人">{{ merchantInfo?.realName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ merchantInfo?.phone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ merchantInfo?.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="商家等级">
              <el-tag :type="getLevelTag(merchantInfo?.level)" size="small">
                {{ getLevelText(merchantInfo?.level) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="入驻时间">{{ formatDate(merchantInfo?.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="店铺地址" :span="3">{{ merchantInfo?.address || '-' }}</el-descriptions-item>
            <el-descriptions-item label="店铺简介" :span="3">{{ merchantInfo?.description || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ShoppingCart, Clock, SuccessFilled, Goods, Check, Plus, List, Setting, Refresh } from '@element-plus/icons-vue'
import axios from 'axios'
import * as echarts from 'echarts'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const productsLoading = ref(false)
const chartRef = ref(null)
let chartInstance = null

// 商家信息
const merchantInfo = ref(null)

// 统计数据
const statistics = ref({
  totalOrders: 0,
  pendingOrders: 0,
  totalSales: 0,
  totalProducts: 0,
  lowStockCount: 0,
  orderTrend: 0,
  salesTrend: 0
})

// 待处理订单
const pendingOrders = ref([])

// 热门商品
const hotProducts = ref([])

// 图表类型
const chartType = ref('sales')

// 图表数据
const chartData = ref({
  dates: [],
  sales: [],
  orders: []
})

// 当前日期
const currentDate = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const weekday = weekdays[now.getDay()]
  return `${year}年${month}月${day}日 ${weekday}`
})

// 问候语
const greetingMessage = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，注意休息'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了，注意休息'
})

// ==================== 辅助函数 ====================
const formatMoney = (value) => {
  if (!value) return '0.00'
  return value.toFixed(2)
}

const formatDate = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 3) {
    const [year, month, day] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  return date
}

const getLevelTag = (level) => {
  const map = { 1: 'info', 2: 'success', 3: 'warning' }
  return map[level] || 'info'
}

const getLevelText = (level) => {
  const map = { 1: '普通商家', 2: '优质商家', 3: '金牌商家' }
  return map[level] || '-'
}

const getRankClass = (index) => {
  if (index === 0) return 'rank-1'
  if (index === 1) return 'rank-2'
  if (index === 2) return 'rank-3'
  return ''
}

const getStockClass = (stock) => {
  if (stock <= 0) return 'stock-0'
  if (stock < 10) return 'stock-low'
  return ''
}

// ==================== 初始化图表 ====================
const initChart = () => {
  if (!chartRef.value) return

  if (chartInstance) {
    chartInstance.dispose()
  }

  chartInstance = echarts.init(chartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: chartData.value.dates,
      axisLabel: {
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: chartType.value === 'sales' ? '销售额 (元)' : '订单数 (个)'
    },
    series: [
      {
        name: chartType.value === 'sales' ? '销售额' : '订单数',
        type: 'bar',
        data: chartType.value === 'sales' ? chartData.value.sales : chartData.value.orders,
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

  chartInstance.setOption(option)
}

// 刷新图表
const refreshChart = () => {
  if (chartInstance) {
    const option = {
      yAxis: {
        name: chartType.value === 'sales' ? '销售额 (元)' : '订单数 (个)'
      },
      series: [
        {
          data: chartType.value === 'sales' ? chartData.value.sales : chartData.value.orders
        }
      ]
    }
    chartInstance.setOption(option)
  }
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// ==================== API 请求 ====================
// 获取商家信息
const fetchMerchantInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    const response = await axios.get('/api/merchant/info', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      merchantInfo.value = response.data.data
      // 更新 localStorage 中的商家信息
      localStorage.setItem('userInfo', JSON.stringify(response.data.data))
    }
  } catch (error) {
    console.error('获取商家信息失败:', error)
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取待处理订单
const fetchPendingOrders = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/orders/pending', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      pendingOrders.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取待处理订单失败:', error)
  }
}

// 获取热门商品
const fetchHotProducts = async () => {
  productsLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/products/hot', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      hotProducts.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取热门商品失败:', error)
  } finally {
    productsLoading.value = false
  }
}

// 获取销售趋势数据
const fetchSalesTrend = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/sales/trend', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      chartData.value = response.data.data || { dates: [], sales: [], orders: [] }
      initChart()
    }
  } catch (error) {
    console.error('获取销售趋势失败:', error)
    // 使用模拟数据
    chartData.value = {
      dates: ['04-07', '04-08', '04-09', '04-10', '04-11', '04-12', '04-13'],
      sales: [1250, 2380, 1890, 3420, 2780, 4210, 3850],
      orders: [12, 23, 18, 32, 26, 38, 35]
    }
    initChart()
  }
}

// 刷新所有数据
const refreshData = () => {
  ElMessage.info('正在刷新数据...')
  fetchStatistics()
  fetchPendingOrders()
  fetchHotProducts()
  fetchSalesTrend()
  fetchMerchantInfo()
}

// ==================== 事件处理 ====================
const goToProducts = () => {
  router.push('/merchant/products')
}

const goToOrders = () => {
  router.push('/merchant/orders')
}

const goToSettings = () => {
  router.push('/merchant/settings')
}

const processOrder = (orderId) => {
  router.push(`/merchant/orders/${orderId}`)
}

const editProduct = (product) => {
  router.push(`/merchant/products/edit/${product.id}`)
}

const viewProduct = (product) => {
  router.push(`/merchant/products/${product.id}`)
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')

  if (!token || userType !== 'MERCHANT') {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  fetchMerchantInfo()
  fetchStatistics()
  fetchPendingOrders()
  fetchHotProducts()
  fetchSalesTrend()

  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.merchant-home {
  padding: 20px;
}

/* 欢迎横幅 */
.welcome-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 28px 32px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
}

.greeting {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.greeting-icon {
  font-size: 32px;
}

.welcome-content h2 {
  margin: 0;
  font-size: 24px;
}

.greeting-text {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

.banner-decoration .emoji {
  font-size: 48px;
  margin-left: 16px;
  animation: float 3s ease-in-out infinite;
}

.banner-decoration .emoji:nth-child(2) { animation-delay: 0.5s; }
.banner-decoration .emoji:nth-child(3) { animation-delay: 1s; }
.banner-decoration .emoji:nth-child(4) { animation-delay: 1.5s; }

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

/* 快捷操作 */
.quick-actions-card {
  margin-bottom: 20px;
}

.quick-actions h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.action-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.action-buttons .el-button {
  padding: 10px 20px;
}

/* 统计卡片 */
.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.stat-icon.total { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.pending { background-color: rgba(230, 162, 60, 0.15); color: #e6a23c; }
.stat-icon.success { background-color: rgba(103, 194, 58, 0.15); color: #67c23a; }
.stat-icon.products { background-color: rgba(156, 39, 176, 0.15); color: #9c27b0; }

.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: bold; color: #333; line-height: 1.2; }
.stat-title { font-size: 14px; color: #909399; margin-top: 5px; }

.stat-trend { margin-top: 8px; }
.trend-up { color: #67c23a; font-weight: bold; }
.trend-down { color: #f56c6c; font-weight: bold; }
.trend-text { font-size: 12px; color: #909399; margin-left: 4px; }

.stat-tip { margin-top: 8px; }

/* 卡片通用样式 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 350px;
  width: 100%;
}

/* 待处理订单 */
.pending-orders { min-height: 350px; }
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #c0c4cc;
}
.empty-state .el-icon { font-size: 64px; margin-bottom: 16px; }

.order-list { max-height: 350px; overflow-y: auto; }
.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}
.order-item:last-child { border-bottom: none; }

.order-info { flex: 1; }
.order-no { font-size: 14px; color: #333; margin-bottom: 4px; }
.order-customer { font-size: 12px; color: #909399; }
.order-amount { font-size: 16px; font-weight: bold; color: #f56c6c; margin: 0 16px; }

/* 热门商品表格 */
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

.sales-count { font-weight: bold; color: #409eff; }
.stock-0 { color: #f56c6c; font-weight: bold; }
.stock-low { color: #e6a23c; }

.shop-name { color: #409eff; font-size: 16px; }

/* 响应式 */
@media (max-width: 768px) {
  .merchant-home { padding: 10px; }
  .welcome-banner { flex-direction: column; text-align: center; }
  .banner-decoration { margin-top: 16px; }
  .stat-icon { width: 45px; height: 45px; font-size: 22px; }
  .stat-value { font-size: 22px; }
  .chart-container { height: 250px; }
  .order-item { flex-wrap: wrap; gap: 8px; }
}
</style>
