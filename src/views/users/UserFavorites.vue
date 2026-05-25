<template>
  <div class="user-favorites">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><Star /></el-icon>
          我的收藏
        </h2>
        <span class="favorite-count">共 {{ favoriteList.length }} 件收藏商品</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载...</span>
      </div>

      <!-- 空状态 -->
      <div v-else-if="favoriteList.length === 0" class="empty-state">
        <el-icon><Star /></el-icon>
        <p>还没有收藏任何商品</p>
        <el-button type="primary" round @click="goToHome">去逛逛</el-button>
      </div>

      <!-- 收藏列表 -->
      <div v-else class="favorites-list">
        <div
          v-for="item in favoriteList"
          :key="item.productId || item.id"
          class="favorite-card"
          @click="goToDetail(item.productId || item.id)"
        >
          <!-- 复选框 -->
          <el-checkbox v-model="item.selected" @change="updateSelected" />

          <!-- ⭐ 修改1：商品图片 - 使用 getFullImageUrl -->
          <div class="product-image">
            <img :src="getFullImageUrl(item.image)" :alt="item.name" @error="handleImageError" />
            <div class="image-overlay">
              <el-button type="primary" circle @click.stop="goToDetail(item.productId || item.id)">
                <el-icon><View /></el-icon>
              </el-button>
            </div>
          </div>

          <!-- 商品信息 -->
          <div class="product-info">
            <h4 class="product-name">{{ item.name }}</h4>
            <div class="product-desc">{{ item.description || '暂无描述' }}</div>
            <div class="product-meta">
              <div class="product-price">
                <span class="current-price">¥{{ item.price }}</span>
                <span v-if="item.originalPrice" class="original-price">¥{{ item.originalPrice }}</span>
              </div>
              <div class="product-sales">月销 {{ item.sales || 0 }}</div>
            </div>
            <div class="product-merchant">
              <el-icon><Shop /></el-icon>
              <span>{{ item.merchantName || '官方直营' }}</span>
              <el-tag :type="getMerchantLevelType(item.merchantLevel)" size="small">
                {{ getMerchantLevelText(item.merchantLevel) }}
              </el-tag>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="product-actions">
            <el-button type="primary" size="large" round @click.stop="addToCart(item)">
              <el-icon><ShoppingCart /></el-icon>
              加入购物车
            </el-button>
            <el-button type="danger" size="large" plain round @click.stop="removeFavorite(item)">
              <el-icon><Delete /></el-icon>
              取消收藏
            </el-button>
          </div>
        </div>
      </div>

      <!-- 批量操作栏 -->
      <div v-if="favoriteList.length > 0" class="batch-bar">
        <div class="batch-info">
          <el-checkbox :model-value="isAllSelected" @change="selectAll">
            全选 ({{ selectedCount }}/{{ favoriteList.length }})
          </el-checkbox>
        </div>
        <div class="batch-actions">
          <el-button type="primary" plain @click="batchAddToCart" :disabled="selectedCount === 0">
            <el-icon><ShoppingCart /></el-icon>
            批量加入购物车
          </el-button>
          <el-button type="danger" plain @click="batchRemoveFavorite" :disabled="selectedCount === 0">
            <el-icon><Delete /></el-icon>
            批量取消收藏
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Star, Loading, View, Shop, ShoppingCart, Delete } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultImage = 'https://via.placeholder.com/300x300?text=No+Image'

// ==================== 状态定义 ====================
const loading = ref(false)
const favoriteList = ref([])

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

// ==================== 计算属性 ====================
// 选中的商品数量
const selectedCount = computed(() => {
  if (!favoriteList.value || favoriteList.value.length === 0) return 0
  return favoriteList.value.filter(item => item.selected === true).length
})

// 是否全选
const isAllSelected = computed(() => {
  if (!favoriteList.value || favoriteList.value.length === 0) return false
  return favoriteList.value.every(item => item.selected === true)
})

// ==================== 商家等级 ====================
const getMerchantLevelText = (level) => {
  const map = { 1: '普通商家', 2: '银牌商家', 3: '金牌商家' }
  return map[level] || '普通商家'
}

const getMerchantLevelType = (level) => {
  const map = { 1: 'info', 2: 'warning', 3: 'danger' }
  return map[level] || 'info'
}

// ==================== API 请求 ====================
// 获取收藏列表
const getFavoriteList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/favorites/list', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      let data = response.data.data || []

      // 处理数据格式：如果是数字数组，需要转换为对象数组
      if (data.length > 0 && typeof data[0] === 'number') {
        // 后端只返回了商品ID数组，需要查询商品详情
        data = await fetchProductDetails(data)
      } else {
        // 已经是对象数组，添加 selected 属性
        data = data.map(item => ({
          ...item,
          selected: false,
          productId: item.productId || item.id
        }))
      }

      favoriteList.value = data
      console.log('收藏列表:', favoriteList.value)
    }
  } catch (error) {
    console.error('获取收藏列表失败:', error)
    ElMessage.error('获取收藏列表失败')
  } finally {
    loading.value = false
  }
}

