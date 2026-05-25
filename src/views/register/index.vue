<template>
  <div class="register-container">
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

    <!-- 注册卡片 -->
    <div class="register-card-wrapper" :class="{ 'merchant-mode': registerForm.userType === 'MERCHANT' }">
      <div class="register-card">
        <!-- 头部 -->
        <div class="register-header">
          <div class="logo">
            <el-icon class="logo-icon"><Apple /></el-icon>
            <h1 class="logo-text">水果销售系统</h1>
          </div>
          <p class="welcome-text">{{ welcomeMessage }}</p>
        </div>

        <!-- 注册表单 -->
        <div class="register-form">
          <!-- 用户类型选择 -->
          <div class="form-group">
            <div class="input-wrapper">
              <el-icon class="input-icon"><UserFilled /></el-icon>
              <select
                v-model="registerForm.userType"
                class="form-select"
                @change="handleUserTypeChange"
              >
                <option value="" disabled>请选择用户类型</option>
                <option value="USER">普通用户</option>
                <option value="MERCHANT">商家</option>
              </select>
            </div>
            <div v-if="errors.userType" class="error-message">{{ errors.userType }}</div>
          </div>

          <!-- 商家注册字段 -->
          <template v-if="registerForm.userType === 'MERCHANT'">
            <!-- 店铺名称 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Shop /></el-icon>
                <input
                  v-model="registerForm.storeName"
                  type="text"
                  placeholder="请输入店铺名称"
                  class="form-input"
                  @input="handleInput('storeName')"
                />
              </div>
              <div v-if="errors.storeName" class="error-message">{{ errors.storeName }}</div>
            </div>

            <!-- 店铺地址 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Location /></el-icon>
                <input
                  v-model="registerForm.address"
                  type="text"
                  placeholder="请输入店铺地址"
                  class="form-input"
                  @input="handleInput('address')"
                />
              </div>
              <div v-if="errors.address" class="error-message">{{ errors.address }}</div>
            </div>

            <!-- 真实姓名 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><User /></el-icon>
                <input
                  v-model="registerForm.realName"
                  type="text"
                  placeholder="请输入真实姓名"
                  class="form-input"
                  @input="handleInput('realName')"
                />
              </div>
              <div v-if="errors.realName" class="error-message">{{ errors.realName }}</div>
            </div>

            <!-- 身份证号 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><CreditCard /></el-icon>
                <input
                  v-model="registerForm.idCard"
                  type="text"
                  placeholder="请输入身份证号"
                  class="form-input"
                  @input="handleInput('idCard')"
                />
              </div>
              <div v-if="errors.idCard" class="error-message">{{ errors.idCard }}</div>
            </div>

            <!-- 手机号 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Iphone /></el-icon>
                <input
                  v-model="registerForm.phone"
                  type="tel"
                  placeholder="请输入手机号"
                  class="form-input"
                  @input="handleInput('phone')"
                />
              </div>
              <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
            </div>

            <!-- 邮箱 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Message /></el-icon>
                <input
                  v-model="registerForm.email"
                  type="email"
                  placeholder="请输入邮箱"
                  class="form-input"
                  @input="handleInput('email')"
                />
              </div>
              <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
            </div>

            <!-- 登录账号 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><User /></el-icon>
                <input
                  v-model="registerForm.username"
                  type="text"
                  placeholder="请输入登录账号"
                  class="form-input"
                  @input="handleInput('username')"
                />
              </div>
              <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
            </div>

            <!-- 密码 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Lock /></el-icon>
                <input
                  v-model="registerForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码"
                  class="form-input"
                  @input="handleInput('password')"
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

            <!-- 确认密码 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Lock /></el-icon>
                <input
                  v-model="registerForm.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="请确认密码"
                  class="form-input"
                  @input="handleInput('confirmPassword')"
                />
                <span class="password-toggle" @click="showConfirmPassword = !showConfirmPassword">
                  <el-icon class="toggle-icon">
                    <View v-if="showConfirmPassword" />
                    <Hide v-else />
                  </el-icon>
                </span>
              </div>
              <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
            </div>

            <!-- 证件上传区域 -->
            <div class="upload-section">
              <h3 class="upload-title">上传证件资料</h3>
              <p class="upload-tip">请上传清晰的证件照片，用于审核</p>

              <!-- 营业执照 -->
              <div class="upload-item">
                <div class="upload-label">
                  <el-icon class="upload-icon"><Document /></el-icon>
                  <span>营业执照</span>
                  <span class="required">*</span>
                </div>
                <div class="upload-content">
                  <div
                    class="upload-box"
                    :class="{ 'has-image': licenseImage }"
                    @click="triggerFileUpload('license')"
                  >
                    <input
                      ref="licenseInput"
                      type="file"
                      accept="image/*"
                      class="file-input"
                      @change="handleFileUpload($event, 'license')"
                    />
                    <template v-if="licenseImage">
                      <img :src="licenseImage" alt="营业执照" class="preview-image" />
                      <div class="upload-overlay">
                        <el-icon><ZoomIn /></el-icon>
                        <span>点击更换</span>
                      </div>
                    </template>
                    <template v-else>
                      <el-icon class="upload-placeholder-icon"><Plus /></el-icon>
                      <span class="upload-placeholder-text">点击上传营业执照</span>
                    </template>
                  </div>
                  <div v-if="errors.license" class="error-message">{{ errors.license }}</div>
                </div>
              </div>

              <!-- 健康证 -->
              <div class="upload-item">
                <div class="upload-label">
                  <el-icon class="upload-icon"><Medal /></el-icon>
                  <span>健康证</span>
                  <span class="required">*</span>
                </div>
                <div class="upload-content">
                  <div
                    class="upload-box"
                    :class="{ 'has-image': healthCertImage }"
                    @click="triggerFileUpload('healthCert')"
                  >
                    <input
                      ref="healthCertInput"
                      type="file"
                      accept="image/*"
                      class="file-input"
                      @change="handleFileUpload($event, 'healthCert')"
                    />
                    <template v-if="healthCertImage">
                      <img :src="healthCertImage" alt="健康证" class="preview-image" />
                      <div class="upload-overlay">
                        <el-icon><ZoomIn /></el-icon>
                        <span>点击更换</span>
                      </div>
                    </template>
                    <template v-else>
                      <el-icon class="upload-placeholder-icon"><Plus /></el-icon>
                      <span class="upload-placeholder-text">点击上传健康证</span>
                    </template>
                  </div>
                  <div v-if="errors.healthCert" class="error-message">{{ errors.healthCert }}</div>
                </div>
              </div>

              <!-- 身份证照片 -->
              <div class="upload-item">
                <div class="upload-label">
                  <el-icon class="upload-icon"><CreditCard /></el-icon>
                  <span>身份证照片</span>
                  <span class="required">*</span>
                </div>
                <div class="upload-content">
                  <div
                    class="upload-box"
                    :class="{ 'has-image': idCardImage }"
                    @click="triggerFileUpload('idCard')"
                  >
                    <input
                      ref="idCardInput"
                      type="file"
                      accept="image/*"
                      class="file-input"
                      @change="handleFileUpload($event, 'idCard')"
                    />
                    <template v-if="idCardImage">
                      <img :src="idCardImage" alt="身份证" class="preview-image" />
                      <div class="upload-overlay">
                        <el-icon><ZoomIn /></el-icon>
                        <span>点击更换</span>
                      </div>
                    </template>
                    <template v-else>
                      <el-icon class="upload-placeholder-icon"><Plus /></el-icon>
                      <span class="upload-placeholder-text">点击上传身份证</span>
                    </template>
                  </div>
                  <div v-if="errors.idCardImage" class="error-message">{{ errors.idCardImage }}</div>
                </div>
              </div>
            </div>
          </template>

          <!-- 普通用户注册字段 -->
          <template v-else-if="registerForm.userType === 'USER'">
            <!-- 用户名 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><User /></el-icon>
                <input
                  v-model="registerForm.username"
                  type="text"
                  placeholder="请输入用户名"
                  class="form-input"
                  @input="handleInput('username')"
                />
              </div>
              <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
            </div>

            <!-- 密码 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Lock /></el-icon>
                <input
                  v-model="registerForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码"
                  class="form-input"
                  @input="handleInput('password')"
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

            <!-- 确认密码 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Lock /></el-icon>
                <input
                  v-model="registerForm.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="请确认密码"
                  class="form-input"
                  @input="handleInput('confirmPassword')"
                />
                <span class="password-toggle" @click="showConfirmPassword = !showConfirmPassword">
                  <el-icon class="toggle-icon">
                    <View v-if="showConfirmPassword" />
                    <Hide v-else />
                  </el-icon>
                </span>
              </div>
              <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
            </div>

            <!-- 邮箱 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Message /></el-icon>
                <input
                  v-model="registerForm.email"
                  type="email"
                  placeholder="请输入邮箱"
                  class="form-input"
                  @input="handleInput('email')"
                />
              </div>
              <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
            </div>

            <!-- 手机号 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><Iphone /></el-icon>
                <input
                  v-model="registerForm.phone"
                  type="tel"
                  placeholder="请输入手机号"
                  class="form-input"
                  @input="handleInput('phone')"
                />
              </div>
              <div v-if="errors.phone" class="error-message">{{ errors.phone }}</div>
            </div>

            <!-- 显示名字 -->
            <div class="form-group">
              <div class="input-wrapper">
                <el-icon class="input-icon"><UserFilled /></el-icon>
                <input
                  v-model="registerForm.nickname"
                  type="text"
                  placeholder="请输入显示名字"
                  class="form-input"
                  @input="handleInput('nickname')"
                />
              </div>
              <div v-if="errors.nickname" class="error-message">{{ errors.nickname }}</div>
            </div>
          </template>

          <!-- 注册按钮 -->
          <button
            type="button"
            class="register-button"
            :disabled="!canRegister || loading"
            @click="handleRegister"
          >
            <span v-if="!loading">{{ buttonText }}</span>
            <span v-else class="loading-text">
              <el-icon class="loading-spinner"><Loading /></el-icon> 提交中...
            </span>
          </button>

          <!-- 提示信息 -->
          <div v-if="registerForm.userType === 'MERCHANT'" class="info-message">
            <el-icon><InfoFilled /></el-icon>
            <span>商家注册需要管理员审核，审核通过后即可登录</span>
          </div>

          <!-- 登录链接 -->
          <div class="login-link">
            <span>已有账号？</span>
            <router-link to="/login" class="login-button">
              立即登录
            </router-link>
          </div>
        </div>
      </div>

      <!-- 底部信息 -->
      <div class="register-footer">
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
          © 2024 水果销售系统 版权所有
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import {
  Apple,
  User,
  Lock,
  View,
  Hide,
  Message,
  Iphone,
  UserFilled,
  Loading,
  Shop,
  CreditCard,
  Document,
  Medal,
  Plus,
  ZoomIn,
  InfoFilled,
  Location  // ⭐ 添加 Location 图标
} from '@element-plus/icons-vue'

