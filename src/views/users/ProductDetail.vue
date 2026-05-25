<template>
  <div class="product-detail">
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>{{ product.categoryName || '水果' }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ product.name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <!-- 商品信息区域 -->
      <div class="product-info" v-if="product">
        <!-- 左侧图片区域 -->
        <div class="product-gallery">
          <div class="main-image">
            <img :src="getFullImageUrl(currentImage)" :alt="product.name" @error="handleImageError" />
          </div>
          <div class="thumb-list">
            <div
              v-for="(img, index) in imageList"
              :key="index"
              class="thumb-item"
              :class="{ active: currentImageIndex === index }"
              @click="currentImageIndex = index"
            >
              <img :src="getFullImageUrl(img)" :alt="product.name" @error="handleThumbError" />
            </div>
          </div>
        </div>

        <!-- 右侧信息区域 -->
        <div class="product-details">
          <h1 class="product-title">{{ product.name }}</h1>

          <div class="product-rating" v-if="product.rating">
            <el-rate v-model="product.rating" disabled show-score text-color="#ff9900" />
            <span class="rating-count">{{ product.reviewCount }}条评价</span>
          </div>

          <div class="product-price">
            <div class="price-section">
              <span class="price-label">价&nbsp;&nbsp;&nbsp;&nbsp;格</span>
              <span class="current-price">¥{{ product.price }}</span>
              <span v-if="product.originalPrice" class="original-price">¥{{ product.originalPrice }}</span>
            </div>
            <div class="sales-section">
              <span class="sales-label">销&nbsp;&nbsp;&nbsp;&nbsp;量</span>
              <span class="sales-count">月销 {{ product.sales || 0 }}件</span>
            </div>
            <div class="stock-section">
              <span class="stock-label">库&nbsp;&nbsp;&nbsp;&nbsp;存</span>
              <span class="stock-count" :class="{ low: product.stock < 10 }">
                {{ product.stock > 0 ? `${product.stock}件` : '已售罄' }}
              </span>
            </div>
          </div>

          <div class="product-delivery">
            <div class="delivery-item">
              <el-icon><Truck /></el-icon>
              <span>全场包邮</span>
            </div>
            <div class="delivery-item">
              <el-icon><Timer /></el-icon>
              <span>48小时发货</span>
            </div>
            <div class="delivery-item">
              <el-icon><Service /></el-icon>
              <span>7天无理由退货</span>
            </div>
          </div>

          <div class="product-quantity">
            <span class="quantity-label">数&nbsp;&nbsp;&nbsp;&nbsp;量</span>
            <el-input-number
              v-model="quantity"
              :min="1"
              :max="product.stock || 99"
              size="large"
            />
            <span class="stock-tip">库存 {{ product.stock }} 件</span>
          </div>

          <div class="product-actions">
            <el-button size="large" class="cart-btn" @click="addToCart">
              <el-icon><ShoppingCart /></el-icon>
              加入购物车
            </el-button>
            <el-button type="primary" size="large" class="buy-btn" @click="buyNow">
              立即购买
            </el-button>
          </div>

          <div class="product-share">
            <span>分享到：</span>
            <el-icon><Share /></el-icon>
            <el-icon><ChatDotSquare /></el-icon>
          </div>
        </div>
      </div>

      <!-- 商品详情选项卡 -->
      <div class="product-tabs" v-if="product">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="商品详情" name="detail">
            <div class="tab-content">
              <div class="detail-content" v-html="product.description || '暂无详情'"></div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="规格参数" name="spec">
            <div class="tab-content">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="商品名称">{{ product.name }}</el-descriptions-item>
                <el-descriptions-item label="商品分类">{{ product.categoryName }}</el-descriptions-item>
                <el-descriptions-item label="商家名称">{{ product.merchantName }}</el-descriptions-item>
                <el-descriptions-item label="商品产地">{{ product.origin || '中国' }}</el-descriptions-item>
                <el-descriptions-item label="包装方式">{{ product.packaging || '箱装' }}</el-descriptions-item>
                <el-descriptions-item label="保质期">{{ product.shelfLife || '7-15天' }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </el-tab-pane>
          <el-tab-pane label="用户评价" name="reviews">
            <div class="tab-content">
              <div class="reviews-header">
                <div class="rating-summary">
                  <span class="rating-num">{{ product.rating || 5.0 }}</span>
                  <el-rate v-model="product.rating" disabled />
                  <span class="rating-total">{{ product.reviewCount || 0 }}条评价</span>
                </div>
              </div>
              <div class="reviews-list" v-if="reviews.length > 0">
                <div v-for="review in reviews" :key="review.id" class="review-item">
                  <div class="review-user">
                    <el-avatar :size="40" :src="review.avatar" />
                    <span class="user-name">{{ review.userName }}</span>
                  </div>
                  <div class="review-content">
                    <el-rate v-model="review.rating" disabled />
                    <p>{{ review.content }}</p>
                    <div class="review-images" v-if="review.images">
                      <img v-for="img in review.images" :key="img" :src="getFullImageUrl(img)" @error="handleImageError" />
                    </div>
                    <div class="review-time">{{ review.createTime }}</div>
                  </div>
                </div>
              </div>
              <div v-else class="no-reviews">暂无评价，去买第一个吧~</div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 推荐商品 -->
      <div class="recommend-section">
        <div class="recommend-header">
          <h3>猜你喜欢</h3>
          <el-button type="primary" link @click="loadRecommend">换一批</el-button>
        </div>
        <div class="recommend-list">
          <div
            v-for="item in recommendList"
            :key="item.id"
            class="recommend-card"
            @click="goToDetail(item.id)"
          >
            <div class="recommend-image">
              <img :src="getFullImageUrl(item.image)" :alt="item.name" @error="handleImageError" />
            </div>
            <div class="recommend-info">
              <h4 class="recommend-name">{{ item.name }}</h4>
              <div class="recommend-price">¥{{ item.price }}</div>
              <el-button type="primary" size="small" round @click.stop="addToCartQuick(item)">
                加入购物车
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部悬浮栏（滚动时显示） -->
    <div class="bottom-bar" v-show="showBottomBar">
      <div class="container">
        <div class="bar-left">
          <span class="bar-price">¥{{ product?.price }}</span>
          <span class="bar-stock">库存 {{ product?.stock }} 件</span>
        </div>
        <div class="bar-right">
          <el-button class="bar-cart-btn" @click="addToCart">加入购物车</el-button>
          <el-button type="primary" class="bar-buy-btn" @click="buyNow">立即购买</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ShoppingCart, Truck, Timer, Service, Share, ChatDotSquare } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const route = useRoute()
const defaultImage = 'https://via.placeholder.com/500x500?text=No+Image'

// ==================== 状态定义 ====================
const product = ref({})
const quantity = ref(1)
const activeTab = ref('detail')
const currentImageIndex = ref(0)
const reviews = ref([])
const recommendList = ref([])
const showBottomBar = ref(false)

// ==================== 计算属性 ====================
// 图片列表
const imageList = computed(() => {
  // 如果有图片数组，使用它；否则使用单张图片
  if (product.value.images && product.value.images.length > 0) {
    return product.value.images
  }
  if (product.value.image) {
    return [product.value.image]
  }
  return []
})

const currentImage = computed(() => {
  if (imageList.value.length > 0 && currentImageIndex.value < imageList.value.length) {
    return imageList.value[currentImageIndex.value]
  }
  return ''
})

// ==================== 辅助函数 ====================

// ⭐ 核心函数：处理图片URL
const getFullImageUrl = (url) => {
  if (!url) return defaultImage
  // 如果已经是完整URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 后端图片服务器地址（根据你的实际后端端口修改）
  return `http://localhost:8081${url}`
}

// 图片加载失败处理
const handleImageError = (e) => {
  e.target.src = defaultImage
}

// 缩略图加载失败处理
const handleThumbError = (e) => {
  e.target.src = defaultImage
}

// ==================== API 请求 ====================
// 获取商品详情
const getProductDetail = async () => {
  try {
    const productId = route.params.id
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/admin/products/user/${productId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      product.value = response.data.data
      document.title = `${product.value.name} - 鲜果优品`
    }
  } catch (error) {
    console.error('获取商品详情失败:', error)
    ElMessage.error('商品不存在或已下架')
  }
}

// 获取评价列表
const getReviews = async () => {
  try {
    const productId = route.params.id
    const response = await axios.get(`/api/products/${productId}/reviews`)
    if (response.data.code === 200) {
      reviews.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取评价失败:', error)
    reviews.value = []
  }
}

// 获取推荐商品
const loadRecommend = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/products/recommend', {
      params: { limit: 4 },
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      recommendList.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取推荐失败:', error)
    recommendList.value = []
  }
}

