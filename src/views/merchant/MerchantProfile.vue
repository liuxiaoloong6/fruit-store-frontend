<template>
  <div class="merchant-profile">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>🏢 商家资料</h2>
        <p>查看您的商家信息</p>
      </div>
      <div class="header-right">
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <!-- 左侧：商家头像和基本信息 -->
      <el-col :xs="24" :md="8">
        <el-card class="avatar-card" shadow="hover">
          <div class="avatar-section">
            <div class="avatar-wrapper">
              <el-avatar
                :size="120"
                :src="getFullImageUrl(formData.avatar) || defaultAvatar"
                class="merchant-avatar"
              />
            </div>
            <h3 class="merchant-name">{{ formData.storeName || '商家名称' }}</h3>
            <p class="merchant-id">ID: {{ formData.id || '--' }}</p>
          </div>

          <el-divider />

          <div class="info-section">
            <div class="info-item">
              <div class="info-label">
                <el-icon><Calendar /></el-icon>
                入驻时间
              </div>
              <div class="info-value">{{ formatDate(formData.createdAt) }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <el-icon><Clock /></el-icon>
                最后更新
              </div>
              <div class="info-value">{{ formatDate(formData.updatedAt) }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <el-icon><CircleCheck /></el-icon>
                入驻状态
              </div>
              <div class="info-value">
                <el-tag :type="getStatusTagType(formData.status)" size="small">
                  {{ getStatusText(formData.status) }}
                </el-tag>
              </div>
            </div>
            <div class="info-item">
              <div class="info-label">
                <el-icon><Medal /></el-icon>
                商家等级
              </div>
              <div class="info-value">
                <el-tag :type="getLevelTagType(formData.level)" size="small">
                  {{ getLevelText(formData.level) }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 联系信息卡片 -->
        <el-card class="contact-card" shadow="hover" style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span>📞 联系信息</span>
            </div>
          </template>
          <div class="contact-info">
            <div class="contact-item">
              <el-icon><Phone /></el-icon>
              <span>{{ formData.phone || '未设置' }}</span>
            </div>
            <div class="contact-item">
              <el-icon><Message /></el-icon>
              <span>{{ formData.email || '未设置' }}</span>
            </div>
            <div class="contact-item">
              <el-icon><Location /></el-icon>
              <span>{{ formData.address || '未设置' }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：详细信息 -->
      <el-col :xs="24" :md="16">
        <el-card class="form-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>📝 详细信息</span>
            </div>
          </template>

          <el-descriptions :column="1" border>
            <el-descriptions-item label="商家账号">
              {{ formData.username || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="商家名称">
              {{ formData.storeName || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="真实姓名">
              {{ formData.realName || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="身份证号码">
              {{ maskIdCard(formData.idCard) || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="商家简介">
              {{ formData.description || '暂无简介' }}
            </el-descriptions-item>
            <el-descriptions-item label="店铺地址">
              {{ formData.address || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="营业执照">
              <template v-if="formData.businessLicense">
                <el-link type="primary" @click="previewImage(formData.businessLicense)">
                  点击查看
                </el-link>
              </template>
              <template v-else>未上传</template>
            </el-descriptions-item>
            <el-descriptions-item label="健康证">
              <template v-if="formData.healthCertificate">
                <el-link type="primary" @click="previewImage(formData.healthCertificate)">
                  点击查看
                </el-link>
              </template>
              <template v-else>未上传</template>
            </el-descriptions-item>
            <el-descriptions-item label="身份证照片">
              <template v-if="formData.idCardImage">
                <el-link type="primary" @click="previewImage(formData.idCardImage)">
                  点击查看
                </el-link>
              </template>
              <template v-else>未上传</template>
            </el-descriptions-item>
            <el-descriptions-item label="最后登录时间">
              {{ formatDate(formData.lastLoginTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="最后登录IP">
              {{ formData.lastLoginIp || '--' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 安全设置卡片 -->
        <el-card class="security-card" shadow="hover" style="margin-top: 20px">
          <template #header>
            <div class="card-header">
              <span>🔐 安全设置</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="security-item">
                <div class="security-info">
                  <div class="security-title">登录密码</div>
                  <div class="security-desc">定期更换密码可以增强账户安全</div>
                </div>
                <el-button type="primary" plain @click="showChangePasswordDialog">修改密码</el-button>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="security-item">
                <div class="security-info">
                  <div class="security-title">手机绑定</div>
                  <div class="security-desc">{{ formData.phone || '未绑定手机号' }}</div>
                </div>
                <el-button type="primary" plain @click="showBindPhoneDialog">绑定手机</el-button>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <!-- ⭐ 图片预览对话框 - 修复图片路径 -->
    <el-dialog v-model="imagePreviewVisible" title="图片预览" width="600px">
      <img :src="getFullImageUrl(previewImageUrl)" style="width: 100%" @error="handleImageError" />
    </el-dialog>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="500px">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleChangePassword" :loading="changingPassword">确定</el-button>
      </template>
    </el-dialog>

    <!-- 绑定手机对话框 -->
    <el-dialog v-model="phoneDialogVisible" title="绑定手机" width="500px">
      <el-form :model="phoneForm" :rules="phoneRules" ref="phoneFormRef" label-width="100px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="phoneForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="验证码" prop="verifyCode">
          <div class="verify-code-input">
            <el-input v-model="phoneForm.verifyCode" placeholder="请输入验证码" />
            <el-button
              :disabled="countdown > 0"
              @click="sendVerifyCode"
              :loading="sendingCode"
            >
              {{ countdown > 0 ? `${countdown}秒后重试` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="phoneDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleBindPhone" :loading="bindingPhone">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Refresh, Calendar, Clock, CircleCheck, Medal,
  Phone, Message, Location
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// 默认头像
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
const defaultImage = 'https://via.placeholder.com/500x500?text=No+Image'

// ==================== 状态定义 ====================
const loading = ref(false)
const changingPassword = ref(false)
const bindingPhone = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const passwordDialogVisible = ref(false)
const phoneDialogVisible = ref(false)
const imagePreviewVisible = ref(false)
const previewImageUrl = ref('')

const passwordFormRef = ref(null)
const phoneFormRef = ref(null)

// 表单数据
const formData = reactive({
  id: '',
  username: '',
  storeName: '',
  realName: '',
  idCard: '',
  phone: '',
  email: '',
  avatar: '',
  description: '',
  address: '',
  businessLicense: '',
  healthCertificate: '',
  idCardImage: '',
  status: '',
  level: 0,
  createdAt: '',
  updatedAt: '',
  lastLoginTime: '',
  lastLoginIp: ''
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 手机表单
const phoneForm = reactive({
  phone: '',
  verifyCode: ''
})

// ==================== 辅助函数 ====================

// ⭐ 图片URL处理函数
const getFullImageUrl = (url) => {
  if (!url) return defaultImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// 图片加载失败处理
const handleImageError = (e) => {
  e.target.src = defaultImage
}

const getStatusText = (status) => {
  const map = {
    'PENDING': '待审核',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝',
    'DISABLED': '已禁用'
  }
  return map[status] || status
}

const getStatusTagType = (status) => {
  const map = {
    'PENDING': 'warning',
    'APPROVED': 'success',
    'REJECTED': 'danger',
    'DISABLED': 'info'
  }
  return map[status] || 'info'
}

// 商家等级文本
const getLevelText = (level) => {
  const map = {
    1: '普通商家',
    2: '银牌商家',
    3: '金牌商家'
  }
  return map[level] || '普通商家'
}

// 商家等级标签样式
const getLevelTagType = (level) => {
  const map = {
    1: 'info',
    2: 'warning',
    3: 'danger'
  }
  return map[level] || 'info'
}

const formatDate = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const maskIdCard = (idCard) => {
  if (!idCard) return ''
  if (idCard.length === 18) {
    return idCard.substring(0, 6) + '********' + idCard.substring(14)
  }
  if (idCard.length === 15) {
    return idCard.substring(0, 6) + '******' + idCard.substring(12)
  }
  return idCard
}

// 密码验证规则
const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6到20个字符之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const phoneRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  verifyCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 6, message: '验证码长度为6位', trigger: 'blur' }
  ]
}

// ==================== API 请求 ====================
// 获取商家资料
const getMerchantProfile = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/profile', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      Object.assign(formData, data)
    } else {
      ElMessage.error(response.data.message || '获取资料失败')
    }
  } catch (error) {
    console.error('获取商家资料失败:', error)
    ElMessage.error('获取资料失败')
  } finally {
    loading.value = false
  }
}

// 修改密码
const changePassword = async () => {
  changingPassword.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put('/api/merchant/change-password', {
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('密码修改成功，请重新登录')
      setTimeout(() => {
        router.push('/login')
      }, 1500)
    } else {
      ElMessage.error(response.data.message || '修改失败')
    }
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error('修改失败')
  } finally {
    changingPassword.value = false
  }
}

// 绑定手机
const bindPhone = async () => {
  bindingPhone.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put('/api/merchant/bind-phone', {
      phone: phoneForm.phone,
      verifyCode: phoneForm.verifyCode
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('绑定成功')
      phoneDialogVisible.value = false
      await getMerchantProfile()
    } else {
      ElMessage.error(response.data.message || '绑定失败')
    }
  } catch (error) {
    console.error('绑定手机失败:', error)
    ElMessage.error('绑定失败')
  } finally {
    bindingPhone.value = false
  }
}

// 发送验证码
const sendVerifyCode = async () => {
  if (!phoneForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }

  if (!/^1[3-9]\d{9}$/.test(phoneForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  sendingCode.value = true
  try {
    const response = await axios.post('/api/merchant/send-verify-code', {
      phone: phoneForm.phone
    })

    if (response.data.code === 200) {
      ElMessage.success('验证码已发送')
      countdown.value = 60
      const timer = setInterval(() => {
        if (countdown.value > 0) {
          countdown.value--
        } else {
          clearInterval(timer)
        }
      }, 1000)
    } else {
      ElMessage.error(response.data.message || '发送失败')
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
    ElMessage.error('发送失败')
  } finally {
    sendingCode.value = false
  }
}

// ==================== 事件处理 ====================
const refreshData = () => {
  getMerchantProfile()
}

const previewImage = (url) => {
  previewImageUrl.value = url
  imagePreviewVisible.value = true
}

const showChangePasswordDialog = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      await changePassword()
    }
  })
}

const showBindPhoneDialog = () => {
  phoneForm.phone = ''
  phoneForm.verifyCode = ''
  phoneDialogVisible.value = true
}

const handleBindPhone = async () => {
  if (!phoneFormRef.value) return

  await phoneFormRef.value.validate(async (valid) => {
    if (valid) {
      await bindPhone()
    }
  })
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

  getMerchantProfile()
})
</script>

<style scoped>
.merchant-profile {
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

.header-right {
  display: flex;
  gap: 12px;
}

/* 头像卡片 */
.avatar-card {
  text-align: center;
}

.avatar-section {
  position: relative;
  padding: 20px 0;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
}

.merchant-avatar {
  width: 120px;
  height: 120px;
  border: 3px solid #fff;
  box-shadow: 0 2px 12px rgba(0,0,0,0.15);
}

.merchant-name {
  margin: 16px 0 8px;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.merchant-id {
  margin: 0;
  color: #999;
  font-size: 12px;
}

/* 信息区域 */
.info-section {
  padding: 0 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.info-value {
  color: #333;
  font-size: 14px;
}

/* 联系信息 */
.contact-info {
  padding: 8px 0;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  color: #666;
  font-size: 14px;
}

.contact-item .el-icon {
  color: #409eff;
  font-size: 18px;
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 安全设置 */
.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.security-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.security-desc {
  font-size: 12px;
  color: #999;
}

/* 验证码输入 */
.verify-code-input {
  display: flex;
  gap: 12px;
}

.verify-code-input .el-input {
  flex: 1;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-profile {
    padding: 10px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .security-item {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
