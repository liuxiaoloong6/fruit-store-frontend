<template>
  <div class="user-coupon">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><Ticket /></el-icon>
          我的优惠券
        </h2>
        <span class="coupon-count">共 {{ totalCount }} 张优惠券</span>
      </div>

      <!-- 状态选项卡 -->
      <div class="status-tabs">
        <div
          v-for="tab in statusTabs"
          :key="tab.value"
          class="tab-item"
          :class="{ active: currentStatus === tab.value }"
          @click="changeStatus(tab.value)"
        >
          {{ tab.label }}
          <span class="tab-count" v-if="getStatusCount(tab.value) > 0">
            {{ getStatusCount(tab.value) }}
          </span>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载优惠券...</span>
      </div>

      <!-- 优惠券列表 -->
      <div v-else-if="couponList.length > 0" class="coupon-list">
        <div
          v-for="coupon in couponList"
          :key="coupon.id"
          class="coupon-card"
          :class="{
            'coupon-unused': coupon.status === 'UNUSED',
            'coupon-used': coupon.status === 'USED',
            'coupon-expired': coupon.status === 'EXPIRED'
          }"
        >
          <!-- 锯齿效果 -->
          <div class="coupon-left">
            <div class="coupon-amount">
              <template v-if="coupon.couponType === 'DISCOUNT'">
                <span class="amount-value">{{ coupon.discountValue }}</span>
                <span class="amount-unit">折</span>
              </template>
              <template v-else>
                <span class="amount-symbol">¥</span>
                <span class="amount-value">{{ coupon.reduceAmount }}</span>
              </template>
            </div>
            <div class="coupon-condition">
              {{ getConditionText(coupon) }}
            </div>
          </div>

          <div class="coupon-right">
            <div class="coupon-name">{{ coupon.couponName }}</div>
            <div class="coupon-time">
              <el-icon><Clock /></el-icon>
              {{ formatDate(coupon.startTime) }} 至 {{ formatDate(coupon.endTime) }}
            </div>
            <div class="coupon-source">
              <el-icon><Present /></el-icon>
              {{ coupon.source === 'SYSTEM' ? '系统发放' : '活动领取' }}
            </div>
            <!-- ⭐ 新增：适用范围标签 -->
            <div class="coupon-scope" v-if="coupon.applicableScope">
              <el-tag :type="coupon.applicableScope === 'ALL' ? 'success' : 'warning'" size="small">
                {{ coupon.applicableScope === 'ALL' ? '全店通用' : '指定商品可用' }}
              </el-tag>
            </div>
          </div>

          <div class="coupon-status">
            <div v-if="coupon.status === 'UNUSED'" class="status-unused">
              <el-tag type="success" size="large">可使用</el-tag>
            </div>
            <div v-else-if="coupon.status === 'USED'" class="status-used">
              <el-tag type="info" size="large">已使用</el-tag>
            </div>
            <div v-else class="status-expired">
              <el-tag type="danger" size="large">已过期</el-tag>
            </div>
          </div>

          <!-- ⭐ 新增：操作按钮区域 -->
          <div class="coupon-actions">
            <el-button
              type="primary"
              link
              size="small"
              @click="viewDetail(coupon)"
            >
              详情
            </el-button>
            <el-button
              v-if="coupon.applicableScope === 'SPECIFIC' && coupon.status === 'UNUSED'"
              type="info"
              link
              size="small"
              @click="viewApplicableProducts(coupon)"
            >
              适用商品
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <el-icon><Ticket /></el-icon>
        <p>暂无{{ getStatusText(currentStatus) }}优惠券</p>
        <el-button type="primary" round @click="goToActivity">去领取</el-button>
      </div>

      <!-- 分页 -->
      <div v-if="total > pageSize" class="pagination">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- ⭐ 新增：优惠券详情弹窗 -->
    <el-dialog v-model="detailVisible" title="优惠券详情" width="550px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="优惠券名称">{{ currentCoupon?.couponName }}</el-descriptions-item>
        <el-descriptions-item label="优惠类型">
          {{ currentCoupon?.couponType === 'DISCOUNT' ? '折扣券' : '满减券' }}
        </el-descriptions-item>
        <el-descriptions-item label="优惠内容">
          <span v-if="currentCoupon?.couponType === 'DISCOUNT'">
            {{ currentCoupon?.discountValue }}折
          </span>
          <span v-else>
            满{{ currentCoupon?.minAmount }}减{{ currentCoupon?.reduceAmount }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="使用门槛">
          <span v-if="currentCoupon?.minAmount > 0">满{{ currentCoupon?.minAmount }}元可用</span>
          <span v-else>无门槛</span>
        </el-descriptions-item>
        <el-descriptions-item label="适用范围">
          <el-tag :type="currentCoupon?.applicableScope === 'ALL' ? 'success' : 'warning'" size="small">
            {{ currentCoupon?.applicableScope === 'ALL' ? '全店通用' : '指定商品可用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="有效期">
          {{ formatDate(currentCoupon?.startTime) }} 至 {{ formatDate(currentCoupon?.endTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentCoupon?.status)" size="small">
            {{ getStatusText(currentCoupon?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="来源">
          {{ currentCoupon?.source === 'SYSTEM' ? '系统发放' : '用户领取' }}
        </el-descriptions-item>
        <el-descriptions-item label="领取时间" v-if="currentCoupon?.createTime">
          {{ formatDateTime(currentCoupon?.createTime) }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- ⭐ 新增：适用商品弹窗 -->
    <el-dialog v-model="productDialogVisible" title="适用商品列表" width="800px">
      <div v-if="productLoading" class="product-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      <div v-else-if="applicableProducts.length > 0" class="product-list">
        <div v-for="product in applicableProducts" :key="product.id" class="product-item" @click="goToProduct(product.id)">
          <img :src="getFullImageUrl(product.image)" :alt="product.name" class="product-img" />
          <div class="product-info">
            <div class="product-name">{{ product.name }}</div>
            <div class="product-price">¥{{ product.price }}</div>
            <div class="product-merchant">{{ product.merchantName }}</div>
          </div>
          <el-button type="primary" size="small" @click.stop="goToProduct(product.id)">去看看</el-button>
        </div>
      </div>
      <div v-else class="empty-products">
        <el-icon><Goods /></el-icon>
        <p>暂无适用商品</p>
      </div>
      <template #footer>
        <el-button @click="productDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Ticket, Loading, Clock, Present, Goods } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const totalCount = ref(0)
const currentStatus = ref('all')

const couponList = ref([])

// 详情弹窗
const detailVisible = ref(false)
const currentCoupon = ref(null)

// 适用商品弹窗
const productDialogVisible = ref(false)
const productLoading = ref(false)
const applicableProducts = ref([])

// 各状态数量
const statusCounts = ref({
  all: 0,
  UNUSED: 0,
  USED: 0,
  EXPIRED: 0
})

const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '未使用', value: 'UNUSED' },
  { label: '已使用', value: 'USED' },
  { label: '已过期', value: 'EXPIRED' }
]

// ==================== 辅助方法 ====================
const getStatusText = (status) => {
  const map = {
    'all': '全部',
    'UNUSED': '未使用',
    'USED': '已使用',
    'EXPIRED': '已过期',
    'ACTIVE': '已生效',
    'INACTIVE': '已禁用',
    'PENDING': '待审核',
    'REJECTED': '已拒绝'
  }
  return map[status] || status
}

const getStatusTagType = (status) => {
  const map = {
    'UNUSED': 'success',
    'USED': 'info',
    'EXPIRED': 'danger',
    'ACTIVE': 'success',
    'INACTIVE': 'info',
    'PENDING': 'warning',
    'REJECTED': 'danger'
  }
  return map[status] || 'info'
}

const getStatusCount = (status) => {
  if (status === 'all') return statusCounts.value.all
  return statusCounts.value[status] || 0
}

const getConditionText = (coupon) => {
  if (coupon.couponType === 'DISCOUNT') {
    if (coupon.minAmount > 0) {
      return `满${coupon.minAmount}元可用`
    }
    return '无门槛'
  } else {
    if (coupon.minAmount > 0) {
      return `满${coupon.minAmount}减${coupon.reduceAmount}`
    }
    return `减${coupon.reduceAmount}元`
  }
}

const formatDate = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  if (typeof date === 'string') {
    return date.split(' ')[0]
  }
  return date
}

const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  if (typeof date === 'string') {
    return date
  }
  return date
}

const getFullImageUrl = (url) => {
  if (!url) return 'https://via.placeholder.com/80x80?text=No+Image'
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// ==================== API 请求 ====================

/**
 * 获取用户优惠券列表
 */
const getCouponList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value
    }

    if (currentStatus.value !== 'all') {
      params.status = currentStatus.value
    }

    const response = await axios.get('/api/user/coupon/list', {
      params: params,
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('优惠券列表响应:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data
      couponList.value = data.list || []
      total.value = data.total || 0
      totalCount.value = data.total || 0

      // ⭐ 打印每个优惠券的详细信息
      console.log('=== 优惠券列表详情 ===')
      couponList.value.forEach((coupon, index) => {
        console.log(`[${index}] id=${coupon.id}, couponId=${coupon.couponId}, couponSource=${coupon.couponSource}, merchantName=${coupon.merchantName}, name=${coupon.couponName}`)
      })
    } else {
      ElMessage.error(response.data.message || '获取优惠券列表失败')
    }
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    ElMessage.error('获取优惠券列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 获取用户优惠券统计数据
 */
const getCouponStatistics = async () => {
  try {
    const token = localStorage.getItem('token')

    const response = await axios.get('/api/user/coupon/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('优惠券统计响应:', response.data)

    if (response.data.code === 200) {
      const stats = response.data.data
      statusCounts.value = {
        all: stats.total || 0,
        UNUSED: stats.unused || 0,
        USED: stats.used || 0,
        EXPIRED: stats.expired || 0
      }
      totalCount.value = stats.total || 0
    }
  } catch (error) {
    console.error('获取优惠券统计失败:', error)
  }
}

/**
 * ⭐ 获取优惠券详情
 */
const getCouponDetail = async (coupon) => {
  console.log('=== 获取优惠券详情 ===')
  console.log('传入的coupon对象:', coupon)
  console.log('coupon.id:', coupon.id)
  console.log('coupon.couponId:', coupon.couponId)
  console.log('coupon.couponSource:', coupon.couponSource)
  console.log('coupon.merchantName:', coupon.merchantName)

  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.error('请先登录')
    return
  }

  let url

  // ⭐ 优先使用 couponSource 判断
  if (coupon.couponSource === 'MERCHANT') {
    // 商家券
    url = `/api/admin/coupon/merchant/${coupon.couponId}`
    console.log('调用商家券详情接口:', url)
  } else if (coupon.couponSource === 'PLATFORM') {
    // 平台券
    url = `/api/admin/coupon/platform/${coupon.couponId}`
    console.log('调用平台券详情接口:', url)
  } else {
    // 如果没有 couponSource，用 merchantName 判断
    if (coupon.merchantName) {
      url = `/api/admin/coupon/merchant/${coupon.couponId}`
      console.log('通过merchantName判断为商家券:', url)
    } else {
      url = `/api/admin/coupon/platform/${coupon.couponId}`
      console.log('通过merchantName判断为平台券:', url)
    }
  }

  try {
    const response = await axios.get(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('详情接口响应:', response.data)

    if (response.data.code === 200) {
      currentCoupon.value = response.data.data
      detailVisible.value = true
    } else {
      ElMessage.error(response.data.message || '获取详情失败')
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

/**
 * ⭐ 获取适用商品列表
 */
/**
 * ⭐ 获取适用商品列表
 */
const getApplicableProducts = async (coupon) => {
  productLoading.value = true
  try {
    const token = localStorage.getItem('token')
    let url

    // ⭐ 使用用户端接口
    if (coupon.couponSource === 'MERCHANT') {
      url = `/api/user/coupon/merchant/${coupon.couponId}/products`
    } else {
      // 平台券默认全场通用
      ElMessage.info('平台优惠券全场通用，无需指定商品')
      productLoading.value = false
      return
    }

    const response = await axios.get(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      applicableProducts.value = response.data.data || []
      if (applicableProducts.value.length === 0) {
        ElMessage.info('该优惠券全场通用，无指定商品')
      } else {
        productDialogVisible.value = true
      }
    } else {
      ElMessage.error(response.data.message || '获取适用商品失败')
    }
  } catch (error) {
    console.error('获取适用商品失败:', error)
    ElMessage.error('获取适用商品失败')
  } finally {
    productLoading.value = false
  }
}

// ==================== 事件处理 ====================
const changeStatus = (status) => {
  currentStatus.value = status
  pageNum.value = 1
  getCouponList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getCouponList()
}

const handlePageChange = (val) => {
  pageNum.value = val
  getCouponList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goToActivity = () => {
  router.push('/promotion')
}

/**
 * ⭐ 查看详情
 */
const viewDetail = (coupon) => {
  console.log('点击查看详情, coupon:', coupon)
  getCouponDetail(coupon)
}

/**
 * ⭐ 查看适用商品
 */
const viewApplicableProducts = (coupon) => {
  getApplicableProducts(coupon)
}

/**
 * ⭐ 跳转到商品详情
 */
const goToProduct = (productId) => {
  productDialogVisible.value = false
  router.push(`/product/${productId}`)
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getCouponList()
  getCouponStatistics()
})
</script>

<style scoped>
.user-coupon {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 900px;
  margin: 0 auto;
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #ff6b35;
}

.page-header h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  color: #333;
}

.page-header h2 .el-icon {
  color: #ff6b35;
  font-size: 28px;
}

.coupon-count {
  font-size: 14px;
  color: #999;
}

/* 状态选项卡 */
.status-tabs {
  display: flex;
  background: #fff;
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12px 0;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
  position: relative;
}

.tab-item:hover {
  background: #f5f7fa;
  color: #ff6b35;
}

.tab-item.active {
  background: #ff6b35;
  color: #fff;
}

.tab-count {
  display: inline-block;
  margin-left: 6px;
  padding: 0 6px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  font-size: 12px;
}

.tab-item.active .tab-count {
  background: rgba(255, 255, 255, 0.3);
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

.loading-state .el-icon {
  font-size: 48px;
  color: #ff6b35;
  margin-bottom: 16px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

.empty-state .el-icon {
  font-size: 80px;
  color: #ddd;
  margin-bottom: 20px;
}

.empty-state p {
  font-size: 16px;
  color: #999;
  margin-bottom: 24px;
}

/* 优惠券列表 */
.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.coupon-card {
  background: #fff;
  border-radius: 16px;
  display: flex;
  overflow: hidden;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: relative;
}

.coupon-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

/* 优惠券左侧金额区域 */
.coupon-left {
  width: 140px;
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  position: relative;
}

.coupon-used .coupon-left,
.coupon-expired .coupon-left {
  background: linear-gradient(135deg, #c0c4cc 0%, #909399 100%);
  opacity: 0.7;
}

.coupon-amount {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 8px;
}

.amount-symbol {
  font-size: 24px;
  font-weight: bold;
}

.amount-value {
  font-size: 48px;
  font-weight: bold;
}

.amount-unit {
  font-size: 18px;
  margin-left: 4px;
}

.coupon-condition {
  font-size: 12px;
  opacity: 0.9;
}

/* 优惠券右侧信息区域 */
.coupon-right {
  flex: 1;
  padding: 16px 20px;
}

.coupon-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.coupon-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.coupon-source {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.coupon-scope {
  margin-top: 4px;
}

/* 优惠券状态区域 */
.coupon-status {
  width: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  border-left: 1px dashed #eee;
}

/* ⭐ 操作按钮区域 */
.coupon-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  background: #fafafa;
  border-left: 1px dashed #eee;
}

/* 锯齿效果 */
.coupon-card::before {
  content: '';
  position: absolute;
  left: 140px;
  top: -8px;
  width: 16px;
  height: 16px;
  background: #f5f7fa;
  border-radius: 50%;
  box-shadow: 0 -2px 0 rgba(0, 0, 0, 0.05);
}

.coupon-card::after {
  content: '';
  position: absolute;
  left: 140px;
  bottom: -8px;
  width: 16px;
  height: 16px;
  background: #f5f7fa;
  border-radius: 50%;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.05);
}

/* 不同状态的样式 */
.coupon-unused .coupon-left {
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
}

.coupon-used .coupon-left {
  background: linear-gradient(135deg, #c0c4cc 0%, #909399 100%);
  opacity: 0.7;
}

.coupon-expired .coupon-left {
  background: linear-gradient(135deg, #999 0%, #666 100%);
  opacity: 0.6;
}

/* 适用商品列表 */
.product-list {
  max-height: 500px;
  overflow-y: auto;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
  transition: background 0.3s;
}

.product-item:hover {
  background: #f5f7fa;
}

.product-img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.product-price {
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

.product-merchant {
  font-size: 12px;
  color: #999;
}

.empty-products {
  text-align: center;
  padding: 40px;
}

.empty-products .el-icon {
  font-size: 48px;
  color: #ccc;
  margin-bottom: 16px;
}

.product-loading {
  text-align: center;
  padding: 40px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .status-tabs {
    overflow-x: auto;
    white-space: nowrap;
  }

  .tab-item {
    flex: none;
    padding: 10px 16px;
  }

  .coupon-left {
    width: 100px;
  }

  .amount-value {
    font-size: 32px;
  }

  .amount-symbol {
    font-size: 18px;
  }

  .coupon-name {
    font-size: 14px;
  }

  .coupon-status {
    width: 70px;
  }

  .coupon-actions {
    padding: 0 8px;
  }

  .coupon-status .el-tag {
    transform: rotate(90deg);
    white-space: nowrap;
  }

  .coupon-card::before,
  .coupon-card::after {
    left: 100px;
  }
}
</style>