// 加入购物车
const addToCart = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    const response = await axios.post('/api/cart/add', {
      productId: product.value.id,
      quantity: quantity.value
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.data.code === 200) {
      ElMessage.success('已添加到购物车')
    }
  } catch (error) {
    console.error('添加购物车失败:', error)
    ElMessage.error(error.response?.data?.message || '添加失败')
  }
}

// 立即购买
const buyNow = () => {
  const buyItems = [{
    productId: product.value.id,
    name: product.value.name,
    price: product.value.price,
    quantity: quantity.value,
    image: product.value.image
  }]
  sessionStorage.setItem('checkoutItems', JSON.stringify(buyItems))
  router.push('/order/confirm')
}

// 快速加入购物车（推荐商品）
const addToCartQuick = async (item) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    const response = await axios.post('/api/cart/add', {
      productId: item.id,
      quantity: 1
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.data.code === 200) {
      ElMessage.success('已添加到购物车')
    }
  } catch (error) {
    console.error('添加失败:', error)
    ElMessage.error('添加失败')
  }
}

const goToDetail = (id) => {
  router.push(`/product/${id}`)
}

// 滚动监听
const handleScroll = () => {
  showBottomBar.value = window.scrollY > 300
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  getProductDetail()
  getReviews()
  loadRecommend()

  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.product-detail {
  background: #f5f7fa;
  min-height: 100vh;
  padding: 20px 0 60px;
}

.container {
  width: 1200px;
  margin: 0 auto;
}

/* 面包屑 */
.breadcrumb {
  margin-bottom: 20px;
}

/* 商品信息区域 */
.product-info {
  display: flex;
  gap: 40px;
  background: #fff;
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
}

/* 左侧图片 */
.product-gallery {
  flex: 1;
}

.main-image {
  width: 400px;
  height: 400px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
  background: #f5f7fa;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-list {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.thumb-item {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
  background: #f5f7fa;
}

.thumb-item.active {
  border-color: #ff6b35;
}

.thumb-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 右侧信息 */
.product-details {
  flex: 1;
}

.product-title {
  font-size: 24px;
  color: #333;
  margin-bottom: 12px;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.rating-count {
  color: #999;
  font-size: 14px;
}

.product-price {
  background: #fef9f5;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.price-section,
.sales-section,
.stock-section {
  display: flex;
  align-items: baseline;
  margin-bottom: 12px;
}

.price-label,
.sales-label,
.stock-label {
  width: 60px;
  color: #999;
  font-size: 14px;
}

.current-price {
  font-size: 32px;
  font-weight: bold;
  color: #ff6b35;
}

.original-price {
  font-size: 16px;
  color: #999;
  text-decoration: line-through;
  margin-left: 12px;
}

.sales-count {
  font-size: 16px;
  color: #333;
}

.stock-count {
  font-size: 16px;
  color: #00b894;
}

.stock-count.low {
  color: #f56c6c;
}

/* 配送信息 */
.product-delivery {
  display: flex;
  gap: 30px;
  padding: 16px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  margin-bottom: 20px;
}

.delivery-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
  font-size: 14px;
}

/* 数量选择 */
.product-quantity {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

.quantity-label {
  width: 60px;
  color: #333;
  font-size: 14px;
}

.stock-tip {
  color: #999;
  font-size: 12px;
}

/* 操作按钮 */
.product-actions {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.cart-btn {
  width: 180px;
  background: #fff5f0;
  border-color: #ff6b35;
  color: #ff6b35;
}

.cart-btn:hover {
  background: #ff6b35;
  color: #fff;
}

.buy-btn {
  width: 180px;
}

/* 分享 */
.product-share {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #999;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

/* 选项卡 */
.product-tabs {
  background: #fff;
  border-radius: 16px;
  padding: 0 20px;
  margin-bottom: 40px;
}

.tab-content {
  padding: 20px;
  min-height: 200px;
}

.detail-content {
  line-height: 1.8;
  color: #666;
}

/* 评价区域 */
.reviews-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 16px;
}

.rating-num {
  font-size: 36px;
  font-weight: bold;
  color: #ff6b35;
}

.review-item {
  display: flex;
  gap: 16px;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.review-user {
  flex-shrink: 0;
  text-align: center;
}

.user-name {
  display: block;
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.review-content {
  flex: 1;
}

.review-content p {
  margin: 8px 0;
  color: #333;
}

.review-images {
  display: flex;
  gap: 8px;
  margin: 8px 0;
  flex-wrap: wrap;
}

.review-images img {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  object-fit: cover;
}

.review-time {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.no-reviews {
  text-align: center;
  padding: 60px;
  color: #999;
}

/* 推荐商品 */
.recommend-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
}

.recommend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.recommend-header h3 {
  font-size: 20px;
  color: #333;
  position: relative;
  padding-left: 16px;
}

.recommend-header h3::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 20px;
  background: #ff6b35;
  border-radius: 2px;
}

.recommend-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.recommend-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #eee;
}

.recommend-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.recommend-image {
  height: 160px;
  overflow: hidden;
  background: #f5f7fa;
}

.recommend-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recommend-info {
  padding: 12px;
  text-align: center;
}

.recommend-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-price {
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
  margin-bottom: 12px;
}

/* 底部悬浮栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  padding: 12px 0;
  z-index: 100;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.bottom-bar .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bar-left {
  display: flex;
  align-items: baseline;
  gap: 16px;
}

.bar-price {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
}

.bar-stock {
  font-size: 14px;
  color: #666;
}

.bar-right {
  display: flex;
  gap: 16px;
}

.bar-cart-btn {
  width: 140px;
  background: #fff5f0;
  border-color: #ff6b35;
  color: #ff6b35;
}

.bar-buy-btn {
  width: 140px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .container {
    width: 100%;
    padding: 0 20px;
  }

  .recommend-list {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .product-info {
    flex-direction: column;
  }

  .product-gallery {
    text-align: center;
  }

  .main-image {
    width: 100%;
    height: auto;
    max-width: 400px;
    margin: 0 auto;
  }

  .thumb-list {
    justify-content: center;
  }

  .recommend-list {
    grid-template-columns: repeat(2, 1fr);
  }

  .product-actions {
    flex-direction: column;
  }

  .cart-btn, .buy-btn {
    width: 100%;
  }
}
</style>
