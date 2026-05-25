<template>
  <div class="order-confirm">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h2>
          <el-icon><Document /></el-icon>
          确认订单
        </h2>
        <span class="step">第1步：确认订单信息</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载...</span>
      </div>

      <div v-else>
        <!-- 收货地址 -->
        <div class="address-section">
          <div class="section-header">
            <span>收货信息</span>
            <el-button type="primary" link @click="goToAddress">
              <el-icon><Plus /></el-icon>
              新增地址
            </el-button>
          </div>

          <!-- 地址列表 -->
          <div class="address-list">
            <div
              v-for="addr in addressList"
              :key="addr.id"
              class="address-card"
              :class="{ active: selectedAddressId === addr.id }"
              @click="selectAddress(addr.id)"
            >
              <div class="address-radio">
                <el-radio :value="addr.id" v-model="selectedAddressId" />
              </div>
              <div class="address-info">
                <div class="address-name">
                  <span class="receiver">{{ addr.receiverName }}</span>
                  <span class="phone">{{ addr.receiverPhone }}</span>
                  <el-tag v-if="addr.isDefault" type="success" size="small">默认</el-tag>
                </div>
                <div class="address-detail">
                  {{ getFullAddress(addr) }}
                </div>
              </div>
            </div>

            <!-- 无地址提示 -->
            <div v-if="addressList.length === 0" class="no-address">
              <el-icon><Location /></el-icon>
              <span>请先添加收货地址</span>
              <el-button type="primary" link @click="goToAddress">去添加</el-button>
            </div>
          </div>
        </div>

        <!-- 商品列表 -->
        <div class="product-section">
          <div class="section-header">
            <span>商品信息</span>
          </div>
          <div class="product-list">
            <div
              v-for="item in orderItems"
              :key="item.productId"
              class="product-item"
            >
              <div class="product-image" @click="goToDetail(item.productId)">
                <img :src="getFullImageUrl(item.image)" :alt="item.name" @error="handleImageError" />
              </div>
              <div class="product-info">
                <h4 class="product-name">{{ item.name }}</h4>
                <div class="product-spec">
                  <span class="category">{{ item.categoryName || '新鲜水果' }}</span>
                  <span class="merchant">{{ item.merchantName }}</span>
                </div>
              </div>
              <div class="product-price">
                <div class="price">¥{{ item.price }}</div>
              </div>
              <div class="product-quantity">
                x{{ item.quantity }}
              </div>
              <div class="product-total">
                <div class="total-price">¥{{ (item.price * item.quantity).toFixed(2) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 优惠券 -->
        <div class="coupon-section">
          <div class="section-header">
            <span>优惠券</span>
            <el-button type="primary" link @click="handleShowCouponDialog">
              {{ selectedCoupon ? '已选优惠券' : '选择优惠券' }}
            </el-button>
          </div>
          <div class="coupon-info" v-if="selectedCoupon">
            <el-tag type="success" closable @close="removeCoupon">
              <template v-if="selectedCoupon.couponType === 'DISCOUNT'">
                {{ selectedCoupon.name }} - {{ selectedCoupon.displayValue }}{{ selectedCoupon.displayUnit }}
              </template>
              <template v-else>
                {{ selectedCoupon.name }} - 减¥{{ selectedCoupon.displayValue }}
              </template>
            </el-tag>
          </div>
          <div class="coupon-info" v-else>
            <span class="no-coupon">暂无可用优惠券</span>
          </div>
        </div>

        <!-- 订单备注 -->
        <div class="remark-section">
          <div class="section-header">
            <span>订单备注</span>
          </div>
          <el-input
            v-model="remark"
            type="textarea"
            :rows="2"
            placeholder="选填，填写您对订单的特殊要求"
            maxlength="200"
            show-word-limit
          />
        </div>

        <!-- 订单统计 -->
        <div class="order-summary">
          <div class="summary-item">
            <span class="label">商品总价</span>
            <span class="value">¥{{ totalAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-item" v-if="selectedCoupon">
            <span class="label">优惠券</span>
            <span class="value discount">-¥{{ selectedCoupon.discount.toFixed(2) }}</span>
          </div>
          <div class="summary-item">
            <span class="label">运费</span>
            <span class="value">¥{{ shippingFee.toFixed(2) }}</span>
          </div>
          <div class="summary-item total">
            <span class="label">实付款</span>
            <span class="value">¥{{ finalAmount.toFixed(2) }}</span>
          </div>
        </div>

        <!-- 底部提交栏 -->
        <div class="bottom-bar">
          <div class="bottom-left">
            <el-icon><ShoppingCart /></el-icon>
            <span>共 {{ totalQuantity }} 件商品</span>
          </div>
          <div class="bottom-right">
            <div class="total-price">
              实付款：<strong>¥{{ finalAmount.toFixed(2) }}</strong>
            </div>
            <el-button type="primary" size="large" round @click="submitOrder" :loading="submitting">
              提交订单
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 优惠券选择弹窗 -->
    <el-dialog v-model="showCouponDialog" title="选择优惠券" width="500px" center @open="handleDialogOpen">
      <div class="coupon-list">
        <div
          v-for="coupon in couponList"
          :key="coupon.id"
          class="coupon-item"
          :class="{ selected: selectedCouponId === coupon.id }"
          @click="selectCoupon(coupon)"
        >
          <!-- ⭐ 折扣券显示"4折"，满减券显示"¥10" -->
          <div class="coupon-amount">
            <template v-if="coupon.couponType === 'DISCOUNT'">
              <span class="value">{{ coupon.displayValue }}</span>
              <span class="unit">{{ coupon.displayUnit }}</span>
            </template>
            <template v-else>
              <span class="symbol">¥</span>
              <span class="value">{{ coupon.displayValue }}</span>
            </template>
          </div>
          <div class="coupon-info">
            <div class="coupon-name">{{ coupon.name }}</div>
            <div class="coupon-condition">满{{ coupon.minAmount }}元可用</div>
            <div class="coupon-time">{{ coupon.endTime || '长期有效' }}</div>
          </div>
          <div class="coupon-check">
            <el-radio :value="coupon.id" v-model="selectedCouponId" />
          </div>
        </div>
        <div v-if="couponList.length === 0" class="empty-coupon">
          <el-icon><Ticket /></el-icon>
          <p>暂无可用优惠券</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="showCouponDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmCoupon">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Document, Plus, Location, ShoppingCart, Loading, Ticket } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultImage = 'https://picsum.photos/100/100?random=1'

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const showCouponDialog = ref(false)

const addressList = ref([])
const selectedAddressId = ref(null)
const orderItems = ref([])
const couponList = ref([])
const selectedCoupon = ref(null)
const selectedCouponId = ref(null)
const remark = ref('')
const shippingFee = ref(0)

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

// 获取完整地址
const getFullAddress = (addr) => {
  const parts = []
  if (addr.province) parts.push(addr.province)
  if (addr.city && addr.city !== addr.province) parts.push(addr.city)
  if (addr.district) parts.push(addr.district)
  if (addr.detailAddress) parts.push(addr.detailAddress)
  return parts.join('') || '地址信息不完整'
}

// ==================== 计算属性 ====================
// 商品总价
const totalAmount = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

// 商品总数量
const totalQuantity = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.quantity, 0)
})

