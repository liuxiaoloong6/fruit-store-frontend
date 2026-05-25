<template>
  <div class="create-review">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><Edit /></el-icon>
          发表评价
        </h2>
        <span class="order-info">订单号：{{ orderInfo.orderNo }}</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else>
        <!-- 商品信息 -->
        <div class="product-card">
          <img :src="getFullImageUrl(orderInfo.productImage)" class="product-img" />
          <div class="product-info">
            <div class="product-name">{{ orderInfo.productName }}</div>
            <div class="product-price">¥{{ orderInfo.unitPrice }} × {{ orderInfo.quantity }}</div>
          </div>
        </div>

        <!-- 评价表单 -->
        <div class="review-form">
          <!-- 评分 -->
          <div class="form-item">
            <div class="form-label">评分</div>
            <div class="form-content">
              <el-rate v-model="formData.rating" :texts="ratingTexts" show-text />
            </div>
          </div>

          <!-- 评价内容 -->
          <div class="form-item">
            <div class="form-label">评价内容</div>
            <div class="form-content">
              <el-input
                v-model="formData.content"
                type="textarea"
                :rows="4"
                placeholder="分享您的购物体验，帮助更多人选择..."
                maxlength="500"
                show-word-limit
              />
            </div>
          </div>

          <!-- 上传图片 -->
          <div class="form-item">
            <div class="form-label">晒图片</div>
            <div class="form-content">
              <el-upload
                :file-list="imageList"
                :before-upload="beforeImageUpload"
                :http-request="uploadImage"
                list-type="picture-card"
                multiple
                :limit="5"
              >
                <el-icon><Plus /></el-icon>
              </el-upload>
            </div>
          </div>

          <!-- 匿名评价 -->
          <div class="form-item">
            <div class="form-label"></div>
            <div class="form-content">
              <el-checkbox v-model="formData.isAnonymous">匿名评价</el-checkbox>
              <span class="tip">匿名后其他用户看不到您的昵称</span>
            </div>
          </div>

          <!-- 提交按钮 -->
          <div class="form-actions">
            <el-button @click="goBack">取消</el-button>
            <el-button type="primary" @click="submitReview" :loading="submitting">
              发表评价
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Edit, Loading, Plus } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const orderId = ref(null)

const orderInfo = ref({
  orderNo: '',
  productName: '',
  productImage: '',
  unitPrice: 0,
  quantity: 0
})

const formData = ref({
  rating: 5,
  content: '',
  isAnonymous: false,
  images: []
})

const imageList = ref([])
const ratingTexts = ['很差', '较差', '一般', '满意', '超赞']

const getFullImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// 获取订单信息
const getOrderInfo = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/orders/detail/${orderId.value}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      orderInfo.value = response.data.data
    }
  } catch (error) {
    console.error('获取订单信息失败:', error)
    ElMessage.error('获取订单信息失败')
  } finally {
    loading.value = false
  }
}

// 上传图片
const beforeImageUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB')
    return false
  }
  return true
}

const uploadImage = async (options) => {
  const file = options.file
  const formData = new FormData()
  formData.append('file', file)

  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/review/upload', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.code === 200) {
      const imageUrl = response.data.data.url
      formData.value.images.push(imageUrl)
      imageList.value.push({ url: imageUrl, name: file.name })
      ElMessage.success('上传成功')
    } else {
      ElMessage.error(response.data.message || '上传失败')
    }
  } catch (error) {
    console.error('上传图片失败:', error)
    ElMessage.error('上传图片失败')
  }
}

// 提交评价
const submitReview = async () => {
  if (!formData.value.content.trim()) {
    ElMessage.warning('请填写评价内容')
    return
  }

  submitting.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/review/create', {
      orderId: orderId.value,
      productId: orderInfo.value.productId,
      rating: formData.value.rating,
      content: formData.value.content,
      images: formData.value.images,
      isAnonymous: formData.value.isAnonymous
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('评价成功')
      router.push('/user/reviews')
    } else {
      ElMessage.error(response.data.message || '评价失败')
    }
  } catch (error) {
    console.error('提交评价失败:', error)
    ElMessage.error(error.response?.data?.message || '评价失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.go(-1)
}

onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  orderId.value = route.query.orderId
  if (!orderId.value) {
    ElMessage.error('订单不存在')
    router.push('/user/orders')
    return
  }

  getOrderInfo()
})
</script>

<style scoped>
.create-review {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 800px;
  margin: 0 auto;
}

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

.order-info {
  font-size: 14px;
  color: #999;
}

.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
}

.product-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 20px;
  display: flex;
  gap: 16px;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.product-img {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 6px;
}

.product-price {
  font-size: 13px;
  color: #999;
}

.review-form {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.form-item {
  display: flex;
  margin-bottom: 24px;
}

.form-label {
  width: 100px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  padding-top: 8px;
}

.form-content {
  flex: 1;
}

.tip {
  margin-left: 12px;
  font-size: 12px;
  color: #999;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #eee;
}

@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .form-item {
    flex-direction: column;
  }

  .form-label {
    width: 100%;
    margin-bottom: 8px;
  }
}
</style>
