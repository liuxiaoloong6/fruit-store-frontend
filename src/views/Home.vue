<template>
  <div class="home-page">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="container">
        <div class="logo" @click="goHome">
          <img src="/logo.png" alt="鲜果优品" class="logo-img" />
          <span class="logo-text">鲜果优品</span>
        </div>

        <div class="search-bar">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索商品或商家..."
            size="large"
            clearable
            @keyup.enter="handleSearch"
            class="search-input"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
            <template #append>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </template>
          </el-input>
        </div>

        <div class="header-actions">
          <el-badge :value="cartCount" :hidden="cartCount === 0" class="cart-badge">
            <div class="action-icon" @click="goToCart">
              <el-icon><ShoppingCart /></el-icon>
              <span>购物车</span>
            </div>
          </el-badge>

          <el-dropdown @command="handleUserCommand" class="user-dropdown">
            <div class="user-info">
              <el-avatar :size="36" :src="userInfo.avatar || defaultAvatar" />
              <span class="username">{{ userInfo.nickname || userInfo.username || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人中心
                </el-dropdown-item>
                <el-dropdown-item command="orders">
                  <el-icon><List /></el-icon>
                  我的订单
                </el-dropdown-item>
                <el-dropdown-item command="address">
                  <el-icon><Location /></el-icon>
                  收货地址
                </el-dropdown-item>
                <el-dropdown-item command="favorites">
                  <el-icon><Star /></el-icon>
                  我的收藏
                </el-dropdown-item>
                <el-dropdown-item command="forum">
                  <el-icon><ChatLineSquare /></el-icon>
                  论坛交流
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- 分类导航栏 -->
    <div class="category-nav">
      <div class="container">
        <div class="all-categories">
          <el-button type="primary" class="category-btn" @click="showAllCategories">
            <el-icon><Menu /></el-icon>
            全部分类
          </el-button>
        </div>
        <div class="category-list">
          <div
            v-for="cat in displayCategories"
            :key="cat.id"
            class="category-item"
            :class="{ active: selectedCategoryId === cat.id }"
            @click="selectCategory(cat.id, cat.name)"
          >
            <span class="category-icon">{{ getCategoryIcon(cat.code) }}</span>
            <span>{{ cat.name }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 更多分类下拉面板 -->
    <div v-if="showMoreCategories" class="more-categories-panel" @click.self="showMoreCategories = false">
      <div class="panel-content">
        <div class="panel-title">
          <span>全部分类</span>
          <el-icon @click="showMoreCategories = false"><Close /></el-icon>
        </div>
        <div class="category-grid">
          <div
            v-for="cat in allCategories"
            :key="cat.id"
            class="grid-category-item"
            :class="{ active: selectedCategoryId === cat.id }"
            @click="selectCategory(cat.id, cat.name)"
          >
            <span class="grid-icon">{{ getCategoryIcon(cat.code) }}</span>
            <span class="grid-name">{{ cat.name }}</span>
            <span class="grid-desc">{{ cat.description }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== 轮播图区域（三列布局） ==================== -->
    <div class="banner-wrapper">
      <div class="container">
        <div class="banner-layout">
          <!-- 左侧：热销排行 -->
          <div class="banner-left">
            <div class="side-card hot-rank">
              <div class="card-header">
                <span class="header-icon">🔥</span>
                <h4>热销排行</h4>
                <span class="rank-badge">HOT</span>
              </div>
              <div class="rank-list">
                <div
                  v-for="(product, index) in hotProducts"
                  :key="product.id"
                  class="rank-item"
                  @click="goToDetail(product.id)"
                >
                  <div class="rank-num" :class="{ 'rank-1': index === 0, 'rank-2': index === 1, 'rank-3': index === 2 }">
                    {{ index + 1 }}
                  </div>
                  <div class="rank-info">
                    <div class="rank-name">{{ product.name }}</div>
                    <div class="rank-sales">月销 {{ product.sales || 0 }}</div>
                  </div>
                  <div class="rank-price">¥{{ product.price }}</div>
                </div>
                <div v-if="hotProducts.length === 0 && !loadingHot" class="rank-empty">
                  <span>暂无数据</span>
                </div>
                <div v-if="loadingHot" class="rank-loading">
                  <el-icon class="is-loading"><Loading /></el-icon>
                </div>
              </div>
            </div>
          </div>

          <!-- 中间：轮播图 -->
          <div class="banner-center">
            <el-carousel
              height="400px"
              indicator-position="outside"
              :interval="5000"
              arrow="always"
            >
              <el-carousel-item v-for="promo in bannerList" :key="promo.id">
                <div class="banner-slide" :style="getBannerStyle(promo.type)">
                  <div class="banner-content">
                    <div class="banner-tag">
                      <span class="tag-icon">{{ getTypeIcon(promo.type) }}</span>
                      <span class="tag-text">{{ promo.typeName || getTypeName(promo.type) }}</span>
                    </div>
                    <h2 class="banner-title">{{ promo.name }}</h2>
                    <p class="banner-desc">{{ promo.description }}</p>
                    <div class="banner-discount" v-if="promo.discountRuleDesc">
                      <span class="discount-badge">{{ promo.discountRuleDesc }}</span>
                    </div>
                    <div class="banner-time" v-if="promo.endTime">
                      <el-icon><Clock /></el-icon>
                      <span>截止：{{ promo.endTime }}</span>
                    </div>
                    <el-button type="primary" round class="banner-btn" @click="goToPromotionDetail(promo)">
                      立即参与 <el-icon><ArrowRight /></el-icon>
                    </el-button>
                  </div>
                  <div class="banner-decoration">
                    <div class="decoration-icon">{{ getDecorationIcon(promo.type) }}</div>
                  </div>
                </div>
              </el-carousel-item>
            </el-carousel>
          </div>

          <!-- 右侧：管理员推荐 -->
          <div class="banner-right">
            <div class="side-card recommend">
              <div class="card-header">
                <span class="header-icon">👍</span>
                <h4>为你推荐</h4>
                <span class="recommend-badge">推荐</span>
              </div>
              <div class="recommend-list">
                <div
                  v-for="product in recommendProducts"
                  :key="product.id"
                  class="recommend-item"
                  @click="goToDetail(product.id)"
                >
                  <img :src="getFullImageUrl(product.image)" class="recommend-img" @error="handleImageError" />
                  <div class="recommend-info">
                    <div class="recommend-name">{{ product.name }}</div>
                    <div class="recommend-price">¥{{ product.price }}</div>
                  </div>
                </div>
                <div v-if="recommendProducts.length === 0 && !loadingRecommend" class="recommend-empty">
                  <span>暂无推荐</span>
                </div>
                <div v-if="loadingRecommend" class="recommend-loading">
                  <el-icon class="is-loading"><Loading /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 优惠券红包区域 -->
    <div class="coupon-section">
      <div class="container">
        <div class="coupon-header">
          <div class="header-left">
            <span class="gift-icon">🎁</span>
            <h3>优惠券中心</h3>
            <span class="hot-tag">HOT</span>
          </div>
          <div class="header-right" @click="goToCouponCenter">
            查看全部
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>

        <div v-if="couponLoading" class="coupon-loading">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>加载中...</span>
        </div>

        <div v-else-if="availableCoupons.length > 0" class="coupon-grid">
          <div
            v-for="coupon in availableCoupons.slice(0, 4)"
            :key="coupon.id"
            class="coupon-card"
            :class="{ 'platform-coupon': coupon.couponSource === 'PLATFORM', 'merchant-coupon': coupon.couponSource === 'MERCHANT' }"
          >
            <div class="coupon-left">
              <div class="coupon-amount">
                <template v-if="coupon.couponType === 'DISCOUNT'">
                  <span class="amount-value">{{ coupon.discountValue }}</span>
                  <span class="amount-unit">折</span>
                </template>
                <template v-else>
                  <span class="amount-symbol">¥</span>
                  <span class="amount-value">{{ coupon.reduceAmount }}</span>
                </template>
              </div>
              <div class="coupon-condition">
                <template v-if="coupon.couponType === 'DISCOUNT'">
                  <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}元可用</span>
                  <span v-else>无门槛</span>
                </template>
                <template v-else>
                  <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}减{{ coupon.reduceAmount }}</span>
                  <span v-else>减{{ coupon.reduceAmount }}元</span>
                </template>
              </div>
            </div>

            <div class="coupon-right">
              <div class="coupon-name">{{ coupon.couponName }}</div>
              <div class="coupon-scope">
                <el-tag :type="coupon.couponSource === 'PLATFORM' ? 'danger' : 'warning'" size="small">
                  {{ coupon.couponSource === 'PLATFORM' ? '平台券' : coupon.merchantName || '商家券' }}
                </el-tag>
              </div>
              <div class="coupon-time">
                <el-icon><Clock /></el-icon>
                <span>{{ formatCouponTime(coupon) }}</span>
              </div>
              <div class="coupon-stock" v-if="coupon.receivedQuantity !== undefined">
                <span class="stock-text">剩余 {{ coupon.totalQuantity - (coupon.receivedQuantity || 0) }} 张</span>
                <el-progress :percentage="getStockPercentage(coupon)" :show-text="false" :stroke-width="4" />
              </div>
            </div>

            <div class="coupon-action">
              <el-button
                type="danger"
                size="small"
                round
                class="receive-btn"
                :loading="receiveLoading[coupon.id]"
                @click.stop="handleReceiveCoupon(coupon)"
              >
                立即领取
              </el-button>
            </div>
          </div>

          <div class="coupon-card more-card" @click="goToCouponCenter">
            <div class="more-content">
              <el-icon><Gift /></el-icon>
              <span>查看更多</span>
              <span class="more-count" v-if="availableCoupons.length > 4">+{{ availableCoupons.length - 4 }}</span>
            </div>
          </div>
        </div>

        <div v-else class="coupon-empty">
          <el-icon><Ticket /></el-icon>
          <span>暂无可用优惠券</span>
          <el-button type="primary" plain size="small" @click="getAvailableCoupons">刷新</el-button>
        </div>
      </div>
    </div>

    <!-- 当前分类标题 -->
    <div v-if="currentCategoryName" class="category-title">
      <div class="container">
        <h2>{{ currentCategoryName }}</h2>
        <p>{{ currentCategoryDesc }}</p>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-section">
      <div class="container">
        <div class="sort-tabs">
          <span :class="['sort-item', { active: sortType === 'default' }]" @click="sortBy('default')">综合</span>
          <span :class="['sort-item', { active: sortType === 'sales' }]" @click="sortBy('sales')">销量</span>
          <span :class="['sort-item', { active: sortType === 'price' }]" @click="togglePriceSort">价格</span>
          <span :class="['sort-item', { active: sortType === 'merchantLevel' }]" @click="sortBy('merchantLevel')">商家等级</span>
        </div>

        <div class="price-filter">
          <el-input v-model="minPrice" placeholder="最低价" size="small" style="width: 100px" type="number" />
          <span>-</span>
          <el-input v-model="maxPrice" placeholder="最高价" size="small" style="width: 100px" type="number" />
          <el-button type="primary" size="small" @click="filterByPrice">确定</el-button>
        </div>
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="product-section">
      <div class="container">
        <div v-if="loading" class="loading-state">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>正在加载商品...</span>
        </div>

        <div v-else-if="productList.length === 0" class="empty-state">
          <el-icon><Goods /></el-icon>
          <p>暂无商品</p>
          <el-button type="primary" plain @click="resetFilters">清空筛选条件</el-button>
        </div>

        <div v-else class="product-grid">
          <div v-for="product in productList" :key="product.id" class="product-card" @click="goToDetail(product.id)">
            <div class="product-image">
              <img :src="getFullImageUrl(product.image)" :alt="product.name" @error="handleImageError" />
              <div class="favorite-btn" @click.stop="toggleFavorite(product)">
                <el-icon :class="{ active: product.isFavorited }">
                  <StarFilled v-if="product.isFavorited" />
                  <Star v-else />
                </el-icon>
              </div>
            </div>
            <div class="product-info">
              <h4 class="product-name">{{ product.name }}</h4>
              <div class="product-price">¥{{ product.price }}</div>
              <div class="product-category">
                <el-icon><Collection /></el-icon>
                <span>{{ product.categoryName || '未分类' }}</span>
              </div>
              <div class="product-merchant">
                <el-icon><Shop /></el-icon>
                <span class="merchant-name">{{ product.merchantName || '官方直营' }}</span>
              </div>
              <div class="product-meta">
                <span class="sales">月销 {{ product.sales || 0 }}</span>
                <el-tag :type="getMerchantLevelType(product.merchantLevel)" size="small">
                  {{ getMerchantLevelText(product.merchantLevel) }}
                </el-tag>
              </div>
              <el-button type="primary" size="small" @click.stop="addToCart(product)" class="add-cart-btn">
                加入购物车
              </el-button>
            </div>
          </div>
        </div>

        <div v-if="total > pageSize" class="pagination">
          <el-pagination
            v-model:current-page="pageNum"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[12, 24, 36, 48]"
            layout="total, sizes, prev, pager, next"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <!-- 右侧快捷工具栏 -->
    <div class="quick-tools">
      <div class="tool-item" @click="scrollToTop">
        <el-icon><Top /></el-icon>
        <span>顶部</span>
      </div>
      <div class="tool-item" @click="goToCart">
        <el-badge :value="cartCount" :hidden="cartCount === 0">
          <el-icon><ShoppingCart /></el-icon>
        </el-badge>
        <span>购物车</span>
      </div>
    <div class="tool-item" @click="goToAIChat">
  <el-icon><Service /></el-icon>
  <span>AI客服</span>
</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Search, ShoppingCart, ArrowDown, User, List, Location, Star, StarFilled,
  ChatLineSquare, SwitchButton, Menu, Close, Clock, ArrowRight, Loading,
  Goods, Top, Service, Shop, Collection, Gift, Ticket
} from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultAvatar = '/images/头像1.png'
const defaultProductImage = 'https://via.placeholder.com/300x300?text=No+Image'

// ==================== 分类数据 ====================
const allCategories = ref([
  { id: 1, name: '浆果类', code: 'berry', description: '草莓、蓝莓、桑葚、树莓、黑莓等' },
  { id: 2, name: '热带水果', code: 'tropical', description: '芒果、菠萝、香蕉、木瓜、榴莲等' },
  { id: 3, name: '柑橘类', code: 'citrus', description: '橙子、橘子、柚子、柠檬、金桔等' },
  { id: 4, name: '核果类', code: 'stone', description: '桃子、李子、杏子、樱桃、梅子等' },
  { id: 5, name: '进口水果', code: 'imported', description: '车厘子、牛油果、蓝莓、奇异果、山竹等' },
  { id: 6, name: '国产水果', code: 'domestic', description: '苹果、梨、桃子、柿子、山楂等' },
  { id: 7, name: '仁果类', code: 'pome', description: '苹果、梨、山楂、海棠果、枇杷等' },
  { id: 8, name: '瓜类', code: 'melon', description: '西瓜、哈密瓜、甜瓜、香瓜、白兰瓜等' }
])

const displayCategories = computed(() => allCategories.value.slice(0, 6))

const getCategoryIcon = (code) => {
  const map = { berry: '🍓', tropical: '🥭', citrus: '🍊', stone: '🍑', imported: '🌍', domestic: '🇨🇳', pome: '🍎', melon: '🍉' }
  return map[code] || '🍎'
}

// 图片处理
const getFullImageUrl = (url) => {
  if (!url) return defaultProductImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

const handleImageError = (e) => {
  e.target.src = defaultProductImage
}

// 商家等级
const getMerchantLevelText = (level) => {
  const map = { 1: '普通商家', 2: '银牌商家', 3: '金牌商家' }
  return map[level] || '普通商家'
}

const getMerchantLevelType = (level) => {
  const map = { 1: 'info', 2: 'warning', 3: 'danger' }
  return map[level] || 'info'
}

// ==================== 轮播图映射 ====================
const getBannerStyle = (type) => {
  const styleMap = {
    'LIMITED_DISCOUNT': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'FULL_REDUCTION': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'LOTTERY': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  }
  const gradient = styleMap[type] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  return { background: gradient }
}

const getTypeIcon = (type) => {
  const map = { 'LIMITED_DISCOUNT': '🎉', 'FULL_REDUCTION': '💰', 'LOTTERY': '🎁' }
  return map[type] || '🎉'
}

const getTypeName = (type) => {
  const map = { 'LIMITED_DISCOUNT': '限时折扣', 'FULL_REDUCTION': '满减优惠', 'LOTTERY': '抽奖活动' }
  return map[type] || '优惠活动'
}

const getDecorationIcon = (type) => {
  const map = { 'LIMITED_DISCOUNT': '🍎🍊🍓', 'FULL_REDUCTION': '🛒💰', 'LOTTERY': '🎰🎁' }
  return map[type] || '🍎'
}

// ==================== 热销排行和推荐商品 ====================
const hotProducts = ref([])
const recommendProducts = ref([])
const loadingHot = ref(false)
const loadingRecommend = ref(false)

// 获取热销排行商品
const getHotProducts = async () => {
  loadingHot.value = true
  try {
    const response = await axios.get('/api/admin/products/hot', {
      params: { limit: 5 }
    })
    if (response.data.code === 200) {
      hotProducts.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取热销排行失败:', error)
    hotProducts.value = []
  } finally {
    loadingHot.value = false
  }
}

// 获取推荐商品
const getRecommendProducts = async () => {
  loadingRecommend.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/products/recommend', {
      params: { limit: 4 },
      headers: token ? { 'Authorization': `Bearer ${token}` } : {}
    })
    if (response.data.code === 200) {
      recommendProducts.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取推荐商品失败:', error)
    recommendProducts.value = []
  } finally {
    loadingRecommend.value = false
  }
}

// ==================== 优惠券相关 ====================
const couponLoading = ref(false)
const availableCoupons = ref([])
const receiveLoading = ref({})

const formatCouponTime = (coupon) => {
  if (coupon.validDays) {
    return `领取后${coupon.validDays}天内有效`
  }
  if (coupon.endTime) {
    const endDate = new Date(coupon.endTime)
    const now = new Date()
    const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
    if (daysLeft <= 0) return '已过期'
    if (daysLeft <= 3) return `即将过期 (${daysLeft}天)`
    return `至 ${coupon.endTime.split(' ')[0]}`
  }
  return '长期有效'
}

const getStockPercentage = (coupon) => {
  const remaining = coupon.totalQuantity - (coupon.receivedQuantity || 0)
  return (remaining / coupon.totalQuantity) * 100
}

const getAvailableCoupons = async () => {
  couponLoading.value = true
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      couponLoading.value = false
      return
    }

    const platformResponse = await axios.get('/api/coupon/available', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    const merchantResponse = await axios.get('/api/merchant/coupon/available', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    const platformCoupons = (platformResponse.data.data || []).map(c => ({
      ...c,
      couponSource: 'PLATFORM'
    }))
    const merchantCoupons = (merchantResponse.data.data || []).map(c => ({
      ...c,
      couponSource: 'MERCHANT'
    }))

    availableCoupons.value = [...platformCoupons, ...merchantCoupons]
      .filter(c => c.status === 'ACTIVE')
      .sort((a, b) => {
        const aEnd = a.endTime ? new Date(a.endTime) : new Date('2099-12-31')
        const bEnd = b.endTime ? new Date(b.endTime) : new Date('2099-12-31')
        return aEnd - bEnd
      })
  } catch (error) {
    console.error('获取优惠券失败:', error)
    availableCoupons.value = []
  } finally {
    couponLoading.value = false
  }
}

const handleReceiveCoupon = async (coupon) => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  receiveLoading.value[coupon.id] = true
  try {
    let response
    if (coupon.couponSource === 'PLATFORM') {
      response = await axios.post('/api/coupon/receive', null, {
        params: { couponId: coupon.id },
        headers: { 'Authorization': `Bearer ${token}` }
      })
    } else {
      response = await axios.post('/api/merchant/coupon/receive', null, {
        params: { couponId: coupon.id },
        headers: { 'Authorization': `Bearer ${token}` }
      })
    }

    if (response.data.code === 200) {
      ElMessage.success('领取成功！快去使用吧~')
      getAvailableCoupons()
    } else {
      ElMessage.error(response.data.message || '领取失败')
    }
  } catch (error) {
    console.error('领取失败:', error)
    ElMessage.error(error.response?.data?.message || '领取失败')
  } finally {
    receiveLoading.value[coupon.id] = false
  }
}

