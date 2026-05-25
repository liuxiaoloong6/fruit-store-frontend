<template>
  <div class="payment-page">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><CreditCard /></el-icon>
          订单支付
        </h2>
        <span class="order-info">订单号：{{ orderInfo.orderNo }}</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载订单信息...</span>
      </div>

      <div v-else>
        <!-- 订单信息卡片 -->
        <div class="order-card">
          <div class="order-header">
            <div class="order-amount">
              <span class="label">需付款金额</span>
              <span class="amount">¥{{ orderInfo.totalAmount || orderInfo.finalAmount || 0 }}</span>
            </div>
            <div class="order-status">
              <el-tag :type="getStatusType(orderInfo.status)" size="large">
                {{ getStatusText(orderInfo.status) }}
              </el-tag>
            </div>
          </div>
          <div class="order-detail">
            <div class="detail-item">
              <span class="label">订单编号</span>
              <span class="value">{{ orderInfo.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="label">下单时间</span>
              <span class="value">{{ orderInfo.createTime }}</span>
            </div>
            <div class="detail-item">
              <span class="label">商品名称</span>
              <span class="value">{{ orderInfo.productName }}</span>
            </div>
            <div class="detail-item">
              <span class="label">购买数量</span>
              <span class="value">{{ orderInfo.quantity }} 件</span>
            </div>
            <div class="detail-item">
              <span class="label">商品单价</span>
              <span class="value">¥{{ orderInfo.unitPrice }}</span>
            </div>
          </div>
        </div>

        <!-- 支付方式 -->
        <div class="payment-methods">
          <div class="section-title">
            <span>选择支付方式</span>
          </div>
          <div class="methods-list">
            <div
              class="method-item"
              :class="{ active: paymentMethod === 'WECHAT' }"
              @click="paymentMethod = 'WECHAT'"
            >
              <div class="method-icon wechat">
                <svg viewBox="0 0 1024 1024" width="40" height="40">
                  <path d="M883.2 352c-19.2-70.4-51.2-134.4-96-192-44.8-57.6-96-102.4-160-134.4-64-32-134.4-44.8-211.2-44.8-70.4 0-134.4 12.8-192 38.4-57.6 25.6-108.8 57.6-147.2 96-38.4 38.4-70.4 83.2-89.6 134.4-19.2 51.2-28.8 108.8-28.8 166.4 0 57.6 9.6 108.8 28.8 160 19.2 51.2 44.8 96 76.8 134.4 32 38.4 70.4 70.4 115.2 96 44.8 25.6 96 44.8 153.6 57.6-12.8 25.6-25.6 51.2-32 76.8-6.4 25.6-6.4 51.2 0 76.8 6.4 25.6 19.2 44.8 32 64 12.8 19.2 32 32 51.2 44.8 19.2 12.8 44.8 19.2 70.4 19.2 19.2 0 38.4-6.4 57.6-12.8 19.2-6.4 32-19.2 44.8-32 12.8-12.8 19.2-25.6 25.6-44.8 6.4-19.2 6.4-38.4 0-57.6 0-12.8-6.4-25.6-12.8-38.4-6.4-12.8-19.2-25.6-32-32 12.8-12.8 25.6-25.6 38.4-44.8 12.8-19.2 19.2-38.4 25.6-57.6 6.4-19.2 6.4-38.4 6.4-57.6 0-19.2-6.4-38.4-12.8-57.6-6.4-19.2-19.2-38.4-32-51.2-12.8-12.8-25.6-25.6-44.8-32-19.2-6.4-38.4-6.4-57.6-6.4 25.6-38.4 44.8-83.2 57.6-128 12.8-44.8 19.2-96 19.2-147.2 0-51.2-9.6-102.4-28.8-147.2-19.2-44.8-44.8-83.2-76.8-115.2-32-32-70.4-57.6-115.2-76.8-44.8-19.2-96-28.8-147.2-28.8-51.2 0-102.4 9.6-147.2 28.8-44.8 19.2-83.2 44.8-115.2 76.8-32 32-57.6 70.4-76.8 115.2-19.2 44.8-28.8 96-28.8 147.2 0 51.2 9.6 102.4 28.8 147.2 19.2 44.8 44.8 83.2 76.8 115.2 32 32 70.4 57.6 115.2 76.8 44.8 19.2 96 28.8 147.2 28.8 38.4 0 70.4-6.4 102.4-19.2 32-12.8 57.6-25.6 83.2-44.8 25.6-19.2 44.8-38.4 64-64 19.2-25.6 32-51.2 44.8-83.2 12.8-32 19.2-64 19.2-96z" fill="#09BB07"/>
                </svg>
              </div>
              <div class="method-info">
                <div class="method-name">微信支付</div>
                <div class="method-desc">推荐使用微信支付，安全便捷</div>
              </div>
              <div class="method-check">
                <el-radio v-model="paymentMethod" label="WECHAT" />
              </div>
            </div>

            <div
              class="method-item"
              :class="{ active: paymentMethod === 'ALIPAY' }"
              @click="paymentMethod = 'ALIPAY'"
            >
              <div class="method-icon alipay">
                <svg viewBox="0 0 1024 1024" width="40" height="40">
                  <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z" fill="#1677FF"/>
                  <path d="M512 140c-205.4 0-372 166.6-372 372s166.6 372 372 372 372-166.6 372-372-166.6-372-372-372z" fill="#1677FF"/>
                  <path d="M512 212c-165.6 0-300 134.4-300 300s134.4 300 300 300 300-134.4 300-300-134.4-300-300-300z" fill="#1677FF"/>
                </svg>
              </div>
              <div class="method-info">
                <div class="method-name">支付宝</div>
                <div class="method-desc">支付宝安全支付，极速到账</div>
              </div>
              <div class="method-check">
                <el-radio v-model="paymentMethod" label="ALIPAY" />
              </div>
            </div>

            <div
              class="method-item"
              :class="{ active: paymentMethod === 'BALANCE' }"
              @click="paymentMethod = 'BALANCE'"
            >
              <div class="method-icon balance">
                <el-icon><Wallet /></el-icon>
              </div>
              <div class="method-info">
                <div class="method-name">余额支付</div>
                <div class="method-desc">账户余额：¥{{ userBalance }}</div>
              </div>
              <div class="method-check">
                <el-radio v-model="paymentMethod" label="BALANCE" />
              </div>
            </div>
          </div>
        </div>

        <!-- 支付按钮 -->
        <div class="payment-action">
          <div class="action-info">
            <span class="label">实付金额</span>
            <span class="amount">¥{{ orderInfo.totalAmount || orderInfo.finalAmount || 0 }}</span>
          </div>
          <el-button
            type="primary"
            size="large"
            round
            class="payment-btn"
            :loading="paying"
            @click="handlePayment"
          >
            立即支付 ¥{{ orderInfo.totalAmount || orderInfo.finalAmount || 0 }}
          </el-button>
        </div>

        <!-- 取消订单 -->
        <div class="cancel-action">
          <el-button type="text" @click="cancelOrder" :loading="cancelling">
            取消订单
          </el-button>
        </div>
      </div>
    </div>

    <!-- 支付成功弹窗 -->
    <el-dialog v-model="showSuccessDialog" title="支付成功" width="400px" center :close-on-click-modal="false">
      <div class="success-content">
        <el-icon class="success-icon"><CircleCheck /></el-icon>
        <h3>支付成功！</h3>
        <p>您的订单已支付成功，请耐心等待商家发货</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="goToOrderDetail">查看订单</el-button>
        <el-button @click="goToHome">返回首页</el-button>
      </template>
    </el-dialog>

    <!-- 支付失败弹窗 -->
    <el-dialog v-model="showFailDialog" title="支付失败" width="400px" center>
      <div class="fail-content">
        <el-icon class="fail-icon"><CircleClose /></el-icon>
        <h3>支付失败</h3>
        <p>{{ failMessage }}</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="retryPayment">重新支付</el-button>
        <el-button @click="closeFailDialog">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CreditCard, Loading, Wallet, CircleCheck, CircleClose } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const route = useRoute()

// ==================== 状态定义 ====================
const loading = ref(false)
const paying = ref(false)
const cancelling = ref(false)
const showSuccessDialog = ref(false)
const showFailDialog = ref(false)
const failMessage = ref('')

const paymentMethod = ref('WECHAT')
const userBalance = ref(0)

const orderInfo = ref({
  orderId: '',
  orderNo: '',
  productName: '',
  quantity: 0,
  unitPrice: 0,
  totalAmount: 0,
  finalAmount: 0,  // ⭐ 新增：实付金额
  status: '',
  createTime: ''
})

// ==================== 辅助方法 ====================
const getStatusType = (status) => {
  const map = {
    'PENDING_PAYMENT': 'warning',
    'PAID': 'success',
    'PENDING_SHIPMENT': 'primary',
    'SHIPPED': 'primary',
    'COMPLETED': 'success',
    'CANCELLED': 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'PENDING_PAYMENT': '待付款',
    'PAID': '已支付',
    'PENDING_SHIPMENT': '待发货',
    'SHIPPED': '已发货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消'
  }
  return map[status] || status
}

// ⭐ 获取订单详情
const getOrderDetail = async () => {
  const orderIdsParam = route.query.orderIds
  const singleOrderId = route.query.orderId
  // ⭐ 从 URL 获取折后金额
  const finalAmountParam = route.query.finalAmount

  let orderIdList = []
  if (orderIdsParam) {
    orderIdList = orderIdsParam.split(',').map(id => parseInt(id))
  } else if (singleOrderId) {
    orderIdList = [parseInt(singleOrderId)]
  }

  if (orderIdList.length === 0) {
    ElMessage.error('订单不存在')
    router.push('/home')
    return
  }

  loading.value = true
  try {
    const token = localStorage.getItem('token')

    const orderPromises = orderIdList.map(id =>
      axios.get(`/api/orders/detail/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    )

    const responses = await Promise.all(orderPromises)
    const orders = responses.map(res => res.data.data)

    // 合并订单信息
    if (orders.length === 1) {
      orderInfo.value = orders[0]
      // ⭐ 优先使用 URL 传递的折后金额
      if (finalAmountParam) {
        orderInfo.value.finalAmount = parseFloat(finalAmountParam)
        orderInfo.value.totalAmount = parseFloat(finalAmountParam)
      } else {
        orderInfo.value.finalAmount = orders[0].totalAmount
        orderInfo.value.totalAmount = orders[0].totalAmount
      }
    } else {
      // 多订单合并显示
      const totalOriginal = orders.reduce((sum, o) => sum + o.totalAmount, 0)
      orderInfo.value = {
        orderNo: orders.map(o => o.orderNo).join(','),
        productName: orders.map(o => o.productName).join('、'),
        quantity: orders.reduce((sum, o) => sum + o.quantity, 0),
        totalAmount: totalOriginal,
        finalAmount: finalAmountParam ? parseFloat(finalAmountParam) : totalOriginal,
        status: orders[0].status,
        createTime: orders[0].createTime
      }
      orderInfo.value.orderIds = orderIdList
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单信息失败')
  } finally {
    loading.value = false
  }
}

// 获取用户余额
const getUserBalance = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/balance', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      userBalance.value = response.data.data || 0
    }
  } catch (error) {
    console.error('获取余额失败:', error)
    userBalance.value = 0
  }
}

// ⭐ 处理支付 - 使用实付金额
const handlePayment = async () => {
  const payAmount = orderInfo.value.finalAmount || orderInfo.value.totalAmount || 0
  if (payAmount <= 0) {
    ElMessage.error('订单金额异常')
    return
  }

  paying.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/payments/create', {
      orderId: orderInfo.value.id || route.query.orderId,
      paymentMethod: paymentMethod.value,
      amount: payAmount  // ⭐ 使用实付金额
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      showSuccessDialog.value = true
    } else {
      failMessage.value = response.data.message || '支付失败，请重试'
      showFailDialog.value = true
    }
  } catch (error) {
    console.error('支付失败:', error)
    failMessage.value = error.response?.data?.message || '支付失败，请重试'
    showFailDialog.value = true
  } finally {
    paying.value = false
  }
}

// 取消订单
const cancelOrder = async () => {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    cancelling.value = true
    const token = localStorage.getItem('token')
    const orderId = orderInfo.value.id || route.query.orderId
    const response = await axios.put(`/api/orders/${orderId}/cancel`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('订单已取消')
      router.push('/user/orders')
    } else {
      ElMessage.error(response.data.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消订单失败:', error)
      ElMessage.error(error.response?.data?.message || '取消失败')
    }
  } finally {
    cancelling.value = false
  }
}

// 重新支付
const retryPayment = () => {
  showFailDialog.value = false
  handlePayment()
}

// 关闭失败弹窗
const closeFailDialog = () => {
  showFailDialog.value = false
}

// 跳转到订单详情
const goToOrderDetail = () => {
  showSuccessDialog.value = false
  router.push(`/order/detail/${orderInfo.value.id || route.query.orderId}`)
}

// 跳转到首页
const goToHome = () => {
  showSuccessDialog.value = false
  router.push('/home')
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  getOrderDetail()
  getUserBalance()
})
</script>

<style scoped>
/* 样式保持不变 */
.payment-page {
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

.order-info {
  font-size: 14px;
  color: #999;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

/* 订单卡片 */
.order-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.order-amount .label {
  font-size: 14px;
  color: #999;
}

.order-amount .amount {
  font-size: 32px;
  font-weight: bold;
  color: #ff6b35;
  margin-left: 12px;
}

.order-detail {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-item .label {
  width: 80px;
  font-size: 14px;
  color: #999;
}

.detail-item .value {
  font-size: 14px;
  color: #333;
}

/* 支付方式 */
.payment-methods {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.methods-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.method-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.method-item:hover {
  border-color: #ff6b35;
  background: #fffaf5;
}

.method-item.active {
  border-color: #ff6b35;
  background: #fffaf5;
}

.method-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
}

.method-icon.wechat {
  background: #e6f7e6;
}

.method-icon.alipay {
  background: #e6f0ff;
}

.method-icon.balance {
  background: #fff0e8;
  color: #ff6b35;
  font-size: 24px;
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.method-desc {
  font-size: 12px;
  color: #999;
}

/* 支付按钮 */
.payment-action {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.action-info .label {
  font-size: 14px;
  color: #999;
  margin-right: 12px;
}

.action-info .amount {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
}

.payment-btn {
  width: 200px;
  font-size: 16px;
  font-weight: bold;
}

/* 取消订单 */
.cancel-action {
  text-align: center;
}

/* 成功弹窗 */
.success-content {
  text-align: center;
  padding: 20px;
}

.success-icon {
  font-size: 64px;
  color: #67c23a;
  margin-bottom: 16px;
}

.success-content h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.success-content p {
  font-size: 14px;
  color: #666;
}

/* 失败弹窗 */
.fail-content {
  text-align: center;
  padding: 20px;
}

.fail-icon {
  font-size: 64px;
  color: #f56c6c;
  margin-bottom: 16px;
}

.fail-content h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.fail-content p {
  font-size: 14px;
  color: #666;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .order-header {
    flex-direction: column;
    gap: 12px;
  }

  .order-detail {
    grid-template-columns: 1fr;
  }

  .payment-action {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .payment-btn {
    width: 100%;
  }
}
</style>
