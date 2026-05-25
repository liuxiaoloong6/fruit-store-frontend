<template>
  <div class="change-pwd">
    <div class="card">
      <h3>修改密码</h3>
      <el-form :model="pwdForm" label-width="120px">
        <el-form-item label="原密码">
          <el-input
            v-model="pwdForm.oldPassword"
            show-password
            placeholder="请输入原密码"
          />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input
            v-model="pwdForm.newPassword"
            show-password
            placeholder="请输入新密码"
          />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input
            v-model="pwdForm.confirmPassword"
            show-password
            placeholder="请再次输入新密码"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doUpdate">确认修改</el-button>
          <el-button @click="goBack">返回</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const api = axios.create({ baseURL: 'http://localhost:8081' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = token
  return config
})

const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const doUpdate = async () => {
  if (!pwdForm.oldPassword || !pwdForm.newPassword || !pwdForm.confirmPassword) {
    return ElMessage.warning('请填写完整')
  }
  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    return ElMessage.error('两次密码不一致')
  }

  try {
    // ✅ 正确后端接口
    const res = await api.post('/admin/profile/updatePassword', {
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword
    })

    if (res.data.code === 200) {
      ElMessage.success('密码修改成功，请重新登录')
      localStorage.removeItem('token')
      router.push('/login')
    } else {
      ElMessage.error(res.data.msg)
    }
  } catch (err) {
    ElMessage.error('修改失败：' + (err.response?.data?.msg || '原密码错误'))
  }
}

const goBack = () => {
  router.push('/admin/profile')
}
</script>

<style scoped>
.change-pwd {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f5f7fa;
}
.card {
  background: white;
  padding: 40px;
  border-radius: 16px;
  width: 500px;
}
h3 {
  text-align: center;
  margin-bottom: 30px;
}
</style>
