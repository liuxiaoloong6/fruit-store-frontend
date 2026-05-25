<template>
  <div class="user-address">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><Location /></el-icon>
          收货地址
        </h2>
        <span class="address-count">共 {{ addressList.length }} 个地址</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载...</span>
      </div>

      <!-- 地址列表 -->
      <div v-else-if="addressList.length > 0" class="address-list">
        <div
          v-for="addr in addressList"
          :key="addr.id"
          class="address-card"
          :class="{ default: addr.isDefault }"
        >
          <!-- 默认地址标签 -->
          <div class="address-badge" v-if="addr.isDefault">
            <span>默认</span>
          </div>

          <!-- 地址信息 -->
          <div class="address-info">
            <div class="address-user">
              <span class="receiver">{{ addr.receiverName }}</span>
              <span class="phone">{{ addr.receiverPhone }}</span>
            </div>
            <div class="address-detail">
              <el-icon><Location /></el-icon>
              <span>{{ getFullAddress(addr) }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="address-actions">
            <el-button
              v-if="!addr.isDefault"
              type="primary"
              link
              @click="setDefaultAddress(addr.id)"
            >
              设为默认
            </el-button>
            <el-button type="primary" link @click="editAddress(addr)">编辑</el-button>
            <el-button type="danger" link @click="deleteAddress(addr.id)">删除</el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <el-icon><Location /></el-icon>
        <p>暂无收货地址</p>
        <p class="empty-tip">添加一个地址，方便您快速下单</p>
        <el-button type="primary" round @click="openAddDialog">添加新地址</el-button>
      </div>

      <!-- 添加地址按钮 -->
      <div class="add-address-btn" v-if="addressList.length > 0">
        <el-button type="primary" round @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          新增地址
        </el-button>
      </div>
    </div>

    <!-- 地址编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      center
      class="address-dialog"
    >
      <el-form
        :model="addressForm"
        :rules="addressRules"
        ref="addressFormRef"
        label-width="100px"
      >
        <el-form-item label="收货人" prop="receiverName">
          <el-input
            v-model="addressForm.receiverName"
            placeholder="请输入收货人姓名"
            size="large"
          />
        </el-form-item>

        <el-form-item label="手机号" prop="receiverPhone">
          <el-input
            v-model="addressForm.receiverPhone"
            placeholder="请输入手机号"
            size="large"
          />
        </el-form-item>

        <el-form-item label="所在地区" prop="region">
          <el-cascader
            v-model="addressForm.region"
            :options="regionOptions"
            placeholder="请选择省/市/区"
            style="width: 100%"
            size="large"
            clearable
            filterable
            @change="handleRegionChange"
          />
        </el-form-item>

        <el-form-item label="详细地址" prop="detailAddress">
          <el-input
            v-model="addressForm.detailAddress"
            type="textarea"
            :rows="2"
            placeholder="请输入街道、门牌号等详细信息"
            size="large"
          />
        </el-form-item>

        <!-- 地址预览 -->
        <el-form-item label="地址预览" v-if="addressPreview">
          <div class="address-preview">
            <el-icon><Location /></el-icon>
            <span>{{ addressPreview }}</span>
          </div>
        </el-form-item>

        <el-form-item label="设为默认">
          <el-switch v-model="addressForm.isDefault" />
          <span class="switch-tip">设为默认地址后，下单时会自动选中</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveAddress" :loading="saving">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Location, Plus, Loading } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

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
  },
  {
    value: 'sichuan',
    label: '四川省',
    children: [
      { value: 'chengdu', label: '成都市' },
      { value: 'mianyang', label: '绵阳市' }
    ]
  }
])

// ==================== 状态定义 ====================
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增地址')
const editingAddressId = ref(null)
const addressFormRef = ref(null)

const addressList = ref([])

const addressForm = reactive({
  receiverName: '',
  receiverPhone: '',
  region: [],
  detailAddress: '',
  isDefault: false
})

// ==================== 计算属性 ====================
const addressPreview = computed(() => {
  if (!addressForm.region || addressForm.region.length === 0 || !addressForm.detailAddress) {
    return ''
  }
  const regionNames = []
  for (const val of addressForm.region) {
    for (const p of regionOptions.value) {
      if (p.value === val) {
        regionNames.push(p.label)
        break
      }
      if (p.children) {
        for (const c of p.children) {
          if (c.value === val) {
            regionNames.push(c.label)
            break
          }
        }
      }
    }
  }
  return regionNames.join('') + addressForm.detailAddress
})

