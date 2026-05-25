<template>
  <div class="shopping-cart">
    <div class="container">
      <!-- 页面标题 + 返回首页按钮 -->
      <div class="cart-header">
        <div class="header-left">
          <el-button class="back-home-btn" @click="goHome">
            <el-icon><ArrowLeft /></el-icon>
            返回首页
          </el-button>
          <h2>
            <el-icon><ShoppingCart /></el-icon>
            我的购物车
          </h2>
        </div>
        <span class="cart-count">共 {{ cartList.length }} 件商品</span>
      </div>

      <!-- 购物车为空 -->
      <div v-if="cartList.length === 0" class="empty-cart">
        <el-icon class="empty-icon"><ShoppingCart /></el-icon>
        <p>购物车还是空的</p>
        <el-button type="primary" round @click="goHome">去逛逛</el-button>
      </div>

      <!-- 购物车有商品 -->
      <div v-else class="cart-content">
        <!-- 按商家分组显示 -->
        <div v-for="(group, merchantId) in groupedCartList" :key="merchantId" class="merchant-group">
          <div class="merchant-header">
            <el-icon><Shop /></el-icon>
            <span class="merchant-name">{{ group.merchantName }}</span>
            <span class="merchant-count">共 {{ group.items.length }} 件商品</span>
          </div>

          <!-- 商品项 -->
          <div class="cart-items">
            <div
              v-for="item in group.items"
              :key="item.id"
              class="cart-item"
              :class="{ selected: item.selected }"
            >
              <div class="item-checkbox">
                <el-checkbox v-model="item.selected" @change="updateSelected" />
              </div>

              <div class="item-image" @click="goToDetail(item.productId)">
                <img :src="getFullImageUrl(item.image)" :alt="item.name" @error="handleImageError" />
              </div>

              <div class="item-info">
                <h4 class="item-name" @click="goToDetail(item.productId)">
                  {{ item.name }}
                </h4>
                <div class="item-spec">
                  <span class="category">{{ item.categoryName || '新鲜水果' }}</span>
                  <span class="merchant">{{ item.merchantName }}</span>
                </div>
              </div>

              <div class="item-price">
                <div class="current-price">¥{{ item.price }}</div>
                <div v-if="item.originalPrice" class="original-price">
                  ¥{{ item.originalPrice }}
                </div>
              </div>

              <div class="item-quantity">
                <el-input-number
                  v-model="item.quantity"
                  :min="1"
                  :max="item.stock || 99"
                  size="small"
                  @change="updateQuantity(item)"
                />
              </div>

              <div class="item-total">
                <div class="total-price">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
              </div>

              <div class="item-actions">
                <el-button type="danger" link @click="removeItem(item)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
                <el-button type="primary" link @click="addToFavorites(item)">
                  <el-icon><Star /></el-icon>
                  收藏
                </el-button>
              </div>
            </div>
          </div>

          <!-- 商家结算栏 -->
          <div class="merchant-footer">
            <div class="merchant-total">
              <span>共 {{ group.items.length }} 件商品，小计：</span>
              <strong>¥{{ getMerchantTotal(group.items).toFixed(2) }}</strong>
            </div>
            <el-button
              type="primary"
              round
              size="small"
              @click="checkoutMerchant(group)"
            >
              去结算
            </el-button>
          </div>
        </div>

        <!-- 底部批量操作栏 -->
        <div class="cart-footer" v-if="cartList.length > 0">
          <div class="footer-left">
            <el-checkbox v-model="isAllSelected" @change="selectAll">
              全选
            </el-checkbox>
            <el-button type="danger" link @click="batchRemove">
              <el-icon><Delete /></el-icon>
              删除选中
            </el-button>
            <el-button type="primary" link @click="batchAddToFavorites">
              <el-icon><Star /></el-icon>
              收藏选中
            </el-button>
          </div>

          <div class="footer-right">
            <div class="total-info">
              <span class="total-label">已选 {{ selectedCount }} 件商品</span>
              <span class="total-price">
                合计：<strong>¥{{ totalPrice.toFixed(2) }}</strong>
              </span>
            </div>
            <el-button type="primary" size="large" round class="checkout-btn" @click="checkoutAll">
              去结算 ({{ selectedMerchantCount }}家)
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 推荐商品 -->
    <div class="recommend-section" v-if="cartList.length > 0">
      <div class="container">
        <div class="recommend-header">
          <h3>猜你喜欢</h3>
          <el-button type="primary" link @click="getRecommendProducts">换一批</el-button>
        </div>
        <div class="recommend-list">
          <div
            v-for="product in recommendList"
            :key="product.id"
            class="recommend-card"
            @click="goToDetail(product.id)"
          >
            <div class="recommend-image">
              <img :src="getFullImageUrl(product.image)" :alt="product.name" @error="handleImageError" />
            </div>
            <div class="recommend-info">
              <h4 class="recommend-name">{{ product.name }}</h4>
              <div class="recommend-price">¥{{ product.price }}</div>
              <el-button
                type="primary"
                size="small"
                round
                @click.stop="addToCartQuick(product)"
              >
                加入购物车
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ShoppingCart, Delete, Star, ArrowLeft, Shop } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultImage = 'https://via.placeholder.com/200x200?text=No+Image'

