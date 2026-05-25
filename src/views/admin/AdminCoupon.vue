<template>
  <div class="admin-coupon">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>优惠券管理</h2>
        <p>审核商家提交的优惠券，管理平台所有优惠券</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          创建优惠券
        </el-button>
      </div>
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

    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索优惠券名称或商家名称"
        clearable
        style="width: 300px"
        @clear="handleSearch"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
    </div>

    <!-- 优惠券列表 -->
    <div v-if="loading" class="loading-state">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>正在加载...</span>
    </div>

    <div v-else-if="couponList.length > 0" class="coupon-list">
      <div v-for="coupon in couponList" :key="coupon.id" class="coupon-card">
        <!-- 优惠券左侧 -->
        <div class="coupon-left">
          <div class="coupon-amount">
            <template v-if="coupon.couponType === 'DISCOUNT'">
              <span class="amount-value">{{ coupon.discountValue }}</span>
              <span class="amount-unit">折</span>
            </template>
            <template v-else>
              <span class="amount-symbol">¥</span>
              <span class="amount-value">{{ coupon.reduceAmount }}</span>
            </template>
          </div>
          <div class="coupon-condition">
            <template v-if="coupon.couponType === 'DISCOUNT'">
              <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}元可用</span>
              <span v-else>无门槛</span>
            </template>
            <template v-else>
              <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}减{{ coupon.reduceAmount }}</span>
              <span v-else>减{{ coupon.reduceAmount }}元</span>
            </template>
          </div>
        </div>

        <!-- 优惠券右侧 -->
        <div class="coupon-right">
          <div class="coupon-name">{{ coupon.couponName }}</div>
          <div class="coupon-merchant">
            <el-icon><Shop /></el-icon>
            {{ coupon.merchantName || '平台' }}
          </div>
          <div class="coupon-time">
            <el-icon><Clock /></el-icon>
            {{ formatDate(coupon.startTime) }} 至 {{ formatDate(coupon.endTime) }}
          </div>
          <div class="coupon-stats">
            <span>发放：{{ coupon.receivedQuantity || 0 }} / {{ coupon.totalQuantity }}</span>
            <span>使用：{{ coupon.usedQuantity || 0 }}</span>
          </div>
          <div class="coupon-scope">
            <el-tag :type="coupon.applicableScope === 'ALL' ? 'success' : 'primary'" size="small">
              {{ coupon.applicableScope === 'ALL' ? '全店通用' : '指定商品' }}
            </el-tag>
          </div>
        </div>

        <!-- 优惠券状态 -->
        <div class="coupon-status">
          <el-tag v-if="coupon.status === 'PENDING'" type="warning" size="large">待审核</el-tag>
          <el-tag v-else-if="coupon.status === 'ACTIVE'" type="success" size="large">已生效</el-tag>
          <el-tag v-else-if="coupon.status === 'REJECTED'" type="danger" size="large">已拒绝</el-tag>
          <el-tag v-else-if="coupon.status === 'INACTIVE'" type="info" size="large">已禁用</el-tag>
        </div>

        <!-- 操作按钮 -->
        <div class="coupon-actions">
          <!-- 待审核状态：显示通过/拒绝 -->
          <template v-if="coupon.status === 'PENDING'">
            <el-button type="success" size="small" @click="auditCoupon(coupon.id, 'APPROVED')">
              通过
            </el-button>
            <el-button type="danger" size="small" @click="showRejectDialog(coupon.id)">
              拒绝
            </el-button>
          </template>

          <!-- 已生效状态：显示禁用/详情 -->
          <template v-else-if="coupon.status === 'ACTIVE'">
            <el-button type="warning" size="small" @click="disableCoupon(coupon)">
              禁用
            </el-button>
            <el-button type="primary" size="small" @click="viewDetail(coupon)">
              详情
            </el-button>
          </template>

          <!-- 已禁用状态：显示启用/详情 -->
          <template v-else-if="coupon.status === 'INACTIVE'">
            <el-button type="success" size="small" @click="enableCoupon(coupon)">
              启用
            </el-button>
            <el-button type="primary" size="small" @click="viewDetail(coupon)">
              详情
            </el-button>
          </template>

          <!-- 已拒绝状态：只显示详情 -->
          <template v-else>
            <el-button type="primary" size="small" @click="viewDetail(coupon)">
              详情
            </el-button>
          </template>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <el-icon><Ticket /></el-icon>
      <p>暂无优惠券数据</p>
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

    <!-- 创建优惠券弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建优惠券"
      width="600px"
      @close="resetForm"
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="优惠券名称" prop="couponName">
          <el-input v-model="formData.couponName" placeholder="请输入优惠券名称" maxlength="50" />
        </el-form-item>

        <el-form-item label="优惠券类型" prop="couponType">
          <el-radio-group v-model="formData.couponType">
            <el-radio value="REDUCTION">满减券</el-radio>
            <el-radio value="DISCOUNT">折扣券</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="优惠金额" prop="reduceAmount" v-if="formData.couponType === 'REDUCTION'">
          <el-input-number v-model="formData.reduceAmount" :min="1" :max="999" />
          <span class="form-tip">元</span>
        </el-form-item>

        <el-form-item label="折扣" prop="discountValue" v-if="formData.couponType === 'DISCOUNT'">
          <el-input-number v-model="formData.discountValue" :min="1" :max="99" />
          <span class="form-tip">折</span>
        </el-form-item>

        <el-form-item label="使用门槛" prop="minAmount">
          <el-input-number v-model="formData.minAmount" :min="0" :max="9999" />
          <span class="form-tip">元（0表示无门槛）</span>
        </el-form-item>

        <el-form-item label="适用商品" prop="applicableScope">
          <el-radio-group v-model="formData.applicableScope">
            <el-radio value="ALL">全店通用</el-radio>
          </el-radio-group>
          <div class="form-tip">管理员创建的平台优惠券默认为全店通用</div>
        </el-form-item>

        <el-form-item label="发放数量" prop="totalQuantity">
          <el-input-number v-model="formData.totalQuantity" :min="1" :max="99999" />
          <span class="form-tip">张</span>
        </el-form-item>

        <el-form-item label="每人限领" prop="userLimit">
          <el-input-number v-model="formData.userLimit" :min="1" :max="10" />
          <span class="form-tip">张</span>
        </el-form-item>

        <el-form-item label="有效期" prop="validityType">
          <el-radio-group v-model="validityType">
            <el-radio value="fixed">固定时间段</el-radio>
            <el-radio value="days">领取后N天内有效</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="开始时间" v-if="validityType === 'fixed'" prop="startTime">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="选择开始时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="结束时间" v-if="validityType === 'fixed'" prop="endTime">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="选择结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="有效天数" v-if="validityType === 'days'" prop="validDays">
          <el-input-number v-model="formData.validDays" :min="1" :max="365" />
          <span class="form-tip">天</span>
        </el-form-item>

        <el-form-item label="优惠券描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="2"
            placeholder="选填，描述优惠券使用规则"
            maxlength="200"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCoupon" :loading="submitting">创建</el-button>
      </template>
    </el-dialog>

    <!-- 拒绝弹窗 -->
    <el-dialog v-model="rejectDialogVisible" title="拒绝原因" width="450px">
      <el-input
        v-model="rejectReason"
        type="textarea"
        :rows="4"
        placeholder="请输入拒绝原因"
        maxlength="200"
      />
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReject" :loading="rejectLoading">
          确认拒绝
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="优惠券详情" width="550px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="优惠券名称">{{ currentCoupon?.couponName }}</el-descriptions-item>
        <el-descriptions-item label="商家名称">{{ currentCoupon?.merchantName || '平台' }}</el-descriptions-item>
        <el-descriptions-item label="优惠类型">
          {{ currentCoupon?.couponType === 'DISCOUNT' ? '折扣券' : '满减券' }}
        </el-descriptions-item>
        <el-descriptions-item label="优惠内容">
          <span v-if="currentCoupon?.couponType === 'DISCOUNT'">
            {{ currentCoupon?.discountValue }}折
          </span>
          <span v-else>
            满{{ currentCoupon?.minAmount }}减{{ currentCoupon?.reduceAmount }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="使用门槛">
          <span v-if="currentCoupon?.minAmount > 0">满{{ currentCoupon?.minAmount }}元可用</span>
          <span v-else>无门槛</span>
        </el-descriptions-item>
        <el-descriptions-item label="适用商品">
          <span v-if="currentCoupon?.applicableScope === 'ALL'">全店通用</span>
          <span v-else>指定商品</span>
        </el-descriptions-item>
        <el-descriptions-item label="发放数量">{{ currentCoupon?.totalQuantity }}张</el-descriptions-item>
        <el-descriptions-item label="已领取">{{ currentCoupon?.receivedQuantity || 0 }}张</el-descriptions-item>
        <el-descriptions-item label="已使用">{{ currentCoupon?.usedQuantity || 0 }}张</el-descriptions-item>
        <el-descriptions-item label="每人限领">{{ currentCoupon?.userLimit }}张</el-descriptions-item>
        <el-descriptions-item label="有效期">
          {{ formatDate(currentCoupon?.startTime) }} 至 {{ formatDate(currentCoupon?.endTime) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentCoupon?.status)" size="small">
            {{ getStatusText(currentCoupon?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="拒绝原因" v-if="currentCoupon?.rejectReason">
          {{ currentCoupon?.rejectReason }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Shop, Clock, Ticket, Loading, Plus } from '@element-plus/icons-vue'
import axios from 'axios'

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const rejectLoading = ref(false)
const rejectDialogVisible = ref(false)
const detailVisible = ref(false)
const createDialogVisible = ref(false)
const currentCoupon = ref(null)

const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const currentStatus = ref('PENDING')
const searchKeyword = ref('')
const couponList = ref([])

const rejectCouponId = ref(null)
const rejectReason = ref('')

const formRef = ref(null)
const validityType = ref('fixed')

const formData = reactive({
  couponName: '',
  couponType: 'REDUCTION',
  discountValue: 8,
  reduceAmount: 10,
  minAmount: 0,
  applicableScope: 'ALL',
  productIds: [],
  totalQuantity: 100,
  userLimit: 1,
  startTime: '',
  endTime: '',
  validDays: 30,
  description: ''
})

const formRules = {
  couponName: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在2到50个字符之间', trigger: 'blur' }
  ],
  totalQuantity: [
    { required: true, message: '请输入发放数量', trigger: 'blur' }
  ],
  userLimit: [
    { required: true, message: '请输入每人限领数量', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  validDays: [
    { required: true, message: '请输入有效天数', trigger: 'blur' }
  ]
}

const statusTabs = [
  { label: '待审核', value: 'PENDING' },
  { label: '已生效', value: 'ACTIVE' },
  { label: '已拒绝', value: 'REJECTED' },
  { label: '已禁用', value: 'INACTIVE' }
]

const statusCounts = ref({
  PENDING: 0,
  ACTIVE: 0,
  REJECTED: 0,
  INACTIVE: 0
})

// ==================== 辅助方法 ====================
const formatDate = (date) => {
  if (!date) return '-'
  if (typeof date === 'string') {
    return date.split(' ')[0]
  }
  return date
}

const getStatusText = (status) => {
  const map = {
    'PENDING': '待审核',
    'ACTIVE': '已生效',
    'REJECTED': '已拒绝',
    'INACTIVE': '已禁用'
  }
  return map[status] || status
}

const getStatusTagType = (status) => {
  const map = {
    'PENDING': 'warning',
    'ACTIVE': 'success',
    'REJECTED': 'danger',
    'INACTIVE': 'info'
  }
  return map[status] || 'info'
}

const getStatusCount = (status) => {
  return statusCounts.value[status] || 0
}

const resetForm = () => {
  formData.couponName = ''
  formData.couponType = 'REDUCTION'
  formData.discountValue = 8
  formData.reduceAmount = 10
  formData.minAmount = 0
  formData.applicableScope = 'ALL'
  formData.productIds = []
  formData.totalQuantity = 100
  formData.userLimit = 1
  formData.startTime = ''
  formData.endTime = ''
  formData.validDays = 30
  formData.description = ''
  validityType.value = 'fixed'
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// ==================== API 请求 ====================
// 获取优惠券列表
const getCouponList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      status: currentStatus.value,
      keyword: searchKeyword.value || undefined
    }
    const response = await axios.get('/api/admin/coupon/list', {
      params,
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const data = response.data.data
      couponList.value = data.list || []
      total.value = data.total || 0
      console.log('优惠券列表:', couponList.value)
    }
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    ElMessage.error('获取优惠券列表失败')
  } finally {
    loading.value = false
  }
}

// 获取优惠券统计
const getCouponStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/coupon/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const stats = response.data.data
      statusCounts.value = {
        PENDING: stats.merchantPending || 0,
        ACTIVE: (stats.platformActive || 0) + (stats.merchantActive || 0),
        REJECTED: stats.merchantRejected || 0,
        INACTIVE: (stats.platformInactive || 0) + (stats.merchantInactive || 0)
      }
    }
  } catch (error) {
    console.error('获取优惠券统计失败:', error)
  }
}

// 创建优惠券
const createCoupon = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const token = localStorage.getItem('token')
      const submitData = {
        couponName: formData.couponName,
        couponType: formData.couponType,
        discountValue: formData.couponType === 'DISCOUNT' ? formData.discountValue : null,
        reduceAmount: formData.couponType === 'REDUCTION' ? formData.reduceAmount : null,
        minAmount: formData.minAmount,
        applicableScope: 'ALL',
        productIds: [],
        totalQuantity: formData.totalQuantity,
        userLimit: formData.userLimit,
        validityType: validityType.value,
        startTime: validityType.value === 'fixed' ? formData.startTime : null,
        endTime: validityType.value === 'fixed' ? formData.endTime : null,
        validDays: validityType.value === 'days' ? formData.validDays : null,
        description: formData.description
      }

      const response = await axios.post('/api/admin/coupon/create', submitData, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.data.code === 200) {
        ElMessage.success('优惠券创建成功')
        createDialogVisible.value = false
        resetForm()
        getCouponList()
        getCouponStatistics()
      } else {
        ElMessage.error(response.data.message || '创建失败')
      }
    } catch (error) {
      console.error('创建失败:', error)
      ElMessage.error(error.response?.data?.message || '创建失败')
    } finally {
      submitting.value = false
    }
  })
}

