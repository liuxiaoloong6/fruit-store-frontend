<template>
  <div class="after-sale-chat">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <div class="header-left">
          <el-button link @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
          <h2>
            <el-icon><ChatDotRound /></el-icon>
            客服沟通
          </h2>
        </div>
        <span class="order-info">订单号：{{ orderInfo.orderNo }}</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else>
        <!-- 商品信息 -->
        <div class="product-card" @click="goToOrderDetail">
          <img :src="getFullImageUrl(orderInfo.productImage)" class="product-img" />
          <div class="product-info">
            <div class="product-name">{{ orderInfo.productName }}</div>
            <div class="product-price">¥{{ orderInfo.unitPrice }} × {{ orderInfo.quantity }}</div>
          </div>
          <div class="product-total">实付：¥{{ orderInfo.totalAmount }}</div>
        </div>

        <!-- 聊天区域 -->
        <div class="chat-section">
          <div class="chat-header">
            <div class="chat-title">
              <el-icon><Service /></el-icon>
              <span>{{ merchantName }}</span>
            </div>
            <div class="chat-status">
              <span class="online-dot"></span>
              <span>在线</span>
            </div>
          </div>

          <div class="chat-messages" ref="messagesContainer">
            <div v-if="messages.length === 0" class="empty-chat">
              <el-icon><ChatDotRound /></el-icon>
              <p>暂无聊天记录，快来咨询商家吧~</p>
            </div>
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="message-item"
              :class="{ 'message-user': msg.sender === 'USER', 'message-merchant': msg.sender === 'MERCHANT' }"
            >
              <div class="message-avatar">
                <el-avatar :size="36" :src="msg.sender === 'USER' ? userAvatar : merchantAvatar" />
              </div>
              <div class="message-content">
                <div class="message-info">
                  <span class="message-name">{{ msg.senderName }}</span>
                  <span class="message-time">{{ formatTime(msg.createTime) }}</span>
                </div>
                <div class="message-bubble">
                  <template v-if="msg.images && msg.images.length">
                    <div class="message-images">
                      <img
                        v-for="(img, idx) in msg.images"
                        :key="idx"
                        :src="getFullImageUrl(img)"
                        class="message-image"
                        @click="previewImage(img)"
                      />
                    </div>
                  </template>
                  <template v-else>
                    <span>{{ msg.content }}</span>
                  </template>
                </div>
              </div>
            </div>
          </div>

          <!-- 输入区域 -->
          <div class="chat-input-area">
            <div class="input-wrapper">
              <el-input
                v-model="inputMessage"
                type="textarea"
                :rows="3"
                placeholder="请输入您的售后问题..."
                maxlength="500"
                show-word-limit
                @keyup.enter.ctrl="sendMessage"
              />
            </div>
            <div class="input-actions">
              <el-button type="primary" @click="sendMessage" :loading="sending">
                发送
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图片预览 -->
    <el-dialog v-model="previewVisible" title="图片预览" width="500px" center>
      <img :src="previewUrl" style="width: 100%" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ChatDotRound, Loading, Service, ArrowLeft } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const route = useRoute()

// ==================== 状态定义 ====================
const loading = ref(false)
const sending = ref(false)
const afterSaleId = ref(null)
const orderId = ref(null)

// 轮询相关
let pollInterval = null
const POLL_INTERVAL = 3000
let lastMessageCount = 0

const orderInfo = ref({
  orderNo: '',
  productName: '',
  productImage: '',
  unitPrice: 0,
  quantity: 0,
  totalAmount: 0
})

const merchantName = ref('商家客服')
const messages = ref([])
const inputMessage = ref('')
const messagesContainer = ref(null)

const userAvatar = ref('')
const merchantAvatar = ref('https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png')
const previewVisible = ref(false)
const previewUrl = ref('')

// ==================== 辅助函数 ====================
const getFullImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

const formatTime = (date) => {
  if (!date) return ''
  if (Array.isArray(date) && date.length >= 6) {
    const [, , , hour, minute] = date
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }
  if (typeof date === 'string') {
    return date.substring(11, 16)
  }
  return ''
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// ==================== 获取订单信息 ====================
const getOrderInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/orders/detail/${orderId.value}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      orderInfo.value = response.data.data
      merchantName.value = orderInfo.value.merchantName || '商家客服'
    }
  } catch (error) {
    console.error('获取订单信息失败:', error)
  }
}

// ==================== 获取用户信息 ====================
const getUserInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/info', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      userAvatar.value = response.data.data.avatar || ''
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

// ==================== 聊天功能 ====================
// 获取聊天记录
const fetchMessages = async () => {
  if (!afterSaleId.value) return

  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/user/after-sale/chat/${afterSaleId.value}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      const newMessages = response.data.data || []
      if (newMessages.length !== lastMessageCount) {
        messages.value = newMessages
        lastMessageCount = newMessages.length
        scrollToBottom()
        // 标记为已读
        markAsRead()
      }
    }
  } catch (error) {
    console.error('获取聊天记录失败:', error)
  }
}

