<template>
  <div class="dashboard">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>

    <template v-else>
      <el-card class="welcome-card">
        <div class="welcome-content">
          <div class="welcome-text">
            <h2>欢迎回来，{{ userInfo?.realName || userInfo?.username || '管理员' }}</h2>
            <p>上次登录时间：{{ formatDateTime(userInfo?.lastLoginTime) || '暂无记录' }}</p>
          </div>
          <div class="welcome-weather">
            <el-icon><Sunny /></el-icon>
            <span>晴 25℃</span>
          </div>
        </div>
      </el-card>

      <el-row :gutter="20" class="stat-cards">
        <el-col :xs="24" :sm="12" :md="6" v-for="item in statistics" :key="item.title">
          <el-card class="stat-card" :body-style="{ padding: '20px' }" shadow="hover">
            <div class="stat-item">
              <div class="stat-icon" :style="{ backgroundColor: item.color + '15', color: item.color }">
                <el-icon :size="24">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ item.value }}</div>
                <div class="stat-title">{{ item.title }}</div>
                <div class="stat-trend" :class="{ 'trend-up': item.trend > 0, 'trend-down': item.trend < 0 }">
                  <el-icon>
                    <ArrowUp v-if="item.trend > 0" />
                    <ArrowDown v-else-if="item.trend < 0" />
                  </el-icon>
                  <span>{{ Math.abs(item.trend) }}% 较昨日</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" class="chart-row">
        <el-col :xs="24" :lg="16">
          <el-card class="chart-card">
            <template #header>
              <div class="card-header">
                <span>近7日销售趋势</span>
                <el-link type="primary" @click="viewMoreSales">查看更多</el-link>
              </div>
            </template>
            <div class="chart-placeholder">
              <p>图表区域 - 销售趋势展示</p>
            </div>
          </el-card>
        </el-col>

        <el-col :xs="24" :lg="8">
          <el-card class="hot-products-card">
            <template #header>
              <div class="card-header">
                <span>热销水果排行榜</span>
                <el-link type="primary" @click="viewAllHotProducts">查看更多</el-link>
              </div>
            </template>
            <div class="hot-products-list" v-loading="hotProductsLoading">
              <div v-for="(item, index) in hotProducts" :key="item.id" class="hot-product-item" @click="viewProductDetail(item)">
                <span class="rank" :class="{ 'top-three': index < 3 }">{{ index + 1 }}</span>
                <span class="product-name">{{ item.name }}</span>
                <span class="product-sales">{{ item.sales }}件</span>
              </div>
              <el-empty v-if="hotProducts.length === 0" description="暂无热销商品" />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import {
  User, Shop, Goods, ShoppingCart, ArrowUp, ArrowDown,
  Sunny
} from '@element-plus/icons-vue'

const router = useRouter()

// 状态
const loading = ref(true)
const hotProductsLoading = ref(false)

// 格式化日期时间函数
const formatDateTime = (dateTime) => {
  if (!dateTime) return null

  // 如果已经是字符串，直接返回
  if (typeof dateTime === 'string') return dateTime

  // 如果是数组 [year, month, day, hour, minute, second]
  if (Array.isArray(dateTime) && dateTime.length >= 6) {
    const [year, month, day, hour, minute, second] = dateTime
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }

  // 如果是 Date 对象
  if (dateTime instanceof Date) {
    const year = dateTime.getFullYear()
    const month = dateTime.getMonth() + 1
    const day = dateTime.getDate()
    const hour = dateTime.getHours()
    const minute = dateTime.getMinutes()
    const second = dateTime.getSeconds()
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }

  // 其他情况
  return String(dateTime)
}

// 获取用户信息
const userInfo = computed(() => {
  const info = localStorage.getItem('userInfo')
  if (info) {
    try {
      const parsed = JSON.parse(info)
      console.log('userInfo中的lastLoginTime:', parsed.lastLoginTime)
      return parsed
    } catch (e) {
      console.error('解析userInfo失败:', e)
      return null
    }
  }
  return null
})

// 统计数据
const statistics = ref([
  { title: '用户总数', value: '0', icon: User, color: '#409EFF', trend: 0 },
  { title: '商家总数', value: '0', icon: Shop, color: '#67C23A', trend: 0 },
  { title: '商品总数', value: '0', icon: Goods, color: '#E6A23C', trend: 0 },
  { title: '今日订单', value: '0', icon: ShoppingCart, color: '#F56C6C', trend: 0 }
])

// 热销商品
const hotProducts = ref([])

