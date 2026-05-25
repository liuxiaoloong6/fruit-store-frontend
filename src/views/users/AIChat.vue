<template>
  <div class="ai-chat">
    <div class="container">
      <!-- 页面头部 -->
      <div class="chat-header">
        <div class="header-left">
          <el-button link @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
          <div class="bot-info">
            <div class="bot-avatar">
              <el-icon><Service /></el-icon>
            </div>
            <div class="bot-detail">
              <h3>AI智能客服</h3>
              <p>在线 · 随时为您解答</p>
            </div>
          </div>
        </div>
        <div class="header-right">
          <el-button link @click="clearMessages">
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 聊天区域 -->
      <div class="chat-messages" ref="messagesContainer">
        <div v-if="messages.length === 0" class="welcome-section">
          <div class="welcome-icon">🤖</div>
          <h3>您好！我是AI智能客服</h3>
          <p>我可以为您解答关于水果的以下问题：</p>
          <div class="quick-questions">
            <div class="quick-item" @click="sendQuickQuestion('水果怎么保存')">
              🍎 水果怎么保存？
            </div>
            <div class="quick-item" @click="sendQuickQuestion('如何挑选新鲜水果')">
              🍊 如何挑选新鲜水果？
            </div>
            <div class="quick-item" @click="sendQuickQuestion('水果的营养价值')">
              🍓 水果的营养价值
            </div>
            <div class="quick-item" @click="sendQuickQuestion('应季水果推荐')">
              🍉 应季水果推荐
            </div>
            <div class="quick-item" @click="sendQuickQuestion('水果搭配禁忌')">
              🍌 水果搭配禁忌
            </div>
            <div class="quick-item" @click="sendQuickQuestion('水果热量对比')">
              🍇 水果热量对比
            </div>
          </div>
        </div>

        <div
          v-for="msg in messages"
          :key="msg.id"
          class="message-item"
          :class="{ 'message-user': msg.role === 'user', 'message-bot': msg.role === 'bot' }"
        >
          <div class="message-avatar">
            <div v-if="msg.role === 'user'" class="user-avatar">
              <el-icon><User /></el-icon>
            </div>
            <div v-else class="bot-avatar">
              <el-icon><Service /></el-icon>
            </div>
          </div>
          <div class="message-content">
            <div class="message-text">{{ msg.content }}</div>
            <div class="message-time">{{ formatTime(msg.time) }}</div>
          </div>
        </div>

        <div v-if="isTyping" class="message-item message-bot">
          <div class="message-avatar">
            <div class="bot-avatar">
              <el-icon><Service /></el-icon>
            </div>
          </div>
          <div class="message-content">
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="chat-input">
        <div class="input-wrapper">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="2"
            placeholder="输入您的问题..."
            maxlength="500"
            show-word-limit
            @keyup.enter.ctrl="sendMessage"
            resize="none"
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
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Service, User, Delete } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const messages = ref([])
const inputMessage = ref('')
const sending = ref(false)
const isTyping = ref(false)
const messagesContainer = ref(null)

// 会话ID
const sessionId = ref('')

// 快速问题列表
const quickQuestions = [
  '水果怎么保存',
  '如何挑选新鲜水果',
  '水果的营养价值',
  '应季水果推荐',
  '水果搭配禁忌',
  '水果热量对比'
]

