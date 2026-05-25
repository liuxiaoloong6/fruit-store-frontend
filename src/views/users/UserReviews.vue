<template>
  <div class="user-reviews">
    <div class="container">
      <div class="page-header">
        <h2>
          <el-icon><Star /></el-icon>
          我的评价
        </h2>
        <span class="review-count">共 {{ total }} 条评价</span>
      </div>

      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>

      <div v-else-if="reviewList.length > 0" class="review-list">
        <div v-for="review in reviewList" :key="review.id" class="review-card">
          <div class="review-header">
            <img :src="getFullImageUrl(review.productImage)" class="product-img" />
            <div class="product-info">
              <div class="product-name">{{ review.productName }}</div>
              <div class="review-time">{{ formatDate(review.createTime) }}</div>
            </div>
            <div class="review-rating">
              <el-rate :model-value="review.rating" disabled show-score />
            </div>
          </div>

          <div class="review-content">
            <p>{{ review.content }}</p>
            <div v-if="review.images && review.images.length" class="review-images">
              <img
                v-for="(img, idx) in review.images"
                :key="idx"
                :src="getFullImageUrl(img)"
                @click="previewImage(img)"
              />
            </div>
          </div>

          <!-- 商家回复 -->
          <div v-if="review.reply" class="review-reply">
            <div class="reply-header">
              <el-icon><ChatDotRound /></el-icon>
              <span>商家回复：</span>
            </div>
            <div class="reply-content">{{ review.reply.content }}</div>
            <div class="reply-time">{{ formatDate(review.reply.createTime) }}</div>
          </div>

          <div class="review-footer">
            <!-- ⭐ 删除联系商家按钮，只保留删除按钮 -->
            <el-button type="danger" link @click="deleteReview(review.id)">
              删除
            </el-button>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <el-icon><Star /></el-icon>
        <p>暂无评价</p>
        <el-button type="primary" round @click="goToOrders">去评价</el-button>
      </div>

      <div v-if="total > pageSize" class="pagination">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <el-dialog v-model="previewVisible" title="图片预览" width="500px">
      <img :src="previewUrl" style="width: 100%" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Star, Loading, ChatDotRound } from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const loading = ref(false)
const reviewList = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const previewVisible = ref(false)
const previewUrl = ref('')

const getFullImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http') || url.startsWith('https')) return url
  return `http://localhost:8081${url}`
}

const formatDate = (date) => {
  if (!date) return ''
  if (Array.isArray(date)) {
    const [y, m, d] = date
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }
  return date
}

const getReviews = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get('/api/review/my', {
      params: { pageNum: pageNum.value, pageSize: pageSize.value },
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (res.data.code === 200) {
      reviewList.value = res.data.data.list || []
      total.value = res.data.data.total || 0
    }
  } catch (error) {
    console.error('获取评价失败:', error)
    ElMessage.error('获取评价失败')
  } finally {
    loading.value = false
  }
}

const deleteReview = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除这条评价吗？', '提示', { type: 'warning' })
    const token = localStorage.getItem('token')
    const res = await axios.delete(`/api/review/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (res.data.code === 200) {
      ElMessage.success('删除成功')
      getReviews()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const goToOrders = () => router.push('/user/orders')
const previewImage = (url) => { previewUrl.value = getFullImageUrl(url); previewVisible.value = true }
const handleSizeChange = () => getReviews()
const handlePageChange = () => getReviews()

onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) router.push('/login')
  else getReviews()
})
</script>

<style scoped>
.user-reviews { min-height: 100vh; background: #f5f7fa; padding: 20px 0 60px; }
.container { width: 900px; margin: 0 auto; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; border-bottom: 2px solid #ff6b35; padding-bottom: 16px; }
.page-header h2 { display: flex; align-items: center; gap: 10px; font-size: 24px; color: #333; }
.review-count { font-size: 14px; color: #999; }
.loading-state, .empty-state { text-align: center; padding: 80px; background: #fff; border-radius: 16px; }
.review-list { display: flex; flex-direction: column; gap: 16px; }
.review-card { background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.review-header { display: flex; gap: 16px; align-items: center; margin-bottom: 16px; }
.product-img { width: 50px; height: 50px; border-radius: 8px; object-fit: cover; }
.product-info { flex: 1; }
.product-name { font-size: 15px; font-weight: 500; margin-bottom: 4px; }
.review-time { font-size: 12px; color: #999; }
.review-content p { font-size: 14px; color: #333; line-height: 1.5; margin-bottom: 12px; }
.review-images { display: flex; gap: 8px; flex-wrap: wrap; }
.review-images img { width: 80px; height: 80px; border-radius: 8px; object-fit: cover; cursor: pointer; }
.review-reply { background: #f8f9fc; border-radius: 12px; padding: 12px; margin-top: 12px; border-left: 3px solid #ff6b35; }
.reply-header { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #ff6b35; margin-bottom: 6px; }
.reply-content { font-size: 14px; color: #666; margin-bottom: 4px; }
.reply-time { font-size: 11px; color: #999; }
.review-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 16px; padding-top: 12px; border-top: 1px solid #eee; }
.pagination { display: flex; justify-content: center; margin-top: 30px; }
@media (max-width: 768px) { .container { width: 100%; padding: 0 16px; } .review-header { flex-wrap: wrap; } }
</style>
