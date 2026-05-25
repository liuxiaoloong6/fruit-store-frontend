<template>
  <div class="merchant-products">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>商品管理</h2>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        添加商品
      </el-button>
    </div>

    <!-- 库存预警 -->
    <el-alert
      v-if="lowStockCount > 0"
      :title="`库存预警：有 ${lowStockCount} 个商品库存不足（少于10件），请及时补货！`"
      type="warning"
      show-icon
      :closable="false"
      class="stock-alert"
    />

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.productName"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="商品分类">
          <el-select v-model="searchForm.categoryId" placeholder="全部分类" clearable style="width: 140px">
            <el-option label="浆果类" :value="1" />
            <el-option label="热带水果" :value="2" />
            <el-option label="柑橘类" :value="3" />
            <el-option label="核果类" :value="4" />
            <el-option label="进口水果" :value="5" />
            <el-option label="国产水果" :value="6" />
            <el-option label="仁果类" :value="7" />
            <el-option label="瓜类" :value="8" />
          </el-select>
        </el-form-item>

        <el-form-item label="商品状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已上架" value="ACTIVE" />
            <el-option label="已下架" value="INACTIVE" />
            <el-option label="已拒绝" value="REJECTED" />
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
          <el-button type="success" @click="handleExport" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 商品列表 -->
    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>商品列表</span>
          <div class="header-actions">
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button value="table">
                <el-icon><List /></el-icon>
              </el-radio-button>
              <el-radio-button value="grid">
                <el-icon><Grid /></el-icon>
              </el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </template>

      <!-- 表格视图 -->
      <el-table
        v-if="viewMode === 'table'"
        :data="productList"
        style="width: 100%"
        v-loading="loading"
        border
        stripe
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="商品ID" width="100" />

        <el-table-column label="商品图片" width="80" align="center">
          <template #default="scope">
            <el-image
              v-if="scope.row.image"
              :src="getFullImageUrl(scope.row.image)"
              :preview-src-list="[getFullImageUrl(scope.row.image)]"
              fit="cover"
              style="width: 50px; height: 50px; border-radius: 8px;"
            />
            <div v-else class="no-image">无</div>
          </template>
        </el-table-column>

        <el-table-column prop="name" label="商品名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" width="100" />

        <el-table-column prop="price" label="价格" width="100">
          <template #default="scope">
            <span class="price">¥{{ formatMoney(scope.row.price) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="stock" label="库存" width="80" align="center">
          <template #default="scope">
            <span :class="getStockClass(scope.row.stock)">
              {{ scope.row.stock }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="sales" label="销量" width="80" align="center">
          <template #default="scope">
            {{ scope.row.sales || 0 }}
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="创建时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" fixed="right" width="240" align="center">
          <template #default="scope">
            <!-- 查看按钮 -->
            <el-button type="info" link size="small" @click="viewDetail(scope.row)">
              查看
            </el-button>

            <!-- 编辑按钮（待审核、已拒绝、已下架可编辑） -->
            <el-button
              v-if="scope.row.status === 'PENDING' || scope.row.status === 'REJECTED' || scope.row.status === 'INACTIVE'"
              type="primary"
              link
              size="small"
              @click="editProduct(scope.row)"
            >
              编辑
            </el-button>

            <!-- 上架按钮（已通过状态可以上架） -->
            <el-button
              v-if="scope.row.status === 'APPROVED'"
              type="success"
              link
              size="small"
              @click="updateStatus(scope.row, 'ACTIVE')"
            >
              上架
            </el-button>

            <!-- 下架按钮（已上架状态可以下架） -->
            <el-button
              v-if="scope.row.status === 'ACTIVE'"
              type="warning"
              link
              size="small"
              @click="updateStatus(scope.row, 'INACTIVE')"
            >
              下架
            </el-button>

            <!-- 重新提交按钮（已下架或已拒绝可以重新提交） -->
            <el-button
              v-if="scope.row.status === 'INACTIVE' || scope.row.status === 'REJECTED'"
              type="primary"
              link
              size="small"
              @click="submitForAudit(scope.row)"
            >
              重新提交
            </el-button>

            <!-- 删除按钮（非上架状态可以删除） -->
            <el-button
              v-if="scope.row.status !== 'ACTIVE'"
              type="danger"
              link
              size="small"
              @click="deleteProduct(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 网格视图 -->
      <div v-else class="product-grid" v-loading="loading">
        <div v-for="product in productList" :key="product.id" class="product-card">
          <div class="product-image">
            <el-image
              v-if="product.image"
              :src="getFullImageUrl(product.image)"
              fit="cover"
              :preview-src-list="[getFullImageUrl(product.image)]"
            />
            <div v-else class="image-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
            <div class="product-status">
              <el-tag :type="getStatusTag(product.status)" size="small">
                {{ getStatusText(product.status) }}
              </el-tag>
            </div>
          </div>
          <div class="product-info">
            <div class="product-name" :title="product.name">{{ product.name }}</div>
            <div class="product-price">¥{{ formatMoney(product.price) }}</div>
            <div class="product-meta">
              <span>库存: {{ product.stock }}</span>
              <span>销量: {{ product.sales || 0 }}</span>
            </div>
            <div class="product-actions">
              <el-button size="small" @click="viewDetail(product)">查看</el-button>
              <el-button
                v-if="product.status === 'APPROVED'"
                size="small"
                type="success"
                @click="updateStatus(product, 'ACTIVE')"
              >
                上架
              </el-button>
              <el-button
                v-else-if="product.status === 'ACTIVE'"
                size="small"
                type="warning"
                @click="updateStatus(product, 'INACTIVE')"
              >
                下架
              </el-button>
              <el-button
                v-else
                size="small"
                type="primary"
                @click="editProduct(product)"
              >
                编辑
              </el-button>
            </div>
          </div>
        </div>
      </div>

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

    <!-- 添加/编辑商品对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="商品名称" prop="name" required>
          <el-input v-model="formData.name" placeholder="请输入商品名称" maxlength="100" show-word-limit />
        </el-form-item>

        <el-form-item label="商品分类" prop="categoryId" required>
          <el-select v-model="formData.categoryId" placeholder="请选择商品分类" clearable style="width: 100%">
            <el-option label="浆果类" :value="1" />
            <el-option label="热带水果" :value="2" />
            <el-option label="柑橘类" :value="3" />
            <el-option label="核果类" :value="4" />
            <el-option label="进口水果" :value="5" />
            <el-option label="国产水果" :value="6" />
            <el-option label="仁果类" :value="7" />
            <el-option label="瓜类" :value="8" />
          </el-select>
        </el-form-item>

        <el-form-item label="商品价格" prop="price" required>
          <el-input-number
            v-model="formData.price"
            :precision="2"
            :min="0"
            :max="999999"
            :step="1"
            placeholder="请输入价格"
            style="width: 100%"
          />
          <span class="unit">元</span>
        </el-form-item>

        <el-form-item label="商品库存" prop="stock" required>
          <el-input-number
            v-model="formData.stock"
            :min="0"
            :max="999999"
            :step="1"
            placeholder="请输入库存"
            style="width: 100%"
          />
          <span class="unit">件</span>
        </el-form-item>

        <el-form-item label="商品图片" prop="image">
          <div class="upload-container">
            <el-upload
              class="image-uploader"
              action="#"
              :show-file-list="false"
              :before-upload="handleBeforeUpload"
              :http-request="handleUploadImage"
            >
              <img v-if="formData.image" :src="getFullImageUrl(formData.image)" class="upload-image" />
              <div v-else class="upload-placeholder">
                <el-icon><Plus /></el-icon>
                <span>点击上传图片</span>
              </div>
            </el-upload>
            <div class="upload-tip">支持jpg、png格式，大小不超过5MB</div>
          </div>
        </el-form-item>

        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ formData.id ? '保存修改' : '提交审核' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 商品详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="商品详情"
      width="550px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商品ID">{{ detailData.id || '-' }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ detailData.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="商品分类">{{ getCategoryName(detailData.categoryId) }}</el-descriptions-item>
        <el-descriptions-item label="商品价格">¥{{ formatMoney(detailData.price) }}</el-descriptions-item>
        <el-descriptions-item label="商品库存">
          <span :class="getStockClass(detailData.stock)">{{ detailData.stock || 0 }}件</span>
        </el-descriptions-item>
        <el-descriptions-item label="商品销量">{{ detailData.sales || 0 }}件</el-descriptions-item>
        <el-descriptions-item label="商品状态">
          <el-tag :type="getStatusTag(detailData.status)">
            {{ getStatusText(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="拒绝原因" :span="2" v-if="detailData.status === 'REJECTED'">
          <span class="reject-reason">{{ detailData.rejectReason || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(detailData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="商品图片" :span="2">
          <el-image
            v-if="detailData.image"
            :src="getFullImageUrl(detailData.image)"
            :preview-src-list="[getFullImageUrl(detailData.image)]"
            fit="contain"
            style="width: 200px; height: 200px;"
          />
          <span v-else>无图片</span>
        </el-descriptions-item>
        <el-descriptions-item label="商品描述" :span="2">{{ detailData.description || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="400px">
      <div class="delete-confirm-content">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <span>确定要删除商品 "{{ currentProduct?.name }}" 吗？此操作不可恢复！</span>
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
import { ElMessage } from 'element-plus'
import {
  Plus, Search, Refresh, Download, List, Grid, Picture, WarningFilled
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const deleteLoading = ref(false)
const exporting = ref(false)
const productList = ref([])
const currentProduct = ref(null)
const detailData = ref({})
const dialogVisible = ref(false)
const detailVisible = ref(false)
const deleteDialogVisible = ref(false)
const formRef = ref(null)
const viewMode = ref('table')

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  productName: '',
  categoryId: null,
  status: ''
})

// 表单数据
const formData = reactive({
  id: null,
  name: '',
  categoryId: null,
  price: 0,
  stock: 0,
  image: '',
  description: ''
})

// 计算库存不足的商品数量
const lowStockCount = computed(() => {
  return productList.value.filter(p => p.stock < 10 && p.status === 'ACTIVE').length
})

// 对话框标题
const dialogTitle = computed(() => {
  return formData.id ? '编辑商品' : '添加商品'
})

// ==================== 表单验证规则 ====================
const formRules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入商品库存', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能小于0', trigger: 'blur' }
  ]
}

// ==================== 辅助函数 ====================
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

const getStockClass = (stock) => {
  if (stock <= 0) return 'stock-zero'
  if (stock < 10) return 'stock-low'
  return ''
}

// 状态标签样式
const getStatusTag = (status) => {
  const map = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'ACTIVE': 'success',
    'INACTIVE': 'info',
    'REJECTED': 'danger'
  }
  return map[status] || 'info'
}

// ⭐ 修复：添加类型检查，防止 url.startsWith is not a function 错误
const getFullImageUrl = (url) => {
  // 如果 url 为空、undefined、null，返回空字符串
  if (!url) return ''

  // 确保 url 是字符串类型
  const urlStr = String(url)

  // 如果已经是完整URL，直接返回
  if (urlStr.startsWith('http://') || urlStr.startsWith('https://')) {
    return urlStr
  }

  // 如果是相对路径，拼接后端地址（你的后端端口是8081）
  return `http://localhost:8081${urlStr}`
}

// 状态文字显示
const getStatusText = (status) => {
  const map = {
    'PENDING': '待审核',
    'APPROVED': '已通过',
    'ACTIVE': '已上架',
    'INACTIVE': '已下架',
    'REJECTED': '已拒绝'
  }
  return map[status] || status
}

const getCategoryName = (categoryId) => {
  const map = {
    1: '浆果类', 2: '热带水果', 3: '柑橘类', 4: '核果类',
    5: '进口水果', 6: '国产水果', 7: '仁果类', 8: '瓜类'
  }
  return map[categoryId] || '-'
}

// ==================== API 请求 ====================
const fetchProductList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/products', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        page: pagination.currentPage,
        pageSize: pagination.pageSize,
        productName: searchForm.productName || undefined,
        categoryId: searchForm.categoryId || undefined,
        status: searchForm.status || undefined
      }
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

const addProduct = async () => {
  try {
    const token = localStorage.getItem('token')
    const submitData = { ...formData, status: 'PENDING' }
    const response = await axios.post('/api/merchant/products', submitData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('商品已提交审核，请等待管理员审核')
      dialogVisible.value = false
      fetchProductList()
    } else {
      ElMessage.error(response.data.message || '提交失败')
    }
  } catch (error) {
    console.error('提交商品失败:', error)
    ElMessage.error('提交失败')
  }
}

const updateProduct = async () => {
  try {
    const token = localStorage.getItem('token')
    const submitData = { ...formData, status: 'PENDING', rejectReason: null }
    const response = await axios.put(`/api/merchant/products/${formData.id}`, submitData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('修改已提交，请等待管理员重新审核')
      dialogVisible.value = false
      fetchProductList()
    } else {
      ElMessage.error(response.data.message || '修改失败')
    }
  } catch (error) {
    console.error('修改商品失败:', error)
    ElMessage.error('修改失败')
  }
}

const updateProductStatus = async (id, status) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/products/${id}/status`, { status }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      if (status === 'ACTIVE') {
        ElMessage.success('商品已上架')
      } else if (status === 'INACTIVE') {
        ElMessage.success('商品已下架')
      } else {
        ElMessage.success('状态更新成功')
      }
      fetchProductList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('更新状态失败:', error)
    ElMessage.error('操作失败')
  }
}

const resubmitForAudit = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/products/${id}/resubmit`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('已重新提交审核')
      fetchProductList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    console.error('重新提交失败:', error)
    ElMessage.error('操作失败')
  }
}

const deleteProductById = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.delete(`/api/merchant/products/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      deleteDialogVisible.value = false
      fetchProductList()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败')
  }
}

// 上传图片函数
const uploadImage = async (file) => {
  try {
    const token = localStorage.getItem('token')
    const formDataUpload = new FormData()
    formDataUpload.append('file', file)

    const response = await axios.post('/api/merchant/products/upload', formDataUpload, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    console.log('上传响应:', response.data)

    if (response.data.code === 200) {
      // 后端直接返回 URL 字符串
      let imageUrl = response.data.data
      console.log('图片URL:', imageUrl)

      // 如果返回的是对象，尝试提取url
      if (typeof imageUrl === 'object' && imageUrl !== null) {
        imageUrl = imageUrl.url || imageUrl.path || ''
      }

      return String(imageUrl || '')
    } else {
      ElMessage.error(response.data.message || '上传失败')
      return ''
    }
  } catch (error) {
    console.error('上传失败:', error)
    ElMessage.error('上传失败')
    return ''
  }
}

// 导出商品列表
const handleExport = async () => {
  exporting.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/products/export', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        productName: searchForm.productName || undefined,
        categoryId: searchForm.categoryId || undefined,
        status: searchForm.status || undefined
      },
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `商品列表_${new Date().getTime()}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  pagination.currentPage = 1
  fetchProductList()
}

const resetSearch = () => {
  searchForm.productName = ''
  searchForm.categoryId = null
  searchForm.status = ''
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

const openAddDialog = () => {
  formData.id = null
  formData.name = ''
  formData.categoryId = null
  formData.price = 0
  formData.stock = 0
  formData.image = ''
  formData.description = ''
  dialogVisible.value = true
}

const editProduct = (row) => {
  currentProduct.value = row
  formData.id = row.id
  formData.name = row.name
  formData.categoryId = row.categoryId
  formData.price = row.price
  formData.stock = row.stock
  formData.image = row.image
  formData.description = row.description || ''
  dialogVisible.value = true
}

const viewDetail = (row) => {
  detailData.value = row
  detailVisible.value = true
}

const updateStatus = (row, status) => {
  updateProductStatus(row.id, status)
}

const submitForAudit = (row) => {
  resubmitForAudit(row.id)
}

const deleteProduct = (row) => {
  currentProduct.value = row
  deleteDialogVisible.value = true
}

const confirmDelete = () => {
  if (currentProduct.value) {
    deleteProductById(currentProduct.value.id)
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (formData.id) {
          await updateProduct()
        } else {
          await addProduct()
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

const handleBeforeUpload = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片！')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB！')
    return false
  }
  return true
}

const handleUploadImage = async (options) => {
  const url = await uploadImage(options.file)
  if (url) {
    formData.image = url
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

  fetchProductList()
})
</script>

<style scoped>
.merchant-products {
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

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 分页 */
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 网格视图 */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.15);
}

.product-image {
  position: relative;
  height: 160px;
  overflow: hidden;
  background-color: #f5f7fa;
}

.product-image .el-image {
  width: 100%;
  height: 100%;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 48px;
}

.product-status {
  position: absolute;
  top: 10px;
  right: 10px;
}

.product-info {
  padding: 12px;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
  margin-bottom: 8px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}

.product-actions {
  display: flex;
  gap: 8px;
}

.product-actions .el-button {
  flex: 1;
  padding: 5px 0;
}

/* 其他样式 */
.stock-alert {
  margin-bottom: 20px;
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

.price {
  color: #f56c6c;
  font-weight: bold;
}

.stock-low {
  color: #e6a23c;
  font-weight: bold;
}

.stock-zero {
  color: #f56c6c;
  font-weight: bold;
}

.reject-reason {
  color: #f56c6c;
}

.unit {
  margin-left: 8px;
  color: #909399;
}

.upload-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.image-uploader {
  width: 150px;
  height: 150px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s;
}

.image-uploader:hover {
  border-color: #409eff;
}

.upload-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #c0c4cc;
}

.upload-placeholder .el-icon {
  font-size: 32px;
}

.upload-placeholder span {
  font-size: 12px;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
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

/* 响应式 */
@media (max-width: 768px) {
  .merchant-products {
    padding: 10px;
  }

  .search-form {
    flex-direction: column;
  }

  .search-form .el-form-item {
    width: 100%;
  }

  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }

  .product-image {
    height: 140px;
  }
}
</style>
