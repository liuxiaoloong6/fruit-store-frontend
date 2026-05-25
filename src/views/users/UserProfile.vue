<template>
  <div class="user-profile">
    <div class="container">
      <!-- 头部用户信息卡片 -->
      <div class="profile-header">
        <div class="header-bg"></div>
        <div class="user-card">
          <div class="user-avatar">
            <el-avatar :size="90" :src="userInfo.avatar || defaultAvatar" />
            <div class="avatar-upload" @click="handleUploadAvatar">
              <el-icon><Camera /></el-icon>
            </div>
          </div>
          <div class="user-info">
            <h2>{{ userInfo.nickname || userInfo.username }}</h2>
            <p class="user-phone">{{ userInfo.phone || '未绑定手机' }}</p>
            <p class="user-email">{{ userInfo.email || '未绑定邮箱' }}</p>
          </div>
          <div class="user-stats">
            <div class="stat-item" @click="goToOrders('all')">
              <div class="stat-value">{{ orderCount }}</div>
              <div class="stat-label">总订单</div>
            </div>
            <div class="stat-item" @click="goToFavorites">
              <div class="stat-value">{{ favoriteCount }}</div>
              <div class="stat-label">收藏</div>
            </div>
            <div class="stat-item" @click="goToAddress">
              <div class="stat-value">{{ addressCount }}</div>
              <div class="stat-label">地址</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 快捷入口 -->
      <div class="quick-entry">
        <div class="entry-title">常用功能</div>
        <div class="entry-grid">
          <div class="entry-item" @click="goToOrders('all')">
            <div class="entry-icon"><el-icon><List /></el-icon></div>
            <span>我的订单</span>
          </div>
          <div class="entry-item" @click="goToAddress">
            <div class="entry-icon"><el-icon><Location /></el-icon></div>
            <span>收货地址</span>
          </div>
          <div class="entry-item" @click="goToFavorites">
            <div class="entry-icon"><el-icon><Star /></el-icon></div>
            <span>我的收藏</span>
          </div>
          <div class="entry-item" @click="showChangePassword = true">
            <div class="entry-icon"><el-icon><Lock /></el-icon></div>
            <span>修改密码</span>
          </div>
          <div class="entry-item" @click="goToCoupon">
            <div class="entry-icon"><el-icon><Ticket /></el-icon></div>
            <span>优惠券</span>
          </div>
          <div class="entry-item" @click="goToAfterSale">
            <div class="entry-icon"><el-icon><Service /></el-icon></div>
            <span>售后服务</span>
          </div>
          <div class="entry-item" @click="goToReviews">
            <div class="entry-icon"><el-icon><Star /></el-icon></div>
            <span>我的评价</span>
          </div>
        </div>
      </div>

      <!-- 标签页内容 -->
      <div class="profile-tabs">
        <el-tabs v-model="activeTab">
          <!-- 个人信息 -->
          <el-tab-pane label="个人信息" name="info">
            <div class="info-card">
              <div class="card-header">
                <span>基本信息</span>
                <el-button type="primary" link @click="editInfo = !editInfo">
                  {{ editInfo ? '取消' : '编辑' }}
                </el-button>
              </div>
              <el-form :model="infoForm" :rules="infoRules" ref="infoFormRef" label-width="100px" :disabled="!editInfo">
                <el-form-item label="用户名" prop="username">
                  <el-input v-model="infoForm.username" disabled />
                </el-form-item>
                <el-form-item label="昵称" prop="nickname">
                  <el-input v-model="infoForm.nickname" placeholder="请输入昵称" maxlength="20" />
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                  <el-input v-model="infoForm.phone" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="infoForm.email" placeholder="请输入邮箱" />
                </el-form-item>
                <el-form-item v-if="editInfo">
                  <el-button type="primary" @click="saveUserInfo" :loading="savingInfo">保存修改</el-button>
                  <el-button @click="editInfo = false">取消</el-button>
                </el-form-item>
              </el-form>
            </div>
          </el-tab-pane>

          <!-- 收货地址 -->
          <el-tab-pane label="收货地址" name="address">
            <div class="address-header">
              <el-button type="primary" @click="openAddAddressDialog">
                <el-icon><Plus /></el-icon>
                新增地址
              </el-button>
            </div>
            <div class="address-list">
              <div v-for="addr in addressList" :key="addr.id" class="address-card" :class="{ default: addr.isDefault }">
                <div class="address-info">
                  <div class="address-name">
                    <span class="receiver">{{ addr.receiverName }}</span>
                    <span class="phone">{{ addr.receiverPhone }}</span>
                    <el-tag v-if="addr.isDefault" type="success" size="small">默认地址</el-tag>
                  </div>
                  <div class="address-detail">
                    {{ getFullAddress(addr) }}
                  </div>
                </div>
                <div class="address-actions">
                  <el-button type="primary" link @click="setDefaultAddress(addr.id)" v-if="!addr.isDefault">设为默认</el-button>
                  <el-button type="primary" link @click="openEditAddressDialog(addr)">编辑</el-button>
                  <el-button type="danger" link @click="deleteAddress(addr.id)">删除</el-button>
                </div>
              </div>
              <div v-if="addressList.length === 0" class="empty-address">
                <el-icon><Location /></el-icon>
                <p>暂无收货地址</p>
                <el-button type="primary" plain @click="openAddAddressDialog">添加新地址</el-button>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="showChangePassword" title="修改密码" width="500px" center>
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showChangePassword = false">取消</el-button>
        <el-button type="primary" @click="handleChangePassword" :loading="changingPassword">确定修改</el-button>
      </template>
    </el-dialog>

    <!-- 地址编辑弹窗 -->
    <el-dialog v-model="addressDialogVisible" :title="addressDialogTitle" width="600px" center>
      <el-form :model="addressForm" :rules="addressRules" ref="addressFormRef" label-width="100px">
        <el-form-item label="收货人" prop="receiverName">
          <el-input v-model="addressForm.receiverName" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="receiverPhone">
          <el-input v-model="addressForm.receiverPhone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="所在地区" prop="region">
          <el-cascader
            v-model="addressForm.region"
            :options="regionOptions"
            placeholder="请选择省/市/区"
            style="width: 100%"
            clearable
            filterable
          />
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input v-model="addressForm.detailAddress" type="textarea" :rows="2" placeholder="请输入街道、门牌号等详细信息" />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="addressForm.isDefault" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addressDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveAddress" :loading="savingAddress">确定</el-button>
      </template>
    </el-dialog>

    <!-- 头像上传 -->
    <input type="file" ref="avatarInput" style="display: none" accept="image/*" @change="onAvatarChange" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Camera, Plus, Location, List, Star, Lock, Ticket, Service } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultAvatar = '/images/头像1.png'

