<template>
  <div class="merchant-refunds">
    <div class="page-header">
      <h2>退款管理</h2>
      <p>处理用户的退款申请</p>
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
      <span>正在加载...</span>
    </div>

    <!-- 退款列表 -->
    <div v-else-if="refundList.length > 0" class="refund-list">
      <div v-for="refund in refundList" :key="refund.id" class="refund-card">
        <!-- 退款头部 -->
        <div class="refund-header">
          <div class="refund-info">
            <span class="refund-no">退款单号：{{ refund.id }}</span>
            <span class="order-no">订单号：{{ refund.orderNo }}</span>
            <span class="apply-time">申请时间：{{ formatTime(refund.createTime) }}</span>
          </div>
          <div class="refund-status">
            <el-tag :type="getStatusTagType(refund.status)">
              {{ getStatusText(refund.status) }}
            </el-tag>
          </div>
        </div>

        <!-- 商品信息 -->
        <div class="product-info">
          <div class="product-image">
            <img :src="getFullImageUrl(refund.productImage)" :alt="refund.productName" />
          </div>
          <div class="product-detail">
            <h4>{{ refund.productName }}</h4>
            <p>退款金额：¥{{ refund.amount }}</p>
            <p>退款原因：{{ refund.reason }}</p>
            <p v-if="refund.description" class="refund-desc">退款说明：{{ refund.description }}</p>
            <p v-if="refund.merchantRejectReason" class="merchant-reject">
              商家拒绝原因：{{ refund.merchantRejectReason }}
            </p>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="refund-actions" v-if="refund.status === 'PENDING'">
          <el-button type="success" size="small" @click="approveRefund(refund)">同意退款</el-button>
          <el-button type="danger" size="small" @click="rejectRefund(refund)">拒绝退款</el-button>
        </div>
        <div class="refund-actions" v-else-if="refund.status === 'ADMIN_REVIEWING'">
          <el-tag type="warning">已提交管理员复审</el-tag>
        </div>
        <div class="refund-actions" v-else>
          <el-tag :type="refund.status === 'APPROVED' ? 'success' : 'danger'">
            {{ refund.status === 'APPROVED' ? '已退款' : '已拒绝' }}
          </el-tag>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <el-icon><Refresh /></el-icon>
      <p>暂无退款申请</p>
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

    <!-- 拒绝退款弹窗 -->
    <el-dialog v-model="rejectDialogVisible" title="拒绝退款" width="400px" center>
      <el-input
        v-model="rejectReason"
        type="textarea"
        :rows="3"
        placeholder="请输入拒绝原因"
      />
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject" :loading="submitting">确定拒绝</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Loading, User } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultImage = 'https://via.placeholder.com/80x80?text=No+Image'

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const rejectDialogVisible = ref(false)
const rejectReason = ref('')
const currentRefundId = ref(null)

const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const currentStatus = ref('all')

const refundList = ref([])
const statusCounts = reactive({
  all: 0,
  PENDING: 0,
  ADMIN_REVIEWING: 0,
  APPROVED: 0,
  REJECTED: 0
})

const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '待处理', value: 'PENDING' },
  { label: '管理员复审', value: 'ADMIN_REVIEWING' },
  { label: '已退款', value: 'APPROVED' },
  { label: '已拒绝', value: 'REJECTED' }
]

// ==================== 辅助函数 ====================
const getFullImageUrl = (url) => {
  if (!url) return defaultImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

const formatTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const getStatusText = (status) => {
  const map = {
    'PENDING': '待处理',
    'ADMIN_REVIEWING': '管理员复审',
    'APPROVED': '已退款',
    'REJECTED': '已拒绝'
  }
  return map[status] || status
}

const getStatusTagType = (status) => {
  const map = {
    'PENDING': 'warning',
    'ADMIN_REVIEWING': 'primary',
    'APPROVED': 'success',
    'REJECTED': 'danger'
  }
  return map[status] || 'info'
}

const getStatusCount = (status) => {
  if (status === 'all') return statusCounts.all
  return statusCounts[status] || 0
}

// ==================== API 请求 ====================
// ⭐ 关键修复：正确解析 Page 对象
const getRefundList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      status: currentStatus.value === 'all' ? undefined : currentStatus.value
    }

    console.log('请求参数:', params)

    const response = await axios.get('/api/merchant/refunds/list', {
      params,
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('完整响应:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data

      // ⭐ 关键：Page 对象的数据在 content 字段里
      if (data && data.content) {
        refundList.value = data.content
        total.value = data.totalElements || 0
        console.log('解析后的退款列表:', refundList.value)
        console.log('总记录数:', total.value)
      } else if (data && data.list) {
        // 兼容自定义格式
        refundList.value = data.list
        total.value = data.total || 0
      } else if (Array.isArray(data)) {
        // 兼容数组格式
        refundList.value = data
        total.value = data.length
      } else {
        refundList.value = []
        total.value = 0
      }

      // 更新统计
      updateStatusCounts()
    } else {
      ElMessage.error(response.data.message || '获取退款列表失败')
    }
  } catch (error) {
    console.error('获取退款列表失败:', error)
    ElMessage.error('获取退款列表失败')
  } finally {
    loading.value = false
  }
}

