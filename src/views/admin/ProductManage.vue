<template>
  <div class="product-manage">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.productName"
            placeholder="请输入商品名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="searchForm.categoryId" placeholder="请选择分类" clearable>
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
        <el-form-item label="商品状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="上架" value="ACTIVE" />
            <el-option label="下架" value="INACTIVE" />
            <el-option label="待审核" value="PENDING" />
            <el-option label="售罄" value="SOLD_OUT" />
          </el-select>
        </el-form-item>
        <el-form-item label="商家账号">
          <el-input
            v-model="searchForm.merchantUsername"
            placeholder="请输入商家账号"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="商家名称">
          <el-input
            v-model="searchForm.merchantName"
            placeholder="请输入商家名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleExport" :loading="exporting">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalCount || 0 }}</div>
              <div class="stat-title">商品总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon active">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.activeCount || 0 }}</div>
              <div class="stat-title">已上架</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon inactive">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.inactiveCount || 0 }}</div>
              <div class="stat-title">已下架</div>
            </div>
          </div>
        </el-card>
      </el-col>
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
    </el-row>

    <!-- 商品列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>商品列表</span>
          <div>
            <el-button
              type="primary"
              size="small"
              @click="openAddDialog"
            >
              <el-icon><Plus /></el-icon> 添加商品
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
            <el-button
              type="warning"
              size="small"
              @click="batchUpdateStatus('INACTIVE')"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              批量下架
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="batchUpdateStatus('ACTIVE')"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              批量上架
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="productList"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" sortable />

        <!-- ⭐ 修改1：商品图片列 - 使用 getFullImageUrl -->
        <el-table-column prop="image" label="商品图片" width="100">
          <template #default="scope">
            <el-image
              v-if="scope.row.image"
              :src="getFullImageUrl(scope.row.image)"
              style="width: 50px; height: 50px"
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

        <el-table-column prop="name" label="商品名称" width="200" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" width="100" />
        <el-table-column prop="merchantUsername" label="商家账号" width="120" />
        <el-table-column prop="merchantName" label="商家名称" width="150" show-overflow-tooltip />
        <el-table-column prop="price" label="价格" width="100">
          <template #default="scope">
            ￥{{ scope.row.price?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="center" />
        <el-table-column prop="sales" label="销量" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" sortable>
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="250">
          <template #default="scope">
            <el-button type="primary" link @click="viewDetail(scope.row)">查看</el-button>
            <el-button type="success" link @click="editProduct(scope.row)">编辑</el-button>
            <el-button
              v-if="scope.row.status === 'ACTIVE'"
              type="warning"
              link
              @click="updateStatus(scope.row, 'INACTIVE')"
            >
              下架
            </el-button>
            <el-button
              v-else-if="scope.row.status === 'INACTIVE' || scope.row.status === 'SOLD_OUT'"
              type="success"
              link
              @click="updateStatus(scope.row, 'ACTIVE')"
            >
              上架
            </el-button>
            <el-button
              v-if="scope.row.status === 'PENDING'"
              type="primary"
              link
              @click="openAuditDialog(scope.row)"
            >
              审核
            </el-button>
            <el-button
              type="danger"
              link
              @click="handleDelete(scope.row)"
            >
              <el-icon><Delete /></el-icon> 删除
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

    <!-- ⭐ 修改2：商品详情对话框 - 图片使用 getFullImageUrl -->
    <el-dialog v-model="detailVisible" :title="'商品详情 - ' + currentProduct?.name" width="700px">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="detail-image">
            <el-image
              v-if="currentProduct?.image"
              :src="getFullImageUrl(currentProduct.image)"
              style="width: 100%; height: 200px"
              fit="cover"
              :preview-src-list="[getFullImageUrl(currentProduct.image)]"
            />
            <div v-else class="no-image-large">暂无图片</div>
          </div>
        </el-col>
        <el-col :span="16">
          <el-descriptions :column="1" border>
            <el-descriptions-item label="商品ID">{{ currentProduct?.id }}</el-descriptions-item>
            <el-descriptions-item label="商品名称">{{ currentProduct?.name }}</el-descriptions-item>
            <el-descriptions-item label="商品分类">{{ currentProduct?.categoryName }}</el-descriptions-item>
            <el-descriptions-item label="商家账号">{{ currentProduct?.merchantUsername }}</el-descriptions-item>
            <el-descriptions-item label="商家名称">{{ currentProduct?.merchantName }}</el-descriptions-item>
            <el-descriptions-item label="价格">￥{{ currentProduct?.price?.toFixed(2) }}</el-descriptions-item>
            <el-descriptions-item label="库存">{{ currentProduct?.stock }}</el-descriptions-item>
            <el-descriptions-item label="销量">{{ currentProduct?.sales || 0 }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusTag(currentProduct?.status)">
                {{ getStatusText(currentProduct?.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(currentProduct?.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(currentProduct?.updateTime) }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>

      <el-divider>商品描述</el-divider>
      <div class="product-description">
        {{ currentProduct?.description || '暂无描述' }}
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 添加/编辑商品对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="editMode === 'add' ? '添加商品' : '编辑商品'"
      width="600px"
    >
      <el-form
        :model="editForm"
        :rules="editRules"
        ref="editFormRef"
        label-width="100px"
        @submit.prevent
      >
        <el-form-item label="商品ID" prop="id" v-if="editMode === 'add'">
          <el-input v-model="editForm.id" type="number" placeholder="请输入商品ID" />
        </el-form-item>

        <el-form-item label="商品名称" prop="name">
          <el-input v-model="editForm.name" placeholder="请输入商品名称" />
        </el-form-item>

        <el-form-item label="商品分类" prop="categoryId">
          <el-select v-model="editForm.categoryId" placeholder="请选择商品分类" style="width: 100%">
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

        <el-form-item label="选择商家" prop="merchantId">
          <el-select v-model="editForm.merchantId" placeholder="请选择商家" style="width: 100%">
            <el-option
              v-for="merchant in merchantOptions"
              :key="merchant.id"
              :label="merchant.username + ' - ' + merchant.storeName"
              :value="merchant.id"
            />
          </el-select>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input
                v-model="editForm.price"
                type="number"
                step="0.01"
                placeholder="请输入价格"
                @input="validatePrice"
              >
                <template #prefix>￥</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存" prop="stock">
              <el-input
                v-model="editForm.stock"
                type="number"
                min="0"
                step="1"
                placeholder="请输入库存"
                @input="validateStock"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="商品状态" prop="status">
          <el-select v-model="editForm.status" placeholder="请选择商品状态" style="width: 100%">
            <el-option label="上架" value="ACTIVE" />
            <el-option label="下架" value="INACTIVE" />
            <el-option label="待审核" value="PENDING" />
          </el-select>
        </el-form-item>

        <el-form-item label="商品图片">
          <el-upload
            class="upload-demo"
            action="#"
            :on-preview="handlePreview"
            :on-remove="handleRemoveImage"
            :on-change="handleImageChange"
            :before-upload="beforeUploadImage"
            :file-list="imageFileList"
            list-type="picture"
            :limit="1"
            :auto-upload="false"
          >
            <el-button type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">支持jpg/png格式，文件不超过2MB</div>
            </template>
          </el-upload>
        </el-form-item>

        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit" :loading="editLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditDialogVisible" :title="'商品审核 - ' + currentProduct?.name" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="商品名称">{{ currentProduct?.name }}</el-descriptions-item>
        <el-descriptions-item label="商家账号">{{ currentProduct?.merchantUsername }}</el-descriptions-item>
        <el-descriptions-item label="商家名称">{{ currentProduct?.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusTag(currentProduct?.status)">
            {{ getStatusText(currentProduct?.status) }}
          </el-tag>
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
        <el-button type="primary" @click="submitAudit" :loading="auditLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog v-model="statusDialogVisible" :title="'更新商品状态'" width="400px">
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="商品名称">
          <span>{{ currentProduct?.name }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTag(currentProduct?.status)">
            {{ getStatusText(currentProduct?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新状态">
          <el-select v-model="statusForm.status" placeholder="请选择新状态">
            <el-option label="上架" value="ACTIVE" />
            <el-option label="下架" value="INACTIVE" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="statusForm.remark" type="textarea" rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStatusUpdate" :loading="submitting">确认</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" :title="deleteBatchMode ? '批量删除确认' : '删除确认'" width="400px">
      <div class="delete-confirm-content">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <span v-if="deleteBatchMode">
          确定要删除选中的 {{ deleteIds.length }} 个商品吗？此操作不可恢复！
        </span>
        <span v-else>
          确定要删除商品 "{{ currentProduct?.name }}" 吗？此操作不可恢复！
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
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Delete, WarningFilled, Goods, SuccessFilled, Warning, Timer } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const exporting = ref(false)
const submitting = ref(false)
const auditLoading = ref(false)
const editLoading = ref(false)
const batchLoading = ref(false)
const deleteLoading = ref(false)
const batchDeleteLoading = ref(false)
const productList = ref([])
const selectedRows = ref([])
const currentProduct = ref(null)

// 商家选项列表
const merchantOptions = ref([
  { id: 1, username: 'zhangsan', storeName: '鲜果坊' },
  { id: 2, username: 'lisi', storeName: '水果乐园' },
  { id: 3, username: 'wangwu', storeName: '农夫果园' },
  { id: 11, username: 'liuxiaolong', storeName: '小龙拉屎店' }
])

// 分类映射 - 更新为8个水果分类
const categoryMap = {
  1: '浆果类',
  2: '热带类',
  3: '柑橘类',
  4: '核果类',
  5: '进口水果',
  6: '国产水果',
  7: '仁果类',
  8: '瓜类'
}

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 统计数据
const statistics = ref({
  totalCount: 0,
  activeCount: 0,
  inactiveCount: 0,
  pendingCount: 0
})

// 搜索表单
const searchForm = reactive({
  productName: '',
  categoryId: null,
  status: '',
  merchantUsername: '',
  merchantName: ''
})

// 对话框显示状态
const detailVisible = ref(false)
const editDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const statusDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const editMode = ref('add')

// 编辑表单
const editFormRef = ref(null)
const editForm = reactive({
  id: null,
  name: '',
  categoryId: null,
  merchantId: null,
  price: '',
  stock: '',
  status: 'ACTIVE',
  image: '',
  description: ''
})

// 审核表单
const auditFormRef = ref(null)
const auditForm = reactive({
  result: 'APPROVED',
  remark: ''
})

// 图片文件列表
const imageFileList = ref([])

// 编辑表单验证规则
const editRules = {
  id: [
    { required: true, message: '请输入商品ID', trigger: 'blur' },
    { pattern: /^\d+$/, message: '请输入数字', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  merchantId: [
    { required: true, message: '请选择商家', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入正确的价格格式', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' },
    { pattern: /^\d+$/, message: '请输入正整数', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择商品状态', trigger: 'change' }
  ]
}

// 审核表单验证规则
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

// 计算备注占位符
const getRemarkPlaceholder = computed(() => {
  return auditForm.result === 'REJECTED' ? '请输入拒绝原因（必填）' : '请输入审核备注（选填）'
})

// 状态更新表单
const statusForm = reactive({
  status: '',
  remark: ''
})
const batchMode = ref(false)
const batchIds = ref([])

// 删除相关
const deleteBatchMode = ref(false)
const deleteIds = ref([])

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

// 格式化日期时间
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

const getStatusTag = (status) => {
  const map = {
    'ACTIVE': 'success',
    'INACTIVE': 'danger',
    'PENDING': 'warning',
    'SOLD_OUT': 'info',
    'APPROVED': 'success',
    'REJECTED': 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'ACTIVE': '上架',
    'INACTIVE': '下架',
    'PENDING': '待审核',
    'SOLD_OUT': '售罄',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝'
  }
  return map[status] || status
}

// 验证价格
const validatePrice = (value) => {
  if (value === '' || value === null) {
    return
  }
  const num = parseFloat(value)
  if (isNaN(num)) {
    editForm.price = ''
    ElMessage.warning('请输入有效的价格')
  } else if (num < 0) {
    editForm.price = '0'
    ElMessage.warning('价格不能小于0')
  }
}

// 验证库存
const validateStock = (value) => {
  if (value === '' || value === null) {
    return
  }
  const num = parseInt(value)
  if (isNaN(num)) {
    editForm.stock = ''
    ElMessage.warning('请输入有效的库存数量')
  } else if (num < 0) {
    editForm.stock = '0'
    ElMessage.warning('库存不能小于0')
  }
}

// ==================== 图片上传方法 ====================
const handlePreview = (file) => {
  window.open(file.url, '_blank')
}

const handleRemoveImage = (file, fileList) => {
  imageFileList.value = fileList
  if (fileList.length === 0) {
    editForm.image = ''
  }
}

const handleImageChange = (file, fileList) => {
  imageFileList.value = fileList
  const url = URL.createObjectURL(file.raw)
  editForm.image = url
}

const beforeUploadImage = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// ==================== API 请求 ====================
// 获取商家列表
const fetchMerchantList = async () => {
  try {
    merchantOptions.value = [
      { id: 1, username: 'zhangsan', storeName: '鲜果坊' },
      { id: 2, username: 'lisi', storeName: '水果乐园' },
      { id: 3, username: 'wangwu', storeName: '农夫果园' },
      { id: 11, username: 'liuxiaolong', storeName: '小龙拉屎店' }
    ]
  } catch (error) {
    console.error('获取商家列表失败:', error)
  }
}

// 获取商品列表
const fetchProductList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      productName: searchForm.productName || undefined,
      categoryId: searchForm.categoryId,
      status: searchForm.status || undefined,
      merchantUsername: searchForm.merchantUsername || undefined,
      merchantName: searchForm.merchantName || undefined
    }

    console.log('请求商品列表参数:', params)

    const response = await axios.get('/api/admin/products', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    console.log('商品列表响应:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data
      productList.value = data.list || []
      pagination.total = data.total || 0
      console.log('成功加载商品数据:', productList.value)
    } else {
      console.error('接口返回错误:', response.data.message)
      ElMessage.error(response.data.message || '获取商品列表失败')
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
    if (error.response) {
      ElMessage.error(`请求失败: ${error.response.status}`)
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
    const response = await axios.get('/api/admin/products/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('统计数据响应:', response.data)

    if (response.data.code === 200) {
      statistics.value = response.data.data
    } else {
      console.error('统计数据接口返回错误:', response.data.message)
      statistics.value = {
        totalCount: 0,
        activeCount: 0,
        inactiveCount: 0,
        pendingCount: 0
      }
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    statistics.value = {
      totalCount: 0,
      activeCount: 0,
      inactiveCount: 0,
      pendingCount: 0
    }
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
  searchForm.merchantUsername = ''
  searchForm.merchantName = ''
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

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

const handleExport = async () => {
  exporting.value = true
  try {
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

// 查看详情
const viewDetail = (row) => {
  currentProduct.value = row
   console.log('========== 查看商品详情 ==========')
  console.log('完整商品数据:', row)
  console.log('商品描述字段:', row.description)
  console.log('商品描述字段（其他可能的名字）:', row.desc, row.productDesc, row.remark)
  detailVisible.value = true
}

// 打开添加对话框
const openAddDialog = () => {
  editMode.value = 'add'
  editForm.id = null
  editForm.name = ''
  editForm.categoryId = null
  editForm.merchantId = null
  editForm.price = ''
  editForm.stock = ''
  editForm.status = 'ACTIVE'
  editForm.image = ''
  editForm.description = ''
  imageFileList.value = []

  if (editFormRef.value) {
    editFormRef.value.clearValidate()
  }

  editDialogVisible.value = true
}

// ⭐ 编辑商品 - 图片预览使用 getFullImageUrl
const editProduct = (row) => {
  editMode.value = 'edit'
  currentProduct.value = row
  editForm.id = row.id
  editForm.name = row.name
  editForm.categoryId = row.categoryId || 1
  editForm.merchantId = row.merchantId || 1
  editForm.price = row.price ? row.price.toString() : ''
  editForm.stock = row.stock ? row.stock.toString() : ''
  editForm.status = row.status
  editForm.image = row.image || ''
  editForm.description = row.description || ''

  // 图片预览使用完整URL
  if (row.image) {
    imageFileList.value = [{ name: '商品图片', url: getFullImageUrl(row.image) }]
  } else {
    imageFileList.value = []
  }

  if (editFormRef.value) {
    editFormRef.value.clearValidate()
  }

  editDialogVisible.value = true
}

// 提交编辑
const submitEdit = async () => {
  if (!editFormRef.value) return

  await editFormRef.value.validate(async (valid) => {
    if (valid) {
      editLoading.value = true
      try {
        const token = localStorage.getItem('token')

        // 根据选中的商家ID获取商家信息
        const selectedMerchant = merchantOptions.value.find(m => m.id === editForm.merchantId)

        // 获取分类名称
        const getCategoryName = (categoryId) => {
          return categoryMap[categoryId] || '其他'
        }

        // 处理价格：确保是有效的数字
         let priceValue = 0
        if (editForm.price && editForm.price !== '') {
          priceValue = parseFloat(editForm.price)
          if (isNaN(priceValue)) {
            priceValue = 0
          }
        }

        // 处理库存
        let stockValue = 0
        if (editForm.stock && editForm.stock !== '') {
          stockValue = parseInt(editForm.stock)
          if (isNaN(stockValue)) {
            stockValue = 0
          }
        }

        // 构建完整的提交数据
        const submitData = {
          id: editMode.value === 'add' ? parseInt(editForm.id) : editForm.id,
          name: editForm.name,
          categoryId: parseInt(editForm.categoryId),
          categoryName: getCategoryName(editForm.categoryId),
          merchantId: parseInt(editForm.merchantId),
          merchantUsername: selectedMerchant?.username || '',
          merchantName: selectedMerchant?.storeName || '',
          price: priceValue,
          stock: stockValue,
          status: editForm.status,
          image: editForm.image || '',
          description: editForm.description || ''
        }

        console.log('提交数据:', submitData)

        if (editMode.value === 'add') {
          const response = await axios.post('/api/admin/products', submitData, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (response.data.code === 200) {
            ElMessage.success('添加成功')
            editDialogVisible.value = false
            fetchProductList()
            fetchStatistics()
          } else {
            ElMessage.error(response.data.message || '添加失败')
          }
        } else {
          const response = await axios.put(`/api/admin/products/${editForm.id}`, submitData, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (response.data.code === 200) {
            ElMessage.success('修改成功')
            editDialogVisible.value = false
            fetchProductList()
            fetchStatistics()
          } else {
            ElMessage.error(response.data.message || '修改失败')
          }
        }
      } catch (error) {
        console.error('保存失败:', error)
        if (error.response) {
          ElMessage.error(error.response.data?.message || '操作失败')
        } else {
          ElMessage.error('操作失败')
        }
      } finally {
        editLoading.value = false
      }
    }
  })
}

// 打开审核对话框
const openAuditDialog = (row) => {
  currentProduct.value = row
  auditForm.result = 'APPROVED'
  auditForm.remark = ''
  auditDialogVisible.value = true

  if (auditFormRef.value) {
    auditFormRef.value.clearValidate()
  }
}

// 提交审核
const submitAudit = async () => {
  if (!currentProduct.value) {
    ElMessage.warning('请选择要审核的商品')
    return
  }

  if (auditForm.result === 'REJECTED' && (!auditForm.remark || auditForm.remark.trim() === '')) {
    ElMessage.warning('拒绝时必须填写拒绝原因')
    return
  }

  auditLoading.value = true
  try {
    const token = localStorage.getItem('token')
    const auditData = {
      productId: currentProduct.value.id,
      status: auditForm.result,
      remark: auditForm.remark
    }

    console.log('提交审核数据:', auditData)

    const response = await axios.post('/api/admin/products/audit', auditData, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('提交审核响应:', response.data)

    if (response.data.code === 200) {
      ElMessage.success(`商品${auditForm.result === 'APPROVED' ? '通过' : '拒绝'}成功`)
      auditDialogVisible.value = false
      fetchProductList()
      fetchStatistics()
    } else {
      ElMessage.error(response.data.message || '审核失败')
    }
  } catch (error) {
    console.error('提交审核失败:', error)
    if (error.response) {
      ElMessage.error(error.response.data?.message || '操作失败')
    } else {
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    auditLoading.value = false
  }
}

// 更新状态
const updateStatus = (row, status) => {
  currentProduct.value = row
  statusForm.status = status
  statusForm.remark = ''
  batchMode.value = false
  statusDialogVisible.value = true
}

// 批量更新状态
const batchUpdateStatus = (status) => {
  batchMode.value = true
  batchIds.value = selectedRows.value.map(item => item.id)
  statusForm.status = status
  statusForm.remark = ''
  statusDialogVisible.value = true
}

// 提交状态更新
const submitStatusUpdate = async () => {
  if (!statusForm.status) {
    ElMessage.warning('请选择状态')
    return
  }

  submitting.value = true
  try {
    const token = localStorage.getItem('token')

    if (batchMode.value) {
      batchLoading.value = true
      console.log('批量更新状态:', batchIds.value, statusForm.status)

      const response = await axios.put('/api/admin/products/batch-status', {
        ids: batchIds.value,
        status: statusForm.status,
        remark: statusForm.remark
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      console.log('批量更新响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success(`批量更新成功，共处理 ${batchIds.value.length} 个商品`)
        statusDialogVisible.value = false
        fetchProductList()
      } else {
        ElMessage.error(response.data.message || '批量更新失败')
      }
    } else {
      console.log('更新状态:', currentProduct.value.id, statusForm.status)

      const response = await axios.put(`/api/admin/products/${currentProduct.value.id}/status`, {
        status: statusForm.status,
        remark: statusForm.remark
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      console.log('更新状态响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success('状态更新成功')
        statusDialogVisible.value = false
        fetchProductList()
      } else {
        ElMessage.error(response.data.message || '状态更新失败')
      }
    }
  } catch (error) {
    console.error('更新状态失败:', error)
    if (error.response) {
      ElMessage.error(error.response.data?.message || '操作失败')
    } else {
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    submitting.value = false
    batchLoading.value = false
  }
}

// 处理删除
const handleDelete = (row) => {
  currentProduct.value = row
  deleteBatchMode.value = false
  deleteIds.value = [row.id]
  deleteDialogVisible.value = true
}

// 批量删除
const batchDelete = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请至少选择一个商品')
    return
  }
  deleteBatchMode.value = true
  deleteIds.value = selectedRows.value.map(item => item.id)
  deleteDialogVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  deleteLoading.value = true
  batchDeleteLoading.value = true

  try {
    const token = localStorage.getItem('token')

    if (deleteBatchMode.value) {
      console.log('批量删除商品:', deleteIds.value)

      const response = await axios.delete('/api/admin/products/batch', {
        headers: { 'Authorization': `Bearer ${token}` },
        data: { ids: deleteIds.value }
      })

      console.log('批量删除响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success(`批量删除成功，共删除 ${deleteIds.value.length} 个商品`)
        deleteDialogVisible.value = false
        fetchProductList()
        fetchStatistics()
      } else {
        ElMessage.error(response.data.message || '批量删除失败')
      }
    } else {
      console.log('删除商品:', currentProduct.value.id)

      const response = await axios.delete(`/api/admin/products/${currentProduct.value.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      console.log('删除响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success('删除成功')
        deleteDialogVisible.value = false
        fetchProductList()
        fetchStatistics()
      } else {
        ElMessage.error(response.data.message || '删除失败')
      }
    }
  } catch (error) {
    console.error('删除失败:', error)
    if (error.response) {
      ElMessage.error(error.response.data?.message || '删除失败')
    } else {
      ElMessage.error('删除失败，请重试')
    }
  } finally {
    deleteLoading.value = false
    batchDeleteLoading.value = false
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
  fetchProductList()
  fetchMerchantList()
})
</script>

<style scoped>
.product-manage {
  padding: 20px;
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

.stat-icon.total {
  background-color: rgba(64, 158, 255, 0.15);
  color: #409eff;
}

.stat-icon.active {
  background-color: rgba(103, 194, 58, 0.15);
  color: #67c23a;
}

.stat-icon.inactive {
  background-color: rgba(245, 108, 108, 0.15);
  color: #f56c6c;
}

.stat-icon.pending {
  background-color: rgba(230, 162, 60, 0.15);
  color: #e6a23c;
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

.no-image {
  width: 50px;
  height: 50px;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #909399;
  border-radius: 4px;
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
  border-radius: 4px;
}

.no-image-large {
  width: 100%;
  height: 200px;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #909399;
  border-radius: 4px;
}

.detail-image {
  width: 100%;
  height: 200px;
  border-radius: 4px;
  overflow: hidden;
}

.product-description {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 4px;
  min-height: 100px;
  color: #606266;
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
  .product-manage {
    padding: 10px;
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
}
</style>
