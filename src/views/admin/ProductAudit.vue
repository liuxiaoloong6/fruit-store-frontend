<template>
  <div class="product-audit">
    <!-- 页面标题 - 突出显示待审核数量 -->
    <div class="page-header">
      <div class="header-content">
        <div class="title-section">
          <el-icon class="title-icon"><Checked /></el-icon>
          <h1>商品审核与管理</h1>
        </div>
        <div class="pending-count-box">
          <div class="pending-count-icon">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="pending-count-info">
            <div class="pending-count-label">待审核商品</div>
            <div class="pending-count-number">{{ pendingCount }}</div>
          </div>
          <div class="pending-count-tip">
            <el-tag type="warning" size="large">需要您的审核</el-tag>
          </div>
        </div>
        <p class="subtitle">管理所有商品，包括审核、上架、下架等操作</p>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="12" :sm="12" :md="6">
        <el-card class="stat-card total-card" shadow="hover" @click="filterByStatus(null)">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalCount || 0 }}</div>
              <div class="stat-label">全部商品</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card class="stat-card pending-card" shadow="hover" @click="filterByStatus('PENDING')">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingCount || 0 }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card class="stat-card approved-card" shadow="hover" @click="filterByStatus('APPROVED')">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Select /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.approvedCount || 0 }}</div>
              <div class="stat-label">审核通过</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6">
        <el-card class="stat-card active-card" shadow="hover" @click="filterByStatus('ACTIVE')">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Select /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.activeCount || 0 }}</div>
              <div class="stat-label">已上架</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="filterForm.productName"
            placeholder="请输入商品名称"
            clearable
            prefix-icon="Search"
            @keyup.enter="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select
            v-model="filterForm.categoryId"
            placeholder="请选择分类"
            clearable
            style="width: 180px"
          >
            <el-option label="浆果类" :value="1" />
            <el-option label="热带类" :value="2" />
            <el-option label="柑橘类" :value="3" />
            <el-option label="核果类" :value="4" />
            <el-option label="进口类" :value="5" />
            <el-option label="国产类" :value="6" />
            <el-option label="仁果类" :value="7" />
            <el-option label="瓜类" :value="8" />
          </el-select>
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input
            v-model="filterForm.merchantName"
            placeholder="请输入商家名称"
            clearable
            prefix-icon="User"
            @keyup.enter="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="商品状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="待审核" value="PENDING" />
            <el-option label="审核通过" value="APPROVED" />
            <el-option label="已上架" value="ACTIVE" />
            <el-option label="已下架" value="INACTIVE" />
            <el-option label="已售罄" value="SOLD_OUT" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 商品列表 -->
    <el-card class="product-list-card">
      <template #header>
        <div class="card-header">
          <span>商品列表</span>
          <div class="header-actions">
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button value="table">表格视图</el-radio-button>
              <el-radio-button value="card">卡片视图</el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <el-table
        v-if="viewMode === 'table'"
        :data="productList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @row-click="handleRowClick"
        :row-class-name="getRowClassName"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />

        <el-table-column prop="image" label="图片" width="80" align="center">
          <template #default="scope">
            <el-image
              v-if="scope.row.image"
              :src="getFullImageUrl(scope.row.image)"
              class="product-image"
              fit="cover"
              :preview-src-list="[getFullImageUrl(scope.row.image)]"
            >
              <template #error>
                <div class="image-placeholder-small">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div v-else class="image-placeholder-small">
              <el-icon><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="name" label="商品名称" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <div class="product-name">
              <span class="name-text">{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="100" align="center" />
        <el-table-column prop="merchantName" label="商家名称" width="150" show-overflow-tooltip />
        <el-table-column prop="price" label="价格" width="100" align="right">
          <template #default="scope">
            <span class="price">¥{{ scope.row.price?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="center" />
        <el-table-column prop="sales" label="销量" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="160" align="center">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right" align="center">
          <template #default="scope">
            <div class="action-buttons">
              <!-- 待审核：显示通过/拒绝 -->
              <template v-if="scope.row.status === 'PENDING'">
                <el-button
                  type="success"
                  size="small"
                  link
                  @click.stop="approveProduct(scope.row)"
                >
                  <el-icon><Select /></el-icon> 通过
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click.stop="rejectProduct(scope.row)"
                >
                  <el-icon><CloseBold /></el-icon> 拒绝
                </el-button>
              </template>

              <!-- 审核通过：显示上架 -->
              <template v-else-if="scope.row.status === 'APPROVED'">
                <el-button
                  type="success"
                  size="small"
                  link
                  @click.stop="updateProductStatus(scope.row, 'ACTIVE')"
                >
                  <el-icon><Upload /></el-icon> 上架
                </el-button>
              </template>

              <!-- 已上架：显示下架 -->
              <template v-else-if="scope.row.status === 'ACTIVE'">
                <el-button
                  type="warning"
                  size="small"
                  link
                  @click.stop="updateProductStatus(scope.row, 'INACTIVE')"
                >
                  <el-icon><Download /></el-icon> 下架
                </el-button>
              </template>

              <!-- 已下架/已售罄：显示上架 -->
              <template v-else-if="scope.row.status === 'INACTIVE' || scope.row.status === 'SOLD_OUT'">
                <el-button
                  type="success"
                  size="small"
                  link
                  @click.stop="updateProductStatus(scope.row, 'ACTIVE')"
                >
                  <el-icon><Upload /></el-icon> 上架
                </el-button>
              </template>

              <!-- 详情按钮（所有状态都显示） -->
              <el-button
                type="primary"
                size="small"
                link
                @click.stop="viewDetail(scope.row)"
              >
                <el-icon><View /></el-icon> 详情
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 卡片视图 -->
      <div v-else class="card-view" v-loading="loading">
        <el-row :gutter="20">
          <el-col v-for="product in productList" :key="product.id" :xs="24" :sm="12" :md="8" :lg="6">
            <el-card class="product-card" shadow="hover" @click="viewDetail(product)">
              <div class="product-card-image">
                <el-image
                  v-if="product.image"
                  :src="getFullImageUrl(product.image)"
                  fit="cover"
                  :preview-src-list="[getFullImageUrl(product.image)]"
                >
                  <template #error>
                    <div class="image-placeholder">
                      <el-icon><Picture /></el-icon>
                    </div>
                  </template>
                </el-image>
                <div v-else class="image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
                <el-tag :type="getStatusTag(product.status)" class="status-tag" size="small">
                  {{ getStatusText(product.status) }}
                </el-tag>
              </div>
              <div class="product-card-info">
                <h3 class="product-name-card">{{ product.name }}</h3>
                <p class="product-merchant">{{ product.merchantName }}</p>
                <div class="product-price-stock">
                  <span class="product-price">¥{{ product.price?.toFixed(2) }}</span>
                  <span class="product-stock">库存: {{ product.stock }}</span>
                </div>
                <div class="product-card-actions">
                  <!-- 待审核 -->
                  <template v-if="product.status === 'PENDING'">
                    <el-button type="success" size="small" @click.stop="approveProduct(product)">
                      通过
                    </el-button>
                    <el-button type="danger" size="small" @click.stop="rejectProduct(product)">
                      拒绝
                    </el-button>
                  </template>

                  <!-- 审核通过 -->
                  <template v-else-if="product.status === 'APPROVED'">
                    <el-button type="success" size="small" @click.stop="updateProductStatus(product, 'ACTIVE')">
                      上架
                    </el-button>
                  </template>

                  <!-- 已上架 -->
                  <template v-else-if="product.status === 'ACTIVE'">
                    <el-button type="warning" size="small" @click.stop="updateProductStatus(product, 'INACTIVE')">
                      下架
                    </el-button>
                  </template>

                  <!-- 已下架/已售罄 -->
                  <template v-else-if="product.status === 'INACTIVE' || product.status === 'SOLD_OUT'">
                    <el-button type="success" size="small" @click.stop="updateProductStatus(product, 'ACTIVE')">
                      上架
                    </el-button>
                  </template>

                  <el-button type="primary" size="small" @click.stop="viewDetail(product)">
                    详情
                  </el-button>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 分页 -->
      <el-pagination
        class="pagination"
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[12, 24, 48, 96]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 商品详情抽屉 -->
    <el-drawer
      v-model="detailDrawerVisible"
      :title="'商品详情 - ' + currentProduct?.name"
      size="50%"
      direction="rtl"
    >
      <div class="product-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品ID" :span="2">
            {{ currentProduct?.id }}
          </el-descriptions-item>
          <el-descriptions-item label="商品名称" :span="2">
            <span class="product-name-detail">{{ currentProduct?.name }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="商品分类">
            {{ currentProduct?.categoryName }}
          </el-descriptions-item>
          <el-descriptions-item label="商家名称">
            {{ currentProduct?.merchantName }}
          </el-descriptions-item>
          <el-descriptions-item label="商家账号">
            {{ currentProduct?.merchantUsername }}
          </el-descriptions-item>
          <el-descriptions-item label="商品价格">
            <span class="price-detail">¥{{ currentProduct?.price?.toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="库存数量">
            <el-tag :type="currentProduct?.stock > 0 ? 'success' : 'danger'">
              {{ currentProduct?.stock || 0 }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="已售数量">
            {{ currentProduct?.sales || 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="商品状态">
            <el-tag :type="getStatusTag(currentProduct?.status)">
              {{ getStatusText(currentProduct?.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">
            {{ formatDateTime(currentProduct?.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间" :span="2" v-if="currentProduct?.updateTime">
            {{ formatDateTime(currentProduct?.updateTime) }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>商品图片</el-divider>
        <div class="product-images">
          <el-image
            v-if="currentProduct?.image"
            :src="getFullImageUrl(currentProduct.image)"
            class="detail-image"
            fit="contain"
            :preview-src-list="[getFullImageUrl(currentProduct.image)]"
          />
          <div v-else class="no-image-detail">
            <el-icon><Picture /></el-icon>
            <span>暂无图片</span>
          </div>
        </div>

        <el-divider>商品描述</el-divider>
        <div class="product-description-detail">
          {{ currentProduct?.description || '暂无商品描述' }}
        </div>
      </div>
    </el-drawer>

    <!-- 审核对话框 -->
    <el-dialog
      v-model="auditDialogVisible"
      :title="auditType === 'approve' ? '商品审核通过' : '商品审核拒绝'"
      width="500px"
      class="audit-dialog"
    >
      <div class="audit-content">
        <div class="product-info">
          <el-avatar :size="60" class="product-avatar">
            <el-image v-if="currentProduct?.image" :src="getFullImageUrl(currentProduct.image)" fit="cover" />
            <el-icon v-else><Goods /></el-icon>
          </el-avatar>
          <div class="product-info-text">
            <h3>{{ currentProduct?.name }}</h3>
            <p>商家：{{ currentProduct?.merchantName }}</p>
            <p>价格：¥{{ currentProduct?.price?.toFixed(2) }}</p>
          </div>
        </div>

        <el-divider />

        <el-form :model="auditForm" label-width="100px">
          <el-form-item label="审核备注" required v-if="auditType === 'reject'">
            <el-input
              v-model="auditForm.remark"
              type="textarea"
              :rows="4"
              placeholder="请填写拒绝原因（必填）"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="审核备注" v-else>
            <el-input
              v-model="auditForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入审核备注（选填）"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>
        </el-form>

        <div class="audit-tips" v-if="auditType === 'approve'">
          <el-alert
            title="审核通过后，商品状态将变为「审核通过」，您可以手动上架"
            type="success"
            :closable="false"
            show-icon
          />
        </div>
        <div class="audit-tips" v-else>
          <el-alert
            title="拒绝后，商品将不会在列表中显示"
            type="warning"
            :closable="false"
            show-icon
          />
        </div>
      </div>

      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitAudit"
          :loading="auditLoading"
          :class="auditType === 'approve' ? 'approve-btn' : 'reject-btn'"
        >
          {{ auditType === 'approve' ? '确认通过' : '确认拒绝' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog
      v-model="statusDialogVisible"
      :title="'更新商品状态'"
      width="400px"
    >
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="商品名称">
          <span>{{ currentProduct?.name }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTag(currentProduct?.status)">
            {{ getStatusText(currentProduct?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="目标状态">
          <el-select v-model="statusForm.targetStatus" placeholder="请选择目标状态">
            <el-option label="上架" value="ACTIVE" v-if="currentProduct?.status !== 'ACTIVE'" />
            <el-option label="下架" value="INACTIVE" v-if="currentProduct?.status !== 'INACTIVE'" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="statusForm.remark" type="textarea" rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStatusUpdate" :loading="statusLoading">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Checked, Timer, Goods,
  Search, Refresh, Picture, Select, CloseBold, View,
  Upload, Download
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const auditLoading = ref(false)
const statusLoading = ref(false)
const productList = ref([])
const currentProduct = ref(null)
const auditDialogVisible = ref(false)
const statusDialogVisible = ref(false)
const detailDrawerVisible = ref(false)
const auditType = ref('approve')
const viewMode = ref('table')

// 统计数据
const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  approvedCount: 0,
  activeCount: 0,
  inactiveCount: 0
})

// 计算属性
const pendingCount = computed(() => statistics.value.pendingCount || 0)

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 12,
  total: 0
})

// 筛选表单
const filterForm = reactive({
  productName: '',
  categoryId: null,
  merchantName: '',
  status: null
})

// 审核表单
const auditForm = reactive({
  remark: ''
})

// 状态更新表单
const statusForm = reactive({
  targetStatus: '',
  remark: ''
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

const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  if (typeof date === 'string') {
    return date
  }
  return date
}

// ⭐ 完整的状态映射
const getStatusText = (status) => {
  const map = {
    'PENDING': '待审核',
    'APPROVED': '审核通过',
    'ACTIVE': '已上架',
    'INACTIVE': '已下架',
    'SOLD_OUT': '已售罄'
  }
  return map[status] || status
}

const getStatusTag = (status) => {
  const map = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'ACTIVE': 'success',
    'INACTIVE': 'info',
    'SOLD_OUT': 'danger'
  }
  return map[status] || 'info'
}

const getRowClassName = ({ row }) => {
  if (row.status === 'PENDING') {
    return 'pending-row'
  }
  return ''
}

const filterByStatus = (status) => {
  filterForm.status = status
  pagination.currentPage = 1
  fetchProductList()
}

// ==================== API 请求 ====================
// 获取商品列表
const fetchProductList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      productName: filterForm.productName || undefined,
      categoryId: filterForm.categoryId,
      merchantName: filterForm.merchantName || undefined,
      status: filterForm.status || undefined
    }

    const response = await axios.get('/api/admin/products', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    if (response.data.code === 200) {
      const data = response.data.data
      productList.value = data.list || []
      pagination.total = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取商品列表失败')
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/products/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 提交审核
const submitAudit = async () => {
  if (auditType.value === 'reject' && (!auditForm.remark || auditForm.remark.trim() === '')) {
    ElMessage.warning('拒绝时必须填写拒绝原因')
    return
  }

  auditLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const auditData = {
      productId: currentProduct.value.id,
      status: auditType.value === 'approve' ? 'APPROVED' : 'REJECTED',
      remark: auditForm.remark
    }

    const response = await axios.post('/api/admin/products/audit', auditData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      const message = auditType.value === 'approve' ? '审核通过' : '已拒绝'
      ElMessage.success(`商品${message}成功`)

      auditDialogVisible.value = false
      auditForm.remark = ''

      await fetchStatistics()
      await fetchProductList()
    } else {
      ElMessage.error(response.data.message || '审核失败')
    }
  } catch (error) {
    console.error('审核失败:', error)
    ElMessage.error(error.response?.data?.message || '审核失败')
  } finally {
    auditLoading.value = false
  }
}

// 更新商品状态
const submitStatusUpdate = async () => {
  if (!statusForm.targetStatus) {
    ElMessage.warning('请选择目标状态')
    return
  }

  statusLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/admin/products/${currentProduct.value.id}/status`, {
      status: statusForm.targetStatus,
      remark: statusForm.remark
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('状态更新成功')
      statusDialogVisible.value = false
      statusForm.targetStatus = ''
      statusForm.remark = ''
      await fetchStatistics()
      await fetchProductList()
    } else {
      ElMessage.error(response.data.message || '状态更新失败')
    }
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error(error.response?.data?.message || '状态更新失败')
  } finally {
    statusLoading.value = false
  }
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  pagination.currentPage = 1
  fetchProductList()
}

const resetSearch = () => {
  filterForm.productName = ''
  filterForm.categoryId = null
  filterForm.merchantName = ''
  filterForm.status = null
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchProductList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchProductList()
}

const handleRowClick = (row) => {
  viewDetail(row)
}

// 通过审核
const approveProduct = (row) => {
  currentProduct.value = row
  auditType.value = 'approve'
  auditForm.remark = ''
  auditDialogVisible.value = true
}

// 拒绝审核
const rejectProduct = (row) => {
  currentProduct.value = row
  auditType.value = 'reject'
  auditForm.remark = ''
  auditDialogVisible.value = true
}

// 更新商品状态（上架/下架）
const updateProductStatus = (row, status) => {
  currentProduct.value = row
  statusForm.targetStatus = status
  statusForm.remark = ''
  statusDialogVisible.value = true
}

// 查看详情
const viewDetail = (row) => {
  currentProduct.value = row
  detailDrawerVisible.value = true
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
  fetchProductList()
})
</script>

<style scoped>
.product-audit {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 - 突出显示待审核数量 */
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 30px 40px;
  margin-bottom: 24px;
  color: white;
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.title-icon {
  font-size: 32px;
  font-weight: bold;
}

.title-section h1 {
  font-size: 28px;
  font-weight: 600;
  margin: 0;
}

.pending-count-box {
  display: flex;
  align-items: center;
  gap: 20px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 20px 30px;
  backdrop-filter: blur(10px);
}

.pending-count-icon {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}

.pending-count-info {
  flex: 1;
}

.pending-count-label {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 4px;
}

.pending-count-number {
  font-size: 48px;
  font-weight: bold;
  line-height: 1;
}

.pending-count-tip .el-tag {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.subtitle {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

/* 统计卡片 */
.stat-cards {
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.total-card .stat-icon {
  background: rgba(64, 158, 255, 0.15);
  color: #409eff;
}

.pending-card .stat-icon {
  background: rgba(230, 162, 60, 0.15);
  color: #e6a23c;
}

.active-card .stat-icon {
  background: rgba(103, 194, 58, 0.15);
  color: #67c23a;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

/* 筛选卡片 */
.filter-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
}

.filter-form .el-form-item {
  margin-bottom: 0;
}

/* 商品列表卡片 */
.product-list-card {
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-image {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
}

.image-placeholder-small {
  width: 50px;
  height: 50px;
  background: #f5f7fa;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 20px;
}

.product-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-text {
  font-weight: 500;
}

.price {
  color: #f56c6c;
  font-weight: 600;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 卡片视图 */
.card-view {
  padding: 10px 0;
}

.product-card {
  margin-bottom: 20px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s;
}

.product-card:hover {
  transform: translateY(-4px);
}

.product-card-image {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.product-card-image .el-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  color: #c0c4cc;
}

.status-tag {
  position: absolute;
  top: 12px;
  right: 12px;
}

.product-card-info {
  padding: 12px;
}

.product-name-card {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-merchant {
  font-size: 12px;
  color: #909399;
  margin: 0 0 8px 0;
}

.product-price-stock {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.product-price {
  color: #f56c6c;
  font-weight: 600;
  font-size: 18px;
}

.product-stock {
  font-size: 12px;
  color: #909399;
}

.product-card-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}

/* 表格行样式 */
:deep(.pending-row) {
  background-color: #fef9e6;
  cursor: pointer;
}

:deep(.pending-row:hover) {
  background-color: #fef0cf !important;
}

/* 商品详情抽屉 */
.product-detail {
  padding: 20px;
}

.product-name-detail {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.price-detail {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.product-images {
  text-align: center;
  padding: 20px;
}

.detail-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 8px;
}

.no-image-detail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px;
  background: #f5f7fa;
  border-radius: 8px;
  color: #909399;
  font-size: 14px;
}

.no-image-detail .el-icon {
  font-size: 48px;
}

.product-description-detail {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
}

/* 审核对话框 */
.audit-dialog .product-info {
  display: flex;
  gap: 20px;
  align-items: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 12px;
}

.product-avatar {
  width: 60px;
  height: 60px;
  background: white;
}

.product-avatar .el-image {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.product-info-text h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
}

.product-info-text p {
  margin: 4px 0;
  font-size: 14px;
  color: #909399;
}

.audit-tips {
  margin-top: 20px;
}

.approve-btn {
  background: #67c23a;
  border-color: #67c23a;
}

.approve-btn:hover {
  background: #85ce61;
  border-color: #85ce61;
}

.reject-btn {
  background: #f56c6c;
  border-color: #f56c6c;
}

.reject-btn:hover {
  background: #f78989;
  border-color: #f78989;
}

/* 响应式 */
@media (max-width: 768px) {
  .product-audit {
    padding: 12px;
  }

  .page-header {
    padding: 20px;
  }

  .title-section h1 {
    font-size: 20px;
  }

  .pending-count-number {
    font-size: 32px;
  }

  .pending-count-box {
    padding: 15px 20px;
  }

  .stat-value {
    font-size: 18px;
  }

  .filter-form {
    flex-direction: column;
  }

  .filter-form .el-form-item {
    width: 100%;
  }

  .filter-form .el-input,
  .filter-form .el-select {
    width: 100% !important;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .product-card-actions {
    flex-wrap: wrap;
  }
}
</style>