const router = useRouter()

// 配置 axios
axios.defaults.baseURL = 'http://localhost:8081'
axios.defaults.timeout = 30000
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'

// 状态管理
const loading = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// 文件输入引用
const licenseInput = ref<HTMLInputElement | null>(null)
const healthCertInput = ref<HTMLInputElement | null>(null)
const idCardInput = ref<HTMLInputElement | null>(null)

// 图片预览
const licenseImage = ref<string>('')
const healthCertImage = ref<string>('')
const idCardImage = ref<string>('')

// 上传的文件对象
const licenseFile = ref<File | null>(null)
const healthCertFile = ref<File | null>(null)
const idCardFile = ref<File | null>(null)

// 用户类型定义
type UserType = 'USER' | 'MERCHANT' | ''

// 表单数据
const registerForm = reactive<{
  userType: UserType
  // 通用字段
  username: string
  password: string
  confirmPassword: string
  phone: string

  // 普通用户字段
  email: string
  nickname: string

  // 商家字段
  storeName: string
  realName: string
  idCard: string
  address: string  // ⭐ 添加店铺地址
}>({
  userType: '',
  // 通用字段
  username: '',
  password: '',
  confirmPassword: '',
  phone: '',

  // 普通用户字段
  email: '',
  nickname: '',

  // 商家字段
  storeName: '',
  realName: '',
  idCard: '',
  address: ''  // ⭐ 添加店铺地址
})

