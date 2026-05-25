<template>
  <div class="user-manage">
    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入用户名/手机号/邮箱"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="用户类型">
          <el-select v-model="searchForm.userType" placeholder="请选择用户类型" clearable>
            <el-option label="普通用户" value="USER" />
            <el-option label="商家" value="MERCHANT" />
            <el-option label="管理员" value="ADMIN" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" @click="handleExport" :loading="exporting">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>用户列表</span>
          <div>
            <el-button
              type="primary"
              size="small"
              @click="openAddDialog"
            >
              <el-icon><Plus /></el-icon> 添加用户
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
              type="danger"
              size="small"
              @click="batchUpdateStatus(0)"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              批量禁用
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="batchUpdateStatus(1)"
              :disabled="!selectedRows.length"
              :loading="batchLoading"
            >
              批量激活
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="userList"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" sortable />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
        <el-table-column prop="userType" label="用户类型" width="100">
          <template #default="scope">
            <el-tag :type="getUserTypeTag(scope.row.userType)">
              {{ getUserTypeText(scope.row.userType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="180" sortable />
        <el-table-column prop="lastLoginTime" label="最后登录" width="180" />
        <el-table-column label="操作" fixed="right" width="280">
          <template #default="scope">
            <el-button type="primary" link @click="viewDetail(scope.row)">查看</el-button>
            <el-button
              v-if="scope.row.status === 1"
              type="warning"
              link
              @click="updateStatus(scope.row, 0)"
            >
              禁用
            </el-button>
            <el-button
              v-else
              type="success"
              link
              @click="updateStatus(scope.row, 1)"
            >
              激活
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

    <!-- 用户详情对话框 -->
    <el-dialog v-model="detailVisible" :title="'用户详情 - ' + currentUser?.username" width="600px">
      <el-descriptions :column="2" border v-if="currentUser">
        <el-descriptions-item label="用户ID">{{ currentUser.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ currentUser.nickname || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentUser.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentUser.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户类型">
          <el-tag :type="getUserTypeTag(currentUser.userType)">
            {{ getUserTypeText(currentUser.userType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentUser.status === 1 ? 'success' : 'danger'">
            {{ currentUser.status === 1 ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ currentUser.createTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="最后登录">{{ currentUser.lastLoginTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="登录失败次数">{{ currentUser.loginFailedCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="锁定时间">{{ currentUser.loginLockTime || '-' }}</el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog v-model="statusDialogVisible" :title="'更新用户状态'" width="400px">
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="用户名">
          <span>{{ currentUser?.username }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="currentUser?.status === 1 ? 'success' : 'danger'">
            {{ currentUser?.status === 1 ? '正常' : '禁用' }}
          </el-tag>
        </el-form-item>
        <el-form-item label="新状态">
          <el-select v-model="statusForm.status" placeholder="请选择新状态">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="0" />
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

    <!-- 添加用户对话框 -->
    <el-dialog v-model="addDialogVisible" title="添加用户" width="500px">
      <el-form
        :model="addForm"
        :rules="addRules"
        ref="addFormRef"
        label-width="100px"
        @submit.prevent
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="addForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="addForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="addForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="addForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="addForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="addForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="用户类型" prop="userType">
          <el-select v-model="addForm.userType" placeholder="请选择用户类型">
            <el-option label="普通用户" value="USER" />
            <el-option label="商家" value="MERCHANT" />
            <el-option label="管理员" value="ADMIN" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddUser" :loading="addLoading">确认添加</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="deleteDialogVisible" :title="deleteBatchMode ? '批量删除确认' : '删除确认'" width="400px">
      <div class="delete-confirm-content">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <span v-if="deleteBatchMode">
          确定要删除选中的 {{ deleteIds.length }} 个用户吗？此操作不可恢复！
        </span>
        <span v-else>
          确定要删除用户 "{{ currentUser?.username }}" 吗？此操作不可恢复！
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
import { Plus, Delete, WarningFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// 状态
const loading = ref(false)
const exporting = ref(false)
const submitting = ref(false)
const batchLoading = ref(false)
const addLoading = ref(false)
const deleteLoading = ref(false)
const batchDeleteLoading = ref(false)
const userList = ref([])
const selectedRows = ref([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: null,
  userType: ''
})

// 详情对话框
const detailVisible = ref(false)
const currentUser = ref(null)

// 状态更新对话框
const statusDialogVisible = ref(false)
const statusForm = reactive({
  status: null,
  remark: ''
})
const batchMode = ref(false)
const batchIds = ref([])

// 添加用户对话框
const addDialogVisible = ref(false)
const addFormRef = ref(null)
const addForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  nickname: '',
  phone: '',
  email: '',
  userType: 'USER'
})

// 添加表单验证规则
const addRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== addForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  userType: [
    { required: true, message: '请选择用户类型', trigger: 'change' }
  ]
}

// 删除对话框
const deleteDialogVisible = ref(false)
const deleteBatchMode = ref(false)
const deleteIds = ref([])

// 获取用户类型标签样式
const getUserTypeTag = (userType) => {
  const map = {
    'ADMIN': 'danger',
    'MERCHANT': 'warning',
    'USER': 'success'
  }
  return map[userType] || 'info'
}

// 获取用户类型文本
const getUserTypeText = (userType) => {
  const map = {
    'ADMIN': '管理员',
    'MERCHANT': '商家',
    'USER': '普通用户'
  }
  return map[userType] || userType
}

// 获取用户列表
const fetchUserList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    console.log('========== 开始请求用户列表 ==========')
    console.log('请求参数:', {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status,
      userType: searchForm.userType || undefined
    })

    const response = await axios.get('/api/admin/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      params: {
        page: pagination.currentPage,
        pageSize: pagination.pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status,
        userType: searchForm.userType || undefined
      }
    })

    console.log('API响应状态:', response.status)
    console.log('API响应数据:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data
      console.log('处理后的数据:', data)

      if (data && data.list) {
        userList.value = data.list
        pagination.total = data.total || 0
        console.log(`成功加载 ${userList.value.length} 条数据，总数 ${pagination.total}`)

        // 打印第一条数据作为示例
        if (userList.value.length > 0) {
          console.log('第一条数据示例:', userList.value[0])
        }
      } else {
        console.warn('数据格式不正确:', data)
        userList.value = []
        pagination.total = 0
      }
    } else {
      console.error('API返回错误:', response.data.message)
      ElMessage.error(response.data.message || '获取用户列表失败')
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
    if (error.response) {
      console.error('错误状态码:', error.response.status)
      console.error('错误数据:', error.response.data)
      ElMessage.error(`请求失败: ${error.response.status} - ${error.response.data?.message || '未知错误'}`)
    } else if (error.request) {
      console.error('没有收到响应:', error.request)
      ElMessage.error('服务器无响应，请检查后端服务是否启动')
    } else {
      console.error('请求配置错误:', error.message)
      ElMessage.error('请求配置错误: ' + error.message)
    }
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  console.log('执行搜索，关键词:', searchForm.keyword)
  pagination.currentPage = 1
  fetchUserList()
}

// 重置搜索
const resetSearch = () => {
  console.log('重置搜索条件')
  searchForm.keyword = ''
  searchForm.status = null
  searchForm.userType = ''
  handleSearch()
}

// 分页
const handleSizeChange = (val) => {
  console.log('每页条数变化:', val)
  pagination.pageSize = val
  fetchUserList()
}

const handleCurrentChange = (val) => {
  console.log('当前页码变化:', val)
  pagination.currentPage = val
  fetchUserList()
}

// 选择
const handleSelectionChange = (val) => {
  selectedRows.value = val
  console.log('选中行数:', val.length)
}

// 查看详情
const viewDetail = async (row) => {
  console.log('查看用户详情:', row.id, row.username)
  currentUser.value = row
  detailVisible.value = true

  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/admin/users/${row.id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    console.log('用户详情响应:', response.data)

    if (response.data.code === 200) {
      currentUser.value = response.data.data
    }
  } catch (error) {
    console.error('获取用户详情失败:', error)
    ElMessage.error('获取用户详情失败')
  }
}

// 更新状态
const updateStatus = (row, status) => {
  console.log('更新用户状态:', row.id, row.username, '新状态:', status)
  currentUser.value = row
  statusForm.status = status
  statusForm.remark = ''
  batchMode.value = false
  statusDialogVisible.value = true
}

// 批量更新状态
const batchUpdateStatus = (status) => {
  console.log('批量更新状态，选中用户数:', selectedRows.value.length, '新状态:', status)
  batchMode.value = true
  batchIds.value = selectedRows.value.map(item => item.id)
  statusForm.status = status
  statusForm.remark = ''
  statusDialogVisible.value = true
}

// 提交状态更新
const submitStatusUpdate = async () => {
  if (statusForm.status === null) {
    ElMessage.warning('请选择状态')
    return
  }

  submitting.value = true

  try {
    const token = localStorage.getItem('token')
    console.log('提交状态更新:', {
      mode: batchMode.value ? '批量' : '单个',
      ids: batchMode.value ? batchIds.value : [currentUser.value.id],
      status: statusForm.status,
      remark: statusForm.remark
    })

    if (batchMode.value) {
      // 批量更新
      batchLoading.value = true
      const response = await axios.put('/api/admin/users/batch-status', {
        ids: batchIds.value,
        status: statusForm.status,
        remark: statusForm.remark
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('批量更新响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success(`批量更新成功，共处理 ${batchIds.value.length} 个用户`)
      }
    } else {
      // 单个更新
      const response = await axios.put(`/api/admin/users/${currentUser.value.id}/status`, {
        status: statusForm.status,
        remark: statusForm.remark
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('单个更新响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success('状态更新成功')
      }
    }

    statusDialogVisible.value = false
    fetchUserList()
  } catch (error) {
    console.error('更新状态失败:', error)
    if (error.response) {
      ElMessage.error(`操作失败: ${error.response.data?.message || '服务器错误'}`)
    } else {
      ElMessage.error('操作失败，请重试')
    }
  } finally {
    submitting.value = false
    batchLoading.value = false
  }
}

// 导出数据
const handleExport = async () => {
  exporting.value = true
  try {
    const token = localStorage.getItem('token')

    console.log('导出用户列表，参数:', {
      keyword: searchForm.keyword || undefined,
      status: searchForm.status,
      userType: searchForm.userType || undefined
    })

    const response = await axios.get('/api/admin/users/export', {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      params: {
        keyword: searchForm.keyword || undefined,
        status: searchForm.status,
        userType: searchForm.userType || undefined
      },
      responseType: 'blob'
    })

    // 创建下载链接
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `用户列表_${new Date().getTime()}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  } finally {
    exporting.value = false
  }
}

// 打开添加用户对话框
const openAddDialog = () => {
  addForm.username = ''
  addForm.password = ''
  addForm.confirmPassword = ''
  addForm.nickname = ''
  addForm.phone = ''
  addForm.email = ''
  addForm.userType = 'USER'
  addDialogVisible.value = true
}

// 提交添加用户
const submitAddUser = async () => {
  if (!addFormRef.value) return

  await addFormRef.value.validate(async (valid) => {
    if (valid) {
      addLoading.value = true
      try {
        const token = localStorage.getItem('token')

        // 移除确认密码字段
        const { confirmPassword, ...submitData } = addForm

        console.log('提交添加用户:', submitData)

        const response = await axios.post('/api/admin/users', submitData, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        console.log('添加用户响应:', response.data)

        if (response.data.code === 200) {
          ElMessage.success('用户添加成功')
          addDialogVisible.value = false
          fetchUserList()
        } else {
          ElMessage.error(response.data.message || '添加失败')
        }
      } catch (error) {
        console.error('添加用户失败:', error)
        if (error.response) {
          ElMessage.error(`添加失败: ${error.response.data?.message || '服务器错误'}`)
        } else {
          ElMessage.error('添加失败，请重试')
        }
      } finally {
        addLoading.value = false
      }
    }
  })
}

// 处理单个删除
const handleDelete = (row) => {
  currentUser.value = row
  deleteBatchMode.value = false
  deleteIds.value = [row.id]
  deleteDialogVisible.value = true
}

// 批量删除
const batchDelete = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请至少选择一个用户')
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
      // 批量删除
      console.log('批量删除用户，IDs:', deleteIds.value)

      const response = await axios.delete('/api/admin/users/batch', {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        data: {
          ids: deleteIds.value
        }
      })

      console.log('批量删除响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success(`批量删除成功，共删除 ${deleteIds.value.length} 个用户`)
      }
    } else {
      // 单个删除
      console.log('删除用户，ID:', currentUser.value.id)

      const response = await axios.delete(`/api/admin/users/${currentUser.value.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('删除用户响应:', response.data)

      if (response.data.code === 200) {
        ElMessage.success('用户删除成功')
      }
    }

    deleteDialogVisible.value = false
    fetchUserList()
  } catch (error) {
    console.error('删除用户失败:', error)
    if (error.response) {
      ElMessage.error(`删除失败: ${error.response.data?.message || '服务器错误'}`)
    } else {
      ElMessage.error('删除失败，请重试')
    }
  } finally {
    deleteLoading.value = false
    batchDeleteLoading.value = false
  }
}

// 生命周期
onMounted(() => {
  console.log('UserManage 组件已加载')

  // 检查登录
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')

  console.log('登录状态:', { token: !!token, userType })

  if (!token || userType !== 'ADMIN') {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  fetchUserList()
})
</script>

<style scoped>
.user-manage {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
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

/* 响应式 */
@media (max-width: 768px) {
  .user-manage {
    padding: 10px;
  }

  .search-form {
    flex-direction: column;
  }

  .search-form .el-form-item {
    width: 100%;
    margin-right: 0;
  }
}
</style>
