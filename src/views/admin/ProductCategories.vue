<template>
  <div class="product-categories">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="title-section">
          <el-icon class="title-icon"><Orange /></el-icon>
          <h1>水果分类管理</h1>
          <el-tag type="success" size="large" class="total-badge">
            {{ totalCount }} 个分类
          </el-tag>
        </div>
        <p class="subtitle">点击分类查看商品，支持按名称、价格、销量、状态等多维度筛选</p>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-grid">
        <div
          v-for="stat in categoryStats"
          :key="stat.type"
          class="stat-card-item"
          :class="{ 'active-card': selectedCategoryType === stat.type }"
          @click="selectCategory(stat.type)"
        >
          <div class="stat-content">
            <div class="stat-icon" :style="{ background: stat.bgColor, color: stat.color }">
              <el-icon><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.count || 0 }}</div>
              <div class="stat-label">{{ stat.displayName || stat.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 选中的分类信息 -->
    <div v-if="selectedCategory" class="selected-category-card">
      <div class="selected-category-info">
        <div class="category-icon-large" :style="{ background: getCategoryBgColor(selectedCategory.type) }">
          <el-icon :size="40" :color="getCategoryColor(selectedCategory.type)">
            <component :is="getCategoryIcon(selectedCategory.type)" />
          </el-icon>
        </div>
        <div class="category-detail">
          <h2>{{ selectedCategory.displayName || selectedCategory.name }}</h2>
          <p>{{ selectedCategory.description || '暂无描述' }}</p>
          <div class="category-meta">
            <span class="meta-tag">🍎 商品总数: {{ products.length }} 种</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 高级筛选栏 -->
    <div v-if="selectedCategory" class="filter-section">
      <div class="filter-header">
        <el-icon><Filter /></el-icon>
        <span>商品筛选</span>
      </div>
      <div class="filter-content">
        <el-input
          v-model="searchKeyword"
          placeholder="按商品名称搜索"
          clearable
          prefix-icon="Search"
          class="filter-input"
          @clear="resetSearch"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch" :icon="Search">搜索</el-button>
          </template>
        </el-input>

        <!-- 商品ID精确搜索 -->
        <el-input
          v-model="searchId"
          placeholder="按商品ID精确搜索"
          clearable
          prefix-icon="Search"
          class="filter-input"
          @clear="resetSearch"
          @keyup.enter="handleSearch"
        />

        <el-select
          v-model="priceRange"
          placeholder="价格范围"
          clearable
          class="filter-select"
          @change="handleFilterChange"
        >
          <el-option label="全部" value="" />
          <el-option label="10元以下" value="0-10" />
          <el-option label="10-30元" value="10-30" />
          <el-option label="30-50元" value="30-50" />
          <el-option label="50元以上" value="50-9999" />
        </el-select>

        <el-select
          v-model="stockFilter"
          placeholder="库存状态"
          clearable
          class="filter-select"
          @change="handleFilterChange"
        >
          <el-option label="全部" value="" />
          <el-option label="有货 (库存>0)" value="inStock" />
          <el-option label="缺货 (库存=0)" value="outStock" />
          <el-option label="库存紧张 (库存<10)" value="lowStock" />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="商品状态"
          clearable
          class="filter-select"
          @change="handleFilterChange"
        >
          <el-option label="全部" value="" />
          <el-option label="上架" value="ACTIVE" />
          <el-option label="下架" value="INACTIVE" />
          <el-option label="待审核" value="PENDING" />
        </el-select>

        <el-select
          v-model="sortBy"
          placeholder="排序方式"
          class="filter-select"
          @change="handleSortChange"
        >
          <el-option label="默认排序" value="default" />
          <el-option label="价格从低到高" value="price_asc" />
          <el-option label="价格从高到低" value="price_desc" />
          <el-option label="销量从高到低" value="sales_desc" />
          <el-option label="最新上架" value="newest" />
        </el-select>

        <el-button @click="resetAllFilters" :icon="RefreshRight" class="reset-btn">重置筛选</el-button>
      </div>
    </div>

    <!-- 商品列表区域 -->
    <div class="products-card" v-loading="productsLoading">
      <div class="card-header">
        <div class="card-title">
          <el-icon><Goods /></el-icon>
          <span>{{ selectedCategory ? `${selectedCategory.displayName || selectedCategory.name} 商品列表` : '请点击上方分类查看商品' }}</span>
          <el-tag v-if="filteredProducts.length > 0" type="info" size="small">
            共 {{ filteredProducts.length }} 件商品
          </el-tag>
        </div>
        <div class="view-toggle">
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button value="grid">
              <el-icon><Grid /></el-icon>
            </el-radio-button>
            <el-radio-button value="list">
              <el-icon><List /></el-icon>
            </el-radio-button>
          </el-radio-group>
        </div>
      </div>

      <!-- ⭐ 修改1：网格视图 - 图片使用 getFullImageUrl -->
      <div v-if="viewMode === 'grid'" class="product-grid">
        <div
          v-for="product in paginatedProducts"
          :key="product.id"
          class="product-card"
          @click="viewProductDetail(product)"
        >
          <div class="product-image">
            <el-image
              v-if="product.image"
              :src="getFullImageUrl(product.image)"
              fit="cover"
              :preview-src-list="[getFullImageUrl(product.image)]"
              @click.stop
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
            <div class="product-badge" v-if="product.status === 'ACTIVE'">
              <el-tag type="success" size="small">在售</el-tag>
            </div>
            <div class="product-badge" v-else-if="product.status === 'PENDING'">
              <el-tag type="warning" size="small">待审核</el-tag>
            </div>
          </div>
          <div class="product-info">
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-meta">
              <span class="product-price">¥{{ product.price?.toFixed(2) }}</span>
              <span class="product-stock">库存: {{ product.stock }}</span>
            </div>
            <div class="product-sales">销量: {{ product.sales || 0 }}</div>
            <div class="product-actions">
              <el-button type="primary" size="small" @click.stop="viewProductDetail(product)">查看详情</el-button>
              <el-button type="danger" size="small" @click.stop="deleteProduct(product)">删除</el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 列表视图 -->
      <div v-else class="product-list">
        <el-table
          :data="paginatedProducts"
          stripe
          style="width: 100%"
          v-loading="productsLoading"
          @row-click="viewProductDetail"
        >
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="name" label="商品名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="price" label="价格" width="120" align="right">
            <template #default="scope">
              <span class="price">¥{{ scope.row.price?.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="stock" label="库存" width="100" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.stock > 0 ? 'success' : 'danger'" size="small">
                {{ scope.row.stock }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="sales" label="销量" width="100" align="center" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="scope">
              <span :class="'status-badge status-' + getProductStatusClass(scope.row.status)">
                {{ getProductStatusText(scope.row.status) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" align="center">
            <template #default="scope">
              <el-button type="primary" link @click.stop="viewProductDetail(scope.row)" size="small">查看</el-button>
              <el-button type="danger" link @click.stop="deleteProduct(scope.row)" size="small">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div v-if="filteredProducts.length > 0" class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[12, 24, 36, 48]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredProducts.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          background
        />
      </div>

      <!-- 空状态 -->
      <div v-else-if="!productsLoading" class="empty-state">
        <el-empty :description="emptyText" />
      </div>
    </div>

    <!-- ⭐ 修改2：商品详情对话框 - 图片使用 getFullImageUrl -->
    <el-dialog
      v-model="productDetailVisible"
      :title="'商品详情 - ' + (currentProduct?.name || '')"
      width="600px"
      @close="handleDialogClose"
      class="product-detail-dialog"
    >
      <div class="product-detail-info">
        <div class="detail-image-section" v-if="currentProduct?.image">
          <el-image
            :src="getFullImageUrl(currentProduct.image)"
            fit="contain"
            class="detail-image"
            :preview-src-list="[getFullImageUrl(currentProduct.image)]"
          />
        </div>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="商品ID">{{ currentProduct?.id || '-' }}</el-descriptions-item>
          <el-descriptions-item label="商品名称">{{ currentProduct?.name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="商品分类">{{ currentProduct?.categoryName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ currentProduct?.merchantName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="价格">
            <span class="price">¥{{ currentProduct?.price?.toFixed(2) || '0' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="库存">
            <el-tag :type="currentProduct?.stock > 0 ? 'success' : 'danger'">
              {{ currentProduct?.stock || 0 }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="销量">{{ currentProduct?.sales || 0 }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <span :class="'status-badge status-' + getProductStatusClass(currentProduct?.status)">
              {{ getProductStatusText(currentProduct?.status) }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">
            {{ formatDateTime(currentProduct?.createTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="商品描述" :span="2">
            {{ currentProduct?.description || '暂无商品描述' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="productDetailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Orange, Search, RefreshRight, Goods, Filter, Grid, List, Picture
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const productsLoading = ref(false)
const categoryStats = ref([])
const products = ref([])
const selectedCategoryType = ref('')
const selectedCategory = ref(null)
const isComponentMounted = ref(true)
const viewMode = ref('grid') // grid 或 list

// 筛选条件
const searchKeyword = ref('')
const searchId = ref('') // 商品ID搜索
const priceRange = ref('')
const stockFilter = ref('')
const statusFilter = ref('')
const sortBy = ref('default')

// 分页
const pagination = ref({
  currentPage: 1,
  pageSize: 12
})

// 商品详情
const productDetailVisible = ref(false)
const currentProduct = ref(null)

// 空状态文本
const emptyText = computed(() => {
  if (!selectedCategory.value) return '请点击上方分类查看商品'
  return '该分类下暂无商品'
})

// ==================== 计算属性 ====================
const totalCount = computed(() => {
  return categoryStats.value.length
})

// 过滤后的商品列表
const filteredProducts = computed(() => {
  let list = [...products.value]

  // 按名称搜索
  if (searchKeyword.value) {
    list = list.filter(p => p.name?.toLowerCase().includes(searchKeyword.value.toLowerCase()))
  }

  // 按商品ID精确搜索
  if (searchId.value) {
    const id = searchId.value.trim()
    list = list.filter(p => p.id?.toString() === id)
  }

  // 按价格范围筛选
  if (priceRange.value) {
    const [min, max] = priceRange.value.split('-').map(Number)
    list = list.filter(p => p.price >= min && p.price <= max)
  }

  // 按库存状态筛选
  if (stockFilter.value === 'inStock') {
    list = list.filter(p => p.stock > 0)
  } else if (stockFilter.value === 'outStock') {
    list = list.filter(p => p.stock === 0)
  } else if (stockFilter.value === 'lowStock') {
    list = list.filter(p => p.stock > 0 && p.stock < 10)
  }

  // 按商品状态筛选
  if (statusFilter.value) {
    list = list.filter(p => p.status === statusFilter.value)
  }

  // 排序
  if (sortBy.value === 'price_asc') {
    list.sort((a, b) => (a.price || 0) - (b.price || 0))
  } else if (sortBy.value === 'price_desc') {
    list.sort((a, b) => (b.price || 0) - (a.price || 0))
  } else if (sortBy.value === 'sales_desc') {
    list.sort((a, b) => (b.sales || 0) - (a.sales || 0))
  } else if (sortBy.value === 'newest') {
    list.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  }

  return list
})

// 分页后的商品列表
const paginatedProducts = computed(() => {
  const start = (pagination.value.currentPage - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredProducts.value.slice(start, end)
})

// ==================== 辅助函数 ====================

// ⭐ 核心函数：处理图片URL
const getFullImageUrl = (url) => {
  if (!url) return ''
  // 如果已经是完整URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 后端图片服务器地址（根据你的实际后端端口修改）
  return `http://localhost:8081${url}`
}

const formatDateTime = (date) => {
  if (!date) return '-'
  if (typeof date === 'string') {
    return date.substring(0, 19).replace('T', ' ')
  }
  return date
}

const getCategoryIcon = (type) => {
  const stat = categoryStats.value.find(s => s.type === type)
  return stat?.icon || 'Goods'
}

const getCategoryColor = (type) => {
  const stat = categoryStats.value.find(s => s.type === type)
  return stat?.color || '#409eff'
}

const getCategoryBgColor = (type) => {
  const stat = categoryStats.value.find(s => s.type === type)
  return stat?.bgColor || 'rgba(64, 158, 255, 0.1)'
}

const getProductStatusClass = (status) => {
  const statusMap = {
    'ACTIVE': 'active',
    'INACTIVE': 'inactive',
    'PENDING': 'pending',
    'SOLD_OUT': 'soldout'
  }
  return statusMap[status] || 'pending'
}

const getProductStatusText = (status) => {
  const statusMap = {
    'ACTIVE': '上架',
    'INACTIVE': '下架',
    'PENDING': '待审核',
    'SOLD_OUT': '售罄'
  }
  return statusMap[status] || status
}

// ==================== API 请求 ====================
const fetchCategoryStats = async () => {
  if (!isComponentMounted.value) return

  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/categories/stats', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (!isComponentMounted.value) return

    if (response.data.code === 200) {
      const data = response.data.data
      if (data.categories && Array.isArray(data.categories)) {
        categoryStats.value = data.categories
      } else if (Array.isArray(data)) {
        categoryStats.value = data
      } else {
        categoryStats.value = []
      }

      if (categoryStats.value.length > 0) {
        const firstCategory = categoryStats.value.find(stat => stat.count > 0) || categoryStats.value[0]
        if (firstCategory && firstCategory.type) {
          selectCategory(firstCategory.type)
        }
      }
    } else {
      categoryStats.value = []
    }
  } catch (error) {
    console.error('获取分类统计数据失败:', error)
    categoryStats.value = []
  } finally {
    if (isComponentMounted.value) {
      loading.value = false
    }
  }
}

const fetchProductsByType = async (type) => {
  if (!isComponentMounted.value) return
  if (!type) {
    products.value = []
    return
  }

  productsLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/admin/categories/type/${type}/products`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (!isComponentMounted.value) return

    if (response.data.code === 200) {
      products.value = response.data.data || []
    } else {
      products.value = []
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
    products.value = []
  } finally {
    if (isComponentMounted.value) {
      productsLoading.value = false
    }
  }
}

const deleteProduct = async (product) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除商品 "${product.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const token = localStorage.getItem('token')
    const response = await axios.delete(`/api/admin/products/${product.id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      await fetchProductsByType(selectedCategory.value.type)
      await fetchCategoryStats()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch {
    // 用户取消删除
    console.log('用户取消删除')
  }
}

// ==================== 事件处理 ====================
const selectCategory = (type) => {
  if (!isComponentMounted.value) return
  if (!type) return

  selectedCategoryType.value = type
  const category = categoryStats.value.find(stat => stat.type === type)
  if (category) {
    selectedCategory.value = category
    fetchProductsByType(type)
    resetAllFilters()
  }
}

const handleSearch = () => {
  pagination.value.currentPage = 1
}

const handleFilterChange = () => {
  pagination.value.currentPage = 1
}

const handleSortChange = () => {
  pagination.value.currentPage = 1
}

const resetAllFilters = () => {
  searchKeyword.value = ''
  searchId.value = ''
  priceRange.value = ''
  stockFilter.value = ''
  statusFilter.value = ''
  sortBy.value = 'default'
  pagination.value.currentPage = 1
}

const resetSearch = () => {
  searchKeyword.value = ''
  searchId.value = ''
  pagination.value.currentPage = 1
}

const handleSizeChange = (val) => {
  pagination.value.pageSize = val
  pagination.value.currentPage = 1
}

const handleCurrentChange = (val) => {
  pagination.value.currentPage = val
}

const viewProductDetail = (product) => {
  currentProduct.value = product
  productDetailVisible.value = true
}

const handleDialogClose = () => {
  currentProduct.value = null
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

  isComponentMounted.value = true
  fetchCategoryStats()
})

onBeforeUnmount(() => {
  isComponentMounted.value = false
})
</script>

<style scoped>
.product-categories {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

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
  gap: 12px;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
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

.total-badge {
  font-size: 14px;
  padding: 6px 16px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
}

.subtitle {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

.stat-cards {
  margin-bottom: 24px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.stat-card-item {
  background: white;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.stat-card-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.stat-card-item.active-card {
  border: 2px solid #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 12px;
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

.selected-category-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #fff 100%);
  border-radius: 12px;
  margin-bottom: 24px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.selected-category-info {
  display: flex;
  gap: 24px;
  align-items: center;
}

.category-icon-large {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-detail {
  flex: 1;
}

.category-detail h2 {
  font-size: 24px;
  margin: 0 0 8px 0;
  color: #303133;
}

.category-detail p {
  margin: 0 0 12px 0;
  color: #909399;
}

.category-meta {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.meta-tag {
  display: inline-block;
  padding: 4px 12px;
  background: #f0f2f5;
  border-radius: 16px;
  font-size: 12px;
  color: #606266;
}

/* 筛选栏 */
.filter-section {
  background: white;
  border-radius: 12px;
  margin-bottom: 24px;
  padding: 16px 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.filter-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.filter-content {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.filter-input {
  width: 240px;
}

.filter-select {
  width: 140px;
}

.reset-btn {
  margin-left: auto;
}

/* 商品卡片 */
.products-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
}

.view-toggle {
  display: flex;
  gap: 8px;
}

/* 网格视图 */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s;
  cursor: pointer;
  border: 1px solid #ebeef5;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  background: #f5f7fa;
}

.product-image .el-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  color: #c0c4cc;
}

.product-badge {
  position: absolute;
  top: 12px;
  right: 12px;
}

.product-info {
  padding: 16px;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.product-price {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.product-stock {
  font-size: 12px;
  color: #909399;
}

.product-sales {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}

.product-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 12px;
}

/* 列表视图 */
.product-list {
  overflow-x: auto;
}

.price {
  color: #f56c6c;
  font-weight: 600;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-active {
  background: #f0f9eb;
  color: #67c23a;
}

.status-inactive {
  background: #fef0f0;
  color: #f56c6c;
}

.status-pending {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-soldout {
  background: #f4f4f5;
  color: #909399;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.empty-state {
  padding: 60px;
  text-align: center;
}

/* 商品详情对话框 */
.product-detail-dialog .detail-image-section {
  text-align: center;
  margin-bottom: 20px;
}

.detail-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .product-categories {
    padding: 12px;
  }

  .page-header {
    padding: 20px;
  }

  .title-section h1 {
    font-size: 20px;
  }

  .stat-value {
    font-size: 18px;
  }

  .stat-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 12px;
  }

  .selected-category-info {
    flex-direction: column;
    text-align: center;
  }

  .category-detail h2 {
    font-size: 20px;
  }

  .filter-content {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-input,
  .filter-select {
    width: 100%;
  }

  .reset-btn {
    margin-left: 0;
  }

  .product-grid {
    grid-template-columns: 1fr;
  }

  .card-header {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