// 错误信息
const errors = reactive<{
  userType: string
  username: string
  password: string
  confirmPassword: string
  phone: string
  email: string
  nickname: string
  storeName: string
  realName: string
  idCard: string
  address: string  // ⭐ 添加地址错误
  license: string
  healthCert: string
  idCardImage: string
}>({
  userType: '',
  username: '',
  password: '',
  confirmPassword: '',
  phone: '',
  email: '',
  nickname: '',
  storeName: '',
  realName: '',
  idCard: '',
  address: '',  // ⭐ 添加地址错误
  license: '',
  healthCert: '',
  idCardImage: ''
})

// 欢迎消息
const welcomeMessage = computed(() => {
  if (registerForm.userType === 'MERCHANT') {
    return '商家入驻申请'
  } else if (registerForm.userType === 'USER') {
    return '创建您的账户'
  }
  return '请选择用户类型'
})

// 按钮文本
const buttonText = computed(() => {
  if (registerForm.userType === 'MERCHANT') {
    return '提交入驻申请'
  } else if (registerForm.userType === 'USER') {
    return '立即注册'
  }
  return '请选择用户类型'
})

// 用户类型变化处理
const handleUserTypeChange = () => {
  validateUserType()
  // 清空相关字段
  if (registerForm.userType === 'MERCHANT') {
    // 清除非商家字段
    registerForm.email = ''
    registerForm.nickname = ''
  } else if (registerForm.userType === 'USER') {
    // 清空商家字段
    registerForm.storeName = ''
    registerForm.realName = ''
    registerForm.idCard = ''
    registerForm.address = ''  // ⭐ 清空地址
    licenseImage.value = ''
    healthCertImage.value = ''
    idCardImage.value = ''
    licenseFile.value = null
    healthCertFile.value = null
    idCardFile.value = null
  }
}

