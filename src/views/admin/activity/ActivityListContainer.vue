<template>
  <div class="activity-list-container">
    <!-- 页面标题与操作栏 -->
    <div class="header-bar">
      <h2>活动管理</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新建活动
      </el-button>
    </div>

    <!-- 筛选与搜索栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索活动名称"
        clearable
        style="width: 240px"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 140px">
        <el-option label="进行中" value="ACTIVE" />
        <el-option label="已结束" value="ENDED" />
        <el-option label="待开始" value="PENDING" />
      </el-select>
      <el-select v-model="typeFilter" placeholder="活动类型" clearable style="width: 140px">
        <el-option label="限时折扣" value="LIMITED_DISCOUNT" />
        <el-option label="满减优惠" value="FULL_REDUCTION" />
        <el-option label="抽奖活动" value="LOTTERY" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 280px"
      />
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="resetFilters">重置</el-button>
    </div>

    <!-- 活动表格 -->
    <el-table :data="tableData" v-loading="loading" stripe border style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="活动名称" min-width="180" show-overflow-tooltip />
      <el-table-column prop="type" label="活动类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getTypeTagType(row.type)" size="small">
            {{ getTypeText(row.type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="startTime" label="开始时间" width="180" />
      <el-table-column prop="endTime" label="结束时间" width="180" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)" size="small">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="participantCount" label="参与人数" width="100" align="center">
        <template #default="{ row }">
          <span>{{ row.participantCount || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          <el-button link type="info" size="small" @click="handleViewDetail(row)">详情</el-button>
          <el-button link type="success" size="small" @click="handleViewParticipants(row)">参与记录</el-button>
          <!-- 状态控制按钮 -->
          <el-button
            v-if="row.status === 'PENDING'"
            link type="success" size="small"
            @click="handleEnable(row)">
            启用
          </el-button>
          <el-button
            v-if="row.status === 'ACTIVE'"
            link type="warning" size="small"
            @click="handleDisable(row)">
            禁用
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailDrawerVisible" title="活动详情" direction="rtl" size="40%">
      <div v-if="currentDetail" class="detail-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="活动ID">{{ currentDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="活动名称">{{ currentDetail.name }}</el-descriptions-item>
          <el-descriptions-item label="活动类型">
            <el-tag :type="getTypeTagType(currentDetail.type)">
              {{ getTypeText(currentDetail.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ currentDetail.startTime }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ currentDetail.endTime }}</el-descriptions-item>
          <el-descriptions-item label="活动状态">
            <el-tag :type="getStatusTagType(currentDetail.status)">
              {{ getStatusText(currentDetail.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="参与人数">{{ currentDetail.participantCount || 0 }}</el-descriptions-item>
          <el-descriptions-item label="优惠规则">
            <pre>{{ formatDiscountRule(currentDetail.discountRule) }}</pre>
          </el-descriptions-item>
          <el-descriptions-item label="活动描述">{{ currentDetail.description || '暂无描述' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentDetail.createdAt }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-drawer>

    <!-- 参与记录抽屉 -->
    <el-drawer v-model="participantDrawerVisible" title="活动参与记录" direction="rtl" size="50%">
      <div v-if="currentActivity">
        <h3>{{ currentActivity.name }} - 参与记录</h3>
        <el-table :data="participantList" v-loading="participantLoading" stripe border>
          <el-table-column prop="id" label="记录ID" width="80" />
          <el-table-column prop="userId" label="用户ID" width="100" />
          <el-table-column prop="discountAmount" label="优惠金额" width="120" />
          <el-table-column prop="participateTime" label="参与时间" width="180" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getParticipantStatusTagType(row.status)" size="small">
                {{ getParticipantStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>

    <!-- 新建/编辑弹窗 -->
    <el-dialog
      v-model="formDialogVisible"
      :title="isEditMode ? '编辑活动' : '新建活动'"
      width="600px"
      @close="resetForm"
    >
      <el-form :model="activityForm" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="活动名称" prop="name">
          <el-input v-model="activityForm.name" placeholder="请输入活动名称" />
        </el-form-item>

        <el-form-item label="活动类型" prop="type">
          <el-select v-model="activityForm.type" placeholder="请选择活动类型" style="width: 100%">
            <el-option label="限时折扣" value="LIMITED_DISCOUNT" />
            <el-option label="满减优惠" value="FULL_REDUCTION" />
            <el-option label="抽奖活动" value="LOTTERY" />
          </el-select>
        </el-form-item>

        <!-- 限时折扣规则 -->
        <template v-if="activityForm.type === 'LIMITED_DISCOUNT'">
          <el-form-item label="折扣率" prop="discountRate">
            <el-input-number
              v-model="activityForm.discountRate"
              :min="0.1"
              :max="0.99"
              :step="0.05"
              :precision="2"
              placeholder="例如：0.8表示8折"
            />
            <span style="margin-left: 10px;">折（{{ ((activityForm.discountRate || 0) * 10).toFixed(1) }}折）</span>
          </el-form-item>
          <el-form-item label="最大优惠金额" prop="maxDiscount">
            <el-input-number
              v-model="activityForm.maxDiscount"
              :min="0"
              :step="10"
              placeholder="不限制则填0"
            />
            <span style="margin-left: 10px;">元</span>
          </el-form-item>
        </template>

        <!-- 满减优惠规则 -->
        <template v-if="activityForm.type === 'FULL_REDUCTION'">
          <el-form-item label="满减条件" prop="minAmount">
            <el-input-number
              v-model="activityForm.minAmount"
              :min="0"
              :step="10"
              placeholder="满多少元"
            />
            <span style="margin-left: 10px;">元，减</span>
            <el-input-number
              v-model="activityForm.reduceAmount"
              :min="0"
              :step="5"
              placeholder="减多少元"
              style="margin-left: 10px;"
            />
            <span style="margin-left: 10px;">元</span>
          </el-form-item>
        </template>

        <!-- 抽奖活动规则 -->
        <template v-if="activityForm.type === 'LOTTERY'">
          <el-form-item label="奖品设置" prop="prizes">
            <el-input
              v-model="activityForm.prizes"
              type="textarea"
              :rows="3"
              placeholder="请输入奖品，用逗号分隔，例如：免单,10元优惠券,5元优惠券,谢谢参与"
            />
          </el-form-item>
        </template>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="activityForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="activityForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="activityForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import axios from 'axios'

// ---------- 数据状态 ----------
const tableData = ref([])
const loading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 筛选条件
const searchKeyword = ref('')
const statusFilter = ref('')
const typeFilter = ref('')
const dateRange = ref([])

// 详情抽屉
const detailDrawerVisible = ref(false)
const currentDetail = ref(null)

// 参与记录抽屉
const participantDrawerVisible = ref(false)
const currentActivity = ref(null)
const participantList = ref([])
const participantLoading = ref(false)

// 表单弹窗
const formDialogVisible = ref(false)
const isEditMode = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

// 表单数据
const activityForm = reactive({
  id: null,
  name: '',
  type: '',
  description: '',
  startTime: '',
  endTime: '',
  discountRate: null,
  maxDiscount: null,
  minAmount: null,
  reduceAmount: null,
  prizes: ''
})

// 表单校验规则
const formRules = {
  name: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择活动类型', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

// ---------- 辅助函数 ----------
const getTypeText = (type) => {
  const map = {
    LIMITED_DISCOUNT: '限时折扣',
    FULL_REDUCTION: '满减优惠',
    LOTTERY: '抽奖活动'
  }
  return map[type] || '未知'
}

const getTypeTagType = (type) => {
  const map = {
    LIMITED_DISCOUNT: 'warning',
    FULL_REDUCTION: 'success',
    LOTTERY: 'danger'
  }
  return map[type] || 'info'
}

const getStatusText = (status) => {
  const map = { ACTIVE: '进行中', ENDED: '已结束', PENDING: '待开始' }
  return map[status] || '未知'
}

const getStatusTagType = (status) => {
  const map = { ACTIVE: 'success', ENDED: 'info', PENDING: 'warning' }
  return map[status] || ''
}

const getParticipantStatusText = (status) => {
  const map = { PARTICIPATED: '已参与', USED: '已使用', CANCELLED: '已取消' }
  return map[status] || '未知'
}

const getParticipantStatusTagType = (status) => {
  const map = { PARTICIPATED: 'primary', USED: 'success', CANCELLED: 'danger' }
  return map[status] || 'info'
}

const formatDiscountRule = (rule) => {
  if (!rule) return '无'
  try {
    const obj = typeof rule === 'string' ? JSON.parse(rule) : rule
    if (obj.discount_rate) {
      return `折扣率：${obj.discount_rate * 10}折\n最大优惠：${obj.max_discount || '无限制'}元`
    }
    if (obj.min_amount) {
      return `满${obj.min_amount}元减${obj.reduce_amount}元`
    }
    if (obj.prizes) {
      return `奖品：${obj.prizes.join(', ')}`
    }
    return JSON.stringify(obj, null, 2)
  } catch {
    return rule
  }
}

// 构建优惠规则 - 返回对象
const buildDiscountRule = () => {
  const rule = {}
  switch (activityForm.type) {
    case 'LIMITED_DISCOUNT':
      if (activityForm.discountRate) {
        rule.discount_rate = activityForm.discountRate
        if (activityForm.maxDiscount && activityForm.maxDiscount > 0) {
          rule.max_discount = activityForm.maxDiscount
        }
      }
      break
    case 'FULL_REDUCTION':
      if (activityForm.minAmount && activityForm.reduceAmount) {
        rule.min_amount = activityForm.minAmount
        rule.reduce_amount = activityForm.reduceAmount
      }
      break
    case 'LOTTERY':
      if (activityForm.prizes) {
        rule.prizes = activityForm.prizes.split(',').map(p => p.trim())
      }
      break
  }
  return Object.keys(rule).length > 0 ? rule : null
}

// ---------- API 调用 ----------
const API_BASE = 'http://localhost:8081/admin/activities'

const fetchActivities = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      status: statusFilter.value || undefined,
      type: typeFilter.value || undefined,
      startDateBegin: dateRange.value?.[0] || undefined,
      startDateEnd: dateRange.value?.[1] || undefined
    }
    Object.keys(params).forEach(key => params[key] === undefined && delete params[key])

    const response = await axios.get(API_BASE, { params })
    const resData = response.data

    if (resData.code === 200) {
      tableData.value = resData.data?.list || []
      total.value = resData.data?.total || 0
    } else {
      ElMessage.error(resData.message || '获取数据失败')
    }
  } catch (error) {
    console.error('API请求失败:', error)
    ElMessage.error('加载活动列表失败')
  } finally {
    loading.value = false
  }
}

const fetchParticipants = async (activityId) => {
  participantLoading.value = true
  try {
    const response = await axios.get(`${API_BASE}/${activityId}/participants`)
    const resData = response.data
    if (resData.code === 200) {
      participantList.value = resData.data || []
    }
  } catch (error) {
    console.error('获取参与记录失败:', error)
    ElMessage.error('获取参与记录失败')
  } finally {
    participantLoading.value = false
  }
}

const deleteActivity = async (id) => {
  try {
    await axios.delete(`${API_BASE}/${id}`)
    ElMessage.success('删除成功')
    await fetchActivities()
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败')
  }
}

// 启用活动
const handleEnable = async (row) => {
  try {
    await axios.post(`${API_BASE}/${row.id}/enable`)
    ElMessage.success('活动已启用')
    await fetchActivities()
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '启用失败')
  }
}

// 禁用活动
const handleDisable = async (row) => {
  ElMessageBox.confirm(`确定禁用活动“${row.name}”吗？禁用后用户将无法参与。`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.post(`${API_BASE}/${row.id}/disable`)
      ElMessage.success('活动已禁用')
      await fetchActivities()
    } catch (error) {
      ElMessage.error(error.response?.data?.message || '禁用失败')
    }
  }).catch(() => {
     console.log('用户取消删除活动')
  })
}

const saveActivity = async (data, isEdit) => {
  const submitData = {
    name: data.name,
    type: data.type,
    description: data.description,
    startTime: data.startTime,
    endTime: data.endTime,
    discountRule: data.discountRule
  }

  if (isEdit) {
    const updateData = {
      id: data.id,
      ...submitData
    }
    await axios.put(`${API_BASE}/${data.id}`, updateData)
  } else {
    await axios.post(API_BASE, submitData)
  }
}

// ---------- 事件处理 ----------
const handleSearch = () => {
  currentPage.value = 1
  fetchActivities()
}

const resetFilters = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  typeFilter.value = ''
  dateRange.value = []
  handleSearch()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  fetchActivities()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchActivities()
}

const handleViewDetail = (row) => {
  currentDetail.value = row
  detailDrawerVisible.value = true
}

const handleViewParticipants = async (row) => {
  currentActivity.value = row
  participantDrawerVisible.value = true
  await fetchParticipants(row.id)
}

const handleCreate = () => {
  isEditMode.value = false
  resetForm()
  formDialogVisible.value = true
}

const handleEdit = (row) => {
  isEditMode.value = true
  activityForm.id = row.id
  activityForm.name = row.name
  activityForm.type = row.type
  activityForm.description = row.description || ''
  activityForm.startTime = row.startTime
  activityForm.endTime = row.endTime
  activityForm.discountRate = null
  activityForm.maxDiscount = null
  activityForm.minAmount = null
  activityForm.reduceAmount = null
  activityForm.prizes = ''

  if (row.discountRule) {
    try {
      const rule = typeof row.discountRule === 'string' ? JSON.parse(row.discountRule) : row.discountRule
      if (rule.discount_rate) {
        activityForm.discountRate = rule.discount_rate
        activityForm.maxDiscount = rule.max_discount
      }
      if (rule.min_amount) {
        activityForm.minAmount = rule.min_amount
        activityForm.reduceAmount = rule.reduce_amount
      }
      if (rule.prizes) {
        activityForm.prizes = rule.prizes.join(',')
      }
    } catch (error) {
      console.error('解析优惠规则失败:', error)
    }
  }

  formDialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除活动“${row.name}”吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    deleteActivity(row.id)
  }).catch(() => { console.log('用户取消禁用活动')})
}

const resetForm = () => {
  activityForm.id = null
  activityForm.name = ''
  activityForm.type = ''
  activityForm.description = ''
  activityForm.startTime = ''
  activityForm.endTime = ''
  activityForm.discountRate = null
  activityForm.maxDiscount = null
  activityForm.minAmount = null
  activityForm.reduceAmount = null
  activityForm.prizes = ''
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (activityForm.type === 'LIMITED_DISCOUNT' && !activityForm.discountRate) {
      ElMessage.warning('请设置折扣率')
      return
    }
    if (activityForm.type === 'FULL_REDUCTION' && (!activityForm.minAmount || !activityForm.reduceAmount)) {
      ElMessage.warning('请设置满减规则')
      return
    }

    submitLoading.value = true

    const submitData = {
      id: activityForm.id,
      name: activityForm.name,
      type: activityForm.type,
      description: activityForm.description,
      startTime: activityForm.startTime,
      endTime: activityForm.endTime,
      discountRule: buildDiscountRule()
    }

    await saveActivity(submitData, isEditMode.value)

    ElMessage.success(isEditMode.value ? '更新成功' : '创建成功')
    formDialogVisible.value = false
    await fetchActivities()
  } catch (error) {
    if (error !== false && error !== 'validate') {
      console.error('保存失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    submitLoading.value = false
  }
}

watch(() => activityForm.type, () => {
  activityForm.discountRate = null
  activityForm.maxDiscount = null
  activityForm.minAmount = null
  activityForm.reduceAmount = null
  activityForm.prizes = ''
})

onMounted(() => {
  fetchActivities()
})
</script>

<style scoped>
.activity-list-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: 100vh;
}
.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.header-bar h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
}
.filter-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  background: white;
  padding: 16px 20px;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}
.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
.detail-content {
  padding: 8px;
}
.detail-content pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  background: #f5f7fa;
  padding: 8px;
  border-radius: 4px;
  margin: 0;
}
</style>
