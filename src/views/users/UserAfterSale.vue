<template>
  <div class="after-sale-message">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><ChatDotRound /></el-icon>
          客服消息
        </h2>
        <span class="message-count">共 {{ total }} 条消息</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <!-- 消息列表 -->
      <div v-else-if="messageList.length > 0" class="message-list">
        <div
          v-for="item in messageList"
          :key="item.afterSaleId"
          class="message-card"
          :class="{ unread: item.unreadCount > 0 }"
          @click="goToChat(item.afterSaleId, item.orderId)"
        >
          <div class="card-left">
            <div class="merchant-avatar">
              <el-icon><Shop /></el-icon>
            </div>
          </div>
          <div class="card-right">
            <div class="card-header">
              <span class="merchant-name">{{ item.merchantName }}</span>
              <span class="message-time">{{ formatTime(item.lastMessageTime) }}</span>
            </div>
            <div class="card-content">
              <div class="order-info">订单号：{{ item.orderNo }}</div>
              <div class="last-message">
                <span class="message-text">{{ item.lastMessage }}</span>
                <span v-if="item.unreadCount > 0" class="unread-badge">{{ item.unreadCount }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <el-icon><ChatDotRound /></el-icon>
        <p>暂无客服消息</p>
        <el-button type="primary" round @click="goToOrders">查看订单</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ChatDotRound, Loading, Shop } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()

const loading = ref(false)
const messageList = ref([])
const total = ref(0)

// 格式化时间
const formatTime = (date) => {
  if (!date) return ''
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute] = date
    return `${month}/${day} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }
  if (typeof date === 'string') {
    return date.substring(5, 16)
  }
  return ''
}

// 获取消息列表
const getMessageList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/after-sale/messages', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      messageList.value = response.data.data || []
      total.value = messageList.value.length
    }
  } catch (error) {
    console.error('获取消息列表失败:', error)
    ElMessage.error('获取消息列表失败')
  } finally {
    loading.value = false
  }
}

// 跳转到聊天页面
const goToChat = (afterSaleId, orderId) => {
  router.push(`/after-sale/chat?afterSaleId=${afterSaleId}&orderId=${orderId}`)
}

// 去订单页面
const goToOrders = () => {
  router.push('/user/orders')
}

onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getMessageList()
})
</script>

<style scoped>
.after-sale-message {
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

.message-count {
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

/* 消息列表 */
.message-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-card {
  display: flex;
  gap: 16px;
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border-left: 3px solid transparent;
}

.message-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.message-card.unread {
  background: #fff8f0;
  border-left-color: #ff6b35;
}

/* 左侧头像 */
.card-left .merchant-avatar {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #ff6b35, #f5576c);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
}

/* 右侧内容 */
.card-right {
  flex: 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.merchant-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.message-time {
  font-size: 12px;
  color: #999;
}

.order-info {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.last-message {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-text {
  font-size: 14px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.unread-badge {
  background: #ff6b35;
  color: #fff;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 20px;
  margin-left: 8px;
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

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .card-header {
    flex-wrap: wrap;
    gap: 4px;
  }

  .message-text {
    max-width: 200px;
  }
}
</style>