// 触发文件上传
const triggerFileUpload = (type: string) => {
  switch (type) {
    case 'license':
      licenseInput.value?.click()
      break
    case 'healthCert':
      healthCertInput.value?.click()
      break
    case 'idCard':
      idCardInput.value?.click()
      break
  }
}

// 处理文件上传
const handleFileUpload = (event: Event, type: string) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  // 验证文件类型
  if (!file.type.startsWith('image/')) {
    ElMessage.error('请上传图片文件')
    return
  }

  // 验证文件大小（最大5MB）
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过5MB')
    return
  }

  // 创建预览
  const reader = new FileReader()
  reader.onload = (e) => {
    const result = e.target?.result as string

    switch (type) {
      case 'license':
        licenseImage.value = result
        licenseFile.value = file
        validateLicense()
        break
      case 'healthCert':
        healthCertImage.value = result
        healthCertFile.value = file
        validateHealthCert()
        break
      case 'idCard':
        idCardImage.value = result
        idCardFile.value = file
        validateIdCardImage()
        break
    }
  }
  reader.readAsDataURL(file)

  // 清空input值，允许重新上传同一个文件
  input.value = ''
}

// 验证函数
const validateUserType = () => {
  errors.userType = ''
  if (!registerForm.userType) {
    errors.userType = '请选择用户类型'
  }
}

const validateUsername = () => {
  if (registerForm.userType !== 'USER' && registerForm.userType !== 'MERCHANT') return

  errors.username = ''
  if (!registerForm.username.trim()) {
    errors.username = registerForm.userType === 'MERCHANT' ? '请输入登录账号' : '请输入用户名'
  } else if (registerForm.username.length < 3 || registerForm.username.length > 20) {
    errors.username = '长度在3到20个字符之间'
  } else if (!/^[a-zA-Z0-9_]+$/.test(registerForm.username)) {
    errors.username = '只能包含字母、数字和下划线'
  }
}