// ==================== 状态定义 ====================
const cartList = ref([])
const recommendList = ref([])

// ==================== 辅助函数 ====================

// 处理图片URL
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

// ==================== 计算属性 ====================

// ⭐ 按商家分组购物车
const groupedCartList = computed(() => {
  const groups = {}
  cartList.value.forEach(item => {
    const merchantId = item.merchantId || 'unknown'
    if (!groups[merchantId]) {
      groups[merchantId] = {
        merchantId: merchantId,
        merchantName: item.merchantName || '未知商家',
        items: []
      }
    }
    groups[merchantId].items.push(item)
  })
  return groups
})

// 选中的商品数量
const selectedCount = computed(() => {
  return cartList.value.filter(item => item.selected).length
})

// 选中的商家数量
const selectedMerchantCount = computed(() => {
  const selectedMerchantIds = new Set()
  cartList.value.forEach(item => {
    if (item.selected) {
      selectedMerchantIds.add(item.merchantId)
    }
  })
  return selectedMerchantIds.size
})

// 是否全选
const isAllSelected = computed({
  get() {
    if (cartList.value.length === 0) return false
    return cartList.value.every(item => item.selected)
  },
  set(val) {
    selectAll(val)
  }
})

// 选中商品的总价
const totalPrice = computed(() => {
  return cartList.value
    .filter(item => item.selected)
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

// ⭐ 计算商家小计
const getMerchantTotal = (items) => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

// ==================== API 请求 ====================
// 获取购物车列表
const getCartList = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/cart/list', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      cartList.value = response.data.data || []
      // 默认全选
      cartList.value.forEach(item => {
        item.selected = false
      })
    }
  } catch (error) {
    console.error('获取购物车列表失败:', error)
    cartList.value = []
  }
}

// 更新商品数量
const updateQuantity = async (item) => {
  try {
    const token = localStorage.getItem('token')
    await axios.put('/api/cart/update', null, {
      params: {
        cartId: item.id,
        quantity: item.quantity
      },
      headers: { 'Authorization': `Bearer ${token}` }
    })
  } catch (error) {
    console.error('更新数量失败:', error)
    ElMessage.error('更新失败')
    getCartList()
  }
}

// 删除单个商品
const removeItem = async (item) => {
  try {
    await ElMessageBox.confirm('确定要删除该商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    await axios.delete('/api/cart/remove', {
      params: { cartId: item.id },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    ElMessage.success('删除成功')
    getCartList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 批量删除
const batchRemove = async () => {
  const selectedItems = cartList.value.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请选择要删除的商品')
    return
  }

  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.length} 件商品吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    const ids = selectedItems.map(item => item.id)
    await axios.delete('/api/cart/batch-remove', {
      data: { ids },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    ElMessage.success('删除成功')
    getCartList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 全选/取消全选
const selectAll = (val) => {
  cartList.value.forEach(item => {
    item.selected = val
  })
}

// 更新选中状态
const updateSelected = () => {
  // 触发计算属性更新
}

// 收藏商品
const addToFavorites = async (item) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/favorites/add', null, {
      params: { productId: item.productId },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('已添加到收藏')
    }
  } catch (error) {
    console.error('添加收藏失败:', error)
    ElMessage.error('添加失败')
  }
}

// 批量收藏
const batchAddToFavorites = async () => {
  const selectedItems = cartList.value.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请选择要收藏的商品')
    return
  }

  try {
    const token = localStorage.getItem('token')
    const productIds = selectedItems.map(item => item.productId)

    await Promise.all(
      productIds.map(productId =>
        axios.post('/api/favorites/add', null, {
          params: { productId },
          headers: { 'Authorization': `Bearer ${token}` }
        })
      )
    )

    ElMessage.success(`成功收藏 ${selectedItems.length} 件商品`)
  } catch (error) {
    console.error('批量收藏失败:', error)
    ElMessage.error('批量收藏失败')
  }
}

