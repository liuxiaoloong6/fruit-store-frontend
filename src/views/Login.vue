<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="background-decorations">
      <div class="fruit-animation">
        <div class="fruit apple">🍎</div>
        <div class="fruit orange">🍊</div>
        <div class="fruit banana">🍌</div>
        <div class="fruit grape">🍇</div>
        <div class="fruit watermelon">🍉</div>
        <div class="fruit strawberry">🍓</div>
      </div>
    </div>

    <!-- 登录卡片 -->
    <div class="login-card-wrapper">
      <div class="login-card">
        <!-- 头部 -->
        <div class="login-header">
          <div class="logo">
            <el-icon class="logo-icon"><Apple /></el-icon>
            <h1 class="logo-text">水果销售系统</h1>
          </div>
          <p class="welcome-text">新鲜水果，品质生活</p>
        </div>

        <!-- 用户类型选择 -->
        <div class="user-type-selector">
          <div
            v-for="type in userTypes"
            :key="type.value"
            :class="['type-item', { active: userType === type.value }]"
            @click="selectUserType(type.value)"
          >
            <el-icon class="type-icon">
              <component :is="type.icon" />
            </el-icon>
            <span class="type-label">{{ type.label }}</span>
          </div>
        </div>

        <!-- 登录表单 -->
        <div class="login-form">
          <!-- 密码登录表单 -->
          <div class="password-form">
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><User /></el-icon>
                <input
                  v-model="loginForm.username"
                  type="text"
                  :placeholder="usernamePlaceholder"
                  class="form-input"
                  @keyup.enter="handleLogin"
                />
              </div>
              <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
            </div>

            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Lock /></el-icon>
                <input
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码"
                  class="form-input"
                  @keyup.enter="handleLogin"
                />
                <span class="password-toggle" @click="showPassword = !showPassword">
                  <el-icon class="toggle-icon">
                    <View v-if="showPassword" />
                    <Hide v-else />
                  </el-icon>
                </span>
              </div>
              <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
            </div>

            <div v-if="needCaptcha" class="form-group">
              <div class="input-wrapper captcha-wrapper">
                <el-icon class="input-icon"><Picture /></el-icon>
                <input
                  v-model="loginForm.captcha"
                  type="text"
                  placeholder="请输入验证码"
                  class="form-input"
                  maxlength="4"
                  @keyup.enter="handleLogin"
                />
                <div class="captcha-image" @click="refreshCaptcha" title="点击刷新验证码">
                  <img v-if="captchaImage" :src="captchaImage" alt="验证码" class="captcha-img" />
                  <div v-else class="captcha-loading">
                    <el-icon class="loading-icon"><Loading /></el-icon>
                  </div>
                </div>
              </div>
              <div v-if="errors.captcha" class="error-message">{{ errors.captcha }}</div>
            </div>

            <div class="form-options">
              <label class="remember-me">
                <input type="checkbox" v-model="loginForm.rememberMe" />
                <span>记住我</span>
              </label>
              <a href="javascript:;" class="forgot-password" @click="showForgetPassword = true">
                忘记密码？
              </a>
            </div>

            <button
              type="button"
              class="login-button"
              :disabled="loading"
              @click="handleLogin"
            >
              <span v-if="!loading">{{ loginButtonText }}</span>
              <span v-else class="loading-text">
                <el-icon class="loading-spinner"><Loading /></el-icon> 登录中...
              </span>
            </button>
          </div>

          <!-- 商家提示 -->
          <div v-if="userType === 'MERCHANT' && merchantStatus === 'PENDING'" class="info-message warning">
            <el-icon><InfoFilled /></el-icon>
            <span>您的商家入驻申请正在审核中，请耐心等待</span>
          </div>

          <div v-if="userType === 'MERCHANT' && merchantStatus === 'REJECTED'" class="info-message error">
            <el-icon><Warning /></el-icon>
            <span>您的入驻申请被拒绝，请重新提交或联系管理员</span>
          </div>

          <!-- 管理员提示 -->
          <div v-if="userType === 'ADMIN'" class="info-message info">
            <el-icon><Lock /></el-icon>
            <span>管理员请使用后台专用账号登录</span>
          </div>

          <!-- 注册链接 -->
          <div v-if="userType !== 'ADMIN'" class="register-link">
            <span>还没有账号？</span>
            <router-link :to="registerPath" class="register-button">
              立即注册
            </router-link>
          </div>
        </div>
      </div>

      <!-- 底部信息 -->
      <div class="login-footer">
        <div class="footer-links">
          <a href="javascript:;">关于我们</a>
          <span class="separator">|</span>
          <a href="javascript:;">帮助中心</a>
          <span class="separator">|</span>
          <a href="javascript:;">隐私政策</a>
          <span class="separator">|</span>
          <a href="javascript:;">服务条款</a>
        </div>
        <div class="copyright">
          水果销售系统
        </div>
      </div>
    </div>

    <!-- 忘记密码模态框 -->
    <div v-if="showForgetPassword" class="modal-overlay" @click.self="showForgetPassword = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>找回密码</h3>
          <button class="close-button" @click="showForgetPassword = false">×</button>
        </div>
        <div class="modal-body">
          <div class="forget-form">
            <div class="form-group">
              <input
                v-model="forgetForm.identifier"
                :placeholder="forgetPlaceholder"
                class="form-input"
              />
              <div v-if="errors.identifier" class="error-message">{{ errors.identifier }}</div>
            </div>
            <div class="form-group">
              <div class="input-wrapper">
                <input
                  v-model="forgetForm.captcha"
                  type="text"
                  placeholder="请输入验证码"
                  class="form-input"
                />
                <div class="captcha-image" @click="refreshForgetCaptcha">
                  <img v-if="forgetCaptchaImage" :src="forgetCaptchaImage" alt="验证码" />
                </div>
              </div>
              <div v-if="errors.forgetCaptcha" class="error-message">{{ errors.forgetCaptcha }}</div>
            </div>
            <button class="submit-button" @click="handleForgetPassword">
              发送重置{{ userType === 'ADMIN' ? '邮件' : '信息' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import {
  Apple,
  User,
  Lock,
  View,
  Hide,
  Picture,
  Loading,
  InfoFilled,
  Warning,
  ShoppingCart,
  Shop,
  Management
} from '@element-plus/icons-vue'

const router = useRouter()

// 配置 axios
axios.defaults.baseURL = 'http://localhost:8081'
axios.defaults.timeout = 15000
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'

// 用户类型定义
type UserType = 'USER' | 'MERCHANT' | 'ADMIN'

// 用户类型选项
interface UserTypeOption {
  value: UserType
  label: string
  icon: string
}

const userTypes: UserTypeOption[] = [
  { value: 'USER', label: '普通用户', icon: 'ShoppingCart' },
  { value: 'MERCHANT', label: '商家', icon: 'Shop' },
  { value: 'ADMIN', label: '管理员', icon: 'Management' }
]

// 状态管理
const userType = ref<UserType>('USER')
const loading = ref(false)
const showPassword = ref(false)
const needCaptcha = ref(false)
const showForgetPassword = ref(false)
const merchantStatus = ref<'PENDING' | 'APPROVED' | 'REJECTED' | null>(null)

// 表单数据
const loginForm = reactive({
  username: '',
  password: '',
  captcha: '',
  rememberMe: false
})

const forgetForm = reactive({
  identifier: '',
  captcha: ''
})

// 错误信息
const errors = reactive({
  username: '',
  password: '',
  captcha: '',
  identifier: '',
  forgetCaptcha: ''
})

// 验证码图片
const captchaImage = ref('')
const forgetCaptchaImage = ref('')

// 计算属性
const usernamePlaceholder = computed(() => {
  switch (userType.value) {
    case 'USER':
      return '请输入用户名/手机号/邮箱'
    case 'MERCHANT':
      return '请输入商家账号'
    case 'ADMIN':
      return '请输入管理员账号'
    default:
      return '请输入账号'
  }
})

const loginButtonText = computed(() => {
  switch (userType.value) {
    case 'USER':
      return '用户登录'
    case 'MERCHANT':
      return '商家登录'
    case 'ADMIN':
      return '管理员登录'
    default:
      return '登录'
  }
})

const registerPath = computed(() => {
  return '/register'
})

const forgetPlaceholder = computed(() => {
  switch (userType.value) {
    case 'USER':
      return '请输入注册邮箱或手机号'
    case 'MERCHANT':
      return '请输入商家账号或手机号'
    case 'ADMIN':
      return '请输入管理员邮箱'
    default:
      return '请输入账号'
  }
})

// 监听用户类型变化
watch(userType, (newType) => {
  // 清空表单
  loginForm.username = ''
  loginForm.password = ''
  loginForm.captcha = ''
  merchantStatus.value = null

  // 刷新验证码
  if (needCaptcha.value) {
    refreshCaptcha()
  }

  // 根据用户类型加载记住的账号
  const savedUsername = localStorage.getItem(`rememberedUsername_${newType}`)
  if (savedUsername) {
    loginForm.username = savedUsername
    loginForm.rememberMe = true
  }
})

// 选择用户类型
const selectUserType = (type: UserType) => {
  userType.value = type
}

// 验证函数
const validateForm = (): boolean => {
  let isValid = true

  errors.username = ''
  errors.password = ''
  errors.captcha = ''

  if (!loginForm.username.trim()) {
    errors.username = `请输入${userType.value === 'USER' ? '用户名' : '账号'}`
    isValid = false
  }

  if (!loginForm.password) {
    errors.password = '请输入密码'
    isValid = false
  }

  if (needCaptcha.value && !loginForm.captcha) {
    errors.captcha = '请输入验证码'
    isValid = false
  }

  return isValid
}

// 生命周期
onMounted(() => {
  // 默认加载用户类型的记住账号
  const savedUsername = localStorage.getItem(`rememberedUsername_${userType.value}`)
  if (savedUsername) {
    loginForm.username = savedUsername
    loginForm.rememberMe = true
  }

  // 初始化验证码
  refreshCaptcha()

  // 检查是否需要验证码
  const failCount = parseInt(localStorage.getItem(`loginFailCount_${userType.value}`) || '0')
  if (failCount >= 3) {
    needCaptcha.value = true
  }
})

// 刷新验证码
const refreshCaptcha = async () => {
  try {
    // 模拟验证码，实际开发中应该从后端获取
    const randomCode = Math.random().toString().slice(2,6)
    captchaImage.value = `data:image/svg+xml;base64,${btoa(`
      <svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
        <rect width="120" height="40" fill="#f5f7fa"/>
        <text x="60" y="25" font-family="Arial" font-size="20"
              text-anchor="middle" fill="#409EFF">${randomCode}</text>
      </svg>
    `)}`
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 刷新忘记密码验证码
const refreshForgetCaptcha = async () => {
  try {
    const randomCode = Math.random().toString().slice(2,6)
    forgetCaptchaImage.value = `data:image/svg+xml;base64,${btoa(`
      <svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
        <rect width="120" height="40" fill="#f5f7fa"/>
        <text x="60" y="25" font-family="Arial" font-size="20"
              text-anchor="middle" fill="#409EFF">${randomCode}</text>
      </svg>
    `)}`
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 登录处理函数
// 登录处理函数
const handleLogin = async () => {
  try {
    if (!validateForm()) {
      return
    }

    loading.value = true

    console.log('========== 登录请求开始 ==========')
    console.log(`用户类型: ${userType.value}`)
    console.log(`用户名: ${loginForm.username}`)

    // 根据用户类型选择不同的登录接口
    let loginUrl = ''
    switch (userType.value) {
      case 'USER':
        loginUrl = '/api/user/login'
        break
      case 'MERCHANT':
        loginUrl = '/api/admin/merchants/login'
        break
      case 'ADMIN':
        loginUrl = '/api/admin/login'
        break
    }

    console.log(`请求URL: ${loginUrl}`)

    const response = await axios.post(loginUrl, {
      username: loginForm.username,
      password: loginForm.password,
      captcha: loginForm.captcha,
      userType: userType.value,
      rememberMe: loginForm.rememberMe
    })

    console.log('后端响应:', response.data)

    const backendResponse = response.data

    // ========== 登录成功处理 ==========
    if (backendResponse.code === 200 || backendResponse.success === true) {
      console.log('========== 解析后端返回数据 ==========')
      console.log('完整响应数据:', JSON.stringify(backendResponse, null, 2))

      // 尝试多种可能的数据结构
      let token = null
      let userInfo = null

      // 情况1: data 直接包含 token 和 user
      if (backendResponse.data) {
        token = backendResponse.data.token || backendResponse.token
        userInfo = backendResponse.data.user || backendResponse.data
      }

      // 情况2: 直接在根级别
      if (!token) {
        token = backendResponse.token
      }
      if (!userInfo) {
        userInfo = backendResponse.user || backendResponse
      }

      console.log('解析到的 token:', token)
      console.log('解析到的 userInfo:', userInfo)

      if (token) {
        localStorage.setItem('token', token)
        localStorage.setItem('userType', userType.value)
        console.log('✓ token已保存到localStorage')
      } else {
        console.error('✗ token不存在，后端返回的数据结构:', backendResponse)
        ElMessage.error('登录失败：未获取到token')
        loading.value = false
        return
      }

      if (userInfo) {
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        console.log('✓ 用户信息已保存到localStorage')
      } else {
        console.warn('✗ 用户信息不存在')
      }

      // 验证保存是否成功
      console.log('保存后验证 - token:', localStorage.getItem('token'))
      console.log('保存后验证 - userType:', localStorage.getItem('userType'))

      // 如果是商家，检查审核状态
      if (userType.value === 'MERCHANT' && userInfo) {
        const status = userInfo.status || 'ACTIVE'
        if (status === 'PENDING') {
          merchantStatus.value = 'PENDING'
          ElMessage.warning('您的商家账号正在审核中，请耐心等待')
          loading.value = false
          return
        } else if (status === 'REJECTED') {
          merchantStatus.value = 'REJECTED'
          ElMessage.error('您的入驻申请被拒绝，请重新提交')
          loading.value = false
          return
        }
      }

      // 如果选择了记住我，保存账号
      if (loginForm.rememberMe) {
        localStorage.setItem(`rememberedUsername_${userType.value}`, loginForm.username)
        console.log('✓ 记住用户名已保存')
      } else {
        localStorage.removeItem(`rememberedUsername_${userType.value}`)
      }

      // 登录成功后清除失败计数
      localStorage.removeItem(`loginFailCount_${userType.value}`)

      ElMessage.success(backendResponse.message || '登录成功！')

      // ========== 跳转逻辑 ==========
      let redirectPath = ''

      if (userType.value === 'USER') {
        redirectPath = '/home'
      } else if (userType.value === 'MERCHANT') {
        redirectPath = '/merchant/home'
      } else if (userType.value === 'ADMIN') {
        redirectPath = '/admin/dashboard'
      }

      console.log('准备跳转到:', redirectPath)

      // 延迟跳转，确保数据已保存
      setTimeout(() => {
        router.replace(redirectPath).then(() => {
          console.log('✓ 跳转成功')
        }).catch(err => {
          console.error('跳转失败:', err)
          window.location.hash = redirectPath
        })
      }, 100)

    } else {
      // 登录失败处理
      const failCount = parseInt(localStorage.getItem(`loginFailCount_${userType.value}`) || '0') + 1
      localStorage.setItem(`loginFailCount_${userType.value}`, failCount.toString())

      if (failCount >= 3) {
        needCaptcha.value = true
      }

      ElMessage.error(backendResponse.message || '登录失败，请检查账号和密码')
      refreshCaptcha()
      loginForm.captcha = ''
    }
  } catch (error: any) {
    // 错误处理
    console.error('登录请求失败:', error)

    const failCount = parseInt(localStorage.getItem(`loginFailCount_${userType.value}`) || '0') + 1
    localStorage.setItem(`loginFailCount_${userType.value}`, failCount.toString())

    if (failCount >= 3) {
      needCaptcha.value = true
    }

    if (error.response) {
      if (error.response.status === 403) {
        if (userType.value === 'MERCHANT') {
          const status = error.response.data?.status
          if (status === 'PENDING') {
            merchantStatus.value = 'PENDING'
            ElMessage.warning('您的商家账号正在审核中，请耐心等待')
          } else if (status === 'REJECTED') {
            merchantStatus.value = 'REJECTED'
            ElMessage.error('您的入驻申请被拒绝，请重新提交')
          } else {
            ElMessage.error('账号无权访问')
          }
        } else {
          ElMessage.error('账号无权访问')
        }
      } else {
        const errorMsg = error.response.data?.message || error.response.data?.error || `服务器错误 (${error.response.status})`
        ElMessage.error(errorMsg)
      }

      if (error.response.status === 400 && error.response.data?.message?.includes('验证码')) {
        refreshCaptcha()
        loginForm.captcha = ''
      }
    } else if (error.request) {
      ElMessage.error('网络连接失败，请检查后端服务')
    } else {
      ElMessage.error('请求配置错误: ' + error.message)
    }

    refreshCaptcha()
    loginForm.captcha = ''
  } finally {
    loading.value = false
  }
}

// 处理忘记密码
const handleForgetPassword = async () => {
  try {
    if (!forgetForm.identifier) {
      errors.identifier = `请输入${userType.value === 'ADMIN' ? '管理员邮箱' : '注册账号'}`
      return
    }

    if (!forgetForm.captcha) {
      errors.forgetCaptcha = '请输入验证码'
      return
    }

    errors.identifier = ''
    errors.forgetCaptcha = ''

    loading.value = true

    // 根据用户类型发送不同的重置请求
    let resetUrl = ''
    switch (userType.value) {
      case 'USER':
        resetUrl = '/api/user/forgot-password'
        break
      case 'MERCHANT':
        resetUrl = '/api/merchant/forgot-password'
        break
      case 'ADMIN':
        resetUrl = '/api/admin/forgot-password'
        break
    }

    const response = await axios.post(resetUrl, {
      identifier: forgetForm.identifier,
      captcha: forgetForm.captcha,
      userType: userType.value
    })

    if (response.data.code === 200) {
      ElMessage.success('重置信息已发送，请查收')
      showForgetPassword.value = false
      forgetForm.identifier = ''
      forgetForm.captcha = ''
    } else {
      ElMessage.error(response.data.message || '发送失败')
    }
  } catch (error: any) {
    console.error('发送重置信息失败:', error)
    ElMessage.error(error.response?.data?.message || '操作失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* 样式保持不变 */
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding: 20px;
}

.background-decorations {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.fruit-animation {
  position: absolute;
  width: 100%;
  height: 100%;
}

.fruit {
  position: absolute;
  font-size: 40px;
  opacity: 0.1;
  animation: float 6s ease-in-out infinite;
}

.fruit.apple {
  top: 10%;
  left: 5%;
  animation-delay: 0s;
}

.fruit.orange {
  top: 60%;
  left: 10%;
  animation-delay: 1s;
}

.fruit.banana {
  top: 30%;
  left: 85%;
  animation-delay: 2s;
}

.fruit.grape {
  top: 70%;
  left: 80%;
  animation-delay: 3s;
}

.fruit.watermelon {
  top: 15%;
  left: 75%;
  animation-delay: 4s;
}

.fruit.strawberry {
  top: 50%;
  left: 15%;
  animation-delay: 5s;
}

.login-card-wrapper {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 420px;
}

.login-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  padding: 40px 30px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  color: #ff6b6b;
}

.logo-text {
  font-size: 24px;
  color: #333;
  margin: 0;
  font-weight: 600;
}

.welcome-text {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.user-type-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 25px;
  padding: 5px;
  background: #f5f7fa;
  border-radius: 8px;
}

.type-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 5px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  color: #666;
}

.type-item:hover {
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
}

.type-item.active {
  background: white;
  color: #409eff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.type-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 4px;
}

.type-label {
  font-size: 12px;
  font-weight: 500;
}

.form-group {
  margin-bottom: 20px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  transition: border-color 0.3s;
}

.input-wrapper:focus-within {
  border-color: #409eff;
}

.input-icon {
  width: 20px;
  height: 20px;
  margin-left: 12px;
  color: #c0c4cc;
}

.form-input {
  flex: 1;
  padding: 12px;
  border: none;
  outline: none;
  font-size: 14px;
  background: transparent;
}

.form-input::placeholder {
  color: #c0c4cc;
}

.password-toggle {
  padding: 0 12px;
  cursor: pointer;
  color: #c0c4cc;
}

.toggle-icon {
  width: 20px;
  height: 20px;
}

.password-toggle:hover {
  color: #409eff;
}

.captcha-wrapper {
  position: relative;
}

.captcha-image {
  width: 120px;
  height: 100%;
  border-left: 1px solid #dcdfe6;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #f5f7fa;
  overflow: hidden;
}

.captcha-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.captcha-loading {
  color: #909399;
}

.loading-icon {
  width: 24px;
  height: 24px;
  animation: spin 1s linear infinite;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
  padding-left: 12px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #606266;
  font-size: 14px;
  cursor: pointer;
}

.remember-me input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.forgot-password {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-button {
  width: 100%;
  padding: 12px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.login-button:hover:not(:disabled) {
  background: #66b1ff;
}

.login-button:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
}

.loading-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  animation: spin 1s linear infinite;
}

.info-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  border-radius: 4px;
  font-size: 13px;
  margin: 15px 0;
}

.info-message.warning {
  background: #fdf6ec;
  color: #e6a23c;
}

.info-message.error {
  background: #fef0f0;
  color: #f56c6c;
}

.info-message.info {
  background: #ecf5ff;
  color: #409eff;
}

.info-message .el-icon {
  width: 18px;
  height: 18px;
}

.register-link {
  text-align: center;
  color: #666;
  font-size: 14px;
  margin-top: 20px;
}

.register-button {
  color: #409eff;
  text-decoration: none;
  font-weight: 500;
  margin-left: 5px;
}

.register-button:hover {
  text-decoration: underline;
}

.login-footer {
  margin-top: 20px;
  text-align: center;
}

.footer-links {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-size: 12px;
}

.footer-links a:hover {
  color: white;
  text-decoration: underline;
}

.separator {
  color: rgba(255, 255, 255, 0.5);
}

.copyright {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.close-button:hover {
  color: #333;
}

.modal-body {
  padding: 24px;
}

.forget-form .form-group {
  margin-bottom: 20px;
}

.forget-form .form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
}

.forget-form .form-input:focus {
  border-color: #409eff;
  outline: none;
}

.forget-form .input-wrapper {
  display: flex;
  gap: 10px;
}

.forget-form .captcha-image {
  width: 120px;
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: #f5f7fa;
  overflow: hidden;
}

.forget-form .captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.forget-form .error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}

.submit-button {
  width: 100%;
  padding: 12px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
}

.submit-button:hover {
  background: #66b1ff;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(10deg);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .login-container {
    padding: 15px;
  }

  .login-card {
    padding: 30px 20px !important;
  }

  .user-type-selector {
    gap: 5px;
  }

  .type-icon {
    width: 20px;
    height: 20px;
  }

  .type-label {
    font-size: 11px;
  }
}
</style>