const validatePassword = () => {
  if (registerForm.userType !== 'USER' && registerForm.userType !== 'MERCHANT') return

  errors.password = ''
  if (!registerForm.password) {
    errors.password = '请输入密码'
  } else if (registerForm.password.length < 6 || registerForm.password.length > 20) {
    errors.password = '密码长度在6到20个字符之间'
  }
}

const validateConfirmPassword = () => {
  if (registerForm.userType !== 'USER' && registerForm.userType !== 'MERCHANT') return

  errors.confirmPassword = ''
  if (!registerForm.confirmPassword) {
    errors.confirmPassword = '请确认密码'
  } else if (registerForm.password !== registerForm.confirmPassword) {
    errors.confirmPassword = '两次输入的密码不一致'
  }
}

const validatePhone = () => {
  if (registerForm.userType !== 'USER' && registerForm.userType !== 'MERCHANT') return

  errors.phone = ''
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!registerForm.phone) {
    errors.phone = '请输入手机号'
  } else if (!phoneRegex.test(registerForm.phone)) {
    errors.phone = '请输入有效的手机号'
  }
}

// 邮箱验证（商家也需要）
const validateEmail = () => {
  if (registerForm.userType !== 'USER' && registerForm.userType !== 'MERCHANT') return

  errors.email = ''
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!registerForm.email) {
    errors.email = '请输入邮箱'
  } else if (!emailRegex.test(registerForm.email)) {
    errors.email = '请输入有效的邮箱地址'
  }
}

const validateNickname = () => {
  if (registerForm.userType !== 'USER') return

  errors.nickname = ''
  if (!registerForm.nickname.trim()) {
    errors.nickname = '请输入显示名字'
  } else if (registerForm.nickname.length < 2 || registerForm.nickname.length > 20) {
    errors.nickname = '显示名字长度在2到20个字符之间'
  }
}

// 商家验证
const validateStoreName = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.storeName = ''
  if (!registerForm.storeName.trim()) {
    errors.storeName = '请输入店铺名称'
  } else if (registerForm.storeName.length < 2 || registerForm.storeName.length > 50) {
    errors.storeName = '店铺名称长度在2到50个字符之间'
  }
}

// ⭐ 添加店铺地址验证
const validateAddress = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.address = ''
  if (!registerForm.address.trim()) {
    errors.address = '请输入店铺地址'
  } else if (registerForm.address.length < 2 || registerForm.address.length > 200) {
    errors.address = '店铺地址长度在2到200个字符之间'
  }
}

const validateRealName = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.realName = ''
  if (!registerForm.realName.trim()) {
    errors.realName = '请输入真实姓名'
  } else if (registerForm.realName.length < 2 || registerForm.realName.length > 20) {
    errors.realName = '真实姓名长度在2到20个字符之间'
  } else if (!/^[\u4e00-\u9fa5]{2,20}$/.test(registerForm.realName)) {
    errors.realName = '请输入有效的真实姓名'
  }
}

const validateIdCard = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.idCard = ''
  const idCardRegex = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/
  if (!registerForm.idCard) {
    errors.idCard = '请输入身份证号'
  } else if (!idCardRegex.test(registerForm.idCard)) {
    errors.idCard = '请输入有效的身份证号'
  }
}

const validateLicense = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.license = ''
  if (!licenseFile.value) {
    errors.license = '请上传营业执照'
  }
}

const validateHealthCert = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.healthCert = ''
  if (!healthCertFile.value) {
    errors.healthCert = '请上传健康证'
  }
}

const validateIdCardImage = () => {
  if (registerForm.userType !== 'MERCHANT') return

  errors.idCardImage = ''
  if (!idCardFile.value) {
    errors.idCardImage = '请上传身份证照片'
  }
}

// 统一的输入处理函数
const handleInput = (field: string) => {
  switch (field) {
    case 'username':
      validateUsername()
      break
    case 'password':
      validatePassword()
      if (registerForm.confirmPassword) {
        validateConfirmPassword()
      }
      break
    case 'confirmPassword':
      validateConfirmPassword()
      break
    case 'phone':
      validatePhone()
      break
    case 'email':
      validateEmail()
      break
    case 'nickname':
      validateNickname()
      break
    case 'storeName':
      validateStoreName()
      break
    case 'realName':
      validateRealName()
      break
    case 'idCard':
      validateIdCard()
      break
    case 'address':  // ⭐ 添加地址验证
      validateAddress()
      break
  }
}

