<template>
  <div class="coupon-center">
    <!-- 顶部Banner -->
    <div class="hero-banner">
      <div class="container">
        <div class="hero-content">
          <div class="hero-left">
            <div class="hero-icon">🎁</div>
            <h1>领券中心</h1>
            <p>海量优惠券等你来领，下单更省钱！</p>
          </div>
          <div class="hero-right">
            <div class="hero-stats">
              <div class="stat-item">
                <span class="stat-number">{{ totalCoupons }}</span>
                <span class="stat-label">张优惠券</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="container">
      <!-- 平台券区域 -->
      <div class="coupon-section" v-if="platformCoupons.length > 0">
        <div class="section-header">
          <div class="section-title">
            <span class="icon">🏷️</span>
            <h3>平台优惠券</h3>
            <span class="badge">全场通用</span>
          </div>
          <div class="section-line"></div>
        </div>

        <div class="coupon-grid">
          <div
            v-for="coupon in platformCoupons"
            :key="coupon.id"
            class="coupon-card"
          >
            <div class="card-inner">
              <div class="card-left">
                <div class="amount-wrapper">
                  <template v-if="coupon.couponType === 'DISCOUNT'">
                    <span class="amount">{{ coupon.discountValue }}</span>
                    <span class="unit">折</span>
                  </template>
                  <template v-else>
                    <span class="currency">¥</span>
                    <span class="amount">{{ coupon.reduceAmount }}</span>
                  </template>
                </div>
                <div class="condition">
                  <template v-if="coupon.couponType === 'DISCOUNT'">
                    <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}元可用</span>
                    <span v-else>无门槛</span>
                  </template>
                  <template v-else>
                    <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}元可用</span>
                    <span v-else>无门槛</span>
                  </template>
                </div>
              </div>

              <div class="card-right">
                <div class="card-header">
                  <span class="tag platform-tag">平台券</span>
                  <span class="stock" v-if="coupon.totalQuantity">
                    剩{{ coupon.totalQuantity - (coupon.receivedQuantity || 0) }}张
                  </span>
                </div>
                <div class="name">{{ coupon.couponName }}</div>
                <div class="time">
                  <svg class="icon" viewBox="0 0 24 24" width="14" height="14">
                    <path fill="currentColor" d="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M13,7H11V13H17V11H13V7Z"/>
                  </svg>
                  <span>{{ formatCouponTime(coupon) }}</span>
                </div>
                <button
                  class="receive-btn platform-btn"
                  :class="{ loading: receiveLoading[coupon.id] }"
                  :disabled="receiveLoading[coupon.id]"
                  @click="handleReceiveCoupon(coupon)"
                >
                  <span v-if="!receiveLoading[coupon.id]">立即领取</span>
                  <span v-else>领取中...</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 商家券区域 -->
      <div class="coupon-section" v-if="merchantCoupons.length > 0">
        <div class="section-header">
          <div class="section-title">
            <span class="icon">🏪</span>
            <h3>商家优惠券</h3>
            <span class="badge merchant-badge">限指定商家</span>
          </div>
          <div class="section-line"></div>
        </div>

        <div class="coupon-grid">
          <div
            v-for="coupon in merchantCoupons"
            :key="coupon.id"
            class="coupon-card"
          >
            <div class="card-inner">
              <div class="card-left merchant-left">
                <div class="amount-wrapper">
                  <template v-if="coupon.couponType === 'DISCOUNT'">
                    <span class="amount">{{ coupon.discountValue }}</span>
                    <span class="unit">折</span>
                  </template>
                  <template v-else>
                    <span class="currency">¥</span>
                    <span class="amount">{{ coupon.reduceAmount }}</span>
                  </template>
                </div>
                <div class="condition">
                  <template v-if="coupon.couponType === 'DISCOUNT'">
                    <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}元可用</span>
                    <span v-else>无门槛</span>
                  </template>
                  <template v-else>
                    <span v-if="coupon.minAmount > 0">满{{ coupon.minAmount }}元可用</span>
                    <span v-else>无门槛</span>
                  </template>
                </div>
              </div>

              <div class="card-right">
                <div class="card-header">
                  <span class="tag merchant-tag">
                    <span class="tag-icon">🏪</span>
                    {{ coupon.merchantName }}
                  </span>
                  <span class="stock" v-if="coupon.totalQuantity">
                    剩{{ coupon.totalQuantity - (coupon.receivedQuantity || 0) }}张
                  </span>
                </div>
                <div class="name">{{ coupon.couponName }}</div>
                <div class="time">
                  <svg class="icon" viewBox="0 0 24 24" width="14" height="14">
                    <path fill="currentColor" d="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M13,7H11V13H17V11H13V7Z"/>
                  </svg>
                  <span>{{ formatCouponTime(coupon) }}</span>
                </div>
                <button
                  class="receive-btn merchant-btn"
                  :class="{ loading: receiveLoading[coupon.id] }"
                  :disabled="receiveLoading[coupon.id]"
                  @click="handleReceiveCoupon(coupon)"
                >
                  <span v-if="!receiveLoading[coupon.id]">立即领取</span>
                  <span v-else>领取中...</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-wrapper">
        <div class="loading-spinner"></div>
        <p>正在加载优惠券...</p>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && platformCoupons.length === 0 && merchantCoupons.length === 0" class="empty-wrapper">
        <div class="empty-icon">🎫</div>
        <h3>暂无可用优惠券</h3>
        <p>稍后再来看看吧~</p>
        <button class="refresh-btn" @click="refresh">刷新一下</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