// ==================== 验证规则 ====================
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

  if (parts.length === 0) {
    return '地址信息不完整'
  }
  return parts.join('')
}

// 解析地区选择器值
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
    if (regionArray.length > 2) {
      district = regionArray[2]
    }
  }

  if (!city && province) {
    city = province
  }

  return { province, city, district }
}

// ==================== API 请求 ====================
// 获取地址列表
const getAddressList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/address/list', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      addressList.value = response.data.data || []
      console.log('地址列表:', addressList.value)
    }
  } catch (error) {
    console.error('获取地址列表失败:', error)
    ElMessage.error('获取地址列表失败')
  } finally {
    loading.value = false
  }
}

// 保存地址
const saveAddress = async () => {
  if (!addressFormRef.value) return

  await addressFormRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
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
          dialogVisible.value = false
          getAddressList()
          resetForm()
        } else {
          ElMessage.error(response.data.message || '操作失败')
        }
      } catch (error) {
        console.error('保存地址失败:', error)
        ElMessage.error(error.response?.data?.message || '操作失败')
      } finally {
        saving.value = false
      }
    }
  })
}

// 删除地址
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

// 设为默认地址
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

// ==================== 弹窗控制 ====================
const openAddDialog = () => {
  editingAddressId.value = null
  dialogTitle.value = '新增地址'
  resetForm()
  dialogVisible.value = true
}

const editAddress = (address) => {
  editingAddressId.value = address.id
  dialogTitle.value = '编辑地址'

  // 构建地区数组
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

  dialogVisible.value = true
}

const resetForm = () => {
  addressForm.receiverName = ''
  addressForm.receiverPhone = ''
  addressForm.region = []
  addressForm.detailAddress = ''
  addressForm.isDefault = false
  if (addressFormRef.value) {
    addressFormRef.value.clearValidate()
  }
}

const handleRegionChange = (value) => {
  console.log('地区变更:', value)
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getAddressList()
})
</script>

<style scoped>
.user-address {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 1200px;
  margin: 0 auto;
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #ff6b35;
}

.page-header h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  color: #333;
}

.page-header h2 .el-icon {
  color: #ff6b35;
  font-size: 28px;
}

.address-count {
  font-size: 14px;
  color: #999;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

.loading-state .el-icon {
  font-size: 48px;
  color: #ff6b35;
  margin-bottom: 16px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

.empty-state .el-icon {
  font-size: 80px;
  color: #ddd;
  margin-bottom: 20px;
}

.empty-state p {
  font-size: 16px;
  color: #999;
  margin-bottom: 8px;
}

.empty-state .empty-tip {
  font-size: 14px;
  color: #ccc;
  margin-bottom: 24px;
}

/* 地址列表 */
.address-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.address-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.address-card.default {
  border: 2px solid #ff6b35;
  background: linear-gradient(135deg, #fffaf5 0%, #fff5f0 100%);
}

.address-badge {
  position: absolute;
  top: -1px;
  left: 20px;
  background: #ff6b35;
  color: #fff;
  padding: 4px 12px;
  border-radius: 0 0 12px 12px;
  font-size: 12px;
  font-weight: 500;
}

.address-info {
  flex: 1;
}

.address-user {
  display: flex;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 8px;
}

.receiver {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.address-detail .el-icon {
  color: #ff6b35;
  flex-shrink: 0;
}

.address-actions {
  display: flex;
  gap: 16px;
  flex-shrink: 0;
}

.address-actions .el-button {
  padding: 0 8px;
}

/* 添加地址按钮 */
.add-address-btn {
  margin-top: 30px;
  text-align: center;
}

.add-address-btn .el-button {
  padding: 12px 32px;
  font-size: 16px;
}

/* 弹窗样式 */
.address-dialog :deep(.el-dialog__header) {
  border-bottom: 1px solid #eee;
  padding: 20px 24px;
}

.address-dialog :deep(.el-dialog__body) {
  padding: 24px;
}

.address-dialog :deep(.el-dialog__footer) {
  border-top: 1px solid #eee;
  padding: 16px 24px;
}

/* 地址预览 */
.address-preview {
  background: #f5f7fa;
  padding: 12px 16px;
  border-radius: 12px;
  color: #666;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.address-preview .el-icon {
  color: #ff6b35;
  font-size: 18px;
}

/* 开关提示 */
.switch-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #999;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .address-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .address-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .address-user {
    flex-wrap: wrap;
  }
}
</style>