// 获取推荐商品
const getRecommendProducts = async () => {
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
    console.error('获取推荐商品失败:', error)
    recommendList.value = [
      { id: 1, name: '新疆库尔勒香梨', price: 39.9, image: '' },
      { id: 2, name: '泰国金枕头榴莲', price: 129, image: '' },
      { id: 3, name: '智利进口车厘子', price: 199, image: '' },
      { id: 4, name: '海南贵妃芒果', price: 49.9, image: '' }
    ]
  }
}

// 快速加入购物车
const addToCartQuick = async (product) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/cart/add', null, {
      params: { productId: product.id, quantity: 1 },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('已添加到购物车')
      getCartList()
    }
  } catch (error) {
    console.error('添加失败:', error)
    ElMessage.error('添加失败')
  }
}

// ⭐ 结算单个商家（同一商家商品合并为一个订单）
const checkoutMerchant = (group) => {
  const selectedItems = group.items.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }

  sessionStorage.setItem('checkoutItems', JSON.stringify(selectedItems))
  router.push('/order/confirm')
}

// ⭐ 结算所有商家（按商家分别下单）
const checkoutAll = async () => {
  const selectedItems = cartList.value.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }

  // 按商家分组
  const merchantGroups = new Map()
  selectedItems.forEach(item => {
    const merchantId = item.merchantId
    if (!merchantGroups.has(merchantId)) {
      merchantGroups.set(merchantId, {
        merchantId: merchantId,
        merchantName: item.merchantName,
        items: []
      })
    }
    merchantGroups.get(merchantId).items.push(item)
  })

  // 如果只有一家商家，直接结算
  if (merchantGroups.size === 1) {
    const group = Array.from(merchantGroups.values())[0]
    sessionStorage.setItem('checkoutItems', JSON.stringify(group.items))
    router.push('/order/confirm')
    return
  }

  // 多家商家，提示用户
  ElMessageBox.confirm(
    `您选择了 ${merchantGroups.size} 家商家的商品，系统将为您拆分成 ${merchantGroups.size} 个订单，确定要继续吗？`,
    '提示',
    {
      confirmButtonText: '确定拆分下单',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(async () => {
    // 为每个商家创建独立订单
    for (const group of merchantGroups.values()) {
      sessionStorage.setItem('checkoutItems', JSON.stringify(group.items))
      await new Promise(resolve => setTimeout(resolve, 100))
      router.push(`/order/confirm?merchantId=${group.merchantId}`)
      break // 先跳转第一个，后续可以用队列
    }
  }).catch(() => {
    console.log
  })
}

// ==================== 页面跳转 ====================
const goHome = () => {
  router.push('/home')
}

const goToDetail = (productId) => {
  router.push(`/product/${productId}`)
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getCartList()
  getRecommendProducts()
})
</script>

<style scoped>
/* 原有样式保持不变，新增商家分组样式 */

/* 商家分组 */
.merchant-group {
  background: #fff;
  border-radius: 16px;
  margin-bottom: 20px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.merchant-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #fafafa;
  border-bottom: 1px solid #eee;
}

.merchant-header .el-icon {
  color: #ff6b35;
  font-size: 18px;
}

.merchant-name {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.merchant-count {
  font-size: 12px;
  color: #999;
  margin-left: auto;
}

.merchant-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  padding: 12px 20px;
  background: #fafafa;
  border-top: 1px solid #eee;
}

.merchant-total {
  font-size: 14px;
  color: #666;
}

.merchant-total strong {
  font-size: 18px;
  color: #ff6b35;
  margin-left: 8px;
}

