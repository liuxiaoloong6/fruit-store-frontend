<template>
  <div class="merchant-inventory">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>📦 库存管理</h2>
        <p>商品库存查看、入库登记、出库记录、库存预警设置</p>
      </div>
      <div class="header-right">
        <el-button type="success" @click="openStockIn">
          <el-icon><Plus /></el-icon>
          商品入库
        </el-button>
        <el-button type="primary" @click="openStockOut">
          <el-icon><Minus /></el-icon>
          商品出库
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('')">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Goods /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalProducts || 0 }}</div>
              <div class="stat-title">商品总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon stock">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalStock || 0 }}</div>
              <div class="stat-title">总库存量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('warn')">
          <div class="stat-item">
            <div class="stat-icon warn">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.warnCount || 0 }}</div>
              <div class="stat-title">库存预警</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('low')">
          <div class="stat-item">
            <div class="stat-icon out">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.soldOutCount || 0 }}</div>
              <div class="stat-title">已售罄</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存预警提示 -->
    <el-alert
      v-if="statistics.warnCount > 0"
      :title="`库存预警：有 ${statistics.warnCount} 个商品库存不足，请及时补货！`"
      type="warning"
      show-icon
      :closable="false"
      class="stock-alert"
    />

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="queryParams" class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="queryParams.productName"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px"
            prefix-icon="Search"
            @keyup.enter="getInventoryList"
          />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="queryParams.stockStatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warn" />
            <el-option label="不足" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="存储方式">
          <el-select v-model="queryParams.storageType" placeholder="全部" clearable style="width: 120px">
            <el-option label="常温" value="NORMAL" />
            <el-option label="冷藏" value="REFRIGERATED" />
            <el-option label="冷冻" value="FROZEN" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getInventoryList" :loading="loading">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 库存列表 -->
    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>库存列表</span>
          <div class="header-actions">
            <el-button size="small" @click="getInventoryList" :loading="loading">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
            <el-button size="small" type="primary" @click="exportData">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        border
        stripe
        @row-click="handleRowClick"
      >
        <el-table-column prop="productId" label="商品ID" width="120" />
        <el-table-column prop="productName" label="商品名称" min-width="180" show-overflow-tooltip />

        <!-- 库存列 -->
        <el-table-column prop="stock" label="当前库存" width="120" align="center" sortable>
          <template #default="scope">
            <div class="stock-cell">
              <span :class="getStockClass(scope.row)">
                {{ scope.row.stock }}
              </span>
              <el-progress
                v-if="scope.row.warnValue && scope.row.warnValue > 0 && scope.row.stock > 0"
                :percentage="getStockPercentage(scope.row)"
                :color="getStockColor(scope.row)"
                :stroke-width="6"
                style="width: 80px; margin-top: 4px;"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="warnValue" label="预警值" width="100" align="center" />
        <el-table-column prop="storageTypeDesc" label="存储方式" width="100" align="center" />

        <!-- 状态列 -->
        <el-table-column prop="warnStatusDesc" label="库存状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getWarnStatusType(scope.row.warnStatus)" size="small">
              {{ scope.row.warnStatusDesc }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" fixed="right" width="220" align="center">
          <template #default="scope">
            <el-button type="primary" link size="small" @click.stop="openStockIn(scope.row)">
              <el-icon><Plus /></el-icon>
              入库
            </el-button>
            <el-button
              type="warning"
              link
              size="small"
              @click.stop="openStockOut(scope.row)"
              :disabled="scope.row.stock <= 0"
            >
              <el-icon><Minus /></el-icon>
              出库
            </el-button>
            <el-button type="info" link size="small" @click.stop="openWarn(scope.row)">
              <el-icon><Setting /></el-icon>
              预警设置
            </el-button>
            <el-button type="success" link size="small" @click.stop="openRecord(scope.row)">
              <el-icon><Document /></el-icon>
              记录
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
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 入库对话框 -->
    <el-dialog
      v-model="stockInVisible"
      title="入库登记"
      width="500px"
      @close="resetStockInForm"
    >
      <el-form :model="stockInForm" :rules="stockInRules" ref="stockInFormRef" label-width="100px">
        <el-form-item label="商品" prop="productId" required>
          <el-select
            v-model="stockInForm.productId"
            placeholder="请选择商品"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="item in productList"
              :key="item.id"
              :label="`${item.productName} (当前库存: ${item.stock})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入库数量" prop="stock" required>
          <el-input-number
            v-model="stockInForm.stock"
            :min="1"
            :max="99999"
            :step="1"
            style="width: 100%"
          />
          <span class="unit">件</span>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="stockInForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockInVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStockIn" :loading="submitting">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 出库对话框 -->
    <el-dialog
      v-model="stockOutVisible"
      title="出库登记"
      width="500px"
      @close="resetStockOutForm"
    >
      <el-form :model="stockOutForm" :rules="stockOutRules" ref="stockOutFormRef" label-width="100px">
        <el-form-item label="商品" prop="productId" required>
          <el-select
            v-model="stockOutForm.productId"
            placeholder="请选择商品"
            filterable
            style="width: 100%"
            @change="onProductChange"
          >
            <el-option
              v-for="item in productList"
              :key="item.id"
              :label="`${item.productName} (库存: ${item.stock})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="出库数量" prop="stock" required>
          <el-input-number
            v-if="maxStockOut > 0"
            v-model="stockOutForm.stock"
            :min="1"
            :max="maxStockOut"
            :step="1"
            style="width: 100%"
          />
          <div v-else class="stock-info stock-error">
            ⚠️ 当前库存为 0，无法出库
          </div>
          <div v-if="maxStockOut > 0" class="stock-info">
            当前库存：{{ maxStockOut }} 件，最多可出库 {{ maxStockOut }} 件
          </div>
        </el-form-item>

        <el-form-item label="出库原因">
          <el-select v-model="stockOutForm.reason" placeholder="请选择出库原因" style="width: 100%">
            <el-option label="订单发货" value="订单发货" />
            <el-option label="损耗报废" value="损耗报废" />
            <el-option label="调拨出库" value="调拨出库" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="stockOutForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockOutVisible = false">取消</el-button>
        <el-button type="primary" @click="submitStockOut" :loading="submitting" :disabled="maxStockOut <= 0">
          确认出库
        </el-button>
      </template>
    </el-dialog>

    <!-- 预警设置对话框 -->
    <el-dialog
      v-model="warnVisible"
      title="设置库存预警"
      width="450px"
    >
      <el-form :model="warnForm" label-width="100px">
        <el-form-item label="商品名称">
          <el-input v-model="warnForm.productName" disabled />
        </el-form-item>
        <el-form-item label="预警阈值" required>
          <el-input-number
            v-model="warnForm.warnValue"
            :min="1"
            :max="9999"
            :step="10"
            style="width: 100%"
          />
          <span class="unit">件</span>
          <div class="form-tip">当库存低于此值时，系统会自动预警</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="warnVisible = false">取消</el-button>
        <el-button type="primary" @click="submitWarn" :loading="submitting">保存设置</el-button>
      </template>
    </el-dialog>

    <!-- 出入库记录对话框 -->
    <el-dialog
      v-model="recordVisible"
      title="出入库记录"
      width="800px"
    >
      <el-table :data="recordList" border stripe style="width: 100%">
        <el-table-column prop="createTime" label="操作时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="operateTypeDesc" label="操作类型" width="100" align="center" />
        <el-table-column prop="operateNum" label="数量" width="100" align="center" />
        <el-table-column prop="beforeStock" label="操作前" width="100" align="center" />
        <el-table-column prop="afterStock" label="操作后" width="100" align="center" />
        <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
      </el-table>
      <div class="pagination-box" v-if="recordTotal > 10">
        <el-pagination
          v-model:current-page="recordPage"
          v-model:page-size="recordSize"
          :total="recordTotal"
          small
          layout="prev, pager, next"
          @current-change="getRecordList"
        />
      </div>
      <template #footer>
        <el-button @click="recordVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Minus, Search, Refresh, Download, Setting, Document, Goods, Box, Warning, CircleClose } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const tableData = ref([])
const productList = ref([])
const recordList = ref([])

// 分页
const page = ref(1)
const size = ref(10)
const total = ref(0)

// 记录分页
const recordPage = ref(1)
const recordSize = ref(10)
const recordTotal = ref(0)

// 统计数据
const statistics = ref({
  totalProducts: 0,
  totalStock: 0,
  warnCount: 0,
  soldOutCount: 0
})

// 查询参数
const queryParams = reactive({
  productName: '',
  stockStatus: '',
  storageType: ''
})

// 当前选中的商品
const currentProduct = ref(null)
const maxStockOut = ref(0)

// 弹窗控制
const stockInVisible = ref(false)
const stockOutVisible = ref(false)
const warnVisible = ref(false)
const recordVisible = ref(false)

// 表单引用
const stockInFormRef = ref(null)
const stockOutFormRef = ref(null)

// 表单数据
const stockInForm = reactive({
  productId: '',
  stock: 1,
  remark: ''
})

const stockOutForm = reactive({
  productId: '',
  stock: 1,
  reason: '',
  remark: ''
})

const warnForm = reactive({
  productId: '',
  productName: '',
  warnValue: 10
})

// ==================== 表单验证规则 ====================
const stockInRules = {
  productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  stock: [{ required: true, message: '请输入入库数量', trigger: 'blur' }]
}

const stockOutRules = {
  productId: [{ required: true, message: '请选择商品', trigger: 'change' }],
  stock: [{ required: true, message: '请输入出库数量', trigger: 'blur' }]
}

// ==================== 辅助函数 ====================
const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const getStockClass = (row) => {
  if (row.stock <= 0) return 'stock-zero'
  if (row.stock <= row.warnValue) return 'stock-warn'
  return ''
}

const getStockPercentage = (row) => {
  if (!row.warnValue || row.warnValue === 0) return 0
  const percentage = (row.stock / row.warnValue) * 100
  return Math.min(percentage, 100)
}

const getStockColor = (row) => {
  if (row.stock <= 0) return '#f56c6c'
  if (row.stock <= row.warnValue) return '#e6a23c'
  return '#67c23a'
}

const getWarnStatusType = (status) => {
  const map = {
    'NORMAL': 'success',
    'WARNING': 'warning',
    'LACK': 'danger'
  }
  return map[status] || 'info'
}

// ==================== API 请求 ====================
// 获取库存统计数据
const getInventoryStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/inventory/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取库存统计数据失败:', error)
  }
}

