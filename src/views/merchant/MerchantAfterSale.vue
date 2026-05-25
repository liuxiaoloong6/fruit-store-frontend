<template>
  <div class="merchant-after-sale">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>🛡️ 售后管理</h2>
        <p>售后申请处理、在线沟通、退换货管理</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="refreshData" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('PENDING')">
          <div class="stat-item">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending || 0 }}</div>
              <div class="stat-title">待处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('PROCESSING')">
          <div class="stat-item">
            <div class="stat-icon processing">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.processing || 0 }}</div>
              <div class="stat-title">处理中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('COMPLETED')">
          <div class="stat-item">
            <div class="stat-icon completed">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.completed || 0 }}</div>
              <div class="stat-title">已完成</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('REJECTED')">
          <div class="stat-item">
            <div class="stat-icon rejected">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.rejected || 0 }}</div>
              <div class="stat-title">已拒绝</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="售后单号">
          <el-input
            v-model="searchForm.afterSaleNo"
            placeholder="请输入售后单号"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="订单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入订单号"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="客户姓名">
          <el-input
            v-model="searchForm.customerName"
            placeholder="请输入客户姓名"
            clearable
            style="width: 150px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="售后类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 120px">
            <el-option label="仅退款" value="REFUND" />
            <el-option label="退货退款" value="RETURN_REFUND" />
            <el-option label="换货" value="EXCHANGE" />
          </el-select>
        </el-form-item>
        <el-form-item label="售后状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待处理" value="PENDING" />
            <el-option label="处理中" value="PROCESSING" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="已拒绝" value="REJECTED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 售后列表 + 聊天区域（左右布局） -->
    <el-row :gutter="20" class="main-row">
      <!-- 左侧：售后列表 -->
      <el-col :xs="24" :md="14">
        <el-card class="table-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>售后申请列表</span>
              <el-tag type="info">总计：{{ total }} 条</el-tag>
            </div>
          </template>

          <el-table
            :data="tableData"
            style="width: 100%"
            v-loading="loading"
            border
            stripe
            highlight-current-row
            @current-change="handleCurrentChange"
          >
            <el-table-column prop="afterSaleNo" label="售后单号" width="160">
              <template #default="scope">
                <span class="order-no">{{ scope.row.afterSaleNo }}</span>
              </template>
            </el-table-column>

            <el-table-column prop="orderNo" label="订单号" width="160" />
            <el-table-column prop="userName" label="客户" width="100" />
            <el-table-column prop="productName" label="商品名称" min-width="120" show-overflow-tooltip />

            <el-table-column prop="typeDesc" label="类型" width="80" align="center">
              <template #default="scope">
                <el-tag :type="getTypeTag(scope.row.type)" size="small">
                  {{ scope.row.typeDesc }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column prop="statusDesc" label="状态" width="80" align="center">
              <template #default="scope">
                <el-tag :type="getStatusTag(scope.row.status)" size="small">
                  {{ scope.row.statusDesc }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column prop="createTime" label="申请时间" width="140">
              <template #default="scope">
                {{ formatDateTime(scope.row.createTime) }}
              </template>
            </el-table-column>

            <el-table-column label="操作" fixed="right" width="180" align="center">
              <template #default="scope">
                <el-button type="primary" link size="small" @click.stop="viewDetail(scope.row)">
                  查看详情
                </el-button>
                <el-button
                  v-if="scope.row.status === 'PENDING'"
                  type="success"
                  link
                  size="small"
                  @click.stop="openProcessDialog(scope.row)"
                >
                  处理
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="page"
              v-model:page-size="size"
              :page-sizes="[10, 20, 50, 100]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="getAfterSaleList"
              @current-change="getAfterSaleList"
            />
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：聊天区域 -->
      <el-col :xs="24" :md="10">
        <el-card class="chat-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>
                <el-icon><ChatDotRound /></el-icon>
                在线沟通
              </span>
              <span v-if="currentChatUser" class="chat-user">
                {{ currentChatUser.userName }}
                <el-tag :type="currentChatUser.status === 'online' ? 'success' : 'info'" size="small">
                  {{ currentChatUser.status === 'online' ? '在线' : '离线' }}
                </el-tag>
              </span>
              <span v-else class="chat-placeholder">请选择售后申请开始沟通</span>
            </div>
          </template>

          <div class="chat-container" v-if="currentChatUser">
            <!-- 聊天记录 -->
            <div class="chat-messages" ref="chatMessagesRef">
              <div
                v-for="msg in chatMessages"
                :key="msg.id"
                :class="['message-item', msg.sender === 'MERCHANT' ? 'message-right' : 'message-left']"
              >
                <div class="message-avatar">
                  <el-avatar :size="32">
                    {{ msg.sender === 'MERCHANT' ? '商' : '客' }}
                  </el-avatar>
                </div>
                <div class="message-content">
                  <div class="message-info">
                    <span class="message-sender">{{ msg.senderName }}</span>
                    <span class="message-time">{{ formatTime(msg.createTime) }}</span>
                  </div>
                  <div class="message-bubble">
                    {{ msg.content }}
                    <div v-if="msg.images && msg.images.length" class="message-images">
                      <el-image
                        v-for="(img, idx) in msg.images"
                        :key="idx"
                        :src="img"
                        :preview-src-list="msg.images"
                        fit="cover"
                        style="width: 80px; height: 80px; margin-top: 8px; border-radius: 8px;"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div v-if="chatMessages.length === 0" class="empty-chat">
                <el-icon><ChatDotRound /></el-icon>
                <p>暂无聊天记录，开始沟通吧~</p>
              </div>
            </div>

            <!-- 输入区域 -->
            <div class="chat-input-area">
              <el-input
                v-model="sendMessage"
                type="textarea"
                :rows="3"
                placeholder="请输入消息..."
                maxlength="500"
                show-word-limit
                @keyup.ctrl.enter="sendChatMessage"
              />
              <div class="chat-actions">
                <el-upload
                  action="#"
                  :show-file-list="false"
                  :before-upload="beforeImageUpload"
                  :http-request="uploadChatImage"
                  accept="image/*"
                >
                  <el-button size="small">
                    <el-icon><Picture /></el-icon>
                    图片
                  </el-button>
                </el-upload>
                <el-button type="primary" size="small" @click="sendChatMessage">
                  <el-icon><Promotion /></el-icon>
                  发送 (Ctrl+Enter)
                </el-button>
              </div>
            </div>
          </div>

          <!-- 未选择售后时显示 -->
          <div v-else class="chat-placeholder-container">
            <el-icon class="placeholder-icon"><ChatDotRound /></el-icon>
            <p>请点击左侧售后申请，</p>
            <p>与客户在线沟通解决问题</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 售后详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="售后详情"
      width="700px"
    >
      <div v-if="currentRow" class="after-sale-detail">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h3>基本信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="售后单号">{{ currentRow.afterSaleNo }}</el-descriptions-item>
            <el-descriptions-item label="订单号">{{ currentRow.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="客户姓名">{{ currentRow.userName }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ currentRow.userPhone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="售后类型">
              <el-tag :type="getTypeTag(currentRow.type)" size="small">
                {{ currentRow.typeDesc }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="申请状态">
              <el-tag :type="getStatusTag(currentRow.status)" size="small">
                {{ currentRow.statusDesc }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="申请时间">{{ formatDateTime(currentRow.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="退款金额" v-if="currentRow.refundAmount">
              <span class="amount">¥{{ formatMoney(currentRow.refundAmount) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 商品信息 -->
        <div class="detail-section">
          <h3>商品信息</h3>
          <el-table :data="[currentRow]" border style="width: 100%">
            <el-table-column label="商品图片" width="80">
              <template #default>
                <el-image
                  v-if="currentRow.productImage"
                  :src="currentRow.productImage"
                  fit="cover"
                  style="width: 50px; height: 50px; border-radius: 8px;"
                />
                <div v-else class="no-image">无</div>
              </template>
            </el-table-column>
            <el-table-column prop="productName" label="商品名称" />
            <el-table-column prop="quantity" label="数量" width="80" align="center" />
            <el-table-column prop="unitPrice" label="单价" width="120" align="center">
              <template #default>
                ¥{{ formatMoney(currentRow.unitPrice) }}
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 售后原因 -->
        <div class="detail-section">
          <h3>售后原因</h3>
          <div class="reason-box">
            <p><strong>原因类型：</strong>{{ currentRow.reasonType || '-' }}</p>
            <p><strong>详细描述：</strong>{{ currentRow.reasonDesc || '-' }}</p>
            <div v-if="currentRow.evidenceImages && currentRow.evidenceImages.length" class="evidence-images">
              <strong>凭证图片：</strong>
              <div class="image-list">
                <el-image
                  v-for="(img, idx) in currentRow.evidenceImages"
                  :key="idx"
                  :src="img"
                  :preview-src-list="currentRow.evidenceImages"
                  fit="cover"
                  style="width: 80px; height: 80px; margin-right: 10px; border-radius: 8px;"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="currentRow?.status === 'PENDING'"
          type="primary"
          @click="openProcessDialog(currentRow)"
        >
          处理申请
        </el-button>
      </template>
    </el-dialog>

    <!-- 处理对话框 -->
    <el-dialog
      v-model="processVisible"
      title="处理售后申请"
      width="550px"
    >
      <el-form :model="processForm" :rules="processRules" ref="processFormRef" label-width="100px">
        <el-form-item label="售后单号">
          <el-input :value="processForm.afterSaleNo" disabled />
        </el-form-item>
        <el-form-item label="处理结果" prop="result" required>
          <el-radio-group v-model="processForm.result">
            <el-radio value="APPROVED">同意</el-radio>
            <el-radio value="REJECTED">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="退款金额" prop="refundAmount" v-if="processForm.result === 'APPROVED'">
          <el-input-number
            v-model="processForm.refundAmount"
            :min="0"
            :max="processForm.maxRefundAmount"
            :precision="2"
            style="width: 100%"
          />
          <div class="form-tip">最大可退金额：¥{{ formatMoney(processForm.maxRefundAmount) }}</div>
        </el-form-item>
        <el-form-item label="处理备注" prop="remark">
          <el-input
            v-model="processForm.remark"
            type="textarea"
            :rows="4"
            :placeholder="processForm.result === 'REJECTED' ? '请填写拒绝原因（必填）' : '请填写处理备注'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processVisible = false">取消</el-button>
        <el-button type="primary" @click="submitProcess" :loading="submitting">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Clock, Loading, SuccessFilled, CircleClose, Search, Refresh,
  ChatDotRound, Picture, Promotion
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const tableData = ref([])
const currentRow = ref(null)
const currentChatUser = ref(null)
const chatMessages = ref([])
const sendMessage = ref('')
const detailVisible = ref(false)
const processVisible = ref(false)
const processFormRef = ref(null)
const chatMessagesRef = ref(null)

// 分页
const page = ref(1)
const size = ref(10)
const total = ref(0)

// STOMP 客户端
let stompClient = null

// 统计数据
const statistics = ref({
  pending: 0,
  processing: 0,
  completed: 0,
  rejected: 0
})

// 搜索表单
const searchForm = reactive({
  afterSaleNo: '',
  orderNo: '',
  customerName: '',
  type: '',
  status: ''
})

// 处理表单
const processForm = reactive({
  id: '',
  afterSaleNo: '',
  result: 'APPROVED',
  refundAmount: 0,
  maxRefundAmount: 0,
  remark: ''
})

// 待发送的图片
const pendingImages = ref([])

// ==================== 表单验证规则 ====================
const processRules = {
  result: [{ required: true, message: '请选择处理结果', trigger: 'change' }],
  remark: [
    {
      validator: (rule, value, callback) => {
        if (processForm.result === 'REJECTED' && (!value || value.trim() === '')) {
          callback(new Error('拒绝时必须填写拒绝原因'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// ==================== 辅助函数 ====================
const formatMoney = (value) => {
  if (!value && value !== 0) return '0.00'
  return Number(value).toFixed(2)
}

const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const formatTime = (date) => {
  if (!date) return ''
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }
  return date
}

const getTypeTag = (type) => {
  const map = {
    'REFUND': 'warning',
    'RETURN_REFUND': 'primary',
    'EXCHANGE': 'success'
  }
  return map[type] || 'info'
}

const getStatusTag = (status) => {
  const map = {
    'PENDING': 'warning',
    'PROCESSING': 'primary',
    'COMPLETED': 'success',
    'REJECTED': 'danger'
  }
  return map[status] || 'info'
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatMessagesRef.value) {
      chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight
    }
  })
}

// ==================== WebSocket 连接 ====================
const initWebSocket = () => {
  const token = localStorage.getItem('token')
  const merchantId = localStorage.getItem('userId')

  if (!token || !merchantId) {
    console.log('未登录，无法建立WebSocket连接')
    return
  }

  // 创建 STOMP 客户端
  stompClient = new Client({
    webSocketFactory: () => new SockJS('http://localhost:8081/ws'),
    connectHeaders: {
      'Authorization': `Bearer ${token}`
    },
    debug: (str) => {
      console.log('WebSocket:', str)
    },
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000
  })

  // 连接成功回调
  stompClient.onConnect = () => {
    console.log('WebSocket连接成功')

    // 订阅个人消息队列
    stompClient.subscribe(`/user/${merchantId}/queue/messages`, (message) => {
      const data = JSON.parse(message.body)
      console.log('收到WebSocket消息:', data)

      if (data.type === 'CHAT_MESSAGE') {
        // 收到聊天消息
        if (data.afterSaleId === currentChatUser.value?.id) {
          // 当前正在聊天的售后，刷新聊天记录
          loadChatMessages(data.afterSaleId)
        } else {
          // 其他售后有新消息，刷新列表显示未读
          getAfterSaleList()
          ElMessage.info('您有一条新的售后消息')
        }
      } else if (data.type === 'STATUS_CHANGE') {
        // 收到状态变更通知
        ElMessage.info(data.message)
        refreshData()
      }
    })
  }

  // 连接错误回调
  stompClient.onStompError = (frame) => {
    console.error('WebSocket错误:', frame)
  }

  stompClient.activate()
}

// 断开 WebSocket
const disconnectWebSocket = () => {
  if (stompClient) {
    stompClient.deactivate()
  }
}

// ==================== API 请求 ====================
// 获取售后列表
const getAfterSaleList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/after-sale/list', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        page: page.value,
        pageSize: size.value,
        afterSaleNo: searchForm.afterSaleNo || undefined,
        orderNo: searchForm.orderNo || undefined,
        customerName: searchForm.customerName || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined
      }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      tableData.value = data.list || []
      total.value = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取售后列表失败')
    }
  } catch (error) {
    console.error('获取售后列表失败:', error)
    ElMessage.error('获取售后列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const getStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/after-sale/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 加载聊天记录
const loadChatMessages = async (afterSaleId) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/merchant/after-sale/chat/${afterSaleId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      chatMessages.value = response.data.data || []
      scrollToBottom()
    }
  } catch (error) {
    console.error('加载聊天记录失败:', error)
  }
}

// 发送消息
const sendChatMessage = async () => {
  if (!sendMessage.value.trim() && pendingImages.value.length === 0) {
    ElMessage.warning('请输入消息内容或上传图片')
    return
  }

  if (!currentChatUser.value) {
    ElMessage.warning('请先选择售后申请')
    return
  }

  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/merchant/after-sale/chat/send', {
      afterSaleId: currentChatUser.value.id,
      content: sendMessage.value,
      images: pendingImages.value
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      sendMessage.value = ''
      pendingImages.value = []
      await loadChatMessages(currentChatUser.value.id)
    } else {
      ElMessage.error(response.data.message || '发送失败')
    }
  } catch (error) {
    console.error('发送消息失败:', error)
    ElMessage.error('发送失败')
  }
}

// 上传图片
const beforeImageUpload = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片！')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！')
    return false
  }
  return true
}

const uploadChatImage = async (options) => {
  try {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('file', options.file)

    const response = await axios.post('/api/merchant/after-sale/chat/upload', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.code === 200) {
      pendingImages.value.push(response.data.data.url)
      ElMessage.success('图片上传成功')
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败')
  }
}

// 处理售后
const submitProcess = async () => {
  if (!processFormRef.value) return

  await processFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const token = localStorage.getItem('token')
        const response = await axios.post('/api/merchant/after-sale/process', {
          id: processForm.id,
          result: processForm.result,
          refundAmount: processForm.refundAmount,
          remark: processForm.remark
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.data.code === 200) {
          ElMessage.success(processForm.result === 'APPROVED' ? '已同意售后申请' : '已拒绝售后申请')
          processVisible.value = false
          await refreshData()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        console.error('处理失败:', error)
        ElMessage.error('操作失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

// ==================== 刷新数据 ====================
const refreshData = async () => {
  await Promise.all([
    getAfterSaleList(),
    getStatistics()
  ])
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  page.value = 1
  getAfterSaleList()
}

const resetSearch = () => {
  searchForm.afterSaleNo = ''
  searchForm.orderNo = ''
  searchForm.customerName = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const filterByStatus = (status) => {
  searchForm.status = status
  handleSearch()
}

// 选择售后申请
const handleCurrentChange = async (row) => {
  if (!row) return

  currentRow.value = row
  currentChatUser.value = {
    id: row.id,
    afterSaleNo: row.afterSaleNo,
    userName: row.userName,
    status: 'online'
  }

  // 加载聊天记录
  await loadChatMessages(row.id)
}

const viewDetail = (row) => {
  currentRow.value = row
  detailVisible.value = true
}

const openProcessDialog = (row) => {
  processForm.id = row.id
  processForm.afterSaleNo = row.afterSaleNo
  processForm.result = 'APPROVED'
  processForm.refundAmount = row.refundAmount || 0
  processForm.maxRefundAmount = row.refundAmount || 0
  processForm.remark = ''
  processVisible.value = true
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')

  if (!token || userType !== 'MERCHANT') {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  refreshData()
  initWebSocket()
})

onUnmounted(() => {
  disconnectWebSocket()
})
</script>

<style scoped>
.merchant-after-sale {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #333;
}

.header-left p {
  margin: 0;
  color: #999;
  font-size: 14px;
}

/* 统计卡片 */
.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-icon.pending { background-color: rgba(230, 162, 60, 0.15); color: #e6a23c; }
.stat-icon.processing { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.completed { background-color: rgba(103, 194, 58, 0.15); color: #67c23a; }
.stat-icon.rejected { background-color: rgba(245, 108, 108, 0.15); color: #f56c6c; }

.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: bold; color: #333; }
.stat-title { font-size: 14px; color: #909399; margin-top: 5px; }

/* 搜索栏 */
.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: flex-end;
}

.search-form .el-form-item {
  margin-bottom: 0;
}

/* 主区域 */
.main-row {
  margin-top: 20px;
}

/* 聊天卡片 */
.chat-card {
  height: 600px;
  display: flex;
  flex-direction: column;
}

.chat-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-user {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
}

.chat-placeholder {
  color: #999;
  font-size: 13px;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 540px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

/* 消息样式 */
.message-item {
  display: flex;
  margin-bottom: 16px;
}

.message-left {
  justify-content: flex-start;
}

.message-right {
  justify-content: flex-end;
}

.message-avatar {
  flex-shrink: 0;
}

.message-left .message-avatar {
  margin-right: 12px;
}

.message-right .message-avatar {
  margin-left: 12px;
  order: 1;
}

.message-content {
  max-width: 70%;
}

.message-left .message-content {
  align-items: flex-start;
}

.message-right .message-content {
  align-items: flex-end;
}

.message-info {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
  color: #999;
}

.message-sender {
  font-weight: 500;
}

.message-bubble {
  padding: 10px 14px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
  word-wrap: break-word;
  white-space: pre-wrap;
}

.message-right .message-bubble {
  background-color: #409eff;
  color: white;
}

.message-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.empty-chat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #c0c4cc;
}

.empty-chat .el-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

/* 输入区域 */
.chat-input-area {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.chat-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
}

/* 聊天占位 */
.chat-placeholder-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #c0c4cc;
}

.placeholder-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

/* 表格卡片 */
.table-card {
  height: 600px;
  overflow: auto;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 详情对话框 */
.after-sale-detail .detail-section {
  margin-bottom: 24px;
}

.after-sale-detail .detail-section h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
  padding-left: 10px;
  border-left: 3px solid #409eff;
}

.reason-box {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.reason-box p {
  margin: 8px 0;
}

.evidence-images {
  margin-top: 12px;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.no-image {
  width: 50px;
  height: 50px;
  background-color: #f5f7fa;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 12px;
}

.order-no {
  font-weight: 500;
  color: #409eff;
  cursor: pointer;
}

.amount {
  color: #f56c6c;
  font-weight: bold;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-after-sale {
    padding: 10px;
  }

  .search-form {
    flex-direction: column;
  }

  .search-form .el-form-item {
    width: 100%;
  }

  .stat-value {
    font-size: 22px;
  }

  .chat-messages {
    height: 300px;
  }

  .message-content {
    max-width: 85%;
  }
}
</style>