// ==================== 省市区数据 ====================
const regionOptions = ref([
  {
    value: 'beijing',
    label: '北京市',
    children: [
      { value: 'dongcheng', label: '东城区' },
      { value: 'xicheng', label: '西城区' },
      { value: 'chaoyang', label: '朝阳区' },
      { value: 'haidian', label: '海淀区' },
      { value: 'fengtai', label: '丰台区' }
    ]
  },
  {
    value: 'shanghai',
    label: '上海市',
    children: [
      { value: 'huangpu', label: '黄浦区' },
      { value: 'xuhui', label: '徐汇区' },
      { value: 'changning', label: '长宁区' },
      { value: 'jingan', label: '静安区' },
      { value: 'pudong', label: '浦东新区' }
    ]
  },
  {
    value: 'guangdong',
    label: '广东省',
    children: [
      { value: 'guangzhou', label: '广州市' },
      { value: 'shenzhen', label: '深圳市' },
      { value: 'foshan', label: '佛山市' },
      { value: 'dongguan', label: '东莞市' }
    ]
  },
  {
    value: 'zhejiang',
    label: '浙江省',
    children: [
      { value: 'hangzhou', label: '杭州市' },
      { value: 'ningbo', label: '宁波市' },
      { value: 'wenzhou', label: '温州市' }
    ]
  },
  {
    value: 'jiangsu',
    label: '江苏省',
    children: [
      { value: 'nanjing', label: '南京市' },
      { value: 'suzhou', label: '苏州市' },
      { value: 'wuxi', label: '无锡市' }
    ]
  }
])

// ==================== 状态定义 ====================
const activeTab = ref('info')
const editInfo = ref(false)
const showChangePassword = ref(false)
const addressDialogVisible = ref(false)
const addressDialogTitle = ref('新增地址')
const editingAddressId = ref(null)

const savingInfo = ref(false)
const changingPassword = ref(false)
const savingAddress = ref(false)

const infoFormRef = ref(null)
const passwordFormRef = ref(null)
const addressFormRef = ref(null)
const avatarInput = ref(null)

// 用户信息
const userInfo = reactive({
  id: '',
  username: '',
  nickname: '',
  phone: '',
  email: '',
  avatar: ''
})

