<template>
  <div class="profile-container">
    <div class="layout-grid">
      <div class="card info-card">
        <div class="card-header">
          <h3>个人信息</h3>
          <el-button type="text" @click="toggleEdit">{{ isEditing ? '取消' : '编辑' }}</el-button>
        </div>

        <div class="avatar-section">
          <!-- ⭐ 使用固定的头像，不依赖后端 -->
          <img :src="fixedAvatar" alt="头像" class="avatar" />
          <div class="avatar-tip">管理员头像</div>
        </div>

        <el-form :model="form" label-width="80px">
          <el-form-item label="用户名">
            <el-input v-model="form.username" disabled />
          </el-form-item>
          <el-form-item label="真实姓名">
            <el-input v-model="form.realName" :disabled="!isEditing" />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="form.phone" :disabled="!isEditing" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="form.email" :disabled="!isEditing" />
          </el-form-item>
          <el-form-item label="角色">
            <el-input v-model="form.role" disabled />
          </el-form-item>
        </el-form>

        <div class="card-footer" v-if="isEditing">
          <el-button type="primary" @click="saveInfo">保存信息</el-button>
        </div>
      </div>

      <div class="card log-card">
        <div class="card-header">
          <h3>登录日志</h3>
          <router-link to="/admin/change-password">
            <el-button type="primary">修改密码</el-button>
          </router-link>
        </div>

        <el-table :data="loginLogs" border width="100%">
          <el-table-column prop="loginTime" label="登录时间" width="180" />
          <el-table-column prop="ip" label="登录IP" width="150" />
          <el-table-column prop="location" label="地点" />
          <el-table-column prop="status" label="状态">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
                {{ scope.row.status === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const api = axios.create({ baseURL: 'http://localhost:8081' })

// ⭐ 写死的固定头像（可以换成你喜欢的任何图片URL）
const fixedAvatar = 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'

// 从本地拿 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = token
  return config
})

const adminInfo = ref({})
const isEditing = ref(false)

const form = reactive({
  username: '',
  realName: '',
  phone: '',
  email: '',
  role: ''
})

const loginLogs = ref([
  { loginTime: '2026-04-12 14:30:00', ip: '127.0.0.1', location: '本地', status: 'success' }
])

// ====================== 加载后端个人信息 ======================
onMounted(async () => {
  try {
    const res = await api.get('/admin/profile/info')
    adminInfo.value = res.data.data
    Object.assign(form, res.data.data)
  } catch (e) {
    ElMessage.error('加载个人信息失败')
  }
})

const toggleEdit = () => {
  isEditing.value = !isEditing.value
}

// ====================== 保存到后端 ======================
const saveInfo = async () => {
  try {
    await api.post('/admin/profile/update', form)
    adminInfo.value = { ...form }
    isEditing.value = false
    ElMessage.success('保存成功')
  } catch (e) {
    ElMessage.error('保存失败')
  }
}
</script>

<style scoped>
.profile-container {
  padding: 30px;
  background: #f5f7fa;
  min-height: 100vh;
}
.layout-grid {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
}
.card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #409eff;
}
.avatar-section {
  text-align: center;
  margin-bottom: 20px;
}
.avatar-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}
.card-footer {
  margin-top: 20px;
  text-align: center;
}
</style>