const goToCouponCenter = () => {
  router.push('/user/coupons')
}

// ==================== 原有状态 ====================
const loading = ref(false)
const searchKeyword = ref('')
const sortType = ref('default')
const priceOrder = ref('asc')
const minPrice = ref('')
const maxPrice = ref('')
const pageNum = ref(1)
const pageSize = ref(12)
const total = ref(0)
const cartCount = ref(0)
const selectedCategoryId = ref(null)
const currentCategoryName = ref('')
const currentCategoryDesc = ref('')
const showMoreCategories = ref(false)

const userInfo = reactive({ id: '', username: '', nickname: '', avatar: '' })
const bannerList = ref([])
const productList = ref([])
const favoriteIdSet = ref(new Set())

// ==================== 原有API请求 ====================
const getUserInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return
    const response = await axios.get('/api/user/info', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      Object.assign(userInfo, response.data.data)
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

const getCartCount = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/cart/count', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      const data = response.data.data
      if (typeof data === 'number') {
        cartCount.value = data
      } else if (data && typeof data === 'object') {
        cartCount.value = data.count || data.total || 0
      } else {
        cartCount.value = 0
      }
    }
  } catch (error) {
    console.error('获取购物车数量失败:', error)
    cartCount.value = 0
  }
}

const getBannerList = async () => {
  try {
    const response = await axios.get('/api/promotions/active')
    if (response.data.code === 200) {
      bannerList.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取活动列表失败:', error)
    bannerList.value = []
  }
}

const getUserFavorites = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return

    const response = await axios.get('/api/favorites/list', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      const data = response.data.data || []
      if (data.length > 0) {
        if (typeof data[0] === 'number') {
          favoriteIdSet.value = new Set(data)
        } else if (typeof data[0] === 'object' && data[0].id) {
          favoriteIdSet.value = new Set(data.map(item => item.id))
        }
      } else {
        favoriteIdSet.value = new Set()
      }
    }
  } catch (error) {
    console.error('获取收藏列表失败:', error)
    favoriteIdSet.value = new Set()
  }
}

