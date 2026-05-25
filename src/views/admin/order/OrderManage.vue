<template>
  <div class="order-manage">
    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h1 class="page-title">订单管理</h1>
        <p class="page-desc">查看和管理所有订单</p>
      </div>
      <el-button type="primary" @click="exportOrders" :loading="exportLoading">
        <el-icon><Download /></el-icon> 导出数据
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div v-for="stat in statistics" :key="stat.label" class="stat-card" @click="handleStatClick(stat.status)">
        <div class="stat-value">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchForm.orderNo"
        placeholder="订单编号"
        clearable
        style="width: 180px"
        @clear="handleSearch"
      />
      <el-input
        v-model="searchForm.productName"
        placeholder="商品名称"
        clearable
        style="width: 180px"
        @clear="handleSearch"
      />
      <el-input
        v-model="searchForm.buyerName"
        placeholder="买家昵称"
        clearable
        style="width: 150px"
        @clear="handleSearch"
      />
      <el-select v-model="searchForm.status" placeholder="订单状态" clearable style="width: 130px" @change="handleSearch">
        <el-option label="待付款" value="PENDING_PAYMENT" />
        <el-option label="待发货" value="PENDING_SHIPMENT" />
        <el-option label="已发货" value="SHIPPED" />
        <el-option label="已完成" value="COMPLETED" />
        <el-option label="已取消" value="CANCELLED" />
        <el-option label="已退款" value="REFUNDED" />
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

    <!-- 订单列表 -->
    <div class="orders-table">
      <div class="table-header">
        <div class="table-title">
          <el-icon><List /></el-icon>
          <span>订单列表</span>
          <span class="total-count">共 {{ pagination.total }} 笔订单</span>
        </div>
        <div>
          <el-button size="small" @click="refreshList" :loading="loading">
            <el-icon><RefreshRight /></el-icon> 刷新
          </el-button>
          <el-button size="small" type="danger" plain @click="batchDelete" :disabled="!selectedRows.length" :loading="batchDeleting">
            <el-icon><Delete /></el-icon> 批量删除
          </el-button>
        </div>
      </div>

      <el-table
        :data="orderList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
        stripe
        row-key="id"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />

        <!-- 商品信息列 -->
        <el-table-column label="商品信息" width="280">
          <template #default="{ row }">
            <div class="product-cell">
              <el-image
                v-if="row.productImage"
                :src="getFullImageUrl(row.productImage)"
                class="product-img"
                fit="cover"
                :preview-src-list="[getFullImageUrl(row.productImage)]"
              >
                <template #error>
                  <div class="image-placeholder">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
              <div class="product-name">{{ row.productName }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- 商家名称列 -->
        <el-table-column prop="merchantName" label="商家名称" width="150" show-overflow-tooltip />

        <el-table-column prop="buyerName" label="买家" width="120">
          <template #default="{ row }">
            {{ row.buyerName || row.receiverName || '匿名用户' }}
          </template>
        </el-table-column>
        <el-table-column label="单价" width="100">
          <template #default="{ row }">¥{{ row.unitPrice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="80" align="center" />
        <el-table-column label="总金额" width="120">
          <template #default="{ row }">
            <span class="amount">¥{{ row.totalAmount?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="100">
          <template #default="{ row }">
            {{ getPaymentMethodText(row.paymentMethod) }}
          </template>
        </el-table-column>

        <!-- 状态列 -->
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="下单时间" width="160">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
            <el-button
              v-if="row.status === 'PENDING_PAYMENT'"
              link
              type="warning"
              @click="remindPayment(row)"
            >
              催付
            </el-button>
            <el-button
              v-if="row.status === 'PENDING_PAYMENT'"
              link
              type="danger"
              @click="cancelOrder(row)"
            >
              取消
            </el-button>
            <el-button
              link
              type="danger"
              @click="deleteSingleOrder(row)"
            >
              删除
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

    <!-- 订单详情弹窗 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="700px">
      <div v-if="currentOrder">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单编号">{{ currentOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getStatusType(currentOrder.status)">
              {{ getStatusText(currentOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ currentOrder.merchantName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ formatDateTime(currentOrder.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="支付时间">{{ formatDateTime(currentOrder.payTime) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ getPaymentMethodText(currentOrder.paymentMethod) }}</el-descriptions-item>
          <el-descriptions-item label="支付单号">{{ currentOrder.paymentNo || '-' }}</el-descriptions-item>
          <el-descriptions-item label="买家昵称">{{ currentOrder.buyerName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentOrder.receiverPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="收货地址" :span="2">{{ currentOrder.receiverAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="商品名称" :span="2">{{ currentOrder.productName }}</el-descriptions-item>
          <el-descriptions-item label="商品单价">¥{{ currentOrder.unitPrice?.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="购买数量">{{ currentOrder.quantity }}</el-descriptions-item>
          <el-descriptions-item label="订单总额" :span="2">
            <span class="amount">¥{{ currentOrder.totalAmount?.toFixed(2) }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <!-- 商品图片展示 -->
        <div v-if="currentOrder.productImage" class="detail-image-wrapper">
          <el-divider>商品图片</el-divider>
          <div class="detail-image">
            <el-image
              :src="getFullImageUrl(currentOrder.productImage)"
              fit="contain"
              :preview-src-list="[getFullImageUrl(currentOrder.productImage)]"
              style="width: 200px; height: 200px"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="currentOrder?.status === 'PENDING_PAYMENT'"
          type="warning"
          @click="remindPayment(currentOrder)"
        >
          催付提醒
        </el-button>
        <el-button
          v-if="currentOrder?.status === 'PENDING_PAYMENT'"
          type="danger"
          @click="cancelOrder(currentOrder)"
        >
          取消订单
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { Search, RefreshRight, Download, List, Delete, Picture } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()

// 默认图片
const defaultImage = 'https://via.placeholder.com/40x40?text=No+Image'

// 状态
const loading = ref(false)
const exportLoading = ref(false)
const batchDeleting = ref(false)
const orderList = ref([])
const selectedRows = ref([])
const currentOrder = ref(null)
const detailVisible = ref(false)

// 统计数据
const statistics = ref([
  { label: '总订单', value: 0, status: null },
  { label: '待付款', value: 0, status: 'PENDING_PAYMENT' },
  { label: '待发货', value: 0, status: 'PENDING_SHIPMENT' },
  { label: '已完成', value: 0, status: 'COMPLETED' },
  { label: '已退款', value: 0, status: 'REFUNDED' }
])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  productName: '',
  buyerName: '',
  status: null,
  dateRange: null
})

// ==================== 辅助函数 ====================

// 处理图片URL
const getFullImageUrl = (url) => {
  if (!url) return defaultImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// 状态文本映射
const getStatusType = (status) => {
  const map = {
    'PENDING_PAYMENT': 'warning',
    'PENDING_SHIPMENT': 'primary',
    'SHIPPED': 'info',
    'COMPLETED': 'success',
    'CANCELLED': 'danger',
    'REFUNDED': 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'PENDING_PAYMENT': '待付款',
    'PENDING_SHIPMENT': '待发货',
    'SHIPPED': '已发货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消',
    'REFUNDED': '已退款'
  }
  return map[status] || status
}

const getPaymentMethodText = (method) => {
  const map = { 'WECHAT': '微信支付', 'ALIPAY': '支付宝', 'BANK_CARD': '银行卡' }
  return map[method] || method || '-'
}

// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return '-'

  if (typeof date === 'string') {
    if (date.includes('T')) {
      return date.replace('T', ' ').substring(0, 19)
    }
    return date
  }

  if (Array.isArray(date) && date.length >= 3) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }

  return String(date)
}

// ==================== API 请求 ====================

// 获取订单列表
const fetchOrderList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      orderNo: searchForm.orderNo || undefined,
      productName: searchForm.productName || undefined,
      buyerName: searchForm.buyerName || undefined,
      status: searchForm.status || undefined,
      startTime: searchForm.dateRange?.[0] || undefined,
      endTime: searchForm.dateRange?.[1] || undefined
    }

    const response = await axios.get('/api/orders/admin/list', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    if (response.data.code === 200) {
      const data = response.data.data
      orderList.value = data.list || []
      pagination.total = data.total || 0
    }
  } catch (error) {
    console.error('获取订单列表失败:', error)
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/orders/admin/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const data = response.data.data
      statistics.value[0].value = data.total || 0
      statistics.value[1].value = data.pendingPayment || 0
      statistics.value[2].value = data.pendingShipment || 0
      statistics.value[3].value = data.completed || 0
      statistics.value[4].value = data.refunded || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 刷新列表
const refreshList = () => {
  fetchOrderList()
  fetchStatistics()
}

// ==================== 删除功能 ====================

// 批量删除
const batchDelete = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请选择要删除的订单')
    return
  }

  const deleteCount = selectedRows.value.length

  ElMessageBox.confirm(`确定要删除选中的 ${deleteCount} 个订单吗？删除后不可恢复！`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    batchDeleting.value = true

    try {
      const token = localStorage.getItem('token')
      const response = await axios.delete('/api/orders/admin/batch', {
        headers: { 'Authorization': `Bearer ${token}` },
        data: selectedRows.value
      })

      if (response.data.code === 200) {
        ElMessage.success(`成功删除 ${deleteCount} 个订单`)

        // 清空选中状态
        selectedRows.value = []

        // 如果当前页没有数据了，跳到上一页
        if (orderList.value.length === deleteCount && pagination.currentPage > 1) {
          pagination.currentPage--
        }

        // 刷新订单列表和统计数据
        await fetchOrderList()
        await fetchStatistics()
      } else {
        ElMessage.error(response.data.message || '删除失败')
      }
    } catch (error) {
      console.error('批量删除失败:', error)
      const errorMsg = error.response?.data?.message || '删除失败，请重试'
      ElMessage.error(errorMsg)
    } finally {
      batchDeleting.value = false
    }
  }).catch(() => {
    // 用户取消操作
    console.log('用户取消批量删除')
  })
}

// 单个删除
const deleteSingleOrder = (row) => {
  ElMessageBox.confirm(`确定要删除订单 "${row.orderNo}" 吗？删除后不可恢复！`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.delete('/api/orders/admin/batch', {
  headers: { 'Authorization': `Bearer ${token}` },
  data: [row.id]
})

      if (response.data.code === 200) {
        ElMessage.success('删除成功')

        // 如果当前页只有一条数据且不是第一页，跳到上一页
        if (orderList.value.length === 1 && pagination.currentPage > 1) {
          pagination.currentPage--
        }

        // 刷新订单列表和统计数据
        await fetchOrderList()
        await fetchStatistics()

        // 如果详情弹窗打开着，关闭它
        if (detailVisible.value && currentOrder.value?.id === row.id) {
          detailVisible.value = false
          currentOrder.value = null
        }
      } else {
        ElMessage.error(response.data.message || '删除失败')
      }
    } catch (error) {
      console.error('删除订单失败:', error)
      const errorMsg = error.response?.data?.message || '删除失败，请重试'
      ElMessage.error(errorMsg)
    }
  }).catch(() => {
    console.log('用户取消删除')
  })
}

// ==================== 其他操作 ====================

// 取消订单
const cancelOrder = (row) => {
  ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.put(`/api/orders/admin/${row.id}/cancel`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.data.code === 200) {
        ElMessage.success('订单已取消')
        await fetchOrderList()
        await fetchStatistics()
        if (detailVisible.value && currentOrder.value?.id === row.id) {
          currentOrder.value.status = 'CANCELLED'
        }
      } else {
        ElMessage.error(response.data.message || '取消失败')
      }
    } catch (error) {
      console.error('取消订单失败:', error)
      ElMessage.error('取消失败')
    }
  }).catch(() => {
    console.log('订单失败')
  })
}

// 催付提醒
const remindPayment = (row) => {
  ElMessageBox.confirm('确定要向买家发送催付提醒吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.post(`/api/orders/admin/${row.id}/remind`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.data.code === 200) {
        ElMessage.success('催付提醒已发送')
      } else {
        ElMessage.error(response.data.message || '发送失败')
      }
    } catch (error) {
      console.error('发送催付失败:', error)
      ElMessage.error('发送失败')
    }
  }).catch(() => {
    console.log('发送失败')
  })
}