// 获取退款统计
const getRefundStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/refunds/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const stats = response.data.data
      statusCounts.all = stats.total || 0
      statusCounts.PENDING = stats.pending || 0
      statusCounts.ADMIN_REVIEWING = stats.adminReviewing || 0
      statusCounts.APPROVED = stats.approved || 0
      statusCounts.REJECTED = stats.rejected || 0
    }
  } catch (error) {
    console.error('获取退款统计失败:', error)
  }
}

// 从当前列表更新统计
const updateStatusCounts = () => {
  if (!refundList.value || refundList.value.length === 0) {
    return
  }

  let pending = 0
  let adminReviewing = 0
  let approved = 0
  let rejected = 0

  refundList.value.forEach(item => {
    switch (item.status) {
      case 'PENDING':
        pending++
        break
      case 'ADMIN_REVIEWING':
        adminReviewing++
        break
      case 'APPROVED':
        approved++
        break
      case 'REJECTED':
        rejected++
        break
    }
  })

  statusCounts.PENDING = pending
  statusCounts.ADMIN_REVIEWING = adminReviewing
  statusCounts.APPROVED = approved
  statusCounts.REJECTED = rejected
  statusCounts.all = refundList.value.length
}

// 同意退款
const approveRefund = async (refund) => {
  try {
    await ElMessageBox.confirm(`确定同意该退款申请吗？退款金额 ¥${refund.amount} 将原路返回`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    const response = await axios.post('/api/merchant/refunds/review', {
      refundId: refund.id,
      action: 'APPROVE'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('退款成功')
      getRefundList()
      getRefundStatistics()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('同意退款失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

// 拒绝退款
const rejectRefund = (refund) => {
  currentRefundId.value = refund.id
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }

  submitting.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/merchant/refunds/review', {
      refundId: currentRefundId.value,
      action: 'REJECT',
      rejectReason: rejectReason.value
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('已拒绝，申请将提交管理员复审')
      rejectDialogVisible.value = false
      getRefundList()
      getRefundStatistics()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('拒绝退款失败:', error)
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

// ==================== 事件处理 ====================
const changeStatus = (status) => {
  currentStatus.value = status
  pageNum.value = 1
  getRefundList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getRefundList()
}

const handlePageChange = (val) => {
  pageNum.value = val
  getRefundList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getRefundList()
  getRefundStatistics()
})
</script>

<style scoped>
.merchant-refunds {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  color: #333;
  margin-bottom: 8px;
}

.page-header p {
  color: #999;
  font-size: 14px;
}

/* 状态选项卡 */
.status-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.tab-item {
  padding: 6px 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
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
  margin-left: 4px;
  font-size: 12px;
}

/* 退款列表 */
.refund-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.refund-card {
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 16px;
  transition: all 0.3s;
}

.refund-card:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.refund-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.refund-info {
  display: flex;
  gap: 20px;
  font-size: 13px;
  color: #999;
}

.product-info {
  display: flex;
  gap: 16px;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-detail {
  flex: 1;
}

.product-detail h4 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.product-detail p {
  font-size: 13px;
  color: #666;
  margin: 4px 0;
}

.refund-desc {
  color: #999 !important;
}

.merchant-reject {
  color: #f56c6c !important;
}

.refund-actions {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  text-align: right;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px;
  color: #999;
}

.empty-state .el-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