// 个人信息表单
const infoForm = reactive({
  username: '',
  nickname: '',
  phone: '',
  email: ''
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 地址表单
const addressForm = reactive({
  receiverName: '',
  receiverPhone: '',
  region: [],
  detailAddress: '',
  isDefault: false
})

// 地址列表
const addressList = ref([])
const orderCount = ref(0)
const favoriteCount = ref(0)
const addressCount = ref(0)

// ==================== 验证规则 ====================
const infoRules = {
  nickname: [
    { max: 20, message: '昵称不能超过20个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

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

const addressRules = {
  receiverName: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  region: [
    { required: true, message: '请选择所在地区', trigger: 'change' }
  ],
  detailAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' }
  ]
}

// ==================== 辅助方法 ====================
const getFullAddress = (addr) => {
  const parts = []
  if (addr.province) parts.push(addr.province)
  if (addr.city && addr.city !== addr.province) parts.push(addr.city)
  if (addr.district) parts.push(addr.district)
  if (addr.detailAddress) parts.push(addr.detailAddress)
  return parts.join('') || '地址信息不完整'
}

const parseRegionValue = (regionArray) => {
  let province = ''
  let city = ''
  let district = ''
  if (regionArray && regionArray.length > 0) {
    for (const p of regionOptions.value) {
      if (p.value === regionArray[0]) {
        province = p.label
        if (regionArray.length > 1 && p.children) {
          for (const c of p.children) {
            if (c.value === regionArray[1]) {
              city = c.label
              break
            }
          }
        }
        break
      }
    }
  }
  if (regionArray.length > 2) {
    district = regionArray[2]
  }
  if (!city && province) {
    city = province
  }
  return { province, city, district }
}

// ==================== API 请求 ====================
const getUserInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/info', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const data = response.data.data
      Object.assign(userInfo, data)
      Object.assign(infoForm, {
        username: data.username,
        nickname: data.nickname || '',
        phone: data.phone || '',
        email: data.email || ''
      })
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

const saveUserInfo = async () => {
  if (!infoFormRef.value) return

  await infoFormRef.value.validate(async (valid) => {
    if (valid) {
      savingInfo.value = true
      try {
        const token = localStorage.getItem('token')
        const response = await axios.put('/api/user/info', infoForm, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (response.data.code === 200) {
          ElMessage.success('保存成功')
          Object.assign(userInfo, infoForm)
          editInfo.value = false
        } else {
          ElMessage.error(response.data.message || '保存失败')
        }
      } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('保存失败')
      } finally {
        savingInfo.value = false
      }
    }
  })
}

const getAddressList = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/address/list', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      addressList.value = response.data.data || []
      addressCount.value = addressList.value.length
    }
  } catch (error) {
    console.error('获取地址列表失败:', error)
    addressList.value = []
  }
}

const saveAddress = async () => {
  if (!addressFormRef.value) return

  await addressFormRef.value.validate(async (valid) => {
    if (valid) {
      savingAddress.value = true
      try {
        const token = localStorage.getItem('token')
        const { province, city, district } = parseRegionValue(addressForm.region)

        const data = {
          receiverName: addressForm.receiverName,
          receiverPhone: addressForm.receiverPhone,
          province: province,
          city: city,
          district: district,
          detailAddress: addressForm.detailAddress,
          isDefault: addressForm.isDefault
        }

        let response
        if (editingAddressId.value) {
          response = await axios.put(`/api/user/address/${editingAddressId.value}`, data, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        } else {
          response = await axios.post('/api/user/address', data, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        }

        if (response.data.code === 200) {
          ElMessage.success(editingAddressId.value ? '修改成功' : '添加成功')
          addressDialogVisible.value = false
          getAddressList()
          resetAddressForm()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        console.error('保存地址失败:', error)
        ElMessage.error(error.response?.data?.message || '操作失败')
      } finally {
        savingAddress.value = false
      }
    }
  })
}

const deleteAddress = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除该地址吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    const response = await axios.delete(`/api/user/address/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('删除成功')
      getAddressList()
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const setDefaultAddress = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/user/address/${id}/default`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('设置成功')
      getAddressList()
    } else {
      ElMessage.error(response.data.message || '设置失败')
    }
  } catch (error) {
    console.error('设置默认地址失败:', error)
    ElMessage.error('设置失败')
  }
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      changingPassword.value = true
      try {
        const token = localStorage.getItem('token')
        const response = await axios.put('/api/user/change-password', {
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.data.code === 200) {
          ElMessage.success('密码修改成功，请重新登录')
          setTimeout(() => {
            localStorage.clear()
            router.push('/login')
          }, 1500)
        } else {
          ElMessage.error(response.data.message || '修改失败')
        }
      } catch (error) {
        console.error('修改密码失败:', error)
        ElMessage.error(error.response?.data?.message || '修改失败')
      } finally {
        changingPassword.value = false
        showChangePassword.value = false
        resetPasswordForm()
      }
    }
  })
}