// 导出订单
const exportOrders = async () => {
  exportLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/orders/export', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        orderNo: searchForm.orderNo,
        productName: searchForm.productName,
        buyerName: searchForm.buyerName,
        status: searchForm.status,
        startTime: searchForm.dateRange?.[0],
        endTime: searchForm.dateRange?.[1]
      },
      responseType: 'blob'
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `订单列表_${new Date().getTime()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

// ==================== 事件处理 ====================

const handleSearch = () => {
  pagination.currentPage = 1
  fetchOrderList()
}

const resetSearch = () => {
  Object.assign(searchForm, {
    orderNo: '', productName: '', buyerName: '', status: null, dateRange: null
  })
  handleSearch()
}

const handleStatClick = (status) => {
  searchForm.status = status
  handleSearch()
}

const handleSelectionChange = (val) => {
  selectedRows.value = val.map(v => v.id)
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchOrderList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchOrderList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const viewDetail = (row) => {
  currentOrder.value = row
  detailVisible.value = true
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

  fetchOrderList()
  fetchStatistics()
})
</script>

<style scoped>
.order-manage {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
  margin-top: 4px;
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
.orders-table {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #374151;
}

.total-count {
  font-size: 13px;
  color: #9ca3af;
  font-weight: normal;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-img {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f7fa;
}

.image-placeholder {
  width: 40px;
  height: 40px;
  background: #f5f7fa;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 20px;
}

.product-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

/* 详情弹窗图片样式 */
.detail-image-wrapper {
  margin-top: 16px;
}

.detail-image {
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

/* 响应式 */
@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1000px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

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