// 审核通过
const auditApprove = async (couponId) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/admin/coupon/audit', {
      couponId: couponId,
      status: 'ACTIVE'
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      ElMessage.success('审核通过')
      getCouponList()
      getCouponStatistics()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('审核失败:', error)
    ElMessage.error(error.response?.data?.message || '审核失败')
  }
}

// 审核拒绝
const auditReject = async (couponId, reason) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/admin/coupon/audit', {
      couponId: couponId,
      status: 'REJECTED',
      rejectReason: reason
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      ElMessage.success('已拒绝')
      rejectDialogVisible.value = false
      rejectReason.value = ''
      getCouponList()
      getCouponStatistics()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('拒绝失败:', error)
    ElMessage.error(error.response?.data?.message || '拒绝失败')
  }
}

// 禁用优惠券 - 接收整个 coupon 对象
const disableCoupon = async (coupon) => {
  try {
    console.log('禁用优惠券:', coupon)

    if (!coupon || !coupon.id) {
      ElMessage.error('优惠券信息错误，请刷新页面重试')
      return
    }

    await ElMessageBox.confirm('确定要禁用该优惠券吗？禁用后用户将无法领取', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    let response

    if (coupon.couponSource === 'PLATFORM') {
      response = await axios.put(`/api/admin/coupon/platform/${coupon.id}/disable`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    } else {
      response = await axios.put(`/api/admin/coupon/merchant/${coupon.id}/disable`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    }

    if (response.data.code === 200) {
      ElMessage.success('禁用成功')
      getCouponList()
      getCouponStatistics()
    } else {
      ElMessage.error(response.data.message || '禁用失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('禁用失败:', error)
      ElMessage.error(error.response?.data?.message || '禁用失败')
    }
  }
}

// 启用优惠券 - 接收整个 coupon 对象
const enableCoupon = async (coupon) => {
  try {
    console.log('启用优惠券:', coupon)

    if (!coupon || !coupon.id) {
      ElMessage.error('优惠券信息错误，请刷新页面重试')
      return
    }

    await ElMessageBox.confirm('确定要启用该优惠券吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    let response

    if (coupon.couponSource === 'PLATFORM') {
      response = await axios.put(`/api/admin/coupon/platform/${coupon.id}/enable`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    } else {
      response = await axios.put(`/api/admin/coupon/merchant/${coupon.id}/enable`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    }

    if (response.data.code === 200) {
      ElMessage.success('启用成功')
      getCouponList()
      getCouponStatistics()
    } else {
      ElMessage.error(response.data.message || '启用失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('启用失败:', error)
      ElMessage.error(error.response?.data?.message || '启用失败')
    }
  }
}

// ⭐ 获取优惠券详情 - 根据来源调用不同接口
const getCouponDetail = async (coupon) => {
  try {
    const token = localStorage.getItem('token')
    let url

    if (coupon.couponSource === 'PLATFORM') {
      url = `/api/admin/coupon/platform/${coupon.id}`
    } else {
      url = `/api/admin/coupon/merchant/${coupon.id}`
    }

    const response = await axios.get(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      currentCoupon.value = response.data.data
      detailVisible.value = true
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

// ==================== 事件处理 ====================
const changeStatus = (status) => {
  currentStatus.value = status
  pageNum.value = 1
  getCouponList()
}

const handleSearch = () => {
  pageNum.value = 1
  getCouponList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getCouponList()
}

const handlePageChange = (val) => {
  pageNum.value = val
  getCouponList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const openCreateDialog = () => {
  resetForm()
  createDialogVisible.value = true
}

const submitCoupon = () => {
  createCoupon()
}

const auditCoupon = (couponId, action) => {
  if (action === 'APPROVED') {
    ElMessageBox.confirm('确认通过该优惠券审核吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      auditApprove(couponId)
    }).catch(() => {
      console.log
    })
  }
}

const showRejectDialog = (couponId) => {
  rejectCouponId.value = couponId
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const submitReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  rejectLoading.value = true
  try {
    await auditReject(rejectCouponId.value, rejectReason.value)
  } finally {
    rejectLoading.value = false
  }
}

// ⭐ 查看详情 - 传递整个 coupon 对象
const viewDetail = (coupon) => {
  getCouponDetail(coupon)
}

// ==================== 生命周期 ====================
onMounted(() => {
  getCouponList()
  getCouponStatistics()
})
</script>

<style scoped>
.admin-coupon {
  background: #f5f7fa;
  min-height: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 24px;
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
  background: #fff;
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12px 0;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
}

.tab-item:hover {
  background: #f5f7fa;
  color: #409EFF;
}

.tab-item.active {
  background: #409EFF;
  color: #fff;
}

.tab-count {
  margin-left: 6px;
  padding: 0 6px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  font-size: 12px;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

/* 优惠券列表 */
.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.coupon-card {
  background: #fff;
  border-radius: 16px;
  display: flex;
  align-items: center;
  padding: 20px;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.coupon-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.coupon-left {
  width: 140px;
  background: linear-gradient(135deg, #409EFF 0%, #66b1ff 100%);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  color: #fff;
}

.coupon-amount {
  display: flex;
  align-items: baseline;
  justify-content: center;
}

.amount-symbol {
  font-size: 20px;
  font-weight: bold;
}

.amount-value {
  font-size: 36px;
  font-weight: bold;
}

.amount-unit {
  font-size: 16px;
  margin-left: 4px;
}

.coupon-condition {
  font-size: 12px;
  opacity: 0.9;
  margin-top: 4px;
}

.coupon-right {
  flex: 1;
  padding: 0 20px;
}

.coupon-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.coupon-merchant {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.coupon-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.coupon-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.coupon-status {
  width: 90px;
  text-align: center;
}

.coupon-actions {
  display: flex;
  gap: 8px;
  margin-left: 16px;
}

.form-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #999;
}

/* 空状态 */
.empty-state,
.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

.empty-state .el-icon {
  font-size: 64px;
  color: #ccc;
  margin-bottom: 16px;
}

.empty-state p {
  color: #999;
  margin-bottom: 20px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 响应式 */
@media (max-width: 768px) {
  .coupon-card {
    flex-wrap: wrap;
  }

  .coupon-left {
    width: 100%;
    margin-bottom: 16px;
  }

  .coupon-status {
    width: auto;
    margin-top: 12px;
  }

  .coupon-actions {
    width: 100%;
    justify-content: flex-end;
    margin-top: 12px;
    margin-left: 0;
  }
}
</style>
