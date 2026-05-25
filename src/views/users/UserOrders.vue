<template>
  <div class="user-orders">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><List /></el-icon>
          我的订单
        </h2>
        <span class="order-count">共 {{ totalOrders }} 个订单</span>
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
        <span>正在加载订单...</span>
      </div>

      <!-- 订单列表 -->
      <div v-else-if="orderList.length > 0" class="order-list">
        <div
          v-for="order in orderList"
          :key="order.id"
          class="order-card"
        >
          <!-- 订单头部 -->
          <div class="order-header">
            <div class="order-info">
              <span class="order-time">{{ formatDateTime(order.createTime) }}</span>
              <span class="order-no">{{ order.orderNo }}</span>
            </div>
            <div class="order-status">
              <el-tag :type="getStatusTagType(order.status)" size="large">
                {{ getStatusText(order.status) }}
              </el-tag>
            </div>
          </div>

          <!-- 商品信息 - 支持多商品显示 -->
          <div class="order-products">
            <!-- 显示第一个商品 -->
            <div class="product-item">
              <div class="product-image" @click="goToDetail(order.productId)">
                <img :src="getFullImageUrl(order.productImage)" :alt="order.productName" @error="handleImageError" />
              </div>
              <div class="product-info">
                <h4 class="product-name">{{ order.productName }}</h4>
                <div class="product-spec">
                  <span>单价：¥{{ order.unitPrice }}</span>
                  <span>数量：{{ order.quantity }}</span>
                </div>
              </div>
              <div class="product-price">
                <div class="total-price">¥{{ order.totalAmount }}</div>
              </div>
            </div>
            <!-- ⭐ 如果有多个商品，显示提示 -->
            <div v-if="order.items && order.items.length > 1" class="more-products">
              等{{ order.items.length }}件商品
            </div>
          </div>

          <!-- 订单底部 -->
          <div class="order-footer">
            <div class="order-total">
              <span class="total-label">共{{ order.quantity }}件商品</span>
              <span class="total-amount">实付：¥{{ order.totalAmount }}</span>
            </div>
            <div class="order-actions">
              <!-- 待付款 -->
              <template v-if="order.status === 'PENDING_PAYMENT'">
                <el-button type="primary" size="small" round @click="goToPayment(order.id)">
                  立即支付
                </el-button>
                <el-button size="small" round @click="cancelOrder(order.id)">
                  取消订单
                </el-button>
              </template>

              <!-- 待发货 -->
              <template v-else-if="order.status === 'PENDING_SHIPMENT'">
                <el-button size="small" round @click="contactSeller(order.id)">
                  联系卖家
                </el-button>
                <el-button size="small" round type="danger" @click="applyRefund(order.id)">
                  申请退款
                </el-button>
              </template>

              <!-- 待收货 -->
              <template v-else-if="order.status === 'SHIPPED'">
                <el-button type="primary" size="small" round @click="confirmReceipt(order.id)">
                  确认收货
                </el-button>
                <el-button size="small" round @click="applyAfterSale(order.id)">
                  申请售后
                </el-button>
              </template>

              <!-- 已完成 -->
              <template v-else-if="order.status === 'COMPLETED'">
                <el-button type="primary" size="small" round @click="goToReview(order.id)">
                  去评价
                </el-button>
                <el-button size="small" round @click="applyAfterSale(order.id)">
                  申请售后
                </el-button>
              </template>

              <!-- 已取消 -->
              <template v-else-if="order.status === 'CANCELLED'">
                <el-button size="small" round @click="deleteOrder(order.id)">
                  删除订单
                </el-button>
              </template>

              <!-- 通用按钮 -->
              <el-button size="small" round @click="viewOrderDetail(order.id)">
                订单详情
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <el-icon><List /></el-icon>
        <p>暂无{{ getStatusText(currentStatus) }}订单</p>
        <el-button type="primary" round @click="goShopping">去逛逛</el-button>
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

    <!-- 取消订单确认弹窗 -->
    <el-dialog v-model="cancelDialogVisible" title="取消订单" width="400px" center>
      <div class="cancel-content">
        <p>确定要取消该订单吗？</p>
        <p class="tip">取消订单后，优惠券将退回，订单金额将原路返回</p>
      </div>
      <template #footer>
        <el-button @click="cancelDialogVisible = false">再想想</el-button>
        <el-button type="danger" @click="confirmCancelOrder" :loading="cancelling">确定取消</el-button>
      </template>
    </el-dialog>

    <!-- 删除订单确认弹窗 -->
    <el-dialog v-model="deleteDialogVisible" title="删除订单" width="400px" center>
      <div class="delete-content">
        <p>确定要删除该订单吗？</p>
        <p class="tip">删除后无法恢复</p>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">再想想</el-button>
        <el-button type="danger" @click="confirmDeleteOrder" :loading="deleting">确定删除</el-button>
      </template>
    </el-dialog>

    <!-- ⭐ 申请退款弹窗 -->
    <el-dialog v-model="refundDialogVisible" title="申请退款" width="500px" center>
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="退款金额">
          <span class="refund-amount">¥{{ refundOrderAmount }}</span>
        </el-form-item>
        <el-form-item label="退款原因" required>
          <el-select v-model="refundForm.reason" placeholder="请选择退款原因" style="width: 100%">
            <el-option label="商品质量问题" value="商品质量问题" />
            <el-option label="商品与描述不符" value="商品与描述不符" />
            <el-option label="发错货" value="发错货" />
            <el-option label="不想要了" value="不想要了" />
            <el-option label="其他原因" value="其他原因" />
          </el-select>
        </el-form-item>
        <el-form-item label="退款说明">
          <el-input
            v-model="refundForm.description"
            type="textarea"
            :rows="3"
            placeholder="请详细描述退款原因，方便商家处理"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="submitRefund" :loading="refunding">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { List, Loading } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultImage = 'https://picsum.photos/80/80?random=1'

