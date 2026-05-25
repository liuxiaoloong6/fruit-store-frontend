<template>
  <div class="order-detail">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><Document /></el-icon>
          订单详情
        </h2>
        <el-button type="primary" link @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载订单信息...</span>
      </div>

      <div v-else>
        <!-- 订单状态卡片 -->
        <div class="status-card" :class="getStatusClass(orderInfo.status)">
          <div class="status-icon">
            <el-icon v-if="orderInfo.status === 'PENDING_PAYMENT'"><Clock /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'PAID'"><SuccessFilled /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'PENDING_SHIPMENT'"><Truck /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'SHIPPED'"><Van /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'COMPLETED'"><CircleCheck /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'CANCELLED'"><CircleClose /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'REFUNDING'"><Loading /></el-icon>
            <el-icon v-else-if="orderInfo.status === 'REFUNDED'"><SuccessFilled /></el-icon>
            <el-icon v-else><InfoFilled /></el-icon>
          </div>
          <div class="status-info">
            <div class="status-text">{{ getStatusText(orderInfo.status) }}</div>
            <div class="status-desc">{{ getStatusDesc(orderInfo.status) }}</div>
          </div>
          <div class="status-action" v-if="orderInfo.status === 'PENDING_PAYMENT'">
            <el-button type="primary" round @click="goToPayment">立即支付</el-button>
            <el-button round @click="cancelOrder">取消订单</el-button>
          </div>
        </div>

        <!-- 订单信息 -->
        <div class="info-card">
          <div class="card-title">
            <span>订单信息</span>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">订单编号</span>
              <span class="value">{{ orderInfo.orderNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">下单时间</span>
              <span class="value">{{ formatDateTime(orderInfo.createTime) }}</span>
            </div>
            <div class="info-item" v-if="orderInfo.payTime">
              <span class="label">支付时间</span>
              <span class="value">{{ formatDateTime(orderInfo.payTime) }}</span>
            </div>
            <div class="info-item">
              <span class="label">支付方式</span>
              <span class="value">{{ getPaymentMethodText(orderInfo.paymentMethod) }}</span>
            </div>
            <div class="info-item" v-if="orderInfo.paymentNo">
              <span class="label">支付单号</span>
              <span class="value">{{ orderInfo.paymentNo }}</span>
            </div>
          </div>
        </div>

        <!-- 收货信息 -->
        <div class="address-card">
          <div class="card-title">
            <span>收货信息</span>
          </div>
          <div class="address-info">
            <div class="address-user">
              <span class="receiver">{{ orderInfo.receiverName }}</span>
              <span class="phone">{{ orderInfo.receiverPhone }}</span>
            </div>
            <div class="address-detail">
              <el-icon><Location /></el-icon>
              <span>{{ orderInfo.receiverAddress }}</span>
            </div>
          </div>
        </div>

        <!-- ⭐ 商品信息 - 支持多商品显示 -->
        <div class="product-card">
          <div class="card-title">
            <span>商品信息</span>
          </div>
          <div class="product-list">
            <!-- 多商品显示 -->
            <template v-if="orderInfo.items && orderInfo.items.length > 0">
              <div
                v-for="(item, index) in orderInfo.items"
                :key="index"
                class="product-item"
              >
                <div class="product-image" @click="goToProduct(item.productId)">
                  <img :src="getFullImageUrl(item.image)" :alt="item.name" @error="handleImageError" />
                </div>
                <div class="product-info">
                  <h4 class="product-name">{{ item.name }}</h4>
                  <div class="product-spec">
                    <span>单价：¥{{ item.price }}</span>
                    <span>数量：{{ item.quantity }}</span>
                  </div>
                </div>
                <div class="product-price">
                  <div class="total-price">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
                </div>
              </div>
            </template>

            <!-- 兼容旧数据（单个商品） -->
            <template v-else>
              <div class="product-item">
                <div class="product-image" @click="goToProduct(orderInfo.productId)">
                  <img :src="getFullImageUrl(orderInfo.productImage)" :alt="orderInfo.productName" @error="handleImageError" />
                </div>
                <div class="product-info">
                  <h4 class="product-name">{{ orderInfo.productName }}</h4>
                  <div class="product-spec">
                    <span>单价：¥{{ orderInfo.unitPrice }}</span>
                    <span>数量：{{ orderInfo.quantity }}</span>
                  </div>
                </div>
                <div class="product-price">
                  <div class="total-price">¥{{ orderInfo.totalAmount }}</div>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- 订单备注 -->
        <div class="remark-card" v-if="orderInfo.remark">
          <div class="card-title">
            <span>订单备注</span>
          </div>
          <div class="remark-content">
            {{ orderInfo.remark }}
          </div>
        </div>

        <!-- 金额明细 -->
        <div class="amount-card">
          <div class="card-title">
            <span>金额明细</span>
          </div>
          <div class="amount-list">
            <div class="amount-item">
              <span class="label">商品总价</span>
              <span class="value">¥{{ orderInfo.totalAmount }}</span>
            </div>
            <div class="amount-item" v-if="orderInfo.discountAmount && orderInfo.discountAmount > 0">
              <span class="label">优惠金额</span>
              <span class="value discount">-¥{{ orderInfo.discountAmount }}</span>
            </div>
            <div class="amount-item">
              <span class="label">运费</span>
              <span class="value">¥{{ orderInfo.shippingFee || 0 }}</span>
            </div>
            <div class="amount-item total">
              <span class="label">实付款</span>
              <span class="value">¥{{ orderInfo.finalAmount || orderInfo.totalAmount }}</span>
            </div>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="action-card">
          <div class="action-buttons">
            <!-- 待付款订单 -->
            <template v-if="orderInfo.status === 'PENDING_PAYMENT'">
              <el-button type="primary" round @click="goToPayment">立即支付</el-button>
              <el-button round @click="cancelOrder">取消订单</el-button>
            </template>

            <!-- 待发货订单 -->
            <template v-else-if="orderInfo.status === 'PENDING_SHIPMENT'">
              <el-button type="primary" round @click="contactSeller">联系卖家</el-button>
              <el-button round @click="remindShipment">提醒发货</el-button>
              <!-- ⭐ 退款按钮 -->
              <el-button type="danger" plain round @click="applyRefund">申请退款</el-button>
            </template>

            <!-- 已发货订单 -->
            <template v-else-if="orderInfo.status === 'SHIPPED'">
              <el-button type="primary" round @click="confirmReceipt">确认收货</el-button>
              <el-button round @click="viewLogistics">查看物流</el-button>
              <!-- ⭐ 退款按钮 -->
              <el-button type="danger" plain round @click="applyRefund">申请退款</el-button>
            </template>

            <!-- 已完成订单 -->
            <template v-else-if="orderInfo.status === 'COMPLETED'">
              <el-button type="primary" round @click="goToReview">去评价</el-button>
              <!-- ⭐ 退款/售后按钮 -->
              <el-button type="danger" plain round @click="applyAfterSale">申请售后</el-button>
            </template>

            <!-- 退款中订单 -->
            <template v-else-if="orderInfo.status === 'REFUNDING'">
              <el-button round disabled>退款处理中</el-button>
              <el-button type="primary" plain round @click="contactCustomerService">联系客服</el-button>
            </template>

            <!-- 已退款订单 -->
            <template v-else-if="orderInfo.status === 'REFUNDED'">
              <el-button round disabled>已退款</el-button>
              <el-button type="primary" plain round @click="contactCustomerService">联系客服</el-button>
            </template>

            <!-- 已取消订单 -->
            <template v-else-if="orderInfo.status === 'CANCELLED'">
              <el-button round @click="deleteOrder">删除订单</el-button>
            </template>

            <!-- 通用：订单详情（已包含在订单卡片点击中） -->
          </div>
        </div>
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

    <!-- ⭐ 申请退款弹窗 -->
    <el-dialog v-model="refundDialogVisible" title="申请退款" width="500px" center>
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="退款金额">
          <span class="refund-amount">¥{{ orderInfo.totalAmount }}</span>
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
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document, ArrowLeft, Loading, Clock, SuccessFilled, Truck,
  Van, CircleCheck, CircleClose, InfoFilled, Location
} from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const route = useRoute()
const defaultImage = 'https://via.placeholder.com/100x100?text=No+Image'

// ==================== 状态定义 ====================
const loading = ref(false)
const cancelling = ref(false)
const refunding = ref(false)
const cancelDialogVisible = ref(false)
const refundDialogVisible = ref(false)

const orderInfo = ref({
  id: '',
  orderNo: '',
  productId: '',
  productName: '',
  productImage: '',
  unitPrice: 0,
  quantity: 0,
  totalAmount: 0,
  discountAmount: 0,
  shippingFee: 0,
  finalAmount: 0,
  status: '',
  paymentMethod: '',
  paymentNo: '',
  receiverName: '',
  receiverPhone: '',
  receiverAddress: '',
  remark: '',
  createTime: '',
  payTime: '',
  items: []
})

const refundForm = ref({
  reason: '',
  description: ''
})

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

// 格式化日期时间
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

const getStatusText = (status) => {
  const map = {
    'PENDING_PAYMENT': '待付款',
    'PAID': '已支付',
    'PENDING_SHIPMENT': '待发货',
    'SHIPPED': '已发货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消',
    'REFUNDING': '退款中',
    'REFUNDED': '已退款'
  }
  return map[status] || status
}

const getStatusDesc = (status) => {
  const map = {
    'PENDING_PAYMENT': '订单已创建，请尽快完成支付',
    'PAID': '订单已支付，商家正在准备发货',
    'PENDING_SHIPMENT': '订单已确认，等待发货',
    'SHIPPED': '商品已发出，请注意查收',
    'COMPLETED': '订单已完成，感谢您的购买',
    'CANCELLED': '订单已取消',
    'REFUNDING': '退款申请已提交，请等待商家处理',
    'REFUNDED': '订单已退款，金额将原路返回'
  }
  return map[status] || ''
}

const getStatusClass = (status) => {
  const map = {
    'PENDING_PAYMENT': 'status-warning',
    'PAID': 'status-primary',
    'PENDING_SHIPMENT': 'status-primary',
    'SHIPPED': 'status-primary',
    'COMPLETED': 'status-success',
    'CANCELLED': 'status-danger',
    'REFUNDING': 'status-warning',
    'REFUNDED': 'status-info'
  }
  return map[status] || 'status-default'
}

const getPaymentMethodText = (method) => {
  const map = {
    'WECHAT': '微信支付',
    'ALIPAY': '支付宝',
    'BALANCE': '余额支付'
  }
  return map[method] || method || '未支付'
}

// ==================== API 请求 ====================
// 获取订单详情
const getOrderDetail = async () => {
  const orderId = route.params.id
  if (!orderId) {
    ElMessage.error('订单不存在')
    router.push('/user/orders')
    return
  }

  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/orders/detail/${orderId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      orderInfo.value = response.data.data
      console.log('订单信息:', orderInfo.value)
    } else {
      ElMessage.error(response.data.message || '获取订单信息失败')
      router.push('/user/orders')
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单信息失败')
    router.push('/user/orders')
  } finally {
    loading.value = false
  }
}

// 取消订单
const cancelOrder = () => {
  cancelDialogVisible.value = true
}

const confirmCancelOrder = async () => {
  cancelling.value = true
  try {
    const token = localStorage.getItem('token')
    const orderId = route.params.id
    const response = await axios.put(`/api/orders/${orderId}/cancel`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('订单已取消')
      cancelDialogVisible.value = false
      getOrderDetail()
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
const confirmReceipt = async () => {
  try {
    await ElMessageBox.confirm('请确认已收到商品，确认后订单将完成', '确认收货', {
      confirmButtonText: '确认收货',
      cancelButtonText: '再等等',
      type: 'info'
    })

    const token = localStorage.getItem('token')
    const orderId = route.params.id
    const response = await axios.put(`/api/orders/${orderId}/confirm`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('确认收货成功')
      getOrderDetail()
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

// ⭐ 申请退款
const applyRefund = () => {
  refundForm.value.reason = ''
  refundForm.value.description = ''
  refundDialogVisible.value = true
}

// 提交退款申请
const submitRefund = async () => {
  if (!refundForm.value.reason) {
    ElMessage.warning('请选择退款原因')
    return
  }

  refunding.value = true
  try {
    const token = localStorage.getItem('token')
    const orderId = route.params.id
    const response = await axios.post(`/api/orders/${orderId}/refund`, {
      reason: refundForm.value.reason,
      description: refundForm.value.description,
      amount: orderInfo.value.totalAmount
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('退款申请已提交，请等待商家处理')
      refundDialogVisible.value = false
      getOrderDetail()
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

// 提醒发货
const remindShipment = async () => {
  try {
    const token = localStorage.getItem('token')
    const orderId = route.params.id
    const response = await axios.post(`/api/orders/${orderId}/remind`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      ElMessage.success('提醒成功，商家会尽快发货')
    } else {
      ElMessage.error(response.data.message || '提醒失败')
    }
  } catch (error) {
    console.error('提醒发货失败:', error)
    ElMessage.error('提醒失败')
  }
}

// 联系卖家
const contactSeller = () => {
  ElMessage.info('客服功能开发中...')
}

// 联系客服
const contactCustomerService = () => {
  ElMessage.info('客服功能开发中...')
}

// 查看物流
const viewLogistics = () => {
  router.push(`/logistics/${orderInfo.value.id}`)
}

// 申请售后
const applyAfterSale = () => {
  router.push(`/after-sale/apply?orderId=${orderInfo.value.id}`)
}

// 去评价
const goToReview = () => {
  router.push(`/review/create?orderId=${orderInfo.value.id}`)
}

// 删除订单
const deleteOrder = async () => {
  try {
    await ElMessageBox.confirm('确定要删除该订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    const orderId = route.params.id
    const response = await axios.delete(`/api/orders/${orderId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      router.push('/user/orders')
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除订单失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// ==================== 页面跳转 ====================
const goBack = () => {
  router.back()
}

const goToPayment = () => {
  router.push(`/payment?orderId=${orderInfo.value.id}`)
}

const goToProduct = (productId) => {
  router.push(`/product/${productId}`)
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  getOrderDetail()
})
</script>

<style scoped>
/* 样式保持不变，添加退款相关样式 */
.refund-amount {
  font-size: 20px;
  font-weight: bold;
  color: #ff6b35;
}

/* 其他样式保持不变 */
.order-detail {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 800px;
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

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

/* 公共卡片样式 */
.status-card,
.info-card,
.address-card,
.product-card,
.remark-card,
.amount-card,
.action-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

/* 状态卡片 */
.status-card {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-card.status-warning {
  background: linear-gradient(135deg, #fdf6ec 0%, #fff 100%);
  border-left: 4px solid #e6a23c;
}

.status-card.status-primary {
  background: linear-gradient(135deg, #ecf5ff 0%, #fff 100%);
  border-left: 4px solid #409eff;
}

.status-card.status-success {
  background: linear-gradient(135deg, #f0f9eb 0%, #fff 100%);
  border-left: 4px solid #67c23a;
}

.status-card.status-danger {
  background: linear-gradient(135deg, #fef0f0 0%, #fff 100%);
  border-left: 4px solid #f56c6c;
}

.status-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.status-warning .status-icon {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-primary .status-icon {
  background: #ecf5ff;
  color: #409eff;
}

.status-success .status-icon {
  background: #f0f9eb;
  color: #67c23a;
}

.status-danger .status-icon {
  background: #fef0f0;
  color: #f56c6c;
}

.status-info {
  flex: 1;
}

.status-text {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.status-desc {
  font-size: 13px;
  color: #666;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: baseline;
}

.info-item .label {
  width: 80px;
  font-size: 14px;
  color: #999;
}

.info-item .value {
  font-size: 14px;
  color: #333;
}

/* 收货信息 */
.address-user {
  margin-bottom: 8px;
}

.receiver {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-right: 16px;
}

.phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.address-detail .el-icon {
  color: #ff6b35;
  flex-shrink: 0;
}

/* 商品信息 */
.product-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.product-item:last-child {
  border-bottom: none;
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
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

/* 取消弹窗 */
.cancel-content {
  text-align: center;
  padding: 20px;
}

.cancel-content p {
  font-size: 16px;
  color: #333;
  margin-bottom: 12px;
}

.cancel-content .tip {
  font-size: 13px;
  color: #999;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .product-item {
    flex-wrap: wrap;
  }

  .product-price {
    width: 100%;
    text-align: left;
    padding-left: 96px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    width: 100%;
  }
}
</style>