// 根据商品ID列表获取商品详情
const fetchProductDetails = async (productIds) => {
  try {
    const token = localStorage.getItem('token')
    const promises = productIds.map(id =>
      axios.get(`/api/admin/products/user/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }).catch(() => ({ data: null }))
    )

    const responses = await Promise.all(promises)

    return responses
      .filter(res => res.data && res.data.code === 200)
      .map(res => ({
        ...res.data.data,
        productId: res.data.data.id,
        selected: false
      }))
  } catch (error) {
    console.error('获取商品详情失败:', error)
    return []
  }
}

// 更新选中状态
const updateSelected = () => {
  // 触发计算属性更新
}

// 取消收藏
const removeFavorite = async (item) => {
  try {
    await ElMessageBox.confirm(`确定要取消收藏「${item.name}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')
    const productId = item.productId || item.id
    const response = await axios.delete('/api/favorites/remove', {
      params: { productId },
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('已取消收藏')
      getFavoriteList()
    } else {
      ElMessage.error(response.data.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消收藏失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

// 批量取消收藏
const batchRemoveFavorite = async () => {
  const selectedItems = favoriteList.value.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请选择要取消收藏的商品')
    return
  }

  try {
    await ElMessageBox.confirm(`确定要取消收藏选中的 ${selectedItems.length} 件商品吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const token = localStorage.getItem('token')

    for (const item of selectedItems) {
      const productId = item.productId || item.id
      await axios.delete('/api/favorites/remove', {
        params: { productId },
        headers: { 'Authorization': `Bearer ${token}` }
      })
    }

    ElMessage.success(`已取消收藏 ${selectedItems.length} 件商品`)
    getFavoriteList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量取消收藏失败:', error)
      ElMessage.error('操作失败')
    }
  }
}

// 加入购物车
const addToCart = async (item) => {
  try {
    const token = localStorage.getItem('token')
    const productId = item.productId || item.id
    const response = await axios.post('/api/cart/add', {
      productId: productId,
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
    console.error('添加购物车失败:', error)
    ElMessage.error(error.response?.data?.message || '添加失败')
  }
}

// 批量加入购物车
const batchAddToCart = async () => {
  const selectedItems = favoriteList.value.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请选择要加入购物车的商品')
    return
  }

  try {
    const token = localStorage.getItem('token')
    let successCount = 0
    let failCount = 0

    for (const item of selectedItems) {
      try {
        const productId = item.productId || item.id
        await axios.post('/api/cart/add', {
          productId: productId,
          quantity: 1
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        successCount++
      } catch (error) {
        failCount++
        console.error(`添加商品 ${item.name} 失败:`, error)
      }
    }

    if (successCount > 0) {
      ElMessage.success(`成功添加 ${successCount} 件商品到购物车${failCount > 0 ? `，${failCount} 件失败` : ''}`)
    } else {
      ElMessage.error('添加失败')
    }
  } catch (error) {
    console.error('批量添加购物车失败:', error)
    ElMessage.error('操作失败')
  }
}

// 全选/取消全选
const selectAll = (val) => {
  favoriteList.value.forEach(item => {
    item.selected = val
  })
}

// ==================== 页面跳转 ====================
const goToHome = () => {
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
  getFavoriteList()
})
</script>

<style scoped>
.user-favorites {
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

.favorite-count {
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
  margin-bottom: 24px;
}

/* 收藏列表 */
.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.favorite-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 24px;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: relative;
}

.favorite-card:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* 复选框 */
.favorite-card .el-checkbox {
  flex-shrink: 0;
}

/* 商品图片 */
.product-image {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  background: #f5f7fa;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.product-image:hover img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.product-image:hover .image-overlay {
  opacity: 1;
}

/* 商品信息 */
.product-info {
  flex: 1;
}

.product-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  cursor: pointer;
}

.product-name:hover {
  color: #ff6b35;
}

.product-desc {
  font-size: 13px;
  color: #999;
  margin-bottom: 12px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12px;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.current-price {
  font-size: 22px;
  font-weight: bold;
  color: #ff6b35;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.product-sales {
  font-size: 13px;
  color: #999;
}

.product-merchant {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #666;
}

.product-merchant .el-icon {
  font-size: 14px;
}

/* 操作按钮 */
.product-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

.product-actions .el-button {
  min-width: 140px;
}

/* 批量操作栏 */
.batch-bar {
  margin-top: 30px;
  padding: 16px 24px;
  background: #fff;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.batch-info {
  font-size: 14px;
  color: #666;
}

.batch-actions {
  display: flex;
  gap: 16px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .container {
    width: 100%;
    padding: 0 20px;
  }
}

@media (max-width: 768px) {
  .favorite-card {
    flex-wrap: wrap;
    padding: 16px;
  }

  .product-image {
    width: 100px;
    height: 100px;
  }

  .product-actions {
    width: 100%;
    flex-direction: row;
    justify-content: flex-end;
  }

  .product-actions .el-button {
    min-width: 120px;
  }

  .batch-bar {
    flex-direction: column;
    gap: 16px;
  }

  .batch-actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