// 状态
const loading = ref(false)
const platformCoupons = ref([])
const merchantCoupons = ref([])
const receiveLoading = ref({})

// 计算总数
const totalCoupons = computed(() => {
  return platformCoupons.value.length + merchantCoupons.value.length
})

// 格式化时间
const formatCouponTime = (coupon) => {
  if (coupon.validDays) {
    return `领取后${coupon.validDays}天内有效`
  }
  if (coupon.endTime) {
    const endDate = new Date(coupon.endTime)
    const now = new Date()
    const daysLeft = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
    if (daysLeft <= 0) return '已过期'
    if (daysLeft <= 3) return `仅剩${daysLeft}天`
    return `有效期至 ${coupon.endTime.split(' ')[0]}`
  }
  return '长期有效'
}

// 获取平台券
const getPlatformCoupons = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/coupon/available', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      platformCoupons.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取平台券失败:', error)
  }
}

// 获取商家券
const getMerchantCoupons = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/coupon/available', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      merchantCoupons.value = response.data.data || []
    }
  } catch (error) {
    console.error('获取商家券失败:', error)
  }
}

// 领取优惠券
const handleReceiveCoupon = async (coupon) => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning('请先登录')
    return
  }

  receiveLoading.value[coupon.id] = true
  try {
    let response
    if (coupon.merchantId) {
      response = await axios.post('/api/merchant/coupon/receive', null, {
        params: { couponId: coupon.id },
        headers: { 'Authorization': `Bearer ${token}` }
      })
    } else {
      response = await axios.post('/api/coupon/receive', null, {
        params: { couponId: coupon.id },
        headers: { 'Authorization': `Bearer ${token}` }
      })
    }

    if (response.data.code === 200) {
      ElMessage.success('领取成功！')
      await refresh()
    } else {
      ElMessage.error(response.data.message || '领取失败')
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '领取失败')
  } finally {
    receiveLoading.value[coupon.id] = false
  }
}

// 刷新
const refresh = async () => {
  loading.value = true
  try {
    await Promise.all([getPlatformCoupons(), getMerchantCoupons()])
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  refresh()
})
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.coupon-center {
  min-height: 100vh;
  background: #f8f9fc;
  padding-bottom: 60px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ========== 顶部Banner ========== */
.hero-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 48px 0;
  margin-bottom: 40px;
  border-radius: 0 0 32px 32px;
}

.hero-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hero-left {
  display: flex;
  align-items: baseline;
  gap: 16px;
  flex-wrap: wrap;
}