const getProductList = async () => {
  loading.value = true
  try {
    const params = {
      page: pageNum.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      categoryId: selectedCategoryId.value || undefined,
      sortType: sortType.value,
      priceOrder: sortType.value === 'price' ? priceOrder.value : undefined,
      minPrice: minPrice.value || undefined,
      maxPrice: maxPrice.value || undefined
    }

    const response = await axios.get('/api/admin/products/home', { params })
    if (response.data.code === 200) {
      productList.value = response.data.data.list || []
      total.value = response.data.data.total || 0

      productList.value.forEach(product => {
        product.isFavorited = favoriteIdSet.value.has(product.id)
      })
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
    productList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const addToCart = async (product) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    const response = await axios.post('/api/cart/add', {
      productId: product.id,
      quantity: 1
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.data.code === 200) {
      ElMessage.success('已添加到购物车')
      getCartCount()
    }
  } catch (error) {
    console.error('添加购物车失败:', error)
    ElMessage.error(error.response?.data?.message || '添加失败')
  }
}

const toggleFavorite = async (product) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    const response = await axios.post('/api/favorites/toggle', null, {
      params: { productId: product.id },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      product.isFavorited = response.data.data
      if (product.isFavorited) {
        favoriteIdSet.value.add(product.id)
        ElMessage.success('已收藏')
      } else {
        favoriteIdSet.value.delete(product.id)
        ElMessage.success('已取消收藏')
      }
    }
  } catch (error) {
    console.error('操作收藏失败:', error)
    ElMessage.error(error.response?.data?.message || '操作失败')
  }
}

// ==================== 事件处理 ====================
const goHome = () => {
  selectedCategoryId.value = null
  currentCategoryName.value = ''
  searchKeyword.value = ''
  sortType.value = 'default'
  minPrice.value = ''
  maxPrice.value = ''
  pageNum.value = 1
  getProductList()
}

const showAllCategories = () => { showMoreCategories.value = true }

const selectCategory = (id, name) => {
  if (selectedCategoryId.value === id) {
    selectedCategoryId.value = null
    currentCategoryName.value = ''
  } else {
    selectedCategoryId.value = id
    currentCategoryName.value = name
    const category = allCategories.value.find(c => c.id === id)
    if (category) {
      currentCategoryDesc.value = category.description
    }
  }
  showMoreCategories.value = false
  pageNum.value = 1
  getProductList()
}

const handleSearch = () => {
  selectedCategoryId.value = null
  currentCategoryName.value = ''
  pageNum.value = 1
  getProductList()
}

const sortBy = (type) => {
  sortType.value = type
  if (type === 'price') {
    priceOrder.value = priceOrder.value === 'asc' ? 'desc' : 'asc'
  }
  pageNum.value = 1
  getProductList()
}

const togglePriceSort = () => {
  sortType.value = 'price'
  priceOrder.value = priceOrder.value === 'asc' ? 'desc' : 'asc'
  pageNum.value = 1
  getProductList()
}

const filterByPrice = () => {
  pageNum.value = 1
  getProductList()
}

const resetFilters = () => {
  selectedCategoryId.value = null
  currentCategoryName.value = ''
  searchKeyword.value = ''
  sortType.value = 'default'
  minPrice.value = ''
  maxPrice.value = ''
  pageNum.value = 1
  getProductList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getProductList()
}

const handlePageChange = (val) => {
  pageNum.value = val
  getProductList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goToDetail = (id) => { router.push(`/product/${id}`) }
const goToCart = () => { router.push('/cart') }
const goToPromotionDetail = (promo) => { router.push(`/promotion/${promo.id}`) }
const scrollToTop = () => { window.scrollTo({ top: 0, behavior: 'smooth' }) }

const handleUserCommand = (command) => {
  switch (command) {
    case 'profile': router.push('/user/profile'); break
    case 'orders': router.push('/user/orders'); break
    case 'address': router.push('/user/address'); break
    case 'favorites': router.push('/user/favorites'); break
    case 'forum': router.push('/forum'); break
    case 'logout':
      localStorage.clear()
      ElMessage.success('已退出登录')
      router.push('/login')
      break
  }
}

const goToAIChat = () => {
  router.push('/ai-chat')
}

// ==================== 生命周期 ====================
onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getUserInfo()
  getCartCount()
  getBannerList()
  getHotProducts()
  getRecommendProducts()
  await getUserFavorites()
  await getProductList()
  await getAvailableCoupons()
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.container {
  width: 1200px;
  margin: 0 auto;
}

/* ==================== 头部导航 ==================== */
.header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.logo-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.logo-text {
  font-size: 22px;
  font-weight: bold;
  color: #ff6b35;
}

.search-bar {
  flex: 1;
  max-width: 500px;
  margin: 0 40px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

/* ==================== 分类导航 ==================== */
.category-nav {
  background: #fff;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 70px;
  z-index: 99;
}

.category-nav .container {
  display: flex;
  align-items: center;
}

.all-categories {
  margin-right: 30px;
}

.category-list {
  display: flex;
  gap: 5px;
  padding: 12px 0;
  flex-wrap: wrap;
}

.category-item {
  padding: 8px 18px;
  border-radius: 30px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s;
}

.category-item:hover {
  background: #fff0e8;
  color: #ff6b35;
}

.category-item.active {
  background: #ff6b35;
  color: #fff;
}

/* ==================== 轮播图三列布局 ==================== */
.banner-wrapper {
  margin: 20px 0;
}

.banner-layout {
  display: flex;
  gap: 20px;
}

.banner-left {
  width: 220px;
  flex-shrink: 0;
}

.banner-center {
  flex: 1;
}

.banner-right {
  width: 220px;
  flex-shrink: 0;
}

/* 侧边卡片通用样式 */
.side-card {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  height: 400px;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #fff8f0, #fff);
  border-bottom: 1px solid #f0f0f0;
}

.card-header .header-icon {
  font-size: 20px;
}

.card-header h4 {
  flex: 1;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.rank-badge {
  background: linear-gradient(135deg, #ff6b35, #f5576c);
  color: #fff;
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 20px;
}

.recommend-badge {
  background: #409eff;
  color: #fff;
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 20px;
}

/* 热销排行列表 */
.rank-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  cursor: pointer;
  transition: background 0.3s;
}

.rank-item:hover {
  background: #f5f7fa;
}

.rank-num {
  width: 28px;
  height: 28px;
  background: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: #666;
}

.rank-num.rank-1 {
  background: linear-gradient(135deg, #ffd700, #ffaa00);
  color: #fff;
}

.rank-num.rank-2 {
  background: linear-gradient(135deg, #c0c0c0, #a0a0a0);
  color: #fff;
}

.rank-num.rank-3 {
  background: linear-gradient(135deg, #cd7f32, #b86b2a);
  color: #fff;
}

.rank-info {
  flex: 1;
  min-width: 0;
}

.rank-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-sales {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}

.rank-price {
  font-size: 14px;
  font-weight: bold;
  color: #ff6b35;
}

.rank-empty, .rank-loading {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* 推荐商品列表 */
.recommend-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.recommend-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.3s;
  border-bottom: 1px solid #f5f5f5;
}

.recommend-item:hover {
  background: #f5f7fa;
}

.recommend-img {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
}

.recommend-info {
  flex: 1;
  min-width: 0;
}

.recommend-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-price {
  font-size: 15px;
  font-weight: bold;
  color: #ff6b35;
}

.recommend-empty, .recommend-loading {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* 轮播图样式 */
.banner-slide {
  height: 400px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
  position: relative;
  overflow: hidden;
}

.banner-content {
  flex: 1;
  color: #fff;
  z-index: 2;
}

.banner-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,0.2);
  backdrop-filter: blur(10px);
  padding: 6px 16px;
  border-radius: 30px;
  margin-bottom: 20px;
}

.banner-title {
  font-size: 36px;
  margin-bottom: 16px;
}

.banner-desc {
  font-size: 14px;
  margin-bottom: 20px;
  opacity: 0.9;
}

.banner-discount {
  margin-bottom: 20px;
}

.discount-badge {
  display: inline-block;
  background: rgba(255,255,255,0.25);
  backdrop-filter: blur(10px);
  padding: 8px 20px;
  border-radius: 40px;
  font-size: 16px;
  font-weight: bold;
}

.banner-time {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 30px;
  font-size: 13px;
}

.banner-btn {
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.5);
  color: #fff;
}

.banner-btn:hover {
  background: rgba(255,255,255,0.4);
  transform: translateX(5px);
}

.banner-decoration {
  flex-shrink: 0;
  z-index: 2;
}

.decoration-icon {
  width: 180px;
  height: 180px;
  background: rgba(255,255,255,0.15);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 70px;
  backdrop-filter: blur(10px);
}

/* ==================== 优惠券区域 ==================== */
.coupon-section {
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
  margin: 20px 0;
  padding: 24px 0;
  border-radius: 0;
  box-shadow: 0 4px 15px rgba(255,107,53,0.3);
}

.coupon-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 10px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gift-icon {
  font-size: 28px;
  animation: bounce 1s ease infinite;
}

.coupon-header h3 {
  font-size: 22px;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.hot-tag {
  background: #ffd700;
  color: #ff6b35;
  font-size: 12px;
  font-weight: bold;
  padding: 2px 8px;
  border-radius: 20px;
  animation: pulse 1.5s ease infinite;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 5px;
  color: rgba(255,255,255,0.9);
  cursor: pointer;
  font-size: 14px;
}

.header-right:hover {
  color: #fff;
  transform: translateX(3px);
}

.coupon-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 15px;
}

.coupon-card {
  background: linear-gradient(135deg, #fff 0%, #fff8f0 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.coupon-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.2);
}

.coupon-left {
  width: 90px;
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
  border-radius: 12px;
  padding: 12px 8px;
  text-align: center;
  color: #fff;
  margin-right: 12px;
}

.coupon-amount {
  display: flex;
  align-items: baseline;
  justify-content: center;
}

.amount-symbol {
  font-size: 16px;
  font-weight: bold;
}

.amount-value {
  font-size: 28px;
  font-weight: bold;
}

.amount-unit {
  font-size: 12px;
  margin-left: 2px;
}

.coupon-condition {
  font-size: 10px;
  opacity: 0.9;
  margin-top: 4px;
}

.coupon-right {
  flex: 1;
  padding-right: 8px;
}

.coupon-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coupon-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: #999;
}

.coupon-action {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 70px;
}

.receive-btn {
  background: linear-gradient(135deg, #ff6b35 0%, #f5576c 100%);
  border: none;
  color: #fff;
  font-weight: bold;
  padding: 8px 12px;
}

.receive-btn:hover {
  transform: scale(1.05);
}

.more-card {
  background: rgba(255,255,255,0.9);
  justify-content: center;
  align-items: center;
}

.more-content {
  text-align: center;
  width: 100%;
}

.more-content .el-icon {
  font-size: 32px;
  color: #ff6b35;
  margin-bottom: 8px;
  display: block;
}

.more-content span {
  font-size: 14px;
  color: #666;
  display: block;
}

.more-count {
  color: #ff6b35;
  font-weight: bold;
  margin-top: 4px;
}

.coupon-loading, .coupon-empty {
  text-align: center;
  padding: 40px;
  background: rgba(255,255,255,0.9);
  border-radius: 16px;
}

.coupon-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

/* ==================== 筛选栏 ==================== */
.filter-section {
  background: #fff;
  padding: 15px 0;
  margin-bottom: 20px;
  border-radius: 12px;
}

.filter-section .container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sort-tabs {
  display: flex;
  gap: 25px;
}

.sort-item {
  cursor: pointer;
  color: #666;
  transition: color 0.3s;
}

.sort-item:hover, .sort-item.active {
  color: #ff6b35;
}

.price-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ==================== 商品列表 ==================== */
.product-section {
  padding-bottom: 40px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.1);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.favorite-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255,255,255,0.8);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.favorite-btn .active {
  color: #ff6b35;
}

.product-info {
  padding: 15px;
}

.product-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  font-size: 20px;
  font-weight: bold;
  color: #ff6b35;
  margin-bottom: 8px;
}

.product-category {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #409eff;
  margin-bottom: 8px;
}

.product-merchant {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.add-cart-btn {
  width: 100%;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 12px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

/* ==================== 快捷工具栏 ==================== */
.quick-tools {
  position: fixed;
  right: 20px;
  bottom: 80px;
  z-index: 99;
}

.tool-item {
  width: 48px;
  height: 48px;
  background: #fff;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  font-size: 12px;
  color: #666;
}

.tool-item:hover {
  background: #ff6b35;
  color: #fff;
}

/* ==================== 动画 ==================== */
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.05); }
}

/* ==================== 响应式 ==================== */
@media (max-width: 1200px) {
  .container { width: 100%; padding: 0 20px; }
  .banner-left, .banner-right { width: 200px; }
  .product-grid { grid-template-columns: repeat(3, 1fr); }
  .coupon-grid { grid-template-columns: repeat(4, 1fr); }
}

@media (max-width: 992px) {
  .banner-left, .banner-right { display: none; }
  .product-grid { grid-template-columns: repeat(3, 1fr); }
  .coupon-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 768px) {
  .product-grid { grid-template-columns: repeat(2, 1fr); }
  .coupon-grid { grid-template-columns: repeat(2, 1fr); }
  .category-list { overflow-x: auto; flex-wrap: nowrap; }
  .banner-decoration { display: none; }
  .banner-title { font-size: 24px; }
  .banner-slide { padding: 0 20px; }
}
</style>