// 标记消息为已读
const markAsRead = async () => {
  try {
    const token = localStorage.getItem('token')
    await axios.put(`/api/user/after-sale/chat/read/${afterSaleId.value}`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
  } catch (error) {
    console.error('标记已读失败:', error)
  }
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim()) return

  sending.value = true
  try {
    const token = localStorage.getItem('token')
    await axios.post('/api/user/after-sale/chat/send', {
      afterSaleId: afterSaleId.value,
      content: inputMessage.value,
      messageType: 'TEXT'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    inputMessage.value = ''
    // 发送成功后立即刷新消息
    await fetchMessages()
  } catch (error) {
    console.error('发送失败:', error)
    ElMessage.error('发送失败')
  } finally {
    sending.value = false
  }
}

// 预览图片
const previewImage = (url) => {
  previewUrl.value = getFullImageUrl(url)
  previewVisible.value = true
}

// 开始轮询
const startPolling = () => {
  if (pollInterval) clearInterval(pollInterval)
  pollInterval = setInterval(() => {
    if (afterSaleId.value) {
      fetchMessages()
    }
  }, POLL_INTERVAL)
}

// 停止轮询
const stopPolling = () => {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
}

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// 查看订单详情
const goToOrderDetail = () => {
  router.push(`/order/detail/${orderId.value}`)
}

// ==================== 创建或获取售后ID ====================
const createOrGetAfterSale = async () => {
  // 如果有 afterSaleId 参数，直接使用
  if (route.query.afterSaleId) {
    afterSaleId.value = parseInt(route.query.afterSaleId)
    return
  }

  // 否则创建售后申请
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/user/after-sale/apply', null, {
      params: {
        orderId: orderId.value,
        type: 'CONSULT',
        reason: '咨询客服',
        description: '咨询商品问题'
      },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      afterSaleId.value = response.data.data
      console.log('创建售后成功:', afterSaleId.value)
    } else {
      ElMessage.error('创建客服会话失败')
    }
  } catch (error) {
    console.error('创建售后失败:', error)
    ElMessage.error('创建客服会话失败')
  }
}

// ==================== 生命周期 ====================
onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  // 获取参数
  afterSaleId.value = route.query.afterSaleId ? parseInt(route.query.afterSaleId) : null
  orderId.value = route.query.orderId ? parseInt(route.query.orderId) : null

  if (!orderId.value) {
    ElMessage.error('订单不存在')
    router.push('/user/orders')
    return
  }

  loading.value = true
  try {
    await getOrderInfo()
    await getUserInfo()

    // 如果没有售后ID，创建一个
    await createOrGetAfterSale()

    if (afterSaleId.value) {
      await fetchMessages()
      startPolling()
    }
  } catch (error) {
    console.error('初始化失败:', error)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  stopPolling()
})
</script>

<style scoped>
.after-sale-chat {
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

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-left h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  color: #333;
  margin: 0;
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

/* 商品卡片 */
.product-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 20px;
  display: flex;
  gap: 16px;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.product-img {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 6px;
}

.product-price {
  font-size: 13px;
  color: #999;
}

.product-total {
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

/* 聊天区域 */
.chat-section {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.chat-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
}

.chat-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.online-dot {
  width: 8px;
  height: 8px;
  background: #4cd964;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

/* 聊天消息区域 */
.chat-messages {
  height: 450px;
  overflow-y: auto;
  padding: 20px;
  background: #f8f9fc;
}

.empty-chat {
  text-align: center;
  padding: 80px 20px;
  color: #999;
}

.empty-chat .el-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

/* 消息项 */
.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.message-user {
  flex-direction: row-reverse;
}

.message-user .message-content {
  align-items: flex-end;
}

.message-user .message-bubble {
  background: #ff6b35;
  color: #fff;
}

.message-merchant .message-bubble {
  background: #fff;
  border: 1px solid #eee;
  color: #333;
}

.message-info {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
  color: #999;
}

.message-name {
  font-weight: 500;
}

.message-bubble {
  max-width: 400px;
  padding: 10px 14px;
  border-radius: 18px;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.message-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  cursor: pointer;
}

/* 输入区域 */
.chat-input-area {
  border-top: 1px solid #eee;
  padding: 16px 20px;
}

.input-wrapper {
  margin-bottom: 12px;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .message-bubble {
    max-width: 250px;
  }

  .chat-messages {
    height: 350px;
  }

  .product-card {
    flex-wrap: wrap;
  }

  .product-total {
    width: 100%;
    text-align: right;
  }
}
</style>
