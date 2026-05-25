<template>
  <div class="refund-requests">
    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h1 class="page-title">退款请求管理</h1>
        <p class="page-desc">处理用户提交的退款申请，解决商家拒绝退款的问题</p>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchForm.orderNo"
        placeholder="订单编号"
        clearable
        style="width: 200px"
        @clear="handleSearch"
      />
      <el-input
        v-model="searchForm.userName"
        placeholder="用户昵称"
        clearable
        style="width: 150px"
        @clear="handleSearch"
      />
      <el-select v-model="searchForm.status" placeholder="退款状态" clearable style="width: 120px" @change="handleSearch">
        <el-option label="待处理" value="PENDING" />
        <el-option label="已通过" value="APPROVED" />
        <el-option label="已拒绝" value="REJECTED" />
      </el-select>
      <el-date-picker
        v-model="searchForm.dateRange"
        type="daterange"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 260px"
        @change="handleSearch"
      />
      <el-button type="primary" @click="handleSearch" :loading="loading">
        <el-icon><Search /></el-icon> 搜索
      </el-button>
      <el-button @click="resetSearch">重置</el-button>
    </div>

    <!-- 退款列表 -->
    <div class="refund-table">
      <el-table
        :data="refundList"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="退款ID" width="80" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column label="商品信息" width="280">
          <template #default="{ row }">
            <div class="product-cell">
              <el-image
                v-if="row.productImage"
                :src="getFullImageUrl(row.productImage)"
                class="product-img"
                fit="cover"
              />
              <div class="product-info">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-price">¥{{ row.productPrice?.toFixed(2) || row.amount?.toFixed(2) }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="userName" label="申请用户" width="120" />
        <el-table-column prop="merchantName" label="商家名称" width="150" show-overflow-tooltip />
        <el-table-column label="退款金额" width="100">
          <template #default="{ row }">
            <span class="amount">¥{{ row.amount?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="退款状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="申请时间" width="160">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">查看详情</el-button>
            <el-button
              v-if="row.status === 'PENDING'"
              link
              type="success"
              @click="approveRefund(row)"
            >
              通过退款
            </el-button>
            <el-button
              v-if="row.status === 'PENDING'"
              link
              type="danger"
              @click="rejectRefund(row)"
            >
              拒绝退款
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 退款详情弹窗 -->
    <el-dialog v-model="detailVisible" title="退款详情" width="700px">
      <div v-if="currentRefund">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="退款ID">{{ currentRefund.id }}</el-descriptions-item>
          <el-descriptions-item label="订单编号">{{ currentRefund.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ currentRefund.productName }}</el-descriptions-item>
          <el-descriptions-item label="商品单价">¥{{ currentRefund.productPrice?.toFixed(2) || currentRefund.amount?.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="购买数量">{{ currentRefund.quantity || 1 }}</el-descriptions-item>
          <el-descriptions-item label="退款金额">
            <span class="amount">¥{{ currentRefund.amount?.toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="申请用户">{{ currentRefund.userName }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ currentRefund.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="退款状态">
            <el-tag :type="getStatusType(currentRefund.status)">
              {{ getStatusText(currentRefund.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ formatDateTime(currentRefund.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="处理时间" :span="2">
            {{ formatDateTime(currentRefund.reviewTime) || '未处理' }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>退款原因</el-divider>
        <div class="refund-reason">
          {{ currentRefund.reason || '用户未填写退款原因' }}
        </div>

        <el-divider v-if="currentRefund.merchantRejectReason || currentRefund.adminRejectReason">拒绝原因</el-divider>
        <div v-if="currentRefund.merchantRejectReason" class="reject-reason">
          商家拒绝原因：{{ currentRefund.merchantRejectReason }}
        </div>
        <div v-if="currentRefund.adminRejectReason" class="reject-reason">
          管理员拒绝原因：{{ currentRefund.adminRejectReason }}
        </div>

        <el-divider>商品图片</el-divider>
        <div class="product-images">
          <el-image
            v-if="currentRefund.productImage"
            :src="getFullImageUrl(currentRefund.productImage)"
            fit="contain"
            :preview-src-list="[getFullImageUrl(currentRefund.productImage)]"
            style="width: 200px; height: 200px"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="currentRefund?.status === 'PENDING'"
          type="success"
          @click="approveRefund(currentRefund)"
        >
          通过退款
        </el-button>
        <el-button
          v-if="currentRefund?.status === 'PENDING'"
          type="danger"
          @click="rejectRefund(currentRefund)"
        >
          拒绝退款
        </el-button>
      </template>
    </el-dialog>

    <!-- 拒绝退款对话框 -->
    <el-dialog v-model="rejectDialogVisible" title="拒绝退款" width="450px">
      <el-form>
        <el-form-item label="拒绝原因" required>
          <el-input
            v-model="rejectReason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝退款的原因，将通知用户"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject" :loading="processing">
          确认拒绝
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const processing = ref(false)
const detailVisible = ref(false)
const rejectDialogVisible = ref(false)
const currentRefund = ref(null)
const currentStatus = ref('')
const rejectReason = ref('')

// 退款列表
const refundList = ref([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  userName: '',
  status: null,
  dateRange: null
})

// ==================== 辅助函数 ====================

// 处理图片URL
const getFullImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return '-'
  if (typeof date === 'string') {
    return date.replace('T', ' ').substring(0, 19)
  }
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

// 状态文本映射
const getStatusText = (status) => {
  const map = {
    'PENDING': '待处理',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝',
    'REFUNDED': '已退款'
  }
  return map[status] || status
}

const getStatusType = (status) => {
  const map = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'REJECTED': 'danger',
    'REFUNDED': 'info'
  }
  return map[status] || 'info'
}

// ==================== API 请求 ====================

// 获取退款列表
const fetchRefundList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      orderNo: searchForm.orderNo || undefined,
      userName: searchForm.userName || undefined,
      status: searchForm.status || undefined,
      startTime: searchForm.dateRange?.[0] || undefined,
      endTime: searchForm.dateRange?.[1] || undefined
    }

    const response = await axios.get('/api/admin/refunds/list', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    if (response.data.code === 200) {
      const data = response.data.data
      refundList.value = data.list || []
      pagination.total = data.total || 0
    }
  } catch (error) {
    console.error('获取退款列表失败:', error)
    ElMessage.error('获取退款列表失败')
  } finally {
    loading.value = false
  }
}

// 通过退款
const approveRefund = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要通过订单 ${row.orderNo} 的退款申请吗？退款金额将原路返回给用户。`,
      '通过退款',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    processing.value = true
    const token = localStorage.getItem('token')
    const response = await axios.post(`/api/admin/refunds/${row.id}/approve`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('退款已通过，金额将原路返回')
      detailVisible.value = false
      await fetchRefundList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('通过退款失败:', error)
      ElMessage.error(error.response?.data?.message || '操作失败')
    }
  } finally {
    processing.value = false
  }
}

// 拒绝退款
const rejectRefund = (row) => {
  currentRefund.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value || rejectReason.value.trim() === '') {
    ElMessage.warning('请填写拒绝原因')
    return
  }

  processing.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post(`/api/admin/refunds/${currentRefund.value.id}/reject`, {
      reason: rejectReason.value
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('已拒绝退款申请')
      rejectDialogVisible.value = false
      detailVisible.value = false
      await fetchRefundList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('拒绝退款失败:', error)
    ElMessage.error(error.response?.data?.message || '操作失败')
  } finally {
    processing.value = false
  }
}

// 查看详情
const viewDetail = (row) => {
  currentRefund.value = row
  detailVisible.value = true
}

// 筛选状态
const filterStatus = (status) => {
  currentStatus.value = status
  searchForm.status = status || null
  pagination.currentPage = 1
  fetchRefundList()
}

// ==================== 事件处理 ====================

const handleSearch = () => {
  pagination.currentPage = 1
  fetchRefundList()
}

const resetSearch = () => {
  Object.assign(searchForm, {
    orderNo: '',
    userName: '',
    status: null,
    dateRange: null
  })
  currentStatus.value = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchRefundList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchRefundList()
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')

  if (!token || userType !== 'ADMIN') {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  fetchRefundList()
})
</script>

<style scoped>
.refund-requests {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #1f2937;
}

.page-desc {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

/* 筛选栏 */
.filter-bar {
  background: white;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

/* 表格区域 */
.refund-table {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-img {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f7fa;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.product-price {
  font-size: 12px;
  color: #f56c6c;
}

.amount {
  color: #f59e0b;
  font-weight: 600;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 退款原因样式 */
.refund-reason {
  padding: 16px;
  background: #fef9e6;
  border-radius: 8px;
  color: #b88230;
  line-height: 1.6;
}

.reject-reason {
  padding: 16px;
  background: #fef0f0;
  border-radius: 8px;
  color: #f56c6c;
  line-height: 1.6;
}

.product-images {
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

/* 响应式 */
@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-bar .el-input,
  .filter-bar .el-select,
  .filter-bar .el-date-picker {
    width: 100% !important;
  }
}
</style>
