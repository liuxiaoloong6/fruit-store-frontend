<template>
  <div class="merchant-audit">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>商家审核</h2>
      <el-badge :value="pendingCount" class="pending-badge">
        <el-tag type="warning">待审核</el-tag>
      </el-badge>
    </div>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="店铺名称">
          <el-input
            v-model="searchForm.storeName"
            placeholder="请输入店铺名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input
            v-model="searchForm.realName"
            placeholder="请输入联系人"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input
            v-model="searchForm.phone"
            placeholder="请输入联系电话"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon pending">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingCount || 0 }}</div>
              <div class="stat-title">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon approved">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.approvedCount || 0 }}</div>
              <div class="stat-title">已通过</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon rejected">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.rejectedCount || 0 }}</div>
              <div class="stat-title">已拒绝</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Shop /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.merchantCount || 0 }}</div>
              <div class="stat-title">总计</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 审核列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>商家审核列表</span>
          <el-radio-group v-model="auditStatus" size="small" @change="handleStatusChange">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="PENDING">待审核</el-radio-button>
            <el-radio-button label="APPROVED">已通过</el-radio-button>
            <el-radio-button label="REJECTED">已拒绝</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table
        :data="auditList"
        style="width: 100%"
        v-loading="loading"
        border
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="storeName" label="店铺名称" width="150" />
        <el-table-column prop="realName" label="联系人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
        <el-table-column prop="idCard" label="身份证号" min-width="180" show-overflow-tooltip />

        <!-- ⭐ 新增：资质材料列 - 直接查看图片 -->
        <el-table-column label="资质材料" width="200" fixed="left">
          <template #default="scope">
            <div class="qualification-buttons">
              <el-button
                v-if="scope.row.businessLicense"
                type="primary"
                link
                size="small"
                @click="viewDocument(scope.row.businessLicense)"
              >
                营业执照
              </el-button>
              <el-button
                v-if="scope.row.healthCertificate"
                type="primary"
                link
                size="small"
                @click="viewDocument(scope.row.healthCertificate)"
              >
                健康证
              </el-button>
              <el-button
                v-if="scope.row.idCardImage"
                type="primary"
                link
                size="small"
                @click="viewDocument(scope.row.idCardImage)"
              >
                身份证
              </el-button>
              <span v-if="!scope.row.businessLicense && !scope.row.healthCertificate && !scope.row.idCardImage" class="no-doc">无</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="申请时间" width="180" sortable>
          <template #default="scope">
            {{ formatDateTime(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditTime" label="审核时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.auditTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'PENDING'"
              type="primary"
              size="small"
              @click="openAuditDialog(scope.row)"
            >
              审核
            </el-button>
            <el-button
              v-else
              type="info"
              size="small"
              @click="viewDetail(scope.row)"
            >
              查看
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(scope.row)"
              v-if="scope.row.status !== 'PENDING'"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        class="pagination"
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" :title="'商家审核 - ' + currentMerchant?.storeName" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="店铺名称">{{ currentMerchant?.storeName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentMerchant?.realName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentMerchant?.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentMerchant?.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ currentMerchant?.idCard }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ formatDateTime(currentMerchant?.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="申请资料">
          <div class="document-links">
            <el-button
              v-if="currentMerchant?.businessLicense"
              type="primary"
              link
              @click="viewDocument(currentMerchant?.businessLicense)"
            >
              营业执照
            </el-button>
            <el-button
              v-if="currentMerchant?.healthCertificate"
              type="primary"
              link
              @click="viewDocument(currentMerchant?.healthCertificate)"
            >
              健康证
            </el-button>
            <el-button
              v-if="currentMerchant?.idCardImage"
              type="primary"
              link
              @click="viewDocument(currentMerchant?.idCardImage)"
            >
              身份证照片
            </el-button>
            <span v-if="!currentMerchant?.businessLicense && !currentMerchant?.healthCertificate && !currentMerchant?.idCardImage">无</span>
          </div>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <el-form :model="auditForm" ref="auditFormRef" :rules="auditRules" label-width="80px">
        <el-form-item label="审核结果" prop="result">
          <el-radio-group v-model="auditForm.result">
            <el-radio value="APPROVED">通过</el-radio>
            <el-radio value="REJECTED">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核备注" prop="remark">
          <el-input
            v-model="auditForm.remark"
            type="textarea"
            :rows="4"
            :placeholder="getRemarkPlaceholder"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitAudit"
          :loading="auditLoading"
        >
          确认提交
        </el-button>
      </template>
    </el-dialog>

    <!-- 商家详情对话框 -->
    <el-dialog v-model="detailVisible" :title="'商家详情 - ' + currentMerchant?.storeName" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商家ID">{{ currentMerchant?.id }}</el-descriptions-item>
        <el-descriptions-item label="商户账号">{{ currentMerchant?.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="店铺名称">{{ currentMerchant?.storeName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentMerchant?.realName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentMerchant?.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentMerchant?.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="身份证号码">{{ currentMerchant?.idCard || '-' }}</el-descriptions-item>
        <el-descriptions-item label="店铺地址">{{ currentMerchant?.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="商家等级">
          <el-tag :type="getLevelTag(currentMerchant?.level)">
            {{ getLevelText(currentMerchant?.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag :type="getStatusTag(currentMerchant?.status)">
            {{ getStatusText(currentMerchant?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ formatDateTime(currentMerchant?.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ formatDateTime(currentMerchant?.auditTime) }}</el-descriptions-item>
        <el-descriptions-item label="审核备注" :span="2">{{ currentMerchant?.auditRemark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>资质信息</el-divider>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="营业执照">
          <el-button
            v-if="currentMerchant?.businessLicense"
            type="primary"
            link
            @click="viewDocument(currentMerchant?.businessLicense)"
          >
            查看
          </el-button>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="健康证">
          <el-button
            v-if="currentMerchant?.healthCertificate"
            type="primary"
            link
            @click="viewDocument(currentMerchant?.healthCertificate)"
          >
            查看
          </el-button>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="身份证照片">
          <el-button
            v-if="currentMerchant?.idCardImage"
            type="primary"
            link
            @click="viewDocument(currentMerchant?.idCardImage)"
          >
            查看
          </el-button>
          <span v-else>-</span>
        </el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="400px">
      <div class="delete-confirm-content">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <span>确定要删除该审核记录吗？此操作不可恢复！</span>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete" :loading="deleteLoading">确认删除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Timer, SuccessFilled, Warning, Shop } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const auditLoading = ref(false)
const deleteLoading = ref(false)
const auditList = ref([])
const currentMerchant = ref(null)
const pendingCount = ref(0)
const auditFormRef = ref(null)

// 统计数据
const statistics = ref({
  merchantCount: 0,
  pendingCount: 0,
  approvedCount: 0,
  rejectedCount: 0
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  storeName: '',
  realName: '',
  phone: '',
  dateRange: []
})

// 审核状态筛选
const auditStatus = ref('PENDING')

// 对话框显示状态
const auditDialogVisible = ref(false)
const detailVisible = ref(false)
const deleteDialogVisible = ref(false)

// 审核表单
const auditForm = reactive({
  result: 'APPROVED',
  remark: ''
})

// ==================== 辅助函数 ====================
// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

// ⭐ 查看图片文档（修复图片打开问题）
const viewDocument = (url) => {
  if (!url) {
    ElMessage.warning('文件不存在')
    return
  }
  // 构建完整的图片URL
  let fullUrl = url
  if (url.startsWith('/uploads/')) {
    // 使用后端地址（根据你的实际端口修改）
    fullUrl = 'http://localhost:8081' + url
  }
  // 在新标签页打开图片
  window.open(fullUrl, '_blank')
}

const getLevelTag = (level) => {
  const map = {
    1: 'info',
    2: 'success',
    3: 'warning'
  }
  return map[level] || 'info'
}

const getLevelText = (level) => {
  const map = {
    1: '普通商家',
    2: '优质商家',
    3: '金牌商家'
  }
  return map[level] || level
}

const getStatusTag = (status) => {
  const map = {
    'APPROVED': 'success',
    'PENDING': 'warning',
    'REJECTED': 'danger',
    'DISABLED': 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'APPROVED': '已通过',
    'PENDING': '待审核',
    'REJECTED': '已拒绝',
    'DISABLED': '已禁用'
  }
  return map[status] || status
}

// ==================== 审核表单验证规则 ====================
const auditRules = {
  result: [
    { required: true, message: '请选择审核结果', trigger: 'change' }
  ],
  remark: [
    {
      validator: (rule, value, callback) => {
        if (auditForm.result === 'REJECTED' && (!value || value.trim() === '')) {
          callback(new Error('拒绝时必须填写拒绝原因'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const getRemarkPlaceholder = computed(() => {
  return auditForm.result === 'REJECTED' ? '请输入拒绝原因（必填）' : '请输入审核备注（选填）'
})

// ==================== API 请求 ====================
// 获取审核列表
const fetchAuditList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    if (!token) {
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
      return
    }

    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      status: auditStatus.value || undefined,
      storeName: searchForm.storeName || undefined,
      realName: searchForm.realName || undefined,
      phone: searchForm.phone || undefined
    }

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    console.log('请求审核列表参数:', params)

    // ⭐ 使用已有的商家列表接口
    const response = await axios.get('/api/admin/merchants', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    console.log('审核列表响应:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data
      auditList.value = data.list || []
      pagination.total = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取审核列表失败')
    }
  } catch (error) {
    console.error('获取审核列表失败:', error)
    if (error.response) {
      ElMessage.error(`请求失败: ${error.response.status} - ${error.response.data?.message || '未知错误'}`)
    } else if (error.request) {
      ElMessage.error('服务器无响应，请检查网络')
    } else {
      ElMessage.error('请求失败: ' + error.message)
    }
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')

    if (!token) {
      return
    }

    // ⭐ 使用已有的统计接口
    const response = await axios.get('/api/admin/merchants/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('统计数据响应:', response.data)

    if (response.data.code === 200) {
      statistics.value = response.data.data
      pendingCount.value = response.data.data.pendingCount || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  pagination.currentPage = 1
  fetchAuditList()
}

const resetSearch = () => {
  searchForm.storeName = ''
  searchForm.realName = ''
  searchForm.phone = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleStatusChange = () => {
  pagination.currentPage = 1
  fetchAuditList()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchAuditList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchAuditList()
}

const openAuditDialog = (row) => {
  currentMerchant.value = row
  auditForm.result = 'APPROVED'
  auditForm.remark = ''
  auditDialogVisible.value = true

  if (auditFormRef.value) {
    auditFormRef.value.clearValidate()
  }
}

const viewDetail = (row) => {
  currentMerchant.value = row
  detailVisible.value = true
}

const submitAudit = async () => {
  if (!currentMerchant.value) {
    ElMessage.warning('请选择要审核的商家')
    return
  }

  if (auditForm.result === 'REJECTED' && (!auditForm.remark || auditForm.remark.trim() === '')) {
    ElMessage.warning('拒绝时必须填写拒绝原因')
    return
  }

  auditLoading.value = true
  try {
    const token = localStorage.getItem('token')

    if (!token) {
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
      return
    }

    const auditData = {
      status: auditForm.result,
      remark: auditForm.remark
    }

    console.log('提交审核数据:', auditData)

    // ⭐ 使用更新状态的接口
    const response = await axios.put(`/api/admin/merchants/${currentMerchant.value.id}/status`, auditData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('提交审核响应:', response.data)

    if (response.data.code === 200) {
      ElMessage.success(`商家${auditForm.result === 'APPROVED' ? '通过' : '拒绝'}成功`)
      auditDialogVisible.value = false
      fetchAuditList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('提交审核失败:', error)
    if (error.response) {
      ElMessage.error(error.response.data?.message || `操作失败: ${error.response.status}`)
    } else {
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleDelete = (row) => {
  currentMerchant.value = row
  deleteDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!currentMerchant.value) {
    ElMessage.warning('请选择要删除的记录')
    return
  }

  deleteLoading.value = true
  try {
    const token = localStorage.getItem('token')

    if (!token) {
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
      return
    }

    console.log('删除审核记录ID:', currentMerchant.value.id)

    // ⭐ 使用删除商家接口
    const response = await axios.delete(`/api/admin/merchants/${currentMerchant.value.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('删除响应:', response.data)

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      deleteDialogVisible.value = false
      fetchAuditList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失败:', error)
    if (error.response) {
      ElMessage.error(error.response.data?.message || `删除失败: ${error.response.status}`)
    } else {
      ElMessage.error('删除失败，请重试')
    }
  } finally {
    deleteLoading.value = false
  }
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

  fetchStatistics()
  fetchAuditList()
})
</script>

<style scoped>
.merchant-audit {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.pending-badge {
  cursor: pointer;
}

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
  min-width: 180px;
  flex: 1 1 auto;
}

.search-form .el-form-item:last-child {
  min-width: auto;
  flex-shrink: 0;
}

.search-form .el-select,
.search-form .el-input,
.search-form .el-date-editor {
  width: 100%;
}

:deep(.el-select__popper) {
  min-width: 180px;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
}

.stat-icon.pending {
  background-color: rgba(230, 162, 60, 0.15);
  color: #e6a23c;
}

.stat-icon.approved {
  background-color: rgba(103, 194, 58, 0.15);
  color: #67c23a;
}

.stat-icon.rejected {
  background-color: rgba(245, 108, 108, 0.15);
  color: #f56c6c;
}

.stat-icon.total {
  background-color: rgba(64, 158, 255, 0.15);
  color: #409eff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  line-height: 1.2;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.table-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.document-links {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

/* ⭐ 资质材料列样式 */
.qualification-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qualification-buttons .el-button {
  padding: 0 4px;
}

.no-doc {
  color: #c0c4cc;
  font-size: 12px;
}

.delete-confirm-content {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
}

.warning-icon {
  font-size: 24px;
  color: #e6a23c;
}

.el-divider {
  margin: 20px 0;
}

@media (max-width: 768px) {
  .merchant-audit {
    padding: 10px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .search-form {
    flex-direction: column;
    gap: 10px;
  }

  .search-form .el-form-item {
    min-width: 100%;
    width: 100%;
  }

  .stat-item {
    gap: 10px;
  }

  .stat-icon {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }

  .stat-value {
    font-size: 20px;
  }

  .qualification-buttons {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