// 是否可以注册
const canRegister = computed(() => {
  if (!registerForm.userType) return false

  // 基础验证
  const baseValid = (
    registerForm.username &&
    registerForm.password &&
    registerForm.confirmPassword &&
    registerForm.phone &&
    !errors.username &&
    !errors.password &&
    !errors.confirmPassword &&
    !errors.phone
  )

  if (!baseValid) return false

  if (registerForm.userType === 'USER') {
    return (
      registerForm.email &&
      registerForm.nickname &&
      !errors.email &&
      !errors.nickname
    )
  } else if (registerForm.userType === 'MERCHANT') {
    return (
      registerForm.storeName &&
      registerForm.realName &&
      registerForm.idCard &&
      registerForm.address &&      // ⭐ 添加地址验证
      registerForm.email &&        // ⭐ 添加邮箱验证
      licenseFile.value &&
      healthCertFile.value &&
      idCardFile.value &&
      !errors.storeName &&
      !errors.realName &&
      !errors.idCard &&
      !errors.address &&           // ⭐ 添加地址错误检查
      !errors.email &&             // ⭐ 添加邮箱错误检查
      !errors.license &&
      !errors.healthCert &&
      !errors.idCardImage
    )
  }

  return false
})

// 注册处理
const handleRegister = async () => {
  try {
    // 最终验证
    validateUserType()
    validateUsername()
    validatePassword()
    validateConfirmPassword()
    validatePhone()

    if (registerForm.userType === 'USER') {
      validateEmail()
      validateNickname()
    } else if (registerForm.userType === 'MERCHANT') {
      validateStoreName()
      validateRealName()
      validateIdCard()
      validateAddress()      // ⭐ 验证地址
      validateEmail()        // ⭐ 验证邮箱
      validateLicense()
      validateHealthCert()
      validateIdCardImage()
    }

    // 检查是否有错误
    const hasErrors = Object.values(errors).some(error => error !== '')
    if (hasErrors) {
      ElMessage.error('请正确填写所有表单字段')
      return
    }

    // 验证密码一致性
    if (registerForm.password !== registerForm.confirmPassword) {
      ElMessage.error('两次输入的密码不一致')
      return
    }

    loading.value = true

    if (registerForm.userType === 'MERCHANT') {
      // 商家注册 - 使用 FormData 上传文件
      const formData = new FormData()

      // 添加文本字段
      formData.append('username', registerForm.username)
      formData.append('password', registerForm.password)
      formData.append('confirmPassword', registerForm.confirmPassword)
      formData.append('realName', registerForm.realName)
      formData.append('storeName', registerForm.storeName)
      formData.append('idCard', registerForm.idCard)
      formData.append('phone', registerForm.phone)
      formData.append('email', registerForm.email)      // ⭐ 添加邮箱
      formData.append('address', registerForm.address)  // ⭐ 添加地址

      // 添加文件
      if (licenseFile.value) {
        formData.append('businessLicense', licenseFile.value)
      }
      if (healthCertFile.value) {
        formData.append('healthCertificate', healthCertFile.value)
      }
      if (idCardFile.value) {
        formData.append('idCardImage', idCardFile.value)
      }

      console.log('正在提交商家入驻申请...')
      console.log('提交数据:')
      for (const [key, value] of formData.entries()) {
  if (value instanceof File) {
    console.log(`${key}: ${value.name} (${value.size} bytes)`)
  } else {
    console.log(`${key}: ${value}`)
  }
}

      const response = await axios.post('/api/admin/merchants/register', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      console.log('后端响应:', response.data)

      if (response.data.code === 200 || response.data.success === true) {
        ElMessage.success('入驻申请提交成功！请等待管理员审核')

        // 延迟跳转到登录页
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      } else {
        ElMessage.error(response.data.message || '提交失败')
      }
    } else {
      // 普通用户注册
      console.log('正在发送注册请求...')

      const requestData = {
        username: registerForm.username,
        password: registerForm.password,
        confirmPassword: registerForm.confirmPassword,
        email: registerForm.email,
        phone: registerForm.phone,
        nickname: registerForm.nickname,
        userType: registerForm.userType
      }

      console.log('请求数据:', requestData)

      const response = await axios.post('/api/user/register', requestData)

      console.log('后端响应:', response.data)

      if (response.data.code === 200 || response.data.success === true) {
        ElMessage.success(response.data.message || '用户注册成功！')

        // 延迟跳转到登录页
        setTimeout(() => {
          router.push('/login')
        }, 1500)
      } else {
        ElMessage.error(response.data.message || '注册失败')
      }
    }
  } catch (error: any) {
    console.error('注册请求失败:', error)

    if (error.response) {
      const errorMsg = error.response.data?.message ||
                      error.response.data?.error ||
                      `服务器错误 (${error.response.status})`
      ElMessage.error(errorMsg)
    } else if (error.request) {
      ElMessage.error('网络连接失败，请检查后端服务是否运行')
    } else {
      ElMessage.error('请求配置错误: ' + error.message)
    }
  } finally {
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  console.log('注册页面已加载')
})
</script>

<style scoped>
/* 样式保持不变，和原来一样 */
.register-container {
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

.register-card-wrapper {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 500px;
  transition: max-width 0.3s ease;
}

.register-card-wrapper.merchant-mode {
  max-width: 650px;
}

.register-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  padding: 40px 30px;
}

.register-header {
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

.register-form {
  margin-bottom: 20px;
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

.form-select {
  flex: 1;
  padding: 12px;
  border: none;
  outline: none;
  font-size: 14px;
  background: transparent;
  color: #333;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background: transparent;
}

.form-select:disabled {
  color: #c0c4cc;
  cursor: not-allowed;
}

.form-select:focus {
  outline: none;
}

.form-input::placeholder,
.form-select:disabled {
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

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
  padding-left: 12px;
}

/* 上传区域样式 */
.upload-section {
  margin: 30px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.upload-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 5px 0;
}

.upload-tip {
  font-size: 12px;
  color: #999;
  margin: 0 0 20px 0;
}

.upload-item {
  margin-bottom: 20px;
}

.upload-item:last-child {
  margin-bottom: 0;
}

.upload-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  font-size: 14px;
  color: #666;
}

.upload-icon {
  width: 18px;
  height: 18px;
  color: #409eff;
}

.required {
  color: #f56c6c;
  margin-left: 4px;
}

.upload-content {
  position: relative;
}

.upload-box {
  position: relative;
  width: 100%;
  height: 120px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
  overflow: hidden;
}

.upload-box:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.upload-box.has-image {
  border-style: solid;
  border-color: #409eff;
}

.file-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}

.upload-placeholder-icon {
  width: 32px;
  height: 32px;
  color: #c0c4cc;
  margin-bottom: 8px;
}

.upload-placeholder-text {
  font-size: 12px;
  color: #999;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s;
  z-index: 1;
}

.upload-box:hover .upload-overlay {
  opacity: 1;
}

.upload-overlay .el-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 4px;
}

.upload-overlay span {
  font-size: 12px;
}

/* 信息提示 */
.info-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 15px;
  background: #ecf5ff;
  border-radius: 4px;
  color: #409eff;
  font-size: 13px;
  margin: 15px 0;
}

.info-message .el-icon {
  width: 18px;
  height: 18px;
}

/* 注册按钮 */
.register-button {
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
  margin-top: 10px;
}

.register-button:hover:not(:disabled) {
  background: #66b1ff;
}

.register-button:disabled {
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

.login-link {
  text-align: center;
  color: #666;
  font-size: 14px;
  margin-top: 20px;
}

.login-button {
  color: #409eff;
  text-decoration: none;
  font-weight: 500;
  margin-left: 5px;
}

.login-button:hover {
  text-decoration: underline;
}

.register-footer {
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
  .register-container {
    padding: 15px;
  }

  .register-card {
    padding: 30px 20px !important;
  }

  .upload-box {
    height: 100px;
  }
}
</style>