/* 原有样式保持不变 */
.shopping-cart {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 1200px;
  margin: 0 auto;
}

/* 页面标题 */
.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #ff6b35;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.back-home-btn {
  margin-right: 10px;
}

.back-home-btn .el-icon {
  margin-right: 5px;
}

.cart-header h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  color: #333;
  margin: 0;
}

.cart-header h2 .el-icon {
  color: #ff6b35;
  font-size: 28px;
}

.cart-count {
  font-size: 14px;
  color: #999;
}

/* 空购物车 */
.empty-cart {
  text-align: center;
  padding: 80px 0;
  background: #fff;
  border-radius: 16px;
}

.empty-icon {
  font-size: 80px;
  color: #ddd;
  margin-bottom: 20px;
}

.empty-cart p {
  font-size: 16px;
  color: #999;
  margin-bottom: 24px;
}

/* 全选栏 */
.cart-select-all {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #eee;
}

.select-tip {
  font-size: 13px;
  color: #ff6b35;
}

/* 商品列表 */
.cart-items {
  max-height: 600px;
  overflow-y: auto;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.3s;
}

.cart-item:hover {
  background: #fafafa;
}

.cart-item.selected {
  background: #fef9f5;
}

/* 复选框 */
.item-checkbox {
  width: 40px;
}

/* 商品图片 */
.item-image {
  width: 100px;
  height: 100px;
  margin-right: 20px;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f7fa;
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.item-image:hover img {
  transform: scale(1.05);
}

/* 商品信息 */
.item-info {
  flex: 1;
  min-width: 200px;
}

.item-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  cursor: pointer;
}

.item-name:hover {
  color: #ff6b35;
}

.item-spec {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.category {
  padding: 2px 8px;
  background: #f0f0f0;
  border-radius: 4px;
}

.merchant {
  padding: 2px 8px;
  background: #fff0e8;
  border-radius: 4px;
  color: #ff6b35;
}

/* 价格 */
.item-price {
  width: 120px;
  text-align: center;
}

.current-price {
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
  margin-top: 4px;
}

/* 数量 */
.item-quantity {
  width: 120px;
  text-align: center;
}

/* 小计 */
.item-total {
  width: 100px;
  text-align: right;
}

.total-price {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

/* 操作按钮 */
.item-actions {
  width: 100px;
  text-align: center;
}

.item-actions .el-button {
  padding: 0 8px;
}

/* 底部结算栏 */
.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fff;
  border-top: 1px solid #eee;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.total-info {
  text-align: right;
}

.total-label {
  font-size: 14px;
  color: #666;
  margin-right: 12px;
}

.total-price {
  font-size: 18px;
}

.total-price strong {
  font-size: 28px;
  color: #ff6b35;
  margin-left: 8px;
}

.checkout-btn {
  width: 200px;
  font-size: 16px;
  font-weight: bold;
}

/* 推荐商品 */
.recommend-section {
  margin-top: 40px;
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.recommend-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.recommend-image {
  height: 200px;
  overflow: hidden;
  background: #f5f7fa;
}

.recommend-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.recommend-card:hover .recommend-image img {
  transform: scale(1.05);
}

.recommend-info {
  padding: 15px;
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
  font-size: 18px;
  font-weight: bold;
  color: #ff6b35;
  margin-bottom: 12px;
}

/* 滚动条 */
.cart-items::-webkit-scrollbar {
  width: 6px;
}

.cart-items::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.cart-items::-webkit-scrollbar-thumb {
  background: #ff6b35;
  border-radius: 3px;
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
  .cart-item {
    flex-wrap: wrap;
    position: relative;
  }

  .item-checkbox,
  .item-actions {
    width: auto;
  }

  .item-price,
  .item-quantity,
  .item-total {
    width: auto;
    margin-top: 10px;
  }

  .item-actions {
    position: absolute;
    bottom: 10px;
    right: 10px;
  }

  .recommend-list {
    grid-template-columns: repeat(2, 1fr);
  }

  .cart-footer {
    flex-direction: column;
    gap: 16px;
  }

  .footer-right {
    width: 100%;
    justify-content: space-between;
  }

  .header-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .merchant-footer {
    flex-direction: column;
    align-items: flex-end;
  }
}
</style>