// ==================== 辅助方法 ====================
const formatTime = (date) => {
  const d = new Date(date)
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 生成会话ID
const generateSessionId = () => {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

// ==================== API 请求 ====================
// 发送消息到AI
// 发送消息到AI
const sendToAI = async (message) => {
  try {
    const response = await axios.post('/api/ai/chat', {
      sessionId: sessionId.value,
      message: message
    })

    if (response.data.code === 200) {
      return response.data.data.reply
    } else {
      return getFallbackReply(message)
    }
  } catch (error) {
    console.error('AI请求失败:', error)
    return getFallbackReply(message)
  }
}

// 本地回复（当AI接口不可用时）
const getFallbackReply = (message) => {
  const msg = message.toLowerCase()

  if (msg.includes('保存') || msg.includes('存放')) {
    return '🍎 水果保存小贴士：\n\n1. 香蕉、芒果等热带水果不宜放冰箱，室温保存即可\n2. 草莓、蓝莓等浆果类应冷藏，吃多少洗多少\n3. 苹果会释放乙烯，不要和其他水果混放\n4. 切开的水果用保鲜膜封好，24小时内吃完'
  }

  if (msg.includes('挑选') || msg.includes('选择')) {
    return '🍊 挑选新鲜水果技巧：\n\n1. 看外观：颜色鲜艳、表皮光滑、无斑点\n2. 闻气味：有自然果香，无异味\n3. 摸硬度：轻轻按压有弹性\n4. 掂重量：同等大小越重越好'
  }

  if (msg.includes('营养')) {
    return '🍓 水果营养价值：\n\n• 苹果：富含果胶，助消化\n• 橙子：维生素C之王，增强免疫力\n• 蓝莓：花青素丰富，护眼抗衰老\n• 香蕉：钾元素丰富，缓解疲劳\n• 猕猴桃：维生素E丰富，美容养颜'
  }

  if (msg.includes('应季')) {
    return '🍉 当前应季水果推荐：\n\n• 春季：草莓、樱桃、菠萝\n• 夏季：西瓜、芒果、桃子、荔枝\n• 秋季：苹果、梨、石榴、柿子\n• 冬季：橙子、柚子、车厘子'
  }

  if (msg.includes('搭配') || msg.includes('禁忌')) {
    return '🍌 水果搭配注意事项：\n\n1. 酸性和碱性水果分开吃\n2. 柿子不宜与螃蟹同食\n3. 榴莲不宜与可乐同食\n4. 空腹不宜吃酸性水果'
  }

  if (msg.includes('热量')) {
    return '🍇 常见水果热量（每100g）：\n\n• 草莓：32千卡\n• 西瓜：30千卡\n• 苹果：52千卡\n• 橙子：47千卡\n• 香蕉：89千卡\n• 榴莲：147千卡'
  }

  return '感谢您的咨询！请问您想了解关于水果的什么问题呢？我可以为您解答水果保存、挑选技巧、营养价值、应季推荐等问题。'
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim()) return

  const userMessage = inputMessage.value.trim()
  inputMessage.value = ''

  // 添加用户消息
  messages.value.push({
    id: Date.now(),
    role: 'user',
    content: userMessage,
    time: new Date()
  })
  scrollToBottom()

  // 显示正在输入状态
  isTyping.value = true
  scrollToBottom()

  try {
    // 调用AI接口
    const reply = await sendToAI(userMessage)

    // 添加机器人回复
    messages.value.push({
      id: Date.now() + 1,
      role: 'bot',
      content: reply,
      time: new Date()
    })
  } catch (error) {
    // 错误处理
    messages.value.push({
      id: Date.now() + 1,
      role: 'bot',
      content: '抱歉，我暂时无法回答您的问题，请稍后再试。',
      time: new Date()
    })
  } finally {
    isTyping.value = false
    scrollToBottom()
  }
}

// 发送快捷问题
const sendQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

// 清空聊天记录
const clearMessages = () => {
  messages.value = []
  ElMessage.success('聊天记录已清空')
}

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// ==================== 生命周期 ====================
onMounted(() => {
  // 生成会话ID
  sessionId.value = generateSessionId()

  // 添加欢迎消息
  messages.value.push({
    id: Date.now(),
    role: 'bot',
    content: '您好！我是AI智能客服小助手🍎\n\n我可以为您解答水果保存、挑选技巧、营养价值、应季推荐等问题，有什么可以帮助您的吗？',
    time: new Date()
  })
})

onUnmounted(() => {
  // 清理
})
</script>

<style scoped>
.ai-chat {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #f0f2f5 100%);
  padding: 20px 0;
}

.container {
  width: 900px;
  margin: 0 auto;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 40px);
  max-height: 800px;
}

/* ==================== 聊天头部 ==================== */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
  color: #fff;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-left .el-button {
  color: #fff;
}

.bot-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bot-avatar {
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.bot-detail h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.bot-detail p {
  font-size: 12px;
  opacity: 0.8;
  margin: 0;
}

.header-right .el-button {
  color: #fff;
}

/* ==================== 聊天消息区域 ==================== */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  background: #f8f9fc;
}

/* 欢迎区域 */
.welcome-section {
  text-align: center;
  padding: 40px 20px;
}

.welcome-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.welcome-section h3 {
  font-size: 22px;
  color: #333;
  margin-bottom: 8px;
}

.welcome-section p {
  color: #666;
  margin-bottom: 24px;
}

.quick-questions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  max-width: 500px;
  margin: 0 auto;
}

.quick-item {
  background: #fff;
  border: 1px solid #ff6b35;
  border-radius: 30px;
  padding: 8px 20px;
  font-size: 14px;
  color: #ff6b35;
  cursor: pointer;
  transition: all 0.3s;
}

.quick-item:hover {
  background: #ff6b35;
  color: #fff;
  transform: translateY(-2px);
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

.message-user .message-text {
  background: linear-gradient(135deg, #ff6b35, #f5576c);
  color: #fff;
  border-radius: 20px 20px 4px 20px;
}

.message-bot .message-text {
  background: #fff;
  color: #333;
  border-radius: 20px 20px 20px 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.message-avatar {
  flex-shrink: 0;
}

.user-avatar, .bot-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.user-avatar {
  background: linear-gradient(135deg, #ff6b35, #f5576c);
  color: #fff;
}

.bot-avatar {
  background: #e8eef4;
  color: #ff6b35;
}

.message-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-width: 70%;
}

.message-text {
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.message-time {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
  margin-left: 8px;
}

/* 正在输入动画 */
.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  background: #ff6b35;
  border-radius: 50%;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-6px);
    opacity: 1;
  }
}

/* ==================== 输入区域 ==================== */
.chat-input {
  border-top: 1px solid #eee;
  padding: 16px 24px;
  background: #fff;
}

.input-wrapper {
  margin-bottom: 12px;
}

.input-wrapper :deep(.el-textarea__inner) {
  border-radius: 12px;
  border-color: #e0e0e0;
  resize: none;
}

.input-wrapper :deep(.el-textarea__inner):focus {
  border-color: #ff6b35;
  box-shadow: 0 0 0 2px rgba(255, 107, 53, 0.1);
}

.input-actions {
  display: flex;
  justify-content: flex-end;
}

/* ==================== 响应式 ==================== */
@media (max-width: 768px) {
  .container {
    width: 100%;
    height: 100vh;
    max-height: none;
    border-radius: 0;
  }

  .message-content {
    max-width: 85%;
  }

  .quick-questions {
    gap: 8px;
  }

  .quick-item {
    font-size: 12px;
    padding: 6px 16px;
  }
}
</style>