// ==================== 状态定义 ====================
const loading = ref(false)
const cancelling = ref(false)
const deleting = ref(false)
const refunding = ref(false)
const cancelDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const refundDialogVisible = ref(false)
const currentOrderId = ref(null)
const refundOrderAmount = ref(0)

// 分页
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const totalOrders = ref(0)

// 当前选中的状态
const currentStatus = ref('all')

// 订单列表
const orderList = ref([])

// 退款表单
const refundForm = reactive({
  reason: '',
  description: ''
})

// 各状态订单数量
const statusCounts = reactive({
  all: 0,
  PENDING_PAYMENT: 0,
  PENDING_SHIPMENT: 0,
  SHIPPED: 0,
  COMPLETED: 0,
  CANCELLED: 0
})

// 状态选项卡
const statusTabs = [
  { label: '全部订单', value: 'all' },
  { label: '待付款', value: 'PENDING_PAYMENT' },
  { label: '待发货', value: 'PENDING_SHIPMENT' },
  { label: '待收货', value: 'SHIPPED' },
  { label: '已完成', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' }
]

// ==================== 辅助函数 ====================

// 处理图片URL
const getFullImageUrl = (url) => {
  if (!url) return defaultImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// 图片加载失败处理
const handleImageError = (e) => {
  e.target.src = defaultImage
}

// 格式化日期
const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  if (typeof date === 'string') {
    return date.replace('T', ' ').substring(0, 19)
  }
  return date
}

// 获取状态文本
const getStatusText = (status) => {
  const map = {
    'PENDING_PAYMENT': '待付款',
    'PAID': '已支付',
    'PENDING_SHIPMENT': '待发货',
    'SHIPPED': '待收货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消',
    'REFUNDING': '退款中',
    'REFUNDED': '已退款'
  }
  return map[status] || status
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const map = {
    'PENDING_PAYMENT': 'warning',
    'PAID': 'success',
    'PENDING_SHIPMENT': 'primary',
    'SHIPPED': 'primary',
    'COMPLETED': 'success',
    'CANCELLED': 'info',
    'REFUNDING': 'warning',
    'REFUNDED': 'success'
  }
  return map[status] || 'info'
}

// 获取各状态订单数量
const getStatusCount = (status) => {
  if (status === 'all') return statusCounts.all
  return statusCounts[status] || 0
}

// ==================== API 请求 ====================
// 获取订单列表
const getOrderList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      status: currentStatus.value === 'all' ? undefined : currentStatus.value
    }

    const response = await axios.get('/api/orders/my', {
      params,
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      orderList.value = response.data.data.list || []
      total.value = response.data.data.total || 0
    }
  } catch (error) {
    console.error('获取订单列表失败:', error)
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

// 获取订单统计
const getOrderStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/orders/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const stats = response.data.data
      statusCounts.all = stats.total || 0
      statusCounts.PENDING_PAYMENT = stats.pendingPayment || 0
      statusCounts.PENDING_SHIPMENT = stats.pendingShipment || 0
      statusCounts.SHIPPED = stats.shipped || 0
      statusCounts.COMPLETED = stats.completed || 0
      statusCounts.CANCELLED = stats.cancelled || 0
      totalOrders.value = stats.total || 0
    }
  } catch (error) {
    console.error('获取订单统计失败:', error)
  }
}

// 取消订单
const cancelOrder = (orderId) => {
  currentOrderId.value = orderId
  cancelDialogVisible.value = true
}

