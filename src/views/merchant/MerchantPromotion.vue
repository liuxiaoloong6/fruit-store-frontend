<template>
  <div class="merchant-promotion">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>🎉 优惠管理</h2>
        <p>满减活动设置、优惠券管理、促销规则配置</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新建活动
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Ticket /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total || 0 }}</div>
              <div class="stat-title">活动总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('ACTIVE')">
          <div class="stat-item">
            <div class="stat-icon active">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.active || 0 }}</div>
              <div class="stat-title">进行中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('PENDING')">
          <div class="stat-item">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending || 0 }}</div>
              <div class="stat-title">未开始</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('EXPIRED')">
          <div class="stat-item">
            <div class="stat-icon expired">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.expired || 0 }}</div>
              <div class="stat-title">已过期</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="活动名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入活动名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="活动状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="进行中" value="ACTIVE" />
            <el-option label="未开始" value="PENDING" />
            <el-option label="已过期" value="EXPIRED" />
            <el-option label="已禁用" value="DISABLED" />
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

    <!-- 活动列表 -->
    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>满减活动列表</span>
          <el-tag type="info" class="total-tag">总计：{{ total }} 条</el-tag>
        </div>
      </template>

      <el-table
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        border
        stripe
      >
        <el-table-column prop="id" label="活动ID" width="80" />
        <el-table-column prop="name" label="活动名称" min-width="180" />
        <el-table-column prop="type" label="活动类型" width="100" align="center">
          <template #default>
            <el-tag type="success" size="small">满减</el-tag>
          </template>
        </el-table-column>

        <!-- 满减规则 -->
        <el-table-column label="满减规则" min-width="200">
          <template #default="scope">
            <div class="rule-item">
              <span class="rule-condition">满 ¥{{ formatMoney(scope.row.minAmount) }}</span>
              <el-icon><Right /></el-icon>
              <span class="rule-discount">减 ¥{{ formatMoney(scope.row.discountAmount) }}</span>
            </div>
            <div v-if="scope.row.maxDiscount" class="rule-item rule-max">
              最高优惠 ¥{{ formatMoney(scope.row.maxDiscount) }}
            </div>
          </template>
        </el-table-column>

        <el-table-column label="适用商品" width="140" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.applyAll" type="success" size="small">全店通用</el-tag>
            <el-button v-else type="primary" link size="small" @click="viewProducts(scope.row)">
              查看商品 ({{ scope.row.productCount || 0 }})
            </el-button>
          </template>
        </el-table-column>

        <el-table-column label="活动时间" width="200">
          <template #default="scope">
            <div>{{ formatDate(scope.row.startTime) }}</div>
            <div class="time-to">至</div>
            <div>{{ formatDate(scope.row.endTime) }}</div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" fixed="right" width="220" align="center">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="viewDetail(scope.row)">
              查看
            </el-button>
            <el-button type="warning" link size="small" @click="editPromotion(scope.row)">
              编辑
            </el-button>
            <el-button
              v-if="scope.row.status === 'ACTIVE'"
              type="danger"
              link
              size="small"
              @click="disablePromotion(scope.row)"
            >
              禁用
            </el-button>
            <el-button
              v-else-if="scope.row.status === 'DISABLED'"
              type="success"
              link
              size="small"
              @click="enablePromotion(scope.row)"
            >
              启用
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="deletePromotion(scope.row)"
            >
              删除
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
          @size-change="getPromotionList"
          @current-change="getPromotionList"
        />
      </div>
    </el-card>

    <!-- 添加/编辑活动对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="650px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="110px"
      >
        <el-form-item label="活动名称" prop="name" required>
          <el-input
            v-model="formData.name"
            placeholder="请输入活动名称，如：春季大促满减"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="满减规则" required>
          <div class="rule-row">
            <span class="rule-label">满</span>
            <el-input-number
              v-model="formData.minAmount"
              :min="0.01"
              :max="99999"
              :precision="2"
              :step="10"
              placeholder="满额"
              style="width: 150px"
            />
            <span class="rule-label">元，减</span>
            <el-input-number
              v-model="formData.discountAmount"
              :min="0.01"
              :max="formData.minAmount"
              :precision="2"
              :step="5"
              placeholder="减额"
              style="width: 150px"
            />
            <span class="rule-label">元</span>
          </div>
          <div class="rule-tip">提示：减额不能大于满额</div>
        </el-form-item>

        <el-form-item label="最高优惠" prop="maxDiscount">
          <el-input-number
            v-model="formData.maxDiscount"
            :min="0"
            :max="formData.discountAmount"
            :precision="2"
            :step="5"
            placeholder="不限制"
            style="width: 200px"
          />
          <span class="unit">元（留空表示不限制）</span>
        </el-form-item>

        <el-form-item label="适用商品" prop="applyAll">
          <el-radio-group v-model="formData.applyAll">
            <el-radio :value="true">全店通用</el-radio>
            <el-radio :value="false">指定商品</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 指定商品选择 -->
        <el-form-item v-if="!formData.applyAll" label="选择商品" prop="productIds">
          <el-select
            v-model="formData.productIds"
            multiple
            filterable
            placeholder="请选择参与活动的商品"
            style="width: 100%"
          >
            <el-option
              v-for="item in productList"
              :key="item.id"
              :label="`${item.productName} (库存: ${item.stock})`"
              :value="item.id"
            >
              <div class="product-option">
                <span>{{ item.productName }}</span>
                <span class="product-price">¥{{ formatMoney(item.price) }}</span>
                <span class="product-stock">库存: {{ item.stock }}</span>
              </div>
            </el-option>
          </el-select>
          <div class="form-tip">可多选，只有选中的商品参与满减活动</div>
        </el-form-item>

        <el-form-item label="活动时间" prop="dateRange" required>
          <el-date-picker
            v-model="formData.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="活动说明" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动说明"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ formData.id ? '保存修改' : '创建活动' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 活动详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="活动详情"
      width="700px"
    >
      <div v-if="currentRow" class="promotion-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="活动ID">{{ currentRow.id }}</el-descriptions-item>
          <el-descriptions-item label="活动名称">{{ currentRow.name }}</el-descriptions-item>
          <el-descriptions-item label="活动类型">
            <el-tag type="success" size="small">满减</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="活动状态">
            <el-tag :type="getStatusTag(currentRow.status)" size="small">
              {{ getStatusText(currentRow.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="满减规则" :span="2">
            <span class="rule-highlight">
              满 ¥{{ formatMoney(currentRow.minAmount) }} 减 ¥{{ formatMoney(currentRow.discountAmount) }}
            </span>
            <span v-if="currentRow.maxDiscount" class="rule-max">
              （最高优惠 ¥{{ formatMoney(currentRow.maxDiscount) }}）
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="适用商品" :span="2">
            <span v-if="currentRow.applyAll">全店通用</span>
            <span v-else>共 {{ currentRow.products?.length || 0 }} 件商品参与</span>
          </el-descriptions-item>
          <el-descriptions-item label="活动时间" :span="2">
            {{ formatDate(currentRow.startTime) }} 至 {{ formatDate(currentRow.endTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="活动说明" :span="2">
            {{ currentRow.description || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">
            {{ formatDateTime(currentRow.createTime) }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 参与商品列表 - 修复显示问题 -->
        <div v-if="!currentRow.applyAll" class="product-list">
          <h4>参与商品列表</h4>
          <el-table :data="currentRow.products || []" border size="small">
            <el-table-column label="商品图片" width="80">
              <template #default="scope">
                <el-image
                  v-if="scope.row.image"
                  :src="scope.row.image"
                  fit="cover"
                  style="width: 50px; height: 50px; border-radius: 8px;"
                />
                <div v-else class="no-image">无</div>
              </template>
            </el-table-column>
            <el-table-column prop="productName" label="商品名称" min-width="180" />
            <el-table-column prop="price" label="价格" width="120">
              <template #default="scope">
                ¥{{ formatMoney(scope.row.price) }}
              </template>
            </el-table-column>
            <el-table-column prop="stock" label="库存" width="100" align="center">
              <template #default="scope">
                <span :class="scope.row.stock <= 0 ? 'stock-zero' : ''">
                  {{ scope.row.stock || 0 }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Ticket, SuccessFilled, Clock, CircleClose, Right } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const tableData = ref([])
const productList = ref([])
const currentRow = ref(null)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const formRef = ref(null)

// 分页
const page = ref(1)
const size = ref(10)
const total = ref(0)

// 统计数据
const statistics = ref({
  total: 0,
  active: 0,
  pending: 0,
  expired: 0
})

// 搜索表单
const searchForm = reactive({
  name: '',
  status: ''
})

// 表单数据
const formData = reactive({
  id: null,
  name: '',
  minAmount: 100,
  discountAmount: 10,
  maxDiscount: null,
  applyAll: true,
  productIds: [],
  dateRange: [],
  description: ''
})

// 对话框标题
const dialogTitle = computed(() => {
  return formData.id ? '编辑活动' : '新建活动'
})

// ==================== 表单验证规则 ====================
const formRules = {
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  minAmount: [
    { required: true, message: '请输入满减门槛', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' }
  ],
  discountAmount: [
    { required: true, message: '请输入减现金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' }
  ],
  dateRange: [
    { required: true, message: '请选择活动时间', trigger: 'change' }
  ]
}

// ==================== 辅助函数 ====================
const formatMoney = (value) => {
  if (!value && value !== 0) return '0.00'
  return Number(value).toFixed(2)
}

const formatDate = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 3) {
    const [year, month, day] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  return date
}

const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const getStatusTag = (status) => {
  const map = {
    'ACTIVE': 'success',
    'PENDING': 'warning',
    'EXPIRED': 'info',
    'DISABLED': 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'ACTIVE': '进行中',
    'PENDING': '未开始',
    'EXPIRED': '已过期',
    'DISABLED': '已禁用'
  }
  return map[status] || status
}

// ==================== API 请求 ====================
// 获取活动列表
const getPromotionList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/promotion/list', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        page: page.value,
        pageSize: size.value,
        name: searchForm.name || undefined,
        status: searchForm.status || undefined
      }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      tableData.value = data.list || []
      total.value = data.total || 0
      statistics.value = data.statistics || { total: 0, active: 0, pending: 0, expired: 0 }
    } else {
      ElMessage.error(response.data.message || '获取活动列表失败')
    }
  } catch (error) {
    console.error('获取活动列表失败:', error)
    ElMessage.error('获取活动列表失败')
  } finally {
    loading.value = false
  }
}

// 获取商品列表
const getProductList = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/promotion/products', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      productList.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
  }
}

// ⭐ 修复：将日期转换为后端需要的格式（YYYY-MM-DD）
const formatDateForBackend = (date) => {
  if (!date) return ''
  // 如果已经是字符串格式，直接返回
  if (typeof date === 'string') return date
  // 如果是 Date 对象，格式化
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 创建活动
const createPromotion = async () => {
  try {
    const token = localStorage.getItem('token')
    const submitData = {
      name: formData.name,
      minAmount: formData.minAmount,
      discountAmount: formData.discountAmount,
      maxDiscount: formData.maxDiscount,
      applyAll: formData.applyAll,
      productIds: formData.applyAll ? [] : formData.productIds,
      // ⭐ 修复时间格式：只传递日期部分
      startTime: formatDateForBackend(formData.dateRange[0]),
      endTime: formatDateForBackend(formData.dateRange[1]),
      description: formData.description
    }

    const response = await axios.post('/api/merchant/promotion/create', submitData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('活动创建成功')
      dialogVisible.value = false
      getPromotionList()
    } else {
      ElMessage.error(response.data.message || '创建失败')
    }
  } catch (error) {
    console.error('创建活动失败:', error)
    ElMessage.error('创建失败')
  }
}

// 更新活动
const updatePromotion = async () => {
  try {
    const token = localStorage.getItem('token')
    const submitData = {
      id: formData.id,
      name: formData.name,
      minAmount: formData.minAmount,
      discountAmount: formData.discountAmount,
      maxDiscount: formData.maxDiscount,
      applyAll: formData.applyAll,
      productIds: formData.applyAll ? [] : formData.productIds,
      // ⭐ 修复时间格式：只传递日期部分
      startTime: formatDateForBackend(formData.dateRange[0]),
      endTime: formatDateForBackend(formData.dateRange[1]),
      description: formData.description
    }

    const response = await axios.put('/api/merchant/promotion/update', submitData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('活动更新成功')
      dialogVisible.value = false
      getPromotionList()
    } else {
      ElMessage.error(response.data.message || '更新失败')
    }
  } catch (error) {
    console.error('更新活动失败:', error)
    ElMessage.error('更新失败')
  }
}

// 禁用活动
const disablePromotionAPI = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/promotion/${id}/disable`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('活动已禁用')
      getPromotionList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('禁用活动失败:', error)
    ElMessage.error('操作失败')
  }
}

// 启用活动
const enablePromotionAPI = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/promotion/${id}/enable`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('活动已启用')
      getPromotionList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('启用活动失败:', error)
    ElMessage.error('操作失败')
  }
}

// 删除活动
const deletePromotionAPI = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.delete(`/api/merchant/promotion/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      getPromotionList()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    console.error('删除活动失败:', error)
    ElMessage.error('删除失败')
  }
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  page.value = 1
  getPromotionList()
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.status = ''
  handleSearch()
}

const filterByStatus = (status) => {
  searchForm.status = status
  handleSearch()
}

const openAddDialog = () => {
  formData.id = null
  formData.name = ''
  formData.minAmount = 100
  formData.discountAmount = 10
  formData.maxDiscount = null
  formData.applyAll = true
  formData.productIds = []
  formData.dateRange = []
  formData.description = ''
  dialogVisible.value = true
}

const editPromotion = (row) => {
  formData.id = row.id
  formData.name = row.name
  formData.minAmount = row.minAmount
  formData.discountAmount = row.discountAmount
  formData.maxDiscount = row.maxDiscount
  formData.applyAll = row.applyAll
  formData.productIds = row.productIds || []
  // ⭐ 修复：从后端返回的日期中提取日期部分
  const startDate = row.startTime ? (Array.isArray(row.startTime) ? row.startTime.slice(0, 3).join('-') : row.startTime.split(' ')[0]) : ''
  const endDate = row.endTime ? (Array.isArray(row.endTime) ? row.endTime.slice(0, 3).join('-') : row.endTime.split(' ')[0]) : ''
  formData.dateRange = [startDate, endDate]
  formData.description = row.description || ''
  dialogVisible.value = true
}

const viewDetail = (row) => {
  currentRow.value = row
  detailVisible.value = true
}

const viewProducts = (row) => {
  currentRow.value = row
  detailVisible.value = true
}

const disablePromotion = (row) => {
  ElMessageBox.confirm(`确定要禁用活动 "${row.name}" 吗？禁用后用户将无法享受该优惠。`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    disablePromotionAPI(row.id)
  }).catch(() => {
    console.log('ddd')
  })
}

const enablePromotion = (row) => {
  ElMessageBox.confirm(`确定要启用活动 "${row.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    enablePromotionAPI(row.id)
  }).catch(() => {
    console.log('ddd')
  })
}

