<template>
  <div class="after-sale">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><ChatDotRound /></el-icon>
          申请售后
        </h2>
        <span class="order-info">订单号：{{ orderInfo.orderNo }}</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else>
        <!-- 订单信息 -->
        <div class="order-card">
          <div class="order-header">
            <span class="order-time">{{ formatDateTime(orderInfo.createTime) }}</span>
            <span class="order-status">{{ orderInfo.statusText }}</span>
          </div>
          <div class="order-product">
            <img :src="getFullImageUrl(orderInfo.productImage)" class="product-img" />
            <div class="product-info">
              <div class="product-name">{{ orderInfo.productName }}</div>
              <div class="product-price">¥{{ orderInfo.unitPrice }} × {{ orderInfo.quantity }}</div>
              <div class="product-total">实付：¥{{ orderInfo.totalAmount }}</div>
            </div>
          </div>
        </div>

        <!-- 聊天区域 -->
        <div class="chat-section">
          <div class="chat-header">
            <div class="chat-title">
              <el-icon><Service /></el-icon>
              <span>在线客服</span>
            </div>
            <div class="chat-status">
              <span class="online-dot"></span>
              <span>商家在线</span>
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
                <el-avatar :size="36" :src="msg.senderAvatar || (msg.sender === 'USER' ? userAvatar : merchantAvatar)" />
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
            <div class="input-tools">
              <el-upload
                :show-file-list="false"
                :before-upload="beforeImageUpload"
                :http-request="uploadImage"
                accept="image/*"
              >
                <el-tooltip content="发送图片" placement="top">
                  <el-button size="small" circle>
                    <el-icon><Picture /></el-icon>
                  </el-button>
                </el-tooltip>
              </el-upload>
            </div>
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
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ChatDotRound, Loading, Service, Picture } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const route = useRoute()

// ==================== 状态定义 ====================
const loading = ref(false)
const sending = ref(false)
const orderId = ref(null)
const afterSaleId = ref(null)

// 轮询相关
let pollInterval = null
let lastMessageCount = 0
const POLL_INTERVAL = 3000 // 3秒轮询一次

const orderInfo = ref({
  orderNo: '',
  productName: '',
  productImage: '',
  unitPrice: 0,
  quantity: 0,
  totalAmount: 0,
  createTime: '',
  statusText: ''
})

const messages = ref([])
const inputMessage = ref('')
const messagesContainer = ref(null)

const userAvatar = ref('')
const merchantAvatar = ref('images/头像1.png')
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

const getStatusText = (status) => {
  const map = {
    'PENDING_PAYMENT': '待付款',
    'PAID': '已支付',
    'PENDING_SHIPMENT': '待发货',
    'SHIPPED': '待收货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消'
  }
  return map[status] || status
}

// ==================== 申请售后 ====================
const applyAfterSale = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/user/after-sale/apply', null, {
      params: {
        orderId: orderId.value,
        type: 'REFUND',
        reason: '不想要了',
        description: '申请退款'
      },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      afterSaleId.value = response.data.data
      ElMessage.success('售后申请已提交')
      // 开始轮询聊天记录
      startPolling()
      // 立即获取一次聊天记录
      await fetchMessages()
    } else {
      ElMessage.error(response.data.message || '申请失败')
    }
  } catch (error) {
    console.error('申请售后失败:', error)
    ElMessage.error('申请失败')
  }
}

// ==================== 轮询获取聊天记录 ====================
const startPolling = () => {
  if (pollInterval) clearInterval(pollInterval)
  pollInterval = setInterval(() => {
    if (afterSaleId.value) {
      fetchMessages()
    }
  }, POLL_INTERVAL)
}

const stopPolling = () => {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
}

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
      }
    }
  } catch (error) {
    console.error('获取聊天记录失败:', error)
  }
}

// ==================== 发送消息 ====================
const sendMessage = async () => {
  if (!inputMessage.value.trim()) return
  if (!afterSaleId.value) {
    ElMessage.warning('请先提交售后申请')
    return
  }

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

// 上传图片
const beforeImageUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB')
    return false
  }
  return true
}

const uploadImage = async (options) => {
  const file = options.file
  const formData = new FormData()
  formData.append('file', file)

  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/user/after-sale/chat/upload', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.code === 200) {
      const imageUrl = response.data.data.url
      // 发送图片消息
      await axios.post('/api/user/after-sale/chat/send', {
        afterSaleId: afterSaleId.value,
        images: [imageUrl],
        messageType: 'IMAGE'
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      ElMessage.success('图片发送成功')
      await fetchMessages()
    } else {
      ElMessage.error(response.data.message || '上传失败')
    }
  } catch (error) {
    console.error('上传图片失败:', error)
    ElMessage.error('上传图片失败')
  }
}

// 预览图片
const previewImage = (url) => {
  previewUrl.value = getFullImageUrl(url)
  previewVisible.value = true
}

// ==================== 获取订单信息 ====================
const getOrderInfo = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/orders/detail/${orderId.value}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      orderInfo.value = {
        ...data,
        statusText: getStatusText(data.status)
      }
    } else {
      ElMessage.error('获取订单信息失败')
    }
  } catch (error) {
    console.error('获取订单信息失败:', error)
    ElMessage.error('获取订单信息失败')
  } finally {
    loading.value = false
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

// ==================== 检查是否已有售后 ====================
const checkExistingAfterSale = async () => {
  // 这里可以根据需要查询是否已有售后申请
  // 暂时先让用户手动申请
}

// ==================== 生命周期 ====================
onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  orderId.value = route.query.orderId
  if (!orderId.value) {
    ElMessage.error('订单不存在')
    router.push('/user/orders')
    return
  }

  await getOrderInfo()
  await getUserInfo()

  // 先检查是否已有售后，如果没有则自动申请
  await checkExistingAfterSale()
  await applyAfterSale() // 自动申请售后
})

onUnmounted(() => {
  stopPolling()
})
</script>

<style scoped>
.after-sale {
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
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid #eee;
  color: #999;
  font-size: 13px;
}

.order-product {
  display: flex;
  gap: 16px;
}

.product-img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 8px;
}

.product-price {
  font-size: 13px;
  color: #999;
  margin-bottom: 4px;
}

.product-total {
  font-size: 14px;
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
  padding: 12px 16px;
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

.input-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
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
}
</style>