// 获取库存列表
const getInventoryList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/inventory/list', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        page: page.value,
        pageSize: size.value,
        productName: queryParams.productName || undefined,
        stockStatus: queryParams.stockStatus || undefined,
        storageType: queryParams.storageType || undefined
      }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      tableData.value = data.list || []
      total.value = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取库存列表失败')
    }
  } catch (error) {
    console.error('获取库存列表失败:', error)
    ElMessage.error('获取库存列表失败')
  } finally {
    loading.value = false
  }
}

// 获取商品下拉列表
const getProductList = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/inventory/products', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      productList.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
  }
}

// 获取出入库记录
const getRecordList = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/inventory/record', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        productId: currentProduct.value?.productId,
        page: recordPage.value,
        pageSize: recordSize.value
      }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      recordList.value = data.list || []
      recordTotal.value = data.total || 0
    }
  } catch (error) {
    console.error('获取记录失败:', error)
    ElMessage.error('获取记录失败')
  }
}

// 入库
const submitStockIn = async () => {
  if (!stockInFormRef.value) return

  await stockInFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const token = localStorage.getItem('token')
        const response = await axios.post('/api/merchant/inventory/stock-in', {
          productId: stockInForm.productId,
          stock: stockInForm.stock,
          remark: stockInForm.remark
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.data.code === 200) {
          ElMessage.success('入库成功')
          stockInVisible.value = false
          await getInventoryList()
          await getProductList()
          await getInventoryStatistics()
        } else {
          ElMessage.error(response.data.message || '入库失败')
        }
      } catch (error) {
        console.error('入库失败:', error)
        ElMessage.error('入库失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

// 出库
const submitStockOut = async () => {
  if (!stockOutFormRef.value) return

  await stockOutFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const token = localStorage.getItem('token')
        const response = await axios.post('/api/merchant/inventory/stock-out', {
          productId: stockOutForm.productId,
          stock: stockOutForm.stock,
          reason: stockOutForm.reason,
          remark: stockOutForm.remark
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.data.code === 200) {
          ElMessage.success('出库成功')
          stockOutVisible.value = false
          await getInventoryList()
          await getProductList()
          await getInventoryStatistics()
        } else {
          ElMessage.error(response.data.message || '出库失败')
        }
      } catch (error) {
        console.error('出库失败:', error)
        ElMessage.error('出库失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

// 设置预警
const submitWarn = async () => {
  submitting.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put('/api/merchant/inventory/warn', {
      productId: warnForm.productId,
      warnValue: warnForm.warnValue
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('预警设置成功')
      warnVisible.value = false
      await getInventoryList()
      await getInventoryStatistics()
    } else {
      ElMessage.error(response.data.message || '设置失败')
    }
  } catch (error) {
    console.error('设置预警失败:', error)
    ElMessage.error('设置失败')
  } finally {
    submitting.value = false
  }
}

// 导出数据
const exportData = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/inventory/export', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        productName: queryParams.productName || undefined,
        stockStatus: queryParams.stockStatus || undefined
      },
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `库存列表_${new Date().getTime()}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// ==================== 刷新所有数据 ====================
const refreshAllData = async () => {
  await Promise.all([
    getInventoryList(),
    getInventoryStatistics(),
    getProductList()
  ])
}

// ==================== 事件处理 ====================
const handleSizeChange = (val) => {
  size.value = val
  getInventoryList()
}

const handleCurrentChange = (val) => {
  page.value = val
  getInventoryList()
}

const resetQuery = () => {
  queryParams.productName = ''
  queryParams.stockStatus = ''
  queryParams.storageType = ''
  page.value = 1
  getInventoryList()
}

const filterByStatus = (status) => {
  queryParams.stockStatus = status
  page.value = 1
  getInventoryList()
}

const handleRowClick = (row) => {
  currentProduct.value = row
}

const openStockIn = (row = null) => {
  currentProduct.value = row
  stockInForm.productId = row?.productId || ''
  stockInForm.stock = 1
  stockInForm.remark = ''
  stockInVisible.value = true
}

const openStockOut = (row = null) => {
  currentProduct.value = row
  maxStockOut.value = row?.stock || 0
  stockOutForm.productId = row?.productId || ''
  stockOutForm.stock = maxStockOut.value > 0 ? 1 : 0
  stockOutForm.reason = ''
  stockOutForm.remark = ''
  stockOutVisible.value = true
}

// 商品选择变化
const onProductChange = (productId) => {
  const selectedProduct = productList.value.find(p => p.id === productId)
  if (selectedProduct) {
    maxStockOut.value = selectedProduct.stock || 0
    if (maxStockOut.value > 0) {
      stockOutForm.stock = 1
    } else {
      stockOutForm.stock = 0
    }
  }
}

const openWarn = (row) => {
  warnForm.productId = row.productId
  warnForm.productName = row.productName
  warnForm.warnValue = row.warnValue || 10
  warnVisible.value = true
}

const openRecord = async (row) => {
  currentProduct.value = row
  recordPage.value = 1
  recordVisible.value = true
  await getRecordList()
}

const resetStockInForm = () => {
  if (stockInFormRef.value) {
    stockInFormRef.value.resetFields()
  }
  stockInForm.productId = ''
  stockInForm.stock = 1
  stockInForm.remark = ''
}

const resetStockOutForm = () => {
  if (stockOutFormRef.value) {
    stockOutFormRef.value.resetFields()
  }
  stockOutForm.productId = ''
  stockOutForm.stock = 1
  stockOutForm.reason = ''
  stockOutForm.remark = ''
  maxStockOut.value = 0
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

  refreshAllData()
})
</script>

<style scoped>
.merchant-inventory {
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
.stat-icon.stock { background-color: rgba(103, 194, 58, 0.15); color: #67c23a; }
.stat-icon.warn { background-color: rgba(230, 162, 60, 0.15); color: #e6a23c; }
.stat-icon.out { background-color: rgba(245, 108, 108, 0.15); color: #f56c6c; }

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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 库存样式 */
.stock-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stock-warn {
  color: #e6a23c;
  font-weight: bold;
}

.stock-zero {
  color: #f56c6c;
  font-weight: bold;
}

.stock-alert {
  margin-bottom: 20px;
}

/* 表单样式 */
.unit {
  margin-left: 8px;
  color: #909399;
}

.stock-info {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.stock-error {
  color: #f56c6c;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.pagination-box {
  margin-top: 16px;
  text-align: right;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-inventory {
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