const deletePromotion = (row) => {
  ElMessageBox.confirm(`确定要删除活动 "${row.name}" 吗？此操作不可恢复！`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    deletePromotionAPI(row.id)
  }).catch(() => {
    console.log('ddd')
  })
}

const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (!formData.dateRange || formData.dateRange.length !== 2) {
        ElMessage.warning('请选择活动时间')
        return
      }

      submitting.value = true
      try {
        if (formData.id) {
          await updatePromotion()
        } else {
          await createPromotion()
        }
      } finally {
        submitting.value = false
      }
    }
  })
}

const handleDialogClose = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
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

  getPromotionList()
  getProductList()
})
</script>

<style scoped>
/* 样式保持不变，添加商品选项样式 */
.product-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.product-price {
  color: #f56c6c;
  font-size: 12px;
  margin-left: 10px;
}

.product-stock {
  color: #909399;
  font-size: 12px;
  margin-left: 10px;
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

.stock-zero {
  color: #f56c6c;
  font-weight: bold;
}

/* 其他样式保持不变 */
.merchant-promotion {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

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

.stat-icon.total { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.active { background-color: rgba(103, 194, 58, 0.15); color: #67c23a; }
.stat-icon.pending { background-color: rgba(230, 162, 60, 0.15); color: #e6a23c; }
.stat-icon.expired { background-color: rgba(156, 39, 176, 0.15); color: #9c27b0; }

.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: bold; color: #333; }
.stat-title { font-size: 14px; color: #909399; margin-top: 5px; }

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

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.rule-condition {
  color: #f56c6c;
  font-weight: bold;
}

.rule-discount {
  color: #67c23a;
  font-weight: bold;
}

.rule-max {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.rule-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.rule-label {
  color: #606266;
}

.rule-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.rule-highlight {
  color: #f56c6c;
  font-weight: bold;
  font-size: 16px;
}

.unit {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.time-to {
  text-align: center;
  font-size: 12px;
  color: #909399;
  margin: 2px 0;
}

.product-list {
  margin-top: 20px;
}

.product-list h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}

@media (max-width: 768px) {
  .merchant-promotion {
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

  .rule-row {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
