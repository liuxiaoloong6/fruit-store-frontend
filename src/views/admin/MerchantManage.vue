<template>
  <div class="merchant-manage">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="店铺名称">
          <el-input
            v-model="searchForm.storeName"
            placeholder="请输入店铺名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input
            v-model="searchForm.realName"
            placeholder="请输入联系人"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input
            v-model="searchForm.phone"
            placeholder="请输入联系电话"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="商家等级">
          <el-select v-model="searchForm.level" placeholder="请选择等级" clearable>
            <el-option label="普通商家" :value="1" />
            <el-option label="优质商家" :value="2" />
            <el-option label="金牌商家" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已拒绝" value="REJECTED" />
            <el-option label="已禁用" value="DISABLED" />
          </el-select>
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
              <el-icon><Shop /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.merchantCount || 0 }}</div>
              <div class="stat-title">商家总数</div>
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
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon approved">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.approvedCount || 0 }}</div>
              <div class="stat-title">已通过</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon rejected">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.rejectedCount || 0 }}</div>
              <div class="stat-title">已拒绝</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 商家列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>商家列表</span>
          <div>
            <el-button
              type="primary"
              size="small"
              @click="openAddDialog"
            >
              <el-icon><Plus /></el-icon> 添加商家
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
              @click="batchUpdateStatus('DISABLED')"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              批量禁用
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="batchUpdateStatus('APPROVED')"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              批量通过
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="merchantList"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" sortable />
        <el-table-column prop="storeName" label="店铺名称" width="150" />
        <el-table-column prop="realName" label="联系人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
        <el-table-column prop="address" label="店铺地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="level" label="等级" width="100">
          <template #default="scope">
            <el-tag :type="getLevelTag(scope.row.level)">
              {{ getLevelText(scope.row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="productCount" label="商品数" width="80" align="center" />
        <el-table-column prop="orderCount" label="订单数" width="80" align="center" />
        <el-table-column prop="createdAt" label="入驻时间" width="160" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button type="primary" link @click="viewDetail(scope.row)">查看</el-button>
            <el-button type="success" link @click="editMerchant(scope.row)">编辑</el-button>
            <el-button
              v-if="scope.row.status === 'APPROVED'"
              type="warning"
              link
              @click="updateStatus(scope.row, 'DISABLED')"
            >
              禁用
            </el-button>
            <el-button
              v-else-if="scope.row.status === 'DISABLED'"
              type="success"
              link
              @click="updateStatus(scope.row, 'APPROVED')"
            >
              启用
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

    <!-- 商家详情对话框 -->
    <el-dialog v-model="detailVisible" :title="'商家详情 - ' + currentMerchant?.storeName" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="商家ID">{{ currentMerchant?.id }}</el-descriptions-item>
        <el-descriptions-item label="商户账号">{{ currentMerchant?.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="店铺名称">{{ currentMerchant?.storeName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentMerchant?.realName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentMerchant?.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentMerchant?.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="身份证号码">{{ currentMerchant?.idCard || '-' }}</el-descriptions-item>
        <el-descriptions-item label="店铺地址">{{ currentMerchant?.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="商家等级">
          <el-tag :type="getLevelTag(currentMerchant?.level)">
            {{ getLevelText(currentMerchant?.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentMerchant?.status)">
            {{ getStatusText(currentMerchant?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="商品数量">{{ currentMerchant?.productCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="订单数量">{{ currentMerchant?.orderCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="入驻时间">{{ formatDate(currentMerchant?.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="店铺简介" :span="2">{{ currentMerchant?.description || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>资质信息</el-divider>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="营业执照">
          <el-button
            v-if="currentMerchant?.businessLicense"
            type="primary"
            link
            @click="viewDocument(currentMerchant?.businessLicense)"
          >
            查看
          </el-button>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="健康证">
          <el-button
            v-if="currentMerchant?.healthCertificate"
            type="primary"
            link
            @click="viewDocument(currentMerchant?.healthCertificate)"
          >
            查看
          </el-button>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="身份证照片">
          <el-button
            v-if="currentMerchant?.idCardImage"
            type="primary"
            link
            @click="viewDocument(currentMerchant?.idCardImage)"
          >
            查看
          </el-button>
          <span v-else>-</span>
        </el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 添加/编辑商家对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="editMode === 'add' ? '添加商家' : '编辑商家'"
      width="700px"
    >
      <el-form
        :model="editForm"
        :rules="editRules"
        ref="editFormRef"
        label-width="120px"
        @submit.prevent
      >
        <el-tabs type="border-card">
          <el-tab-pane label="基本信息">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="商户账号" prop="username" v-if="editMode === 'add'">
                  <el-input v-model="editForm.username" placeholder="请输入商户账号" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="密码" prop="password" v-if="editMode === 'add'">
                  <el-input v-model="editForm.password" type="password" placeholder="请输入密码" show-password />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="店铺名称" prop="storeName">
                  <el-input v-model="editForm.storeName" placeholder="请输入店铺名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系人" prop="realName">
                  <el-input v-model="editForm.realName" placeholder="请输入联系人" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="联系电话" prop="phone">
                  <el-input v-model="editForm.phone" placeholder="请输入联系电话" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="editForm.email" placeholder="请输入邮箱" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="身份证号码" prop="idCard">
                  <el-input v-model="editForm.idCard" placeholder="请输入身份证号码" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="商家等级" prop="level">
                  <el-select v-model="editForm.level" placeholder="请选择等级">
                    <el-option label="普通商家" :value="1" />
                    <el-option label="优质商家" :value="2" />
                    <el-option label="金牌商家" :value="3" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="店铺地址" prop="address">
              <el-input v-model="editForm.address" type="textarea" :rows="2" placeholder="请输入店铺地址" />
            </el-form-item>

            <el-form-item label="店铺简介" prop="description">
              <el-input v-model="editForm.description" type="textarea" :rows="3" placeholder="请输入店铺简介" />
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="资质信息">
            <el-form-item label="营业执照">
              <el-upload
                class="upload-demo"
                action="#"
                :on-preview="handlePreview"
                :on-remove="handleRemoveLicense"
                :on-change="handleChangeLicense"
                :before-upload="beforeUploadLicense"
                :file-list="licenseFileList"
                list-type="picture-card"
                :limit="1"
                :on-exceed="handleExceed"
                :auto-upload="false"
              >
                <el-icon><Plus /></el-icon>
                <template #tip>
                  <div class="el-upload__tip">支持jpg/png格式，文件不超过100MB</div>
                </template>
              </el-upload>
            </el-form-item>

            <el-form-item label="健康证">
              <el-upload
                class="upload-demo"
                action="#"
                :on-preview="handlePreview"
                :on-remove="handleRemoveHealth"
                :on-change="handleChangeHealth"
                :before-upload="beforeUploadHealth"
                :file-list="healthFileList"
                list-type="picture-card"
                :limit="1"
                :on-exceed="handleExceed"
                :auto-upload="false"
              >
                <el-icon><Plus /></el-icon>
                <template #tip>
                  <div class="el-upload__tip">支持jpg/png格式，文件不超过100MB</div>
                </template>
              </el-upload>
            </el-form-item>

            <el-form-item label="身份证照片">
              <el-upload
                class="upload-demo"
                action="#"
                :on-preview="handlePreview"
                :on-remove="handleRemoveIdCard"
                :on-change="handleChangeIdCard"
                :before-upload="beforeUploadIdCard"
                :file-list="idCardFileList"
                list-type="picture-card"
                :limit="1"
                :on-exceed="handleExceed"
                :auto-upload="false"
              >
                <el-icon><Plus /></el-icon>
                <template #tip>
                  <div class="el-upload__tip">支持jpg/png格式，文件不超过100MB</div>
                </template>
              </el-upload>
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit" :loading="editLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog v-model="statusDialogVisible" :title="'更新商家状态'" width="400px">
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="店铺名称">
          <span>{{ currentMerchant?.storeName }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTag(currentMerchant?.status)">
            {{ getStatusText(currentMerchant?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新状态">
          <el-select v-model="statusForm.status" placeholder="请选择新状态">
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已拒绝" value="REJECTED" />
            <el-option label="已禁用" value="DISABLED" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" v-if="statusForm.status === 'REJECTED'">
          <el-input v-model="statusForm.remark" type="textarea" rows="3" placeholder="请输入拒绝原因" />
        </el-form-item>
        <el-form-item label="备注" v-else>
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
          确定要删除选中的 {{ deleteIds.length }} 个商家吗？此操作不可恢复！
        </span>
        <span v-else>
          确定要删除商家 "{{ currentMerchant?.storeName }}" 吗？此操作不可恢复！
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, WarningFilled, Shop, Timer, SuccessFilled, Warning } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const exporting = ref(false)
const submitting = ref(false)
const editLoading = ref(false)
const batchLoading = ref(false)
const deleteLoading = ref(false)
const batchDeleteLoading = ref(false)
const merchantList = ref([])
const selectedRows = ref([])
const currentMerchant = ref(null)

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 统计数据
const statistics = ref({
  merchantCount: 0,
  pendingCount: 0,
  approvedCount: 0,
  rejectedCount: 0
})

// 搜索表单
const searchForm = reactive({
  storeName: '',
  realName: '',
  phone: '',
  level: null,
  status: ''
})

// 对话框显示状态
const detailVisible = ref(false)
const editDialogVisible = ref(false)
const statusDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const editMode = ref('add') // 'add' 或 'edit'

// 编辑表单
const editFormRef = ref(null)
const editForm = reactive({
  id: null,
  username: '',
  password: '',
  storeName: '',
  realName: '',
  phone: '',
  email: '',
  idCard: '',
  address: '',
  level: 1,
  description: '',
  businessLicense: '',
  healthCertificate: '',
  idCardImage: ''
})

// 文件列表
const licenseFileList = ref([])
const healthFileList = ref([])
const idCardFileList = ref([])

// 编辑表单验证规则
const editRules = {
  username: [
    { required: true, message: '请输入商户账号', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  storeName: [
    { required: true, message: '请输入店铺名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '请输入联系人', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号码', trigger: 'blur' },
    { pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '请输入正确的身份证号码', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '请选择商家等级', trigger: 'change' }
  ]
}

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
const formatDate = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const getLevelTag = (level) => {
  const map = {
    1: 'info',
    2: 'success',
    3: 'warning'
  }
  return map[level] || 'info'
}

const getLevelText = (level) => {
  const map = {
    1: '普通商家',
    2: '优质商家',
    3: '金牌商家'
  }
  return map[level] || level
}

const getStatusTag = (status) => {
  const map = {
    'APPROVED': 'success',
    'PENDING': 'info',
    'REJECTED': 'danger',
    'DISABLED': 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    'APPROVED': '已通过',
    'PENDING': '待审核',
    'REJECTED': '已拒绝',
    'DISABLED': '已禁用'
  }
  return map[status] || status
}

// ==================== 文件上传方法 ====================
const handlePreview = (file) => {
  window.open(file.url, '_blank')
}

const handleExceed = () => {
  ElMessage.warning('只能上传一个文件，请先移除已上传的文件')
}

// 营业执照上传相关
const handleChangeLicense = (file, fileList) => {
  licenseFileList.value = fileList
  if (file.status === 'ready' || file.status === 'success') {
    const url = URL.createObjectURL(file.raw)
    editForm.businessLicense = url

    // 更新fileList中的url
    const newFileList = [...fileList]
    const index = newFileList.findIndex(f => f.uid === file.uid)
    if (index !== -1) {
      newFileList[index].url = url
    }
    licenseFileList.value = newFileList
  }
}

const handleRemoveLicense = (file, fileList) => {
  licenseFileList.value = fileList
  if (fileList.length === 0) {
    editForm.businessLicense = ''
  }
  if (file.url) {
    URL.revokeObjectURL(file.url)
  }
}

const beforeUploadLicense = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isImage) {
    ElMessage.error('只能上传图片格式!')
    return false
  }
  if (!isLt100M) {
    ElMessage.error('图片大小不能超过 100MB!')
    return false
  }
  return true
}

// 健康证上传相关
const handleChangeHealth = (file, fileList) => {
  healthFileList.value = fileList
  if (file.status === 'ready' || file.status === 'success') {
    const url = URL.createObjectURL(file.raw)
    editForm.healthCertificate = url

    const newFileList = [...fileList]
    const index = newFileList.findIndex(f => f.uid === file.uid)
    if (index !== -1) {
      newFileList[index].url = url
    }
    healthFileList.value = newFileList
  }
}

const handleRemoveHealth = (file, fileList) => {
  healthFileList.value = fileList
  if (fileList.length === 0) {
    editForm.healthCertificate = ''
  }
  if (file.url) {
    URL.revokeObjectURL(file.url)
  }
}

const beforeUploadHealth = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isImage) {
    ElMessage.error('只能上传图片格式!')
    return false
  }
  if (!isLt100M) {
    ElMessage.error('图片大小不能超过 100MB!')
    return false
  }
  return true
}

// 身份证上传相关
const handleChangeIdCard = (file, fileList) => {
  idCardFileList.value = fileList
  if (file.status === 'ready' || file.status === 'success') {
    const url = URL.createObjectURL(file.raw)
    editForm.idCardImage = url

    const newFileList = [...fileList]
    const index = newFileList.findIndex(f => f.uid === file.uid)
    if (index !== -1) {
      newFileList[index].url = url
    }
    idCardFileList.value = newFileList
  }
}

const handleRemoveIdCard = (file, fileList) => {
  idCardFileList.value = fileList
  if (fileList.length === 0) {
    editForm.idCardImage = ''
  }
  if (file.url) {
    URL.revokeObjectURL(file.url)
  }
}

const beforeUploadIdCard = (file) => {
  const isImage = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isImage) {
    ElMessage.error('只能上传图片格式!')
    return false
  }
  if (!isLt100M) {
    ElMessage.error('图片大小不能超过 100MB!')
    return false
  }
  return true
}

// ==================== API 请求 ====================
// 获取商家列表
const fetchMerchantList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      storeName: searchForm.storeName || undefined,
      realName: searchForm.realName || undefined,
      phone: searchForm.phone || undefined,
      level: searchForm.level,
      status: searchForm.status || undefined
    }

    console.log('请求商家列表参数:', params)

    const response = await axios.get('/api/admin/merchants', {
      headers: { 'Authorization': `Bearer ${token}` },
      params
    })

    console.log('商家列表响应:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data
      merchantList.value = data.list || []
      pagination.total = data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取商家列表失败')
    }
  } catch (error) {
    console.error('获取商家列表失败:', error)
    ElMessage.error('获取商家列表失败，请检查网络')
  } finally {
    loading.value = false
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/admin/merchants/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  pagination.currentPage = 1
  fetchMerchantList()
}

const resetSearch = () => {
  searchForm.storeName = ''
  searchForm.realName = ''
  searchForm.phone = ''
  searchForm.level = null
  searchForm.status = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  fetchMerchantList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  fetchMerchantList()
}

const handleSelectionChange = (val) => {
  selectedRows.value = val
}

// 查看详情
const viewDetail = (row) => {
  currentMerchant.value = row
  detailVisible.value = true
}

// 查看文档
const viewDocument = (url) => {
  if (!url) {
    ElMessage.warning('文件不存在')
    return
  }

  // 构建完整的图片 URL
  let imageUrl = url
  if (url.startsWith('/uploads/')) {
    // 使用你的后端地址
    imageUrl = 'http://localhost:8081' + url
  }

  // 在新标签页打开图片
  window.open(imageUrl, '_blank')
}

// 打开添加对话框
const openAddDialog = () => {
  editMode.value = 'add'
  editForm.id = null
  editForm.username = ''
  editForm.password = ''
  editForm.storeName = ''
  editForm.realName = ''
  editForm.phone = ''
  editForm.email = ''
  editForm.idCard = ''
  editForm.address = ''
  editForm.level = 1
  editForm.description = ''
  editForm.businessLicense = ''
  editForm.healthCertificate = ''
  editForm.idCardImage = ''

  // 清空文件列表
  licenseFileList.value = []
  healthFileList.value = []
  idCardFileList.value = []

  // 重置表单验证
  if (editFormRef.value) {
    editFormRef.value.clearValidate()
  }

  editDialogVisible.value = true
}

// 编辑商家
const editMerchant = (row) => {
  editMode.value = 'edit'
  currentMerchant.value = row
  editForm.id = row.id
  editForm.username = row.username || ''
  editForm.password = ''  // 编辑时密码留空
  editForm.storeName = row.storeName
  editForm.realName = row.realName
  editForm.phone = row.phone
  editForm.email = row.email || ''
  editForm.idCard = row.idCard || ''
  editForm.address = row.address || ''
  editForm.level = row.level || 1
  editForm.description = row.description || ''
  editForm.businessLicense = row.businessLicense || ''
  editForm.healthCertificate = row.healthCertificate || ''
  editForm.idCardImage = row.idCardImage || ''

  // 设置文件列表（如果有）
  if (row.businessLicense) {
    licenseFileList.value = [{ name: '营业执照', url: row.businessLicense, uid: Date.now() }]
  } else {
    licenseFileList.value = []
  }
  if (row.healthCertificate) {
    healthFileList.value = [{ name: '健康证', url: row.healthCertificate, uid: Date.now() + 1 }]
  } else {
    healthFileList.value = []
  }
  if (row.idCardImage) {
    idCardFileList.value = [{ name: '身份证', url: row.idCardImage, uid: Date.now() + 2 }]
  } else {
    idCardFileList.value = []
  }

  // 重置表单验证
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

        // 准备提交的数据
        const submitData = { ...editForm }

        // 如果是编辑模式且密码为空，删除密码字段
        if (editMode.value === 'edit' && !submitData.password) {
          delete submitData.password
        }

        console.log('提交数据:', submitData)

        if (editMode.value === 'add') {
          const response = await axios.post('/api/admin/merchants', submitData, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (response.data.code === 200) {
            ElMessage.success('添加成功')
            editDialogVisible.value = false
            fetchMerchantList()
            fetchStatistics()
          }
        } else {
          const response = await axios.put(`/api/admin/merchants/${editForm.id}`, submitData, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          if (response.data.code === 200) {
            ElMessage.success('修改成功')
            editDialogVisible.value = false
            fetchMerchantList()
            fetchStatistics()
          }
        }
      } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('操作失败')
      } finally {
        editLoading.value = false
      }
    }
  })
}

// 更新状态
const updateStatus = (row, status) => {
  currentMerchant.value = row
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
      const response = await axios.put('/api/admin/merchants/batch-status', {
        ids: batchIds.value,
        status: statusForm.status,
        remark: statusForm.remark
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.data.code === 200) {
        ElMessage.success(`批量更新成功，共处理 ${batchIds.value.length} 个商家`)
      }
    } else {
      const response = await axios.put(`/api/admin/merchants/${currentMerchant.value.id}/status`, {
        status: statusForm.status,
        remark: statusForm.remark
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.data.code === 200) {
        ElMessage.success('状态更新成功')
      }
    }

    statusDialogVisible.value = false
    fetchMerchantList()
    fetchStatistics()
  } catch (error) {
    console.error('更新状态失败:', error)
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
    batchLoading.value = false
  }
}

// 处理删除
const handleDelete = (row) => {
  currentMerchant.value = row
  deleteBatchMode.value = false
  deleteIds.value = [row.id]
  deleteDialogVisible.value = true
}

// 批量删除
const batchDelete = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请至少选择一个商家')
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
      const response = await axios.delete('/api/admin/merchants/batch', {
        headers: { 'Authorization': `Bearer ${token}` },
        data: { ids: deleteIds.value }
      })
      if (response.data.code === 200) {
        ElMessage.success(`批量删除成功，共删除 ${deleteIds.value.length} 个商家`)
      }
    } else {
      const response = await axios.delete(`/api/admin/merchants/${currentMerchant.value.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.data.code === 200) {
        ElMessage.success('删除成功')
      }
    }

    deleteDialogVisible.value = false
    fetchMerchantList()
    fetchStatistics()
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败')
  } finally {
    deleteLoading.value = false
    batchDeleteLoading.value = false
  }
}

// 导出数据
const handleExport = async () => {
  exporting.value = true
  try {
    const token = localStorage.getItem('token')

    const response = await axios.get('/api/admin/merchants/export', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: {
        storeName: searchForm.storeName || undefined,
        realName: searchForm.realName || undefined,
        phone: searchForm.phone || undefined,
        level: searchForm.level,
        status: searchForm.status || undefined
      },
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `商家列表_${new Date().getTime()}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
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
  fetchMerchantList()
})
</script>

<style scoped>
.merchant-manage {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

/* 修复搜索栏选择框太小的问题 */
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
.search-form .el-input {
  width: 100%;
}

/* 确保下拉菜单有足够宽度 */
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

.stat-icon.pending {
  background-color: rgba(230, 162, 60, 0.15);
  color: #e6a23c;
}

.stat-icon.approved {
  background-color: rgba(103, 194, 58, 0.15);
  color: #67c23a;
}

.stat-icon.rejected {
  background-color: rgba(245, 108, 108, 0.15);
  color: #f56c6c;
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

/* 上传组件样式 */
:deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
  line-height: 100px;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100px;
  height: 100px;
}

.upload-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.el-upload__tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
  line-height: 1.4;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-manage {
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