// 优惠金额
const discountAmount = computed(() => {
  return selectedCoupon.value?.discount || 0
})

// 最终金额
const finalAmount = computed(() => {
  const result = totalAmount.value + shippingFee.value - discountAmount.value
  return result < 0 ? 0 : result
})

// ==================== API 请求 ====================

// 获取地址列表
const getAddressList = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/user/address/list', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      addressList.value = response.data.data || []
      // 选中默认地址
      const defaultAddr = addressList.value.find(addr => addr.isDefault)
      if (defaultAddr) {
        selectedAddressId.value = defaultAddr.id
      } else if (addressList.value.length > 0) {
        selectedAddressId.value = addressList.value[0].id
      }
    }
  } catch (error) {
    console.error('获取地址列表失败:', error)
  }
}

// 获取可用优惠券列表
const getCouponList = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      couponList.value = []
      return
    }

    if (totalAmount.value <= 0) {
      couponList.value = []
      return
    }

    // ⭐ 获取当前订单的商家ID和商品ID列表
    const merchantId = orderItems.value[0]?.merchantId
    const productIds = orderItems.value.map(item => item.productId)

    console.log('获取优惠券，订单金额:', totalAmount.value)
    console.log('商家ID:', merchantId)
    console.log('商品ID列表:', productIds)

    // ⭐ 修改：传递 merchantId 和 productIds
    const response = await axios.post('/api/user/coupon/available-for-order', {
      orderAmount: totalAmount.value,
      merchantId: merchantId,
      productIds: productIds
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    console.log('优惠券响应:', response.data)

    if (response.data.code === 200) {
      const data = response.data.data
      if (Array.isArray(data) && data.length > 0) {
        // ⭐ 根据优惠券类型显示不同内容
        couponList.value = data.map(coupon => {
          let displayValue = ''
          let displayUnit = ''
          let discount = 0  // 实际优惠金额（用于计算订单价格）

          if (coupon.couponType === 'DISCOUNT') {
            // 折扣券：显示"4折"
            displayValue = coupon.discountValue
            displayUnit = '折'
            discount = coupon.discountAmount || 0
          } else {
            // 满减券：显示"¥10"
            displayValue = coupon.reduceAmount
            displayUnit = '元'
            discount = coupon.reduceAmount || 0
          }

          return {
            id: coupon.userCouponId,
            name: coupon.couponName,
            // 显示用的值
            displayValue: displayValue,
            displayUnit: displayUnit,
            // 实际优惠金额（用于计算订单价格）
            discount: discount,
            minAmount: coupon.minAmount || 0,
            endTime: coupon.endTime || null,
            couponType: coupon.couponType,
            couponSource: coupon.couponSource,
            merchantId: coupon.merchantId,
            merchantName: coupon.merchantName,
            discountAmount: coupon.discountAmount,
            reduceAmount: coupon.reduceAmount,
            discountValue: coupon.discountValue
          }
        })
        console.log('转换后的优惠券列表:', couponList.value)
      } else {
        couponList.value = []
        console.log('没有可用优惠券')
      }
    } else {
      couponList.value = []
      console.warn('获取优惠券失败:', response.data.message)
    }
  } catch (error) {
    console.error('获取优惠券列表失败:', error)
    couponList.value = []
  }
}

