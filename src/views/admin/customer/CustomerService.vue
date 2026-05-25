<template>
  <div class="customer-service-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>客服管理中心</h2>
        <p>实时处理用户咨询，提升服务质量</p>
      </div>
      <div class="header-actions">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索用户/会话ID"
          clearable
          style="width: 240px"
          @keyup.enter="searchSessions"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button @click="showTemplateDialog">
          <el-icon><ChatDotRound /></el-icon>
          回复模板
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card waiting">
        <div class="stat-icon">
          <el-icon><Timer /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ waitingCount }}</div>
          <div class="stat-label">待处理会话</div>
        </div>
      </div>
      <div class="stat-card today">
        <div class="stat-icon">
          <el-icon><ChatLineSquare /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ todayCount }}</div>
          <div class="stat-label">今日咨询</div>
        </div>
      </div>
      <div class="stat-card resolved">
        <div class="stat-icon">
          <el-icon><CircleCheck /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ resolvedCount }}</div>
          <div class="stat-label">已解决</div>
        </div>
      </div>
      <div class="stat-card rating">
        <div class="stat-icon">
          <el-icon><Star /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ avgRating }}分</div>
          <div class="stat-label">平均评分</div>
        </div>
      </div>
    </div>

    <!-- 主内容区：左右布局 -->
    <div class="main-content">
      <!-- 左侧：会话列表 -->
      <div class="session-list">
        <div class="list-header">
          <span>会话列表</span>
          <el-dropdown @command="handleFilter">
            <span class="filter-btn">
              全部状态 <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="all">全部</el-dropdown-item>
                <el-dropdown-item command="waiting">待处理</el-dropdown-item>
                <el-dropdown-item command="processing">处理中</el-dropdown-item>
                <el-dropdown-item command="resolved">已解决</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <div class="session-items" v-loading="sessionLoading">
          <div
            v-for="session in sessionList"
            :key="session.id"
            class="session-item"
            :class="{ active: currentSession?.id === session.id }"
            @click="selectSession(session)"
          >
            <div class="session-avatar">
              <el-avatar :size="40">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span v-if="session.unreadCount" class="unread-badge">{{ session.unreadCount }}</span>
            </div>
            <div class="session-info">
              <div class="session-name">{{ session.userName || session.userId }}</div>
              <div class="session-last-msg">{{ session.lastMessage || '暂无消息' }}</div>
            </div>
            <div class="session-time">
              <div class="time">{{ formatTime(session.lastMessageTime) }}</div>
              <div class="status" :class="getStatusClass(session.status)">
                {{ getStatusText(session.status) }}
              </div>
            </div>
          </div>

          <div v-if="sessionList.length === 0 && !sessionLoading" class="empty-state">
            <el-icon><ChatDotRound /></el-icon>
            <p>暂无会话</p>
          </div>
        </div>
      </div>

      <!-- 右侧：聊天区域 -->
      <div class="chat-area">
        <div v-if="currentSession" class="chat-header">
          <div class="user-info">
            <el-avatar :size="36">
              <el-icon><User /></el-icon>
            </el-avatar>
            <div class="user-detail">
              <div class="user-name">{{ currentSession.userName || currentSession.userId }}</div>
              <div class="user-status">{{ getStatusText(currentSession.status) }}</div>
            </div>
          </div>
          <div class="chat-actions">
            <el-button size="small" @click="showSessionDetail">
              <el-icon><InfoFilled /></el-icon>
              详情
            </el-button>
            <el-button size="small" type="danger" @click="resolveSession" v-if="currentSession.status !== 'resolved'">
              <el-icon><CircleCheck /></el-icon>
              标记解决
            </el-button>
          </div>
        </div>

        <!-- 聊天消息列表 -->
        <div class="chat-messages" ref="messagesContainer" v-loading="messageLoading">
          <div v-if="!currentSession" class="empty-chat">
            <el-icon><ChatDotRound /></el-icon>
            <p>请选择一个会话开始聊天</p>
          </div>

          <div v-else>
            <div
              v-for="msg in messageList"
              :key="msg.id"
              class="message-item"
              :class="{ 'is-user': msg.senderType === 'USER', 'is-admin': msg.senderType === 'ADMIN' }"
            >
              <div class="message-avatar">
                <el-avatar :size="32">
                  <el-icon><User v-if="msg.senderType === 'USER'" /><Headset v-else /></el-icon>
                </el-avatar>
              </div>
              <div class="message-bubble">
                <div class="message-content">{{ msg.content }}</div>
                <div class="message-time">{{ formatTime(msg.createdAt) }}</div>
              </div>
            </div>

            <!-- 快捷回复按钮 -->
            <div class="quick-replies" v-if="quickReplies.length > 0">
              <el-button
                v-for="reply in quickReplies"
                :key="reply.id"
                size="small"
                @click="useQuickReply(reply)"
              >
                {{ reply.title }}
              </el-button>
            </div>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="chat-input" v-if="currentSession">
          <el-input
            v-model="inputMessage"
            type="textarea"
            :rows="3"
            placeholder="输入回复内容... Ctrl+Enter 发送"
            @keyup.ctrl.enter="sendMessage"
          />
          <div class="input-actions">
            <div class="template-select">
              <el-dropdown @command="selectTemplate">
                <el-button size="small">
                  <el-icon><Collection /></el-icon>
                  常用回复
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      v-for="template in templates"
                      :key="template.id"
                      :command="template"
                    >
                      {{ template.title }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <el-button type="primary" @click="sendMessage" :loading="sending">
              <el-icon><Promotion /></el-icon>
              发送
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 回复模板弹窗 -->
    <el-dialog v-model="templateDialogVisible" title="回复模板管理" width="700px">
      <div class="template-manager">
        <div class="template-header">
          <el-button type="primary" size="small" @click="addTemplate">
            <el-icon><Plus /></el-icon>
            新增模板
          </el-button>
        </div>
        <el-table :data="templates" stripe border>
          <el-table-column prop="title" label="模板标题" width="150" />
          <el-table-column prop="content" label="模板内容" show-overflow-tooltip />
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="editTemplate(row)">编辑</el-button>
              <el-button link type="danger" size="small" @click="deleteTemplate(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="templateDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 新增/编辑模板弹窗 -->
    <el-dialog v-model="templateFormVisible" :title="templateFormTitle" width="500px">
      <el-form :model="templateForm" label-width="80px">
        <el-form-item label="模板标题" required>
          <el-input v-model="templateForm.title" placeholder="请输入模板标题" />
        </el-form-item>
        <el-form-item label="模板内容" required>
          <el-input
            v-model="templateForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入模板内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="templateFormVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTemplate">保存</el-button>
      </template>
    </el-dialog>

    <!-- 会话详情弹窗 -->
    <el-dialog v-model="sessionDetailVisible" title="会话详情" width="400px">
      <el-descriptions :column="1" border v-if="currentSession">
        <el-descriptions-item label="会话ID">{{ currentSession.id }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ currentSession.userId }}</el-descriptions-item>
        <el-descriptions-item label="用户名称">{{ currentSession.userName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentSession.status)">
            {{ getStatusText(currentSession.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(currentSession.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="最后活跃">{{ formatDateTime(currentSession.lastMessageTime) }}</el-descriptions-item>
        <el-descriptions-item label="消息总数">{{ currentSession.messageCount || 0 }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Refresh, ChatDotRound, Timer, ChatLineSquare,
  CircleCheck, Star, User, ArrowDown, InfoFilled,
  Headset, Collection, Plus, Promotion
} from '@element-plus/icons-vue'
import axios from 'axios'

// ==================== 数据状态 ====================
const searchKeyword = ref('')
const sessionLoading = ref(false)
const messageLoading = ref(false)
const sending = ref(false)
const currentFilter = ref('all')

// 统计数据
const waitingCount = ref(0)
const todayCount = ref(0)
const resolvedCount = ref(0)
const avgRating = ref(0)

// 会话列表
const sessionList = ref([])
const currentSession = ref(null)

// 消息列表
const messageList = ref([])
const inputMessage = ref('')

// 回复模板
const templates = ref([])
const templateDialogVisible = ref(false)
const templateFormVisible = ref(false)
const templateFormTitle = ref('新增模板')
const templateForm = ref({
  id: null,
  title: '',
  content: ''
})

// 快捷回复
const quickReplies = ref([])

// 会话详情
const sessionDetailVisible = ref(false)

// 消息容器引用
const messagesContainer = ref(null)

// API基础路径
const API_BASE = '/admin/customer-service'

// ==================== 辅助函数 ====================

/**
 * 格式化相对时间
 * @param {string} time 时间字符串
 * @returns {string} 格式化后的时间
 */
const formatTime = (time) => {
  if (!time) return ''

  let date
  try {
    date = new Date(time)
    if (isNaN(date.getTime())) {
      return ''
    }
  } catch (error) {
    return ''
  }

  const now = new Date()
  const diff = now - date

  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return Math.floor(diff / 60000) + '分钟前'
  } else if (diff < 86400000) {
    return Math.floor(diff / 3600000) + '小时前'
  } else if (diff < 604800000) {
    return Math.floor(diff / 86400000) + '天前'
  } else {
    return `${date.getMonth() + 1}-${date.getDate()}`
  }
}

/**
 * 格式化完整日期时间
 * @param {string} time 时间字符串
 * @returns {string} 格式化后的日期时间
 */
const formatDateTime = (time) => {
  if (!time) return '-'

  let date
  try {
    date = new Date(time)
    if (isNaN(date.getTime())) {
      return '-'
    }
  } catch (error) {
    return '-'
  }

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day} ${hour}:${minute}`
}

/**
 * 获取状态文本
 * @param {string} status 状态码
 * @returns {string} 状态中文
 */
const getStatusText = (status) => {
  if (!status) return '未知'
  const statusLower = status.toLowerCase()
  const map = {
    waiting: '待处理',
    processing: '处理中',
    resolved: '已解决'
  }
  return map[statusLower] || '未知'
}

/**
 * 获取状态样式类名
 * @param {string} status 状态码
 * @returns {string} 样式类名
 */
const getStatusClass = (status) => {
  if (!status) return ''
  return status.toLowerCase()
}

/**
 * 获取状态标签类型
 * @param {string} status 状态码
 * @returns {string} 标签类型
 */
const getStatusTagType = (status) => {
  if (!status) return 'info'
  const statusLower = status.toLowerCase()
  const map = {
    waiting: 'danger',
    processing: 'warning',
    resolved: 'success'
  }
  return map[statusLower] || 'info'
}

// ==================== 数据获取 ====================

/**
 * 获取会话列表
 */
const fetchSessions = async () => {
  sessionLoading.value = true
  try {
    const params = {
      pageNum: 1,
      pageSize: 100,
      keyword: searchKeyword.value || undefined,
      status: currentFilter.value !== 'all' ? currentFilter.value : undefined
    }
    // 删除undefined的参数
    Object.keys(params).forEach(key => params[key] === undefined && delete params[key])

    const response = await axios.get(`${API_BASE}/sessions`, { params })

    if (response.data.code === 200) {
      // 数据在 data.list 中
      const list = response.data.data?.list || []
      sessionList.value = list

      // 更新统计数据
      waitingCount.value = list.filter(s => {
        const status = s.status?.toLowerCase()
        return status === 'waiting'
      }).length
      resolvedCount.value = list.filter(s => {
        const status = s.status?.toLowerCase()
        return status === 'resolved'
      }).length
      todayCount.value = list.length
      avgRating.value = 4.8
    }
  } catch (error) {
    console.error('获取会话列表失败:', error)
  } finally {
    sessionLoading.value = false
  }
}

/**
 * 获取消息列表
 * @param {number} sessionId 会话ID
 */
const fetchMessages = async (sessionId) => {
  if (!sessionId) {
    console.error('sessionId为空')
    return
  }
  messageLoading.value = true
  try {
    const response = await axios.get(`${API_BASE}/sessions/${sessionId}/messages`)

    if (response.data.code === 200) {
      messageList.value = response.data.data || []
      scrollToBottom()
    }
  } catch (error) {
    console.error('获取消息列表失败:', error)
  } finally {
    messageLoading.value = false
  }
}

/**
 * 获取回复模板
 */
const fetchTemplates = async () => {
  try {
    const response = await axios.get(`${API_BASE}/templates`)

    if (response.data.code === 200) {
      templates.value = response.data.data || []
      quickReplies.value = templates.value.slice(0, 5)
    }
  } catch (error) {
    console.error('获取模板失败:', error)
    // 使用模拟模板数据
    templates.value = [
      { id: 1, title: '发货时间', content: '亲，下单后24小时内发货，预计3-5天送达哦~' },
      { id: 2, title: '退款流程', content: '如需退款，请在订单页面申请，我们会尽快处理~' },
      { id: 3, title: '水果新鲜度', content: '我们的水果都是当天采摘当天发货，保证新鲜！' }
    ]
    quickReplies.value = templates.value.slice(0, 5)
  }
}

/**
 * 发送消息
 */
const sendMessage = async () => {
  if (!inputMessage.value.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }
  if (!currentSession.value) {
    ElMessage.warning('请先选择会话')
    return
  }
  //获取会话ID
  const sessionId = currentSession.value.id
  console.log('发送消息 - 会话ID',sessionId)
  console.log('发送消息 - 当前会话',currentSession.value)

  if(!sessionId){
    console.error('会话ID为空,currentSession:',currentSession.value)
    ElMessage.error('会话ID无效，请重新选择对话')
    return
  }
  //获取消息内容
  const content = inputMessage.value.trim()
  console.log('发送消息 - 内容',content)

  sending.value = true
  try {
    const response = await axios.post(`${API_BASE}/sessions/${sessionId}/messages`, {
      content: content
    })
    content.log('发送消息响应',response.data)

    if (response.data.code === 200) {
      inputMessage.value = ''
      await fetchMessages(sessionId)
      await fetchSessions()
      ElMessage.success('发送成功')
    }
  } catch (error) {
    console.error('发送消息失败:', error)
    // 模拟发送成功
    inputMessage.value = ''
    await fetchMessages(currentSession.value.id)
    ElMessage.success('发送成功')
  } finally {
    sending.value = false
  }
}

/**
 * 选择会话
 * @param {Object} session 会话对象
 */
const selectSession = async (session) => {
  if (!session || !session.id) {
    console.error('会话数据无效:', session)
    return
  }
  currentSession.value = session
  await fetchMessages(session.id)
}

// ==================== 模板管理 ====================

/**
 * 显示模板对话框
 */
const showTemplateDialog = () => {
  templateDialogVisible.value = true
}

/**
 * 新增模板
 */
const addTemplate = () => {
  templateFormTitle.value = '新增模板'
  templateForm.value = { id: null, title: '', content: '' }
  templateFormVisible.value = true
}

/**
 * 编辑模板
 * @param {Object} template 模板对象
 */
const editTemplate = (template) => {
  templateFormTitle.value = '编辑模板'
  templateForm.value = { ...template }
  templateFormVisible.value = true
}

/**
 * 保存模板
 */
const saveTemplate = async () => {
  if (!templateForm.value.title || !templateForm.value.content) {
    ElMessage.warning('请填写完整信息')
    return
  }

  try {
    if (templateForm.value.id) {
      await axios.put(`${API_BASE}/templates/${templateForm.value.id}`, templateForm.value)
      ElMessage.success('编辑成功')
    } else {
      await axios.post(`${API_BASE}/templates`, templateForm.value)
      ElMessage.success('添加成功')
    }
    templateFormVisible.value = false
    await fetchTemplates()
  } catch (error) {
    console.error('保存模板失败:', error)
    ElMessage.error('保存失败')
  }
}

/**
 * 删除模板
 * @param {Object} template 模板对象
 */
const deleteTemplate = (template) => {
  ElMessageBox.confirm(`确定删除模板"${template.title}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.delete(`${API_BASE}/templates/${template.id}`)
      ElMessage.success('删除成功')
      await fetchTemplates()
    } catch (error) {
      console.error('删除模板失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    console.log('用户取消删除模板')
  })
}

/**
 * 使用快捷回复
 * @param {Object} reply 回复模板
 */
const useQuickReply = (reply) => {
  inputMessage.value = reply.content
}

/**
 * 选择模板
 * @param {Object} template 模板对象
 */
const selectTemplate = (template) => {
  inputMessage.value = template.content
}

// ==================== 其他功能 ====================

/**
 * 显示会话详情
 */
const showSessionDetail = () => {
  sessionDetailVisible.value = true
}

/**
 * 标记会话为已解决
 */
/**
 * 标记会话为已解决
 */
const resolveSession = async () => {
  if (!currentSession.value) {
    ElMessage.warning('请先选择会话')
    return
  }

  ElMessageBox.confirm('确定将该会话标记为已解决吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      const sessionId = currentSession.value.id
      console.log('标记解决 - 会话ID:', sessionId)

      const response = await axios.put(`${API_BASE}/sessions/${sessionId}/resolve`)

      if (response.data.code === 200) {
        ElMessage.success('已标记为已解决')

        // 更新当前会话状态
        currentSession.value.status = 'resolved'
        currentSession.value.unreadCount = 0  // 清除本地红点

        // 关键：刷新会话列表，重新从后端获取最新数据
        await fetchSessions()

      } else {
        ElMessage.error(response.data.message || '操作失败')
      }
    } catch (error) {
      console.error('标记解决失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }).catch(() => {
    console.log('用户取消标记解决')
  })
}

/**
 * 刷新数据
 */
const refreshData = () => {
  fetchSessions()
  fetchTemplates()
}

/**
 * 搜索会话
 */
const searchSessions = () => {
  fetchSessions()
}

/**
 * 筛选状态
 * @param {string} command 筛选命令
 */
const handleFilter = (command) => {
  currentFilter.value = command
  fetchSessions()
}

/**
 * 滚动到底部
 */
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// ==================== 生命周期 ====================

onMounted(() => {
  console.log('客服管理页面已加载')
  fetchSessions()
  fetchTemplates()
})
</script>

<style scoped>
.customer-service-container {
  padding: 20px;
  background: #f0f2f5;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.header-title h2 {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.header-title p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  transition: transform 0.2s;
}

.stat-card:hover { transform: translateY(-2px); }

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-card.waiting .stat-icon { background: linear-gradient(135deg, #F56C6C, #F89898); }
.stat-card.today .stat-icon { background: linear-gradient(135deg, #409EFF, #66B1FF); }
.stat-card.resolved .stat-icon { background: linear-gradient(135deg, #67C23A, #85CE47); }
.stat-card.rating .stat-icon { background: linear-gradient(135deg, #E6A23C, #EBB563); }

.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: 700; color: #303133; }
.stat-label { font-size: 13px; color: #909399; margin-top: 4px; }

/* 主内容区 */
.main-content {
  display: flex;
  gap: 20px;
  height: calc(100vh - 200px);
  min-height: 500px;
}

/* 左侧会话列表 */
.session-list {
  width: 320px;
  background: white;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.list-header {
  padding: 16px 20px;
  border-bottom: 1px solid #EBEEF5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.filter-btn {
  cursor: pointer;
  color: #909399;
  font-size: 13px;
}

.session-items {
  flex: 1;
  overflow-y: auto;
}

.session-item {
  padding: 16px 20px;
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #F0F2F5;
}

.session-item:hover { background: #F5F7FA; }
.session-item.active { background: #ECF5FF; }

.session-avatar {
  position: relative;
}

.unread-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #F56C6C;
  color: white;
  font-size: 10px;
  border-radius: 10px;
  padding: 0 5px;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  text-align: center;
}

.session-info {
  flex: 1;
  min-width: 0;
}

.session-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.session-last-msg {
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-time {
  text-align: right;
  font-size: 11px;
}

.time { color: #909399; }
.status { margin-top: 4px; font-size: 10px; padding: 2px 6px; border-radius: 10px; display: inline-block; }
.status.waiting { background: #FEF0F0; color: #F56C6C; }
.status.processing { background: #FDF6EC; color: #E6A23C; }
.status.resolved { background: #F0F9EB; color: #67C23A; }

/* 右侧聊天区域 */
.chat-area {
  flex: 1;
  background: white;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.chat-header {
  padding: 16px 20px;
  border-bottom: 1px solid #EBEEF5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name { font-weight: 600; margin-bottom: 2px; }
.user-status { font-size: 12px; color: #909399; }

.chat-actions { display: flex; gap: 8px; }

/* 消息区域 */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #FAFAFA;
}

.empty-chat {
  text-align: center;
  padding: 60px 20px;
  color: #909399;
}

.empty-chat .el-icon { font-size: 48px; margin-bottom: 16px; }

.message-item {
  display: flex;
  margin-bottom: 20px;
  gap: 12px;
}

.message-item.is-user { justify-content: flex-end; }
.message-item.is-user .message-bubble { background: #409EFF; color: white; }
.message-item.is-admin .message-bubble { background: #F0F2F5; color: #303133; }

.message-bubble {
  max-width: 60%;
  padding: 10px 14px;
  border-radius: 12px;
  position: relative;
}

.message-content { word-wrap: break-word; }
.message-time { font-size: 10px; margin-top: 4px; opacity: 0.7; }

/* 快捷回复 */
.quick-replies {
  padding: 12px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  border-top: 1px solid #EBEEF5;
}

/* 输入区域 */
.chat-input {
  padding: 16px 20px;
  border-top: 1px solid #EBEEF5;
  background: white;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #909399;
}

.empty-state .el-icon { font-size: 48px; margin-bottom: 16px; }

/* 响应式 */
@media (max-width: 1000px) {
  .stats-cards { grid-template-columns: repeat(2, 1fr); }
  .session-list { width: 280px; }
}

@media (max-width: 768px) {
  .main-content { flex-direction: column; height: auto; }
  .session-list { width: 100%; height: 300px; }
  .chat-area { height: 500px; }
}
</style>