const handleUploadAvatar = () => {
  avatarInput.value.click()
}

const onAvatarChange = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  const formData = new FormData()
  formData.append('file', file)

  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/user/avatar', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.code === 200) {
      userInfo.avatar = response.data.data
      ElMessage.success('头像更新成功')
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    ElMessage.error('上传失败')
  }

  avatarInput.value.value = ''
}

const getStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const data = response.data.data
      orderCount.value = data.orderCount || 0
      favoriteCount.value = data.favoriteCount || 0
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// ==================== 弹窗控制 ====================
const openAddAddressDialog = () => {
  editingAddressId.value = null
  addressDialogTitle.value = '新增地址'
  resetAddressForm()
  addressDialogVisible.value = true
}

const openEditAddressDialog = (address) => {
  editingAddressId.value = address.id
  addressDialogTitle.value = '编辑地址'

  const regionArray = []
  for (const p of regionOptions.value) {
    if (p.label === address.province) {
      regionArray.push(p.value)
      if (address.city && p.children) {
        for (const c of p.children) {
          if (c.label === address.city) {
            regionArray.push(c.value)
            break
          }
        }
      }
      break
    }
  }

  addressForm.receiverName = address.receiverName
  addressForm.receiverPhone = address.receiverPhone
  addressForm.region = regionArray
  addressForm.detailAddress = address.detailAddress || ''
  addressForm.isDefault = address.isDefault || false

  addressDialogVisible.value = true
}

const resetAddressForm = () => {
  addressForm.receiverName = ''
  addressForm.receiverPhone = ''
  addressForm.region = []
  addressForm.detailAddress = ''
  addressForm.isDefault = false
}

const resetPasswordForm = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

// ==================== 页面跳转 ====================
const goToOrders = (status) => {
  router.push(`/user/orders?status=${status}`)
}

const goToAddress = () => {
  activeTab.value = 'address'
}

const goToFavorites = () => {
  router.push('/user/favorites')
}

const goToCoupon = () => {
  router.push('/user/coupon')
}

const goToAfterSale = () => {
  router.push('/user/after-sale')
}

const goToReviews = () => {
  router.push('/user/reviews')
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getUserInfo()
  getAddressList()
  getStatistics()
})
</script>

<style scoped>
.user-profile {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 1200px;
  margin: 0 auto;
}

/* 头部 */
.profile-header {
  position: relative;
  margin-bottom: 24px;
}

.header-bg {
  height: 150px;
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
  border-radius: 20px 20px 0 0;
}

.user-card {
  background: #fff;
  border-radius: 20px;
  margin: -60px 20px 0;
  padding: 20px 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.user-avatar {
  position: relative;
  cursor: pointer;
}

.avatar-upload {
  position: absolute;
  bottom: 0;
  right: 0;
  background: #ff6b35;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
}

.user-info h2 {
  font-size: 22px;
  color: #333;
  margin-bottom: 8px;
}

.user-phone, .user-email {
  color: #999;
  font-size: 13px;
  margin: 4px 0;
}

.user-stats {
  display: flex;
  gap: 40px;
}

.stat-item {
  text-align: center;
  cursor: pointer;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

/* 快捷入口 */
.quick-entry {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
}

.entry-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 16px;
  padding-left: 12px;
  border-left: 3px solid #ff6b35;
}

.entry-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 16px;
}

.entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.entry-item:hover {
  background: #fff5f0;
  transform: translateY(-3px);
}

.entry-icon {
  width: 48px;
  height: 48px;
  background: #fef0e8;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #ff6b35;
}

.entry-item span {
  font-size: 13px;
  color: #666;
}

/* 标签页 */
.profile-tabs {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
}

.profile-tabs :deep(.el-tabs__header) {
  padding: 0 20px;
  margin: 0;
  border-bottom: 1px solid #eee;
}

/* 信息卡片 */
.info-card {
  padding: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}

.card-header span {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

/* 地址列表 */
.address-header {
  padding: 20px 24px 0;
  text-align: right;
}

.address-list {
  padding: 0 24px 24px;
}

.address-card {
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s;
}

.address-card.default {
  border-color: #ff6b35;
  background: #fffaf5;
}

.address-name {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.receiver {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.phone {
  color: #666;
  font-size: 14px;
}

.address-detail {
  color: #666;
  font-size: 14px;
}

.address-actions {
  display: flex;
  gap: 12px;
}

.empty-address {
  text-align: center;
  padding: 60px;
  color: #999;
}

.empty-address .el-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .container {
    width: 100%;
    padding: 0 20px;
  }

  .entry-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 768px) {
  .user-card {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .user-stats {
    gap: 30px;
  }

  .entry-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .address-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .address-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
