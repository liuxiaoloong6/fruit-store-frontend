<template>
  <div class="merchant-orders">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>订单管理</h2>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/merchant/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>订单管理</el-breadcrumb-item>
        </el-breadcrumb>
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
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('')">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total || 0 }}</div>
              <div class="stat-title">全部订单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('PENDING_PAYMENT')">
          <div class="stat-item">
            <div class="stat-icon pending-pay">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingPayment || 0 }}</div>
              <div class="stat-title">待付款</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('PENDING_SHIPMENT')">
          <div class="stat-item">
            <div class="stat-icon pending-ship">
              <el-icon><Van /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingShipment || 0 }}</div>
              <div class="stat-title">待发货</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('SHIPPED')">
          <div class="stat-item">
            <div class="stat-icon shipped">
              <el-icon><Truck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.shipped || 0 }}</div>
              <div class="stat-title">已发货</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="订单号">
          <el-input
            v-model="searchForm.orderNo"
            placeholder="请输入订单号"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="客户姓名">
          <el-input
            v-model="searchForm.buyerName"
            placeholder="请输入客户姓名"
            clearable
            style="width: 150px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="待付款" value="PENDING_PAYMENT" />
            <el-option label="待发货" value="PENDING_SHIPMENT" />
            <el-option label="已发货" value="SHIPPED" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="已取消" value="CANCELLED" />
            <el-option label="已退款" value="REFUNDED" />
          </el-select>
        </el-form-item>

        <el-form-item label="下单时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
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

    <!-- 订单列表 -->
    <el-card class="table-card" shadow="hover">
      <el-table
        :data="orderList"
        style="width: 100%"
        v-loading="loading"
        border
        stripe
        @row-click="handleRowClick"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />

        <el-table-column prop="orderNo" label="订单号" width="200">
          <template #default="scope">
            <span class="order-no">{{ scope.row.orderNo }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="buyerName" label="客户" width="120" />

        <el-table-column prop="productName" label="商品名称" min-width="180" show-overflow-tooltip />

        <el-table-column prop="quantity" label="数量" width="80" align="center" />

        <el-table-column prop="totalAmount" label="订单金额" width="120" align="center">
          <template #default="scope">
            <span class="amount">¥{{ formatMoney(scope.row.totalAmount) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="订单状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="下单时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" fixed="right" width="200" align="center">
          <template #default="scope">
            <el-button type="primary" link size="small" @click.stop="viewDetail(scope.row)">
              查看
            </el-button>

            <!-- 待发货 → 发货 -->
            <el-button
              v-if="scope.row.status === 'PENDING_SHIPMENT'"
              type="success"
              link
              size="small"
              @click.stop="shipOrder(scope.row)"
            >
              发货
            </el-button>

            <!-- 已发货 → 确认完成 -->
            <el-button
              v-if="scope.row.status === 'SHIPPED'"
              type="warning"
              link
              size="small"
              @click.stop="completeOrder(scope.row)"
            >
              确认完成
            </el-button>

            <!-- 待付款 → 取消 -->
            <el-button
              v-if="scope.row.status === 'PENDING_PAYMENT'"
              type="danger"
              link
              size="small"
              @click.stop="cancelOrder(scope.row)"
            >
              取消订单
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="订单详情"
      width="800px"
      class="order-dialog"
    >
      <div v-if="currentOrder" class="order-detail">
        <!-- 订单基本信息 -->
        <div class="detail-section">
          <h3>订单信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ currentOrder.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <el-tag :type="getStatusTag(currentOrder.status)">
                {{ getStatusText(currentOrder.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ formatDateTime(currentOrder.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="支付时间">{{ formatDateTime(currentOrder.payTime) || '-' }}</el-descriptions-item>
            <el-descriptions-item label="订单金额" :span="2">
              <span class="amount">¥{{ formatMoney(currentOrder.totalAmount) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 商品信息 - ⭐ 修复图片显示 -->
        <div class="detail-section">
          <h3>商品信息</h3>
          <el-table :data="[currentOrder]" border style="width: 100%">
            <el-table-column label="商品图片" width="80">
              <template #default>
                <el-image
                  v-if="currentOrder.productImage"
                  :src="getFullImageUrl(currentOrder.productImage)"
                  fit="cover"
                  style="width: 50px; height: 50px; border-radius: 8px;"
                  :preview-src-list="[getFullImageUrl(currentOrder.productImage)]"
                >
                  <template #error>
                    <div class="no-image">加载失败</div>
                  </template>
                </el-image>
                <div v-else class="no-image">无</div>
              </template>
            </el-table-column>
            <el-table-column prop="productName" label="商品名称" />
            <el-table-column prop="quantity" label="数量" width="80" align="center" />
            <el-table-column prop="unitPrice" label="单价" width="120" align="center">
              <template #default>
                ¥{{ formatMoney(currentOrder.unitPrice) }}
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120" align="center">
              <template #default>
                ¥{{ formatMoney(currentOrder.totalAmount) }}
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 收货信息 -->
        <div class="detail-section">
          <h3>收货信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="收货人">{{ currentOrder.receiverName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="联系电话">{{ currentOrder.receiverPhone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="收货地址" :span="2">{{ currentOrder.receiverAddress || '-' }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 备注信息 -->
        <div class="detail-section" v-if="currentOrder.remark">
          <h3>买家留言</h3>
          <div class="remark">{{ currentOrder.remark }}</div>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="currentOrder?.status === 'PENDING_SHIPMENT'"
          type="primary"
          @click="shipOrder(currentOrder)"
        >
          确认发货
        </el-button>
      </template>
    </el-dialog>

    <!-- 发货对话框 -->
    <el-dialog
      v-model="shipDialogVisible"
      title="确认发货"
      width="400px"
    >
      <div class="ship-confirm-content">
        <el-icon class="info-icon"><InfoFilled /></el-icon>
        <span>确定要将订单 "{{ shipOrderNo }}" 标记为已发货吗？</span>
      </div>
      <template #footer>
        <el-button @click="shipDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmShip" :loading="shipLoading">确认发货</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document, Clock, Van, Truck, Search, Refresh, InfoFilled
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const shipLoading = ref(false)
const orderList = ref([])
const currentOrder = ref(null)
const detailVisible = ref(false)
const shipDialogVisible = ref(false)
const shipOrderId = ref(null)
const shipOrderNo = ref('')

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 统计数据
const statistics = ref({
  total: 0,
  pendingPayment: 0,
  pendingShipment: 0,
  shipped: 0
})

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  buyerName: '',
  status: '',
  dateRange: []
})

// ==================== 辅助函数 ====================

// ⭐ 图片URL处理函数
const getFullImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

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

const getStatusTag = (status) => {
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
      buyerName: searchForm.buyerName || undefined,
      status: searchForm.status || undefined,
      startDate: searchForm.dateRange?.[0],
      endDate: searchForm.dateRange?.[1]
    }

    const response = await axios.get('/api/merchant/orders', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    if (response.data.code === 200) {
      const data = response.data.data
      orderList.value = data.list || []
      pagination.total = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取订单列表失败')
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
    const response = await axios.get('/api/merchant/orders/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 发货
const shipOrderAPI = async (orderId) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/orders/${orderId}/ship`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('发货成功')
      await refreshData()
      return true
    } else {
      ElMessage.error(response.data.message || '发货失败')
      return false
    }
  } catch (error) {
    console.error('发货失败:', error)
    ElMessage.error('发货失败')
    return false
  }
}

// 确认完成
const completeOrderAPI = async (orderId) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/orders/${orderId}/complete`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('确认完成成功')
      await refreshData()
      return true
    } else {
      ElMessage.error(response.data.message || '操作失败')
      return false
    }
  } catch (error) {
    console.error('确认完成失败:', error)
    ElMessage.error('操作失败')
    return false
  }
}

// 取消订单
const cancelOrderAPI = async (orderId) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/orders/${orderId}/cancel`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('订单已取消')
      await refreshData()
      return true
    } else {
      ElMessage.error(response.data.message || '取消失败')
      return false
    }
  } catch (error) {
    console.error('取消订单失败:', error)
    ElMessage.error('操作失败')
    return false
  }
}

// ==================== 事件处理 ====================

const handleSearch = () => {
  pagination.currentPage = 1
  fetchOrderList()
}

const resetSearch = () => {
  searchForm.orderNo = ''
  searchForm.buyerName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchOrderList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchOrderList()
}

const filterByStatus = (status) => {
  searchForm.status = status
  handleSearch()
}

const refreshData = async () => {
  await Promise.all([fetchOrderList(), fetchStatistics()])
}

const viewDetail = (row) => {
  currentOrder.value = row
  detailVisible.value = true
}

const handleRowClick = (row) => {
  viewDetail(row)
}

// 发货
const shipOrder = (row) => {
  shipOrderId.value = row.id
  shipOrderNo.value = row.orderNo
  shipDialogVisible.value = true
}

// 确认发货
const confirmShip = async () => {
  shipLoading.value = true
  try {
    const success = await shipOrderAPI(shipOrderId.value)
    if (success) {
      shipDialogVisible.value = false
      if (currentOrder.value?.id === shipOrderId.value) {
        detailVisible.value = false
      }
    }
  } finally {
    shipLoading.value = false
  }
}

// 确认完成
const completeOrder = (row) => {
  ElMessageBox.confirm(`确定要将订单 "${row.orderNo}" 标记为已完成吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    completeOrderAPI(row.id)
  }).catch(() => {
    console.log
  })
}

// 取消订单
const cancelOrder = (row) => {
  ElMessageBox.confirm(`确定要取消订单 "${row.orderNo}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    cancelOrderAPI(row.id)
  }).catch(() => {
    console.log
  })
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
})
</script>

<style scoped>
.merchant-orders {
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

.stat-icon.total { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.pending-pay { background-color: rgba(230, 162, 60, 0.15); color: #e6a23c; }
.stat-icon.pending-ship { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.shipped { background-color: rgba(103, 194, 58, 0.15); color: #67c23a; }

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

/* 表格卡片 */
.table-card {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 订单样式 */
.order-no {
  font-weight: 500;
  color: #409eff;
  cursor: pointer;
}

.amount {
  color: #f56c6c;
  font-weight: bold;
}

/* 订单详情对话框 */
.order-dialog .detail-section {
  margin-bottom: 24px;
}

.order-dialog .detail-section h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
  padding-left: 10px;
  border-left: 3px solid #409eff;
}

.order-dialog .remark {
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
  color: #666;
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

/* 发货确认对话框 */
.ship-confirm-content {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  padding: 20px 0;
}

.info-icon {
  font-size: 24px;
  color: #409eff;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-orders {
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
}
</style>