.hero-icon {
  font-size: 48px;
  animation: bounce 2s ease infinite;
}

.hero-left h1 {
  font-size: 32px;
  color: #fff;
  margin: 0;
}

.hero-left p {
  font-size: 16px;
  color: rgba(255,255,255,0.8);
  margin: 0;
}

.hero-right .hero-stats {
  background: rgba(255,255,255,0.2);
  backdrop-filter: blur(10px);
  padding: 12px 24px;
  border-radius: 60px;
}

.stat-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #ffd700;
}

.stat-label {
  font-size: 14px;
  color: #fff;
}

/* ========== 分类标题 ========== */
.coupon-section {
  margin-bottom: 48px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-title .icon {
  font-size: 28px;
}

.section-title h3 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0;
}

.section-title .badge {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

.section-title .badge.merchant-badge {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.section-line {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, #e0e0e0, transparent);
}

/* ========== 优惠券网格 ========== */
.coupon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 20px;
}

/* 优惠券卡片 */
.coupon-card {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.coupon-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
}

.card-inner {
  display: flex;
}

/* 卡片左侧 - 金额区域 */
.card-left {
  width: 120px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 12px;
  position: relative;
}

.card-left.merchant-left {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.card-left::after {
  content: '';
  position: absolute;
  right: -8px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 32px;
  background: #f8f9fc;
  border-radius: 8px 0 0 8px;
}

.amount-wrapper {
  text-align: center;
  color: #fff;
  margin-bottom: 8px;
}

.currency {
  font-size: 20px;
  font-weight: 600;
}

.amount {
  font-size: 40px;
  font-weight: 700;
}

.unit {
  font-size: 16px;
  margin-left: 4px;
}

.condition {
  font-size: 11px;
  color: rgba(255,255,255,0.85);
  text-align: center;
}

/* 卡片右侧 - 信息区域 */
.card-right {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tag {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 20px;
  background: #f0f0f0;
  color: #666;
}

.platform-tag {
  background: #e8eaff;
  color: #667eea;
}

.merchant-tag {
  background: #ffe8f0;
  color: #f5576c;
  display: flex;
  align-items: center;
  gap: 4px;
}

.tag-icon {
  font-size: 12px;
}

.stock {
  font-size: 11px;
  color: #ff6b35;
  background: #fff0e8;
  padding: 2px 8px;
  border-radius: 20px;
}

.name {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
  line-height: 1.4;
}

.time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #999;
}

.time .icon {
  flex-shrink: 0;
}

/* 领取按钮 */
.receive-btn {
  margin-top: 4px;
  padding: 10px 16px;
  border: none;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.platform-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
}

.merchant-btn {
  background: linear-gradient(135deg, #f093fb, #f5576c);
  color: #fff;
}

.receive-btn:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.receive-btn.loading {
  opacity: 0.7;
  cursor: not-allowed;
}

/* 加载状态 */
.loading-wrapper {
  text-align: center;
  padding: 80px 0;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid #e0e0e0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 空状态 */
.empty-wrapper {
  text-align: center;
  padding: 80px 0;
  background: #fff;
  border-radius: 32px;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
  opacity: 0.6;
}

.empty-wrapper h3 {
  font-size: 20px;
  color: #666;
  margin-bottom: 8px;
}

.empty-wrapper p {
  color: #999;
  margin-bottom: 24px;
}

.refresh-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  border: none;
  padding: 10px 32px;
  border-radius: 40px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.refresh-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

/* 动画 */
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

/* 响应式 */
@media (max-width: 768px) {
  .hero-content {
    flex-direction: column;
    text-align: center;
    gap: 20px;
  }

  .hero-left {
    justify-content: center;
  }

  .coupon-grid {
    grid-template-columns: 1fr;
  }

  .card-inner {
    flex-direction: column;
  }

  .card-left {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    padding: 16px 20px;
  }

  .card-left::after {
    display: none;
  }

  .amount-wrapper {
    margin-bottom: 0;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .section-line {
    display: none;
  }
}
</style>
