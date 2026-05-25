<template>
  <div class="recommend-product-manage">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>推荐商品管理</h2>
        <p>管理和配置推荐商品，控制商品在首页的推荐展示顺序</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openAddDialog" :icon="Plus">
          添加推荐商品
        </el-button>
        <el-button @click="refreshRecommend" :icon="RefreshRight">
          刷新推荐
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.recommendCount || 0 }}</div>
              <div class="stat-title">推荐商品数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon active">
              <el-icon><View /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalViews || 0 }}</div>
              <div class="stat-title">总曝光量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon click">
              <el-icon><Pointer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalClicks || 0 }}</div>
              <div class="stat-title">总点击量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon ctr">
              <el-icon><DataLine /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.avgCtr || '0' }}%</div>
              <div class="stat-title">平均点击率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="searchForm" class="filter-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入商品名称"
            clearable
            @keyup.enter="handleSearch"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="searchForm.categoryId" placeholder="请选择分类" clearable style="width: 150px">
            <el-option label="浆果类" :value="1" />
            <el-option label="热带类" :value="2" />
            <el-option label="柑橘类" :value="3" />
            <el-option label="核果类" :value="4" />
            <el-option label="进口水果" :value="5" />
            <el-option label="国产水果" :value="6" />
            <el-option label="仁果类" :value="7" />
            <el-option label="瓜类" :value="8" />
          </el-select>
        </el-form-item>
        <el-form-item label="推荐状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="推荐位置">
          <el-select v-model="searchForm.position" placeholder="请选择位置" clearable style="width: 140px">
            <el-option label="首页轮播" :value="1" />
            <el-option label="热门推荐" :value="2" />
            <el-option label="限时秒杀" :value="3" />
            <el-option label="新品首发" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 推荐商品列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>推荐商品列表</span>
          <div>
            <el-button
              type="success"
              size="small"
              @click="batchEnable"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              <el-icon><Check /></el-icon> 批量启用
            </el-button>
            <el-button
              type="warning"
              size="small"
              @click="batchDisable"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              <el-icon><Close /></el-icon> 批量禁用
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="batchDelete"
              :disabled="!selectedRows.length"
              :loading="batchDeleteLoading"
            >
              <el-icon><Delete /></el-icon> 批量删除
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="recommendList"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
        row-key="id"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="推荐ID" width="90" sortable />
        <el-table-column prop="productId" label="商品ID" width="90" sortable />

        <!-- ⭐ 修改1：商品图片列 - 使用 getFullImageUrl -->
        <el-table-column prop="productImage" label="商品图片" width="90">
          <template #default="scope">
            <el-image
              v-if="scope.row.image"
              :src="getFullImageUrl(scope.row.image)"
              style="width: 50px; height: 50px; border-radius: 8px"
              :preview-src-list="[getFullImageUrl(scope.row.image)]"
              fit="cover"
            >
              <template #error>
                <div class="image-placeholder">加载失败</div>
              </template>
            </el-image>
            <div v-else class="no-image">暂无图片</div>
          </template>
        </el-table-column>

        <el-table-column prop="name" label="商品名称" width="180" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="商品分类" width="100" />
        <el-table-column prop="price" label="商品价格" width="100">
          <template #default="scope">
            <span class="price-text">￥{{ scope.row.price?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="positionName" label="推荐位置" width="110">
          <template #default="scope">
            <el-tag :type="getPositionTag(scope.row.position)" size="small">
              {{ getPositionText(scope.row.position) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序值" width="90" sortable>
          <template #default="scope">
            <el-tag size="small" type="info">{{ scope.row.sortOrder || 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="推荐状态" width="120">
          <template #default="scope">
            <div v-if="scope.row.status !== undefined && scope.row.status !== null">
              <el-switch
                :model-value="scope.row.status === 1"
                @update:model-value="(val) => toggleStatus(scope.row, val)"
                :loading="statusLoading === scope.row.id"
                size="small"
                active-text="启用"
                inactive-text="禁用"
              />
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="views" label="曝光量" width="90" sortable />
        <el-table-column prop="clicks" label="点击量" width="90" sortable />
        <el-table-column prop="ctr" label="点击率" width="90">
          <template #default="scope">
            <span :class="scope.row.ctr > 5 ? 'ctr-high' : 'ctr-normal'">
              {{ scope.row.ctr?.toFixed(2) || 0 }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" sortable>
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="220">
          <template #default="scope">
            <el-button type="primary" link @click="editRecommend(scope.row)">编辑</el-button>
            <el-button type="success" link @click="viewDetail(scope.row)">详情</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">删除</el-button>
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

    <!-- 添加/编辑推荐商品对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="editMode === 'add' ? '添加推荐商品' : '编辑推荐商品'"
      width="700px"
      @close="resetEditForm"
    >
      <el-form
        :model="editForm"
        :rules="editRules"
        ref="editFormRef"
        label-width="100px"
      >
        <el-form-item label="选择商品" prop="productId" v-if="editMode === 'add'">
          <el-select
            v-model="editForm.productId"
            placeholder="请选择要推荐的商品"
            filterable
            remote
            :remote-method="searchProducts"
            :loading="productSearchLoading"
            style="width: 100%"
            @focus="loadInitialProducts"
          >
            <el-option
              v-for="product in productOptions"
              :key="product.id"
              :label="`${product.name} (￥${product.price}) - ${product.categoryName}`"
              :value="product.id"
            >
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 4px 0;">
                <div style="flex: 1;">
                  <div style="font-weight: 500;">{{ product.name }}</div>
                  <div style="font-size: 12px; color: #909399;">
                    {{ product.categoryName }} | 库存: {{ product.stock }}
                  </div>
                </div>
                <div style="color: #f56c6c; font-weight: 600;">
                  ￥{{ product.price }}
                </div>
              </div>
            </el-option>
          </el-select>
          <div class="form-tip">支持搜索商品名称，仅显示已上架的商品</div>
        </el-form-item>

        <!-- ⭐ 修改2：编辑时的商品信息预览 - 图片使用 getFullImageUrl -->
        <el-form-item label="商品信息" v-if="editMode === 'edit' && selectedProduct">
          <div class="product-info-preview">
            <el-image
              v-if="selectedProduct.image"
              :src="getFullImageUrl(selectedProduct.image)"
              style="width: 60px; height: 60px; border-radius: 8px"
              fit="cover"
            />
            <div class="product-info-text">
              <div class="product-name">{{ selectedProduct.name }}</div>
              <div class="product-price">￥{{ selectedProduct.price?.toFixed(2) }}</div>
              <div class="product-meta">{{ selectedProduct.categoryName }} | 库存: {{ selectedProduct.stock }}</div>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="推荐位置" prop="position">
          <el-radio-group v-model="editForm.position">
            <el-radio :value="1">首页轮播</el-radio>
            <el-radio :value="2">热门推荐</el-radio>
            <el-radio :value="3">限时秒杀</el-radio>
            <el-radio :value="4">新品首发</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number
            v-model="editForm.sortOrder"
            :min="0"
            :max="999"
            :step="1"
            controls-position="right"
            style="width: 150px"
          />
          <div class="form-tip">数值越小，展示越靠前</div>
        </el-form-item>

        <el-form-item label="推荐状态" prop="status">
          <el-radio-group v-model="editForm.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="推荐理由" prop="recommendReason">
          <el-input
            v-model="editForm.recommendReason"
            type="textarea"
            :rows="3"
            placeholder="请输入推荐理由，将展示给用户"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="editForm.remark"
            type="textarea"
            :rows="2"
            placeholder="管理员备注（内部使用）"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit" :loading="editLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- ⭐ 修改3：商品详情对话框 - 图片使用 getFullImageUrl -->
    <el-dialog v-model="detailVisible" title="推荐商品详情" width="700px">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="detail-image">
            <el-image
              v-if="currentRecommend?.image"
              :src="getFullImageUrl(currentRecommend.image)"
              style="width: 100%; height: 180px"
              fit="cover"
              :preview-src-list="[getFullImageUrl(currentRecommend.image)]"
            />
            <div v-else class="no-image-large">暂无图片</div>
          </div>
        </el-col>
        <el-col :span="16">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="推荐ID">{{ currentRecommend?.id }}</el-descriptions-item>
            <el-descriptions-item label="商品ID">{{ currentRecommend?.productId }}</el-descriptions-item>
            <el-descriptions-item label="商品名称">{{ currentRecommend?.name }}</el-descriptions-item>
            <el-descriptions-item label="商品分类">{{ currentRecommend?.categoryName }}</el-descriptions-item>
            <el-descriptions-item label="商品价格">￥{{ currentRecommend?.price?.toFixed(2) }}</el-descriptions-item>
            <el-descriptions-item label="推荐位置">
              <el-tag :type="getPositionTag(currentRecommend?.position)">
                {{ getPositionText(currentRecommend?.position) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="排序值">{{ currentRecommend?.sortOrder || 0 }}</el-descriptions-item>
            <el-descriptions-item label="推荐状态">
              <el-tag :type="currentRecommend?.status === 1 ? 'success' : 'info'">
                {{ currentRecommend?.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="曝光量">{{ currentRecommend?.views || 0 }}</el-descriptions-item>
            <el-descriptions-item label="点击量">{{ currentRecommend?.clicks || 0 }}</el-descriptions-item>
            <el-descriptions-item label="点击率">{{ currentRecommend?.ctr?.toFixed(2) || 0 }}%</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(currentRecommend?.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(currentRecommend?.updateTime) }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>

      <el-divider>推荐理由</el-divider>
      <div class="recommend-reason">
        {{ currentRecommend?.recommendReason || '暂无推荐理由' }}
      </div>

      <el-divider>管理员备注</el-divider>
      <div class="remark-content">
        {{ currentRecommend?.remark || '暂无备注' }}
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" :title="deleteBatchMode ? '批量删除确认' : '删除确认'" width="420px">
      <div class="delete-confirm-content">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <span v-if="deleteBatchMode">
          确定要删除选中的 {{ deleteIds.length }} 条推荐记录吗？此操作不可恢复！
        </span>
        <span v-else>
          确定要删除商品 "{{ currentRecommend?.name }}" 的推荐记录吗？此操作不可恢复！
        </span>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete" :loading="deleteLoading">确认删除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Plus, RefreshRight, Goods, View, Pointer, DataLine,
  Delete, Check, Close, WarningFilled
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const defaultImage = 'https://via.placeholder.com/60x60?text=No+Image'

// ==================== 状态定义 ====================
const loading = ref(false)
const editLoading = ref(false)
const batchLoading = ref(false)
const deleteLoading = ref(false)
const batchDeleteLoading = ref(false)
const statusLoading = ref(null)
const productSearchLoading = ref(false)

const recommendList = ref([])
const selectedRows = ref([])
const currentRecommend = ref(null)
const selectedProduct = ref(null)

// 商品搜索选项
const productOptions = ref([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 统计数据
const statistics = ref({
  recommendCount: 0,
  totalViews: 0,
  totalClicks: 0,
  avgCtr: 0
})

// 搜索表单 - 使用数字
const searchForm = reactive({
  name: '',
  categoryId: null,
  status: null,
  position: null
})

// 对话框显示状态
const detailVisible = ref(false)
const editDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const editMode = ref('add')

// 编辑表单
const editFormRef = ref(null)
const editForm = reactive({
  productId: null,
  position: 2,
  sortOrder: 0,
  status: 1,
  recommendReason: '',
  remark: ''
})

// 编辑表单验证规则
const editRules = {
  productId: [
    { required: true, message: '请选择要推荐的商品', trigger: 'change' }
  ],
  position: [
    { required: true, message: '请选择推荐位置', trigger: 'change' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', min: 0, max: 999, message: '排序值范围为0-999', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择推荐状态', trigger: 'change' }
  ]
}

// 删除相关
const deleteBatchMode = ref(false)
const deleteIds = ref([])

// ==================== 辅助函数 ====================

const getFullImageUrl = (url) => {
  if (!url) return defaultImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 后端图片基础URL
  return `http://localhost:8081${url}`
}

const getPositionTag = (position) => {
  const map = {
    1: 'danger',
    2: 'warning',
    3: 'success',
    4: 'primary'
  }
  return map[position] || 'info'
}

const getPositionText = (position) => {
  const map = {
    1: '首页轮播',
    2: '热门推荐',
    3: '限时秒杀',
    4: '新品首发'
  }
  return map[position] || '未知'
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

// ==================== API 请求 ====================

const fetchRecommendList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      name: searchForm.name || undefined,
      categoryId: searchForm.categoryId,
      status: searchForm.status,
      position: searchForm.position
    }

    const response = await axios.get('/api/admin/products/recommend', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    if (response.data.code === 200) {
      const data = response.data.data
      const list = (data.list || []).map(item => ({
        ...item,
        status: item.status !== undefined ? item.status : 1,
        position: item.position || 2
      }))
      recommendList.value = list
      pagination.total = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取推荐列表失败')
    }
  } catch (error) {
    console.error('获取推荐列表失败:', error)
    if (error.response?.status === 401) {
      ElMessage.error('请重新登录')
      router.push('/login')
    } else {
      ElMessage.error('获取推荐列表失败，请重试')
    }
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/products/recommend/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const loadInitialProducts = async () => {
  if (productOptions.value.length > 0) return

  productSearchLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/products/available', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        page: 1,
        pageSize: 20
      }
    })

    if (response.data.code === 200) {
      productOptions.value = response.data.data?.list || []
      console.log('初始商品列表加载成功:', productOptions.value.length, '条')
    }
  } catch (error) {
    console.error('加载商品列表失败:', error)
  } finally {
    productSearchLoading.value = false
  }
}

const searchProducts = async (query) => {
  if (!query) {
    await loadInitialProducts()
    return
  }

  productSearchLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/products/available', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        productName: query,
        page: 1,
        pageSize: 20
      }
    })

    if (response.data.code === 200) {
      const productList = response.data.data?.list || []
      productOptions.value = productList

      if (productList.length === 0) {
        ElMessage.info('未找到相关商品')
      }
    } else {
      ElMessage.error(response.data.message || '搜索商品失败')
      productOptions.value = []
    }
  } catch (error) {
    console.error('搜索商品失败:', error)
    productOptions.value = []
    ElMessage.error('搜索商品失败，请重试')
  } finally {
    productSearchLoading.value = false
  }
}

const addRecommend = async (data) => {
  const token = localStorage.getItem('token')
  const response = await axios.post('/api/admin/products/recommend', data, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  return response
}

const updateRecommend = async (id, data) => {
  const token = localStorage.getItem('token')
  const response = await axios.put(`/api/admin/products/recommend/${id}`, data, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  return response
}

const deleteRecommend = async (id) => {
  const token = localStorage.getItem('token')
  const response = await axios.delete(`/api/admin/products/recommend/${id}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  return response
}

const batchDeleteRecommend = async (ids) => {
  const token = localStorage.getItem('token')
  const response = await axios.delete('/api/admin/products/recommend/batch', {
    headers: { 'Authorization': `Bearer ${token}` },
    data: ids
  })
  return response
}

const batchUpdateStatus = async (ids, status) => {
  const token = localStorage.getItem('token')
  const response = await axios.put('/api/admin/products/recommend/batch-status',
    { ids, status },
    { headers: { 'Authorization': `Bearer ${token}` } }
  )
  return response
}

const refreshRecommend = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/admin/products/recommend/refresh', {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('推荐列表已刷新')
      fetchRecommendList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '刷新失败')
    }
  } catch (error) {
    console.error('刷新推荐失败:', error)
    ElMessage.error('刷新失败，请重试')
  }
}

// ==================== 事件处理 ====================

const handleSearch = () => {
  pagination.currentPage = 1
  fetchRecommendList()
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.categoryId = null
  searchForm.status = null
  searchForm.position = null
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchRecommendList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchRecommendList()
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const toggleStatus = async (row, newValue) => {
  if (!row || !row.id) return

  statusLoading.value = row.id
  const originalStatus = row.status
  const newStatus = newValue ? 1 : 0

  try {
    row.status = newStatus
    const response = await updateRecommend(row.id, { status: newStatus })

    if (response.data.code !== 200) {
      row.status = originalStatus
      ElMessage.error(response.data.message || '操作失败')
    } else {
      ElMessage.success(`已${newStatus === 1 ? '启用' : '禁用'}`)
      fetchStatistics()
    }
  } catch (error) {
    row.status = originalStatus
    console.error('切换状态失败:', error)
    ElMessage.error('操作失败，请重试')
  } finally {
    statusLoading.value = null
  }
}

const batchEnable = async () => {
  const ids = selectedRows.value.map(item => item.id)
  batchLoading.value = true
  try {
    const response = await batchUpdateStatus(ids, 1)
    if (response.data.code === 200) {
      ElMessage.success(`已启用 ${ids.length} 条推荐`)
      fetchRecommendList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '批量启用失败')
    }
  } catch (error) {
    console.error('批量启用失败:', error)
    ElMessage.error('批量启用失败')
  } finally {
    batchLoading.value = false
  }
}

const batchDisable = async () => {
  const ids = selectedRows.value.map(item => item.id)
  batchLoading.value = true
  try {
    const response = await batchUpdateStatus(ids, 0)
    if (response.data.code === 200) {
      ElMessage.success(`已禁用 ${ids.length} 条推荐`)
      fetchRecommendList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '批量禁用失败')
    }
  } catch (error) {
    console.error('批量禁用失败:', error)
    ElMessage.error('批量禁用失败')
  } finally {
    batchLoading.value = false
  }
}

const batchDelete = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请至少选择一条记录')
    return
  }
  deleteBatchMode.value = true
  deleteIds.value = selectedRows.value.map(item => item.id)
  deleteDialogVisible.value = true
}

const openAddDialog = async () => {
  editMode.value = 'add'
  resetEditForm()
  editDialogVisible.value = true
  await loadInitialProducts()
}

const editRecommend = (row) => {
  editMode.value = 'edit'
  currentRecommend.value = row
  selectedProduct.value = row

  editForm.productId = row.productId
  editForm.position = row.position
  editForm.sortOrder = row.sortOrder || 0
  editForm.status = row.status
  editForm.recommendReason = row.recommendReason || ''
  editForm.remark = row.remark || ''

  editDialogVisible.value = true
}

const resetEditForm = () => {
  editForm.productId = null
  editForm.position = 2
  editForm.sortOrder = 0
  editForm.status = 1
  editForm.recommendReason = ''
  editForm.remark = ''
  selectedProduct.value = null

  if (editFormRef.value) {
    editFormRef.value.clearValidate()
  }
}

const submitEdit = async () => {
  if (!editFormRef.value) return

  await editFormRef.value.validate(async (valid) => {
    if (!valid) return

    editLoading.value = true
    try {
      let response
      if (editMode.value === 'add') {
        response = await addRecommend(editForm)
      } else {
        response = await updateRecommend(currentRecommend.value.id, editForm)
      }

      if (response.data.code === 200) {
        ElMessage.success(editMode.value === 'add' ? '添加成功' : '修改成功')
        editDialogVisible.value = false
        fetchRecommendList()
        fetchStatistics()
      } else {
        ElMessage.error(response.data.message || '操作失败')
      }
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败，请重试')
    } finally {
      editLoading.value = false
    }
  })
}

const viewDetail = (row) => {
  currentRecommend.value = row
  detailVisible.value = true
}

const handleDelete = (row) => {
  currentRecommend.value = row
  deleteBatchMode.value = false
  deleteIds.value = [row.id]
  deleteDialogVisible.value = true
}

const confirmDelete = async () => {
  deleteLoading.value = true

  try {
    let response
    if (deleteBatchMode.value) {
      response = await batchDeleteRecommend(deleteIds.value)
    } else {
      response = await deleteRecommend(deleteIds.value[0])
    }

    if (response.data.code === 200) {
      ElMessage.success(deleteBatchMode.value ? '批量删除成功' : '删除成功')
      deleteDialogVisible.value = false
      fetchRecommendList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败，请重试')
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

  fetchRecommendList()
  fetchStatistics()
})
</script>

<style scoped>
.recommend-product-manage {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.header-left h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1f2f3d;
}

.header-left p {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
  border-radius: 16px;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-icon.active {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
}

.stat-icon.click {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.stat-icon.ctr {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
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

.filter-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
}

.filter-form .el-form-item {
  margin-bottom: 0;
}

.table-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.no-image {
  width: 50px;
  height: 50px;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #909399;
  border-radius: 8px;
}

.image-placeholder {
  width: 50px;
  height: 50px;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #909399;
  border-radius: 8px;
}

.no-image-large {
  width: 100%;
  height: 180px;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #909399;
  border-radius: 8px;
}

.product-info-preview {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 12px;
}

.product-info-text {
  flex: 1;
}

.product-name {
  font-weight: 500;
  color: #1f2f3d;
  margin-bottom: 4px;
}

.product-price {
  color: #f56c6c;
  font-weight: 600;
  margin-bottom: 4px;
}

.product-meta {
  font-size: 12px;
  color: #909399;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.detail-image {
  width: 100%;
  height: 180px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f5f7fa;
}

.recommend-reason,
.remark-content {
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 8px;
  color: #606266;
  line-height: 1.6;
}

.delete-confirm-content {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  padding: 12px 0;
}

.warning-icon {
  font-size: 24px;
  color: #e6a23c;
}

.ctr-high {
  color: #67c23a;
  font-weight: 600;
}

.ctr-normal {
  color: #909399;
}

.price-text {
  color: #f56c6c;
  font-weight: 500;
}

.el-divider {
  margin: 20px 0;
}

@media (max-width: 768px) {
  .recommend-product-manage {
    padding: 12px;
  }
  .stat-value {
    font-size: 20px;
  }
  .stat-icon {
    width: 44px;
    height: 44px;
    font-size: 22px;
  }
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  .filter-form .el-form-item {
    width: 100%;
  }
  .filter-form .el-input,
  .filter-form .el-select {
    width: 100% !important;
  }
}
</style>