// 提交订单
const submitOrder = async () => {
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址')
    return
  }

  if (orderItems.value.length === 0) {
    ElMessage.warning('请选择商品')
    return
  }

  submitting.value = true
  try {
    const token = localStorage.getItem('token')

    const orderData = {
      addressId: selectedAddressId.value,
      items: orderItems.value.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      })),
      remark: remark.value,
      paymentMethod: 'WECHAT',
      userCouponId: selectedCoupon.value ? selectedCoupon.value.id : null,
      couponSource: selectedCoupon.value ? selectedCoupon.value.couponSource : null  // ⭐ 添加
    }

    console.log('提交订单数据:', orderData)

    const response = await axios.post('/api/orders/create', orderData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.data.code === 200) {
      const data = response.data.data
      const orderIds = data.orderIds || [data.orderId]

      ElMessage.success(`成功创建 ${orderIds.length} 个订单，总金额 ¥${data.totalAmount}`)

      sessionStorage.removeItem('checkoutItems')
      router.push(`/payment?orderIds=${orderIds.join(',')}`)
    } else {
      ElMessage.error(response.data.message || '提交失败')
    }
  } catch (error) {
    console.error('提交订单失败:', error)
    ElMessage.error(error.response?.data?.message || '提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

// ==================== 事件处理 ====================

// 选择地址
const selectAddress = (id) => {
  selectedAddressId.value = id
}

// 选择优惠券（在弹窗中点击时）
const selectCoupon = (coupon) => {
  selectedCouponId.value = coupon.id
}

// 打开优惠券弹窗
const handleShowCouponDialog = async () => {
  if (couponList.value.length === 0 && totalAmount.value > 0) {
    await getCouponList()
  }
  showCouponDialog.value = true
}

// 弹窗打开时的处理
const handleDialogOpen = () => {
  if (selectedCoupon.value) {
    selectedCouponId.value = selectedCoupon.value.id
  } else {
    selectedCouponId.value = null
  }
}

// 确认选择优惠券
const confirmCoupon = () => {
  if (!Array.isArray(couponList.value)) {
    console.error('couponList 不是数组:', couponList.value)
    ElMessage.error('优惠券数据异常，请刷新重试')
    showCouponDialog.value = false
    return
  }

  if (!selectedCouponId.value) {
    ElMessage.warning('请选择优惠券')
    return
  }

  const coupon = couponList.value.find(c => c.id === selectedCouponId.value)
  if (coupon) {
    if (totalAmount.value >= coupon.minAmount) {
      selectedCoupon.value = coupon
      // 显示提示信息
      if (coupon.couponType === 'DISCOUNT') {
        ElMessage.success(`已选择优惠券：${coupon.name}，可享${coupon.displayValue}折`)
      } else {
        ElMessage.success(`已选择优惠券：${coupon.name}，可减¥${coupon.displayValue}`)
      }
    } else {
      ElMessage.warning(`订单金额需满¥${coupon.minAmount}才可使用此优惠券`)
    }
  } else {
    ElMessage.warning('优惠券不存在')
  }
  showCouponDialog.value = false
}

// 移除优惠券
const removeCoupon = () => {
  selectedCoupon.value = null
  selectedCouponId.value = null
  ElMessage.info('已取消优惠券')
}

// 跳转到地址管理
const goToAddress = () => {
  router.push('/user/address')
}

// 跳转到商品详情
const goToDetail = (productId) => {
  router.push(`/product/${productId}`)
}

// ==================== 获取结算商品数据 ====================
const getOrderItems = async () => {
  const cartData = sessionStorage.getItem('checkoutItems')
  if (cartData) {
    try {
      const items = JSON.parse(cartData)

      // ⭐ 补充缺失的 merchantId
      for (const item of items) {
        if (!item.merchantId) {
          try {
            const res = await axios.get(`/api/products/${item.productId}`)
            if (res.data.code === 200) {
              item.merchantId = res.data.data.merchantId
              item.merchantName = res.data.data.merchantName
              console.log(`补充商品 ${item.name} 的 merchantId: ${item.merchantId}`)
            }
          } catch (err) {
            console.error('获取商品商家信息失败:', err)
          }
        }
      }

      orderItems.value = items
      console.log('加载订单商品:', orderItems.value)
    } catch (e) {
      console.error('解析购物车数据失败:', e)
      orderItems.value = []
    }
  }
}
// ==================== 监听订单金额变化 ====================
watch(totalAmount, async (newAmount, oldAmount) => {
  if (newAmount > 0 && newAmount !== oldAmount) {
    console.log('订单金额变化，重新获取优惠券:', newAmount)
    if (selectedCoupon.value && newAmount < selectedCoupon.value.minAmount) {
      ElMessage.warning(`所选优惠券需要满¥${selectedCoupon.value.minAmount}才能使用，已自动取消`)
      removeCoupon()
    }
    await getCouponList()
  }
})

// ==================== 生命周期 ====================
onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  loading.value = true

  try {
    getOrderItems()
    await getAddressList()
    await nextTick()
    if (orderItems.value.length > 0) {
      await getCouponList()
    }
  } catch (error) {
    console.error('初始化页面失败:', error)
    ElMessage.error('页面加载失败，请刷新重试')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.order-confirm {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 100px;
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

.step {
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

/* 区块样式 */
.address-section,
.product-section,
.coupon-section,
.remark-section,
.order-summary {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

/* 地址列表 */
.address-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.address-card:hover {
  border-color: #ff6b35;
  background: #fffaf5;
}

.address-card.active {
  border-color: #ff6b35;
  background: #fffaf5;
}

.address-info {
  flex: 1;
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
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

.no-address {
  text-align: center;
  padding: 40px;
  color: #999;
}

/* 商品列表 */
.product-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 12px;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  background: #f5f7fa;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.product-spec {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #999;
}

.category, .merchant {
  padding: 2px 8px;
  background: #f0f0f0;
  border-radius: 4px;
}

.product-price {
  width: 100px;
  text-align: center;
}

.price {
  font-size: 16px;
  font-weight: bold;
  color: #ff6b35;
}

.product-quantity {
  width: 60px;
  text-align: center;
  font-size: 14px;
  color: #666;
}

.product-total {
  width: 100px;
  text-align: right;
}

.total-price {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

/* 优惠券 */
.coupon-info {
  padding: 12px 0;
}

.no-coupon {
  color: #999;
  font-size: 14px;
}

/* 订单统计 */
.order-summary {
  background: #fff;
  border-radius: 16px;
  padding: 20px 24px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
}

.summary-item.total {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  font-size: 18px;
}

.summary-item.total .label {
  font-weight: 500;
}

.summary-item.total .value {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
}

.discount {
  color: #00b894;
}

/* 底部栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  padding: 16px 24px;
  z-index: 100;
  width: 1200px;
  border-radius: 12px 12px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bottom-left {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.bottom-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.total-price strong {
  font-size: 24px;
  color: #ff6b35;
}

/* 优惠券弹窗 */
.coupon-list {
  max-height: 400px;
  overflow-y: auto;
}

.coupon-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 12px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.coupon-item:hover {
  border-color: #ff6b35;
  background: #fffaf5;
}

.coupon-item.selected {
  border-color: #ff6b35;
  background: #fffaf5;
}

.coupon-amount {
  width: 80px;
  text-align: center;
}

.coupon-amount .symbol {
  font-size: 14px;
  color: #ff6b35;
}

.coupon-amount .value {
  font-size: 28px;
  font-weight: bold;
  color: #ff6b35;
}

.coupon-amount .unit {
  font-size: 14px;
  color: #ff6b35;
  margin-left: 2px;
}

.coupon-info {
  flex: 1;
}

.coupon-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.coupon-condition,
.coupon-time {
  font-size: 12px;
  color: #999;
}

.empty-coupon {
  text-align: center;
  padding: 60px;
  color: #999;
}

.empty-coupon .el-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

/* 响应式 */
@media (max-width: 1200px) {
  .container {
    width: 100%;
    padding: 0 20px;
  }

  .bottom-bar {
    width: calc(100% - 40px);
    left: 20px;
    transform: none;
  }
}

@media (max-width: 768px) {
  .product-item {
    flex-wrap: wrap;
  }

  .product-price,
  .product-quantity,
  .product-total {
    width: auto;
    margin-top: 8px;
  }

  .bottom-bar {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }

  .bottom-right {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