// 获取统计数据
const fetchStatistics = async () => {
  try {
    // 从 localStorage 获取 token
    const token = localStorage.getItem('token')

    const response = await axios.get('/api/admin/statistics', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    console.log('统计数据响应:', response.data)

    if (response.data.code === 200 || response.data.success === true) {
      const data = response.data.data || response.data

      statistics.value = [
        {
          title: '用户总数',
          value: data.userCount || '0',
          icon: User,
          color: '#409EFF',
          trend: data.userTrend || 0
        },
        {
          title: '商家总数',
          value: data.merchantCount || '0',
          icon: Shop,
          color: '#67C23A',
          trend: data.merchantTrend || 0
        },
        {
          title: '商品总数',
          value: data.productCount || '0',
          icon: Goods,
          color: '#E6A23C',
          trend: data.productTrend || 0
        },
        {
          title: '今日订单',
          value: data.orderCount || '0',
          icon: ShoppingCart,
          color: '#F56C6C',
          trend: data.orderTrend || 0
        }
      ]
    } else {
      // 如果请求失败，使用模拟数据
      useMockData()
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    // 使用模拟数据
    useMockData()
  }
}

// 使用模拟数据（当后端未就绪时）
const useMockData = () => {
  statistics.value = [
    { title: '用户总数', value: '1,234', icon: User, color: '#409EFF', trend: 12 },
    { title: '商家总数', value: '56', icon: Shop, color: '#67C23A', trend: 8 },
    { title: '商品总数', value: '890', icon: Goods, color: '#E6A23C', trend: -3 },
    { title: '今日订单', value: '89', icon: ShoppingCart, color: '#F56C6C', trend: 5 }
  ]
}

// 获取热销商品
const fetchHotProducts = async () => {
  hotProductsLoading.value = true
  try {
    const token = localStorage.getItem('token')

    const response = await axios.get('/api/admin/products/hot', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      params: {
        limit: 5
      }
    })

    console.log('热销商品响应:', response.data)

    if (response.data.code === 200 || response.data.success === true) {
      const data = response.data.data || response.data
      hotProducts.value = data || []
    } else {
      // 使用模拟数据
      useMockHotProducts()
    }
  } catch (error) {
    console.error('获取热销商品失败:', error)
    // 使用模拟数据
    useMockHotProducts()
  } finally {
    hotProductsLoading.value = false
  }
}

// 模拟热销商品数据
const useMockHotProducts = () => {
  hotProducts.value = [
    { id: 1, name: '新疆库尔勒香梨', sales: 234 },
    { id: 2, name: '海南金钻凤梨', sales: 198 },
    { id: 3, name: '四川爱媛果冻橙', sales: 156 },
    { id: 4, name: '广西沃柑', sales: 134 },
    { id: 5, name: '山东烟台苹果', sales: 98 }
  ]
}

// 查看更多销售数据
const viewMoreSales = () => {
  ElMessage.info('跳转到销售数据页面')
  // router.push('/admin/data/sales')
}

// 查看所有热销商品
const viewAllHotProducts = () => {
  ElMessage.info('跳转到热销商品页面')
  // router.push('/admin/data/hot-products')
}

// 查看商品详情
const viewProductDetail = (product) => {
  ElMessage.info(`查看商品详情: ${product.name}`)
  // router.push(`/admin/products/${product.id}`)
}

// 页面加载时获取数据
onMounted(() => {
  // 先显示模拟数据，同时请求真实数据
  useMockData()
  useMockHotProducts()

  // 然后尝试获取真实数据
  fetchStatistics()
  fetchHotProducts()

  // 设置加载状态
  setTimeout(() => {
    loading.value = false
  }, 500)
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.loading-container {
  padding: 20px;
}

.welcome-card {
  margin-bottom: 20px;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text h2 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #333;
}

.welcome-text p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.welcome-weather {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
  font-size: 16px;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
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
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  line-height: 1.2;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin: 5px 0;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.stat-trend.trend-up {
  color: #f56c6c;
}

.stat-trend.trend-down {
  color: #67c23a;
}

.chart-row {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.hot-products-list {
  padding: 0 10px;
  min-height: 200px;
}

.hot-product-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
  cursor: pointer;
  transition: background-color 0.3s;
}

.hot-product-item:hover {
  background-color: #f5f7fa;
}

.hot-product-item:last-child {
  border-bottom: none;
}

.rank {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  margin-right: 12px;
  flex-shrink: 0;
}

.rank.top-three {
  background-color: #f56c6c;
  color: #fff;
}

.product-name {
  flex: 1;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-right: 10px;
}

.product-sales {
  font-size: 14px;
  font-weight: bold;
  color: #f56c6c;
  flex-shrink: 0;
}
</style>