const confirmCancelOrder = async () => {
  cancelling.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/orders/${currentOrderId.value}/cancel`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('订单已取消')
      cancelDialogVisible.value = false
      getOrderList()
      getOrderStatistics()
    } else {
      ElMessage.error(response.data.message || '取消失败')
    }
  } catch (error) {
    console.error('取消订单失败:', error)
    ElMessage.error(error.response?.data?.message || '取消失败')
  } finally {
    cancelling.value = false
  }
}

// 确认收货
const confirmReceipt = async (orderId) => {
  try {
    await ElMessageBox.confirm('请确认已收到商品，确认后订单将完成', '确认收货', {
      confirmButtonText: '确认收货',
      cancelButtonText: '再等等',
      type: 'info'
    })

    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/orders/${orderId}/confirm`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('确认收货成功')
      getOrderList()
      getOrderStatistics()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认收货失败:', error)
      ElMessage.error(error.response?.data?.message || '操作失败')
    }
  }
}

// 删除订单
const deleteOrder = (orderId) => {
  currentOrderId.value = orderId
  deleteDialogVisible.value = true
}

const confirmDeleteOrder = async () => {
  deleting.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.delete(`/api/orders/${currentOrderId.value}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      deleteDialogVisible.value = false
      getOrderList()
      getOrderStatistics()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    console.error('删除订单失败:', error)
    ElMessage.error(error.response?.data?.message || '删除失败')
  } finally {
    deleting.value = false
  }
}

// 联系卖家
const contactSeller = () => {
  ElMessage.info('客服功能开发中...')
}

// 申请售后
const applyAfterSale = (orderId) => {
  router.push(`/after-sale/apply?orderId=${orderId}`)
}

// 去评价
const goToReview = (orderId) => {
  router.push(`/review/create?orderId=${orderId}`)
}

// 申请退款
const applyRefund = (orderId) => {
  const order = orderList.value.find(o => o.id === orderId)
  if (order) {
    refundOrderAmount.value = order.totalAmount
  }
  currentOrderId.value = orderId
  refundForm.reason = ''
  refundForm.description = ''
  refundDialogVisible.value = true
}

// 提交退款申请
const submitRefund = async () => {
  if (!refundForm.reason) {
    ElMessage.warning('请选择退款原因')
    return
  }

  refunding.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post(`/api/orders/${currentOrderId.value}/refund`, {
      reason: refundForm.reason,
      description: refundForm.description,
      amount: refundOrderAmount.value
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('退款申请已提交，请等待商家处理')
      refundDialogVisible.value = false
      getOrderList()
      getOrderStatistics()
    } else {
      ElMessage.error(response.data.message || '提交失败')
    }
  } catch (error) {
    console.error('提交退款失败:', error)
    ElMessage.error(error.response?.data?.message || '提交失败')
  } finally {
    refunding.value = false
  }
}

// ==================== 事件处理 ====================
const changeStatus = (status) => {
  currentStatus.value = status
  pageNum.value = 1
  getOrderList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getOrderList()
}

const handlePageChange = (val) => {
  pageNum.value = val
  getOrderList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ==================== 页面跳转 ====================
const goToDetail = (productId) => {
  router.push(`/product/${productId}`)
}

const viewOrderDetail = (orderId) => {
  router.push(`/order/detail/${orderId}`)
}

const goToPayment = (orderId) => {
  router.push(`/payment?orderId=${orderId}`)
}

const goShopping = () => {
  router.push('/home')
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  getOrderList()
  getOrderStatistics()
})
</script>

<style scoped>
.user-orders {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 1000px;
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

.order-count {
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

/* 订单列表 */
.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
}

.order-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* 订单头部 */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #eee;
}

.order-info {
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: #999;
}

.order-no {
  font-family: monospace;
}

/* 商品信息 */
.order-products {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  flex-shrink: 0;
  background: #f5f7fa;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.product-spec {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.product-price {
  text-align: right;
  flex-shrink: 0;
}

.total-price {
  font-size: 18px;
  font-weight: bold;
  color: #ff6b35;
}

/* 多商品提示 */
.more-products {
  font-size: 12px;
  color: #999;
  text-align: right;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #eee;
}

/* 订单底部 */
.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fff;
}

.order-total {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #666;
}

.total-amount {
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

.order-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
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

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 弹窗 */
.cancel-content,
.delete-content {
  text-align: center;
  padding: 20px;
}

.cancel-content p,
.delete-content p {
  font-size: 16px;
  color: #333;
  margin-bottom: 12px;
}

.cancel-content .tip,
.delete-content .tip {
  font-size: 13px;
  color: #999;
}

/* 退款金额 */
.refund-amount {
  font-size: 20px;
  font-weight: bold;
  color: #ff6b35;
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

  .product-item {
    flex-wrap: wrap;
  }

  .product-price {
    width: 100%;
    text-align: left;
    padding-left: 96px;
  }

  .order-footer {
    flex-direction: column;
    gap: 12px;
  }

  .order-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
