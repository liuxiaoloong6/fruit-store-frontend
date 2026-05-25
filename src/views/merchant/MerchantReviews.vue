<template>
  <div class="merchant-reviews">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>⭐ 评价管理</h2>
        <p>查看用户评价、回复评价、处理差评</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="refreshData" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByRating('all')">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><ChatDotRound /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total || 0 }}</div>
              <div class="stat-title">总评价数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByRating(5)">
          <div class="stat-item">
            <div class="stat-icon excellent">
              <el-icon><StarFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.excellent || 0 }}</div>
              <div class="stat-title">好评 (5星)</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByRating(4)">
          <div class="stat-item">
            <div class="stat-icon good">
              <el-icon><Star /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.good || 0 }}</div>
              <div class="stat-title">好评 (4星)</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByRating('bad')">
          <div class="stat-item">
            <div class="stat-icon bad">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.bad || 0 }}</div>
              <div class="stat-title">差评 (1-3星)</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.productName"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="用户昵称">
          <el-input
            v-model="searchForm.userName"
            placeholder="请输入用户昵称"
            clearable
            style="width: 150px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="评分">
          <el-select v-model="searchForm.rating" placeholder="全部评分" clearable style="width: 120px">
            <el-option label="5星" :value="5" />
            <el-option label="4星" :value="4" />
            <el-option label="3星" :value="3" />
            <el-option label="2星" :value="2" />
            <el-option label="1星" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="回复状态">
          <el-select v-model="searchForm.replyStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="已回复" value="REPLIED" />
            <el-option label="未回复" value="UNREPLIED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 评价列表 -->
    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>用户评价列表</span>
          <el-tag type="info" class="total-tag">总计：{{ total }} 条</el-tag>
        </div>
      </template>

      <div class="reviews-list">
        <div
          v-for="review in reviewList"
          :key="review.id"
          class="review-item"
          :class="{ 'has-reply': review.replyContent }"
        >
          <!-- 用户信息区域 -->
          <div class="review-header">
            <div class="user-info">
              <el-avatar :size="40" :src="review.userAvatar || defaultAvatar">
                {{ review.userName?.charAt(0) }}
              </el-avatar>
              <div class="user-detail">
                <div class="user-name">{{ review.userName || '匿名用户' }}</div>
                <div class="review-time">{{ formatDateTime(review.createTime) }}</div>
              </div>
            </div>
            <div class="rating-info">
              <el-rate
                v-model="review.rating"
                disabled
                show-score
                text-color="#ff9900"
                score-template="{value}分"
              />
              <el-tag
                :type="getRatingTagType(review.rating)"
                size="small"
                class="rating-tag"
              >
                {{ getRatingText(review.rating) }}
              </el-tag>
            </div>
          </div>

          <!-- ⭐ 商品信息 - 修复图片显示 -->
          <div class="product-info" @click="viewProduct(review.productId)">
            <el-image
              v-if="review.productImage"
              :src="getFullImageUrl(review.productImage)"
              fit="cover"
              class="product-image"
              @error="handleImageError"
            >
              <template #error>
                <div class="product-image-placeholder">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div v-else class="product-image-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
            <div class="product-name">{{ review.productName }}</div>
            <el-icon class="arrow-icon"><ArrowRight /></el-icon>
          </div>

          <!-- 评价内容 -->
          <div class="review-content">
            <div class="content-text">{{ review.content }}</div>
            <div v-if="review.images && review.images.length" class="review-images">
              <el-image
                v-for="(img, idx) in review.images"
                :key="idx"
                :src="getFullImageUrl(img)"
                :preview-src-list="review.images.map(getFullImageUrl)"
                fit="cover"
                class="review-image"
                @error="handleImageError"
              />
            </div>
          </div>

          <!-- 商家回复区域 -->
          <div v-if="review.replyContent" class="reply-section">
            <div class="reply-header">
              <el-icon><ChatDotRound /></el-icon>
              <span class="reply-label">商家回复</span>
              <span class="reply-time">{{ formatDateTime(review.replyTime) }}</span>
            </div>
            <div class="reply-content">{{ review.replyContent }}</div>
          </div>

          <!-- 操作按钮 -->
          <div class="review-actions">
            <el-button
              v-if="!review.replyContent"
              type="primary"
              size="small"
              @click="openReplyDialog(review)"
            >
              <el-icon><Edit /></el-icon>
              回复
            </el-button>
            <el-button
              v-else
              type="warning"
              size="small"
              link
              @click="openReplyDialog(review)"
            >
              <el-icon><Edit /></el-icon>
              编辑回复
            </el-button>
            <el-button
              v-if="review.rating <= 3 && !review.replyContent"
              type="danger"
              size="small"
              link
              @click="openComfortDialog(review)"
            >
              <el-icon><ChatLineRound /></el-icon>
              安抚客户
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && reviewList.length === 0" class="empty-state">
        <el-icon><ChatDotRound /></el-icon>
        <p>暂无评价数据</p>
      </div>

      <!-- 分页 -->
      <div v-if="total > 0" class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="getReviewList"
          @current-change="getReviewList"
        />
      </div>
    </el-card>

    <!-- 回复对话框 -->
    <el-dialog
      v-model="replyVisible"
      :title="replyForm.replyContent ? '编辑回复' : '回复评价'"
      width="550px"
    >
      <el-form :model="replyForm" ref="replyFormRef" :rules="replyRules" label-width="80px">
        <el-form-item label="用户评价">
          <div class="review-quote">
            <el-rate v-model="replyForm.rating" disabled size="small" />
            <div class="quote-content">{{ replyForm.content }}</div>
          </div>
        </el-form-item>
        <el-form-item label="回复内容" prop="replyContent" required>
          <el-input
            v-model="replyForm.replyContent"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="快捷回复" v-if="replyForm.rating <= 3">
          <div class="quick-replies">
            <el-tag
              v-for="(reply, idx) in quickReplies"
              :key="idx"
              class="quick-reply-tag"
              @click="replyForm.replyContent = reply"
            >
              {{ reply }}
            </el-tag>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply" :loading="submitting">确认回复</el-button>
      </template>
    </el-dialog>

    <!-- 安抚客户对话框 -->
    <el-dialog
      v-model="comfortVisible"
      title="安抚客户"
      width="500px"
    >
      <el-form :model="comfortForm" label-width="80px">
        <el-form-item label="客户姓名">
          <span>{{ comfortForm.userName }}</span>
        </el-form-item>
        <el-form-item label="差评原因">
          <div class="comfort-reason">{{ comfortForm.content }}</div>
        </el-form-item>
        <el-form-item label="安抚内容" required>
          <el-input
            v-model="comfortForm.message"
            type="textarea"
            :rows="4"
            placeholder="请输入安抚内容，如：非常抱歉给您带来不好的体验，我们会改进..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="comfortVisible = false">取消</el-button>
        <el-button type="danger" @click="submitComfort" :loading="submitting">发送安抚</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Refresh, ChatDotRound, StarFilled, Star,
  Warning, Edit, ChatLineRound, Picture, ArrowRight
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const submitting = ref(false)
const reviewList = ref([])
const replyVisible = ref(false)
const comfortVisible = ref(false)
const replyFormRef = ref(null)

// 分页
const page = ref(1)
const size = ref(10)
const total = ref(0)

// 统计数据
const statistics = ref({
  total: 0,
  excellent: 0,
  good: 0,
  bad: 0
})

// 搜索表单
const searchForm = reactive({
  productName: '',
  userName: '',
  rating: null,
  replyStatus: ''
})

// 回复表单
const replyForm = reactive({
  id: null,
  productName: '',
  userName: '',
  rating: 5,
  content: '',
  replyContent: ''
})

// 安抚表单
const comfortForm = reactive({
  id: null,
  userName: '',
  content: '',
  message: ''
})

// 默认头像
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
const defaultProductImage = 'https://via.placeholder.com/48x48?text=No+Image'

// 快捷回复模板
const quickReplies = [
  '非常抱歉给您带来不好的体验，我们会立即改进！',
  '感谢您的反馈，我们会加强品质管控！',
  '非常抱歉，我们会安排客服与您联系解决！',
  '感谢您的宝贵意见，我们会认真对待！',
  '非常抱歉，我们会为您提供补偿方案！'
]

// ==================== 辅助函数 ====================

// ⭐ 图片URL处理函数
const getFullImageUrl = (url) => {
  if (!url) return defaultProductImage
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `http://localhost:8081${url}`
}

// 图片加载失败处理
const handleImageError = (e) => {
  e.target.src = defaultProductImage
}

const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const getRatingTagType = (rating) => {
  if (rating >= 4) return 'success'
  if (rating === 3) return 'warning'
  return 'danger'
}

const getRatingText = (rating) => {
  if (rating >= 4) return '好评'
  if (rating === 3) return '中评'
  return '差评'
}

// ==================== API 请求 ====================

// 获取评价列表
const getReviewList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    // 并行请求列表和统计
    const [listRes, statsRes] = await Promise.all([
      axios.get('/api/merchant/reviews/list', {
        headers: { 'Authorization': `Bearer ${token}` },
        params: {
          page: page.value,
          pageSize: size.value,
          productName: searchForm.productName || undefined,
          userName: searchForm.userName || undefined,
          rating: searchForm.rating || undefined,
          replyStatus: searchForm.replyStatus || undefined
        }
      }),
      axios.get('/api/merchant/reviews/statistics', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
    ])

    if (listRes.data.code === 200) {
      const data = listRes.data.data
      reviewList.value = data.list || []
      total.value = data.total || 0
    } else {
      ElMessage.error(listRes.data.message || '获取评价列表失败')
    }

    if (statsRes.data.code === 200) {
      statistics.value = statsRes.data.data
    }
  } catch (error) {
    console.error('获取评价列表失败:', error)
    ElMessage.error('获取评价列表失败')
  } finally {
    loading.value = false
  }
}

// 回复评价
const submitReplyAPI = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/merchant/reviews/reply', {
      id: replyForm.id,
      replyContent: replyForm.replyContent
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('回复成功')
      replyVisible.value = false
      getReviewList()
    } else {
      ElMessage.error(response.data.message || '回复失败')
    }
  } catch (error) {
    console.error('回复失败:', error)
    ElMessage.error('回复失败')
  }
}

// 安抚客户
const submitComfortAPI = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post('/api/merchant/reviews/comfort', {
      id: comfortForm.id,
      message: comfortForm.message
    }, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      ElMessage.success('安抚信息已发送')
      comfortVisible.value = false
      getReviewList()
    } else {
      ElMessage.error(response.data.message || '发送失败')
    }
  } catch (error) {
    console.error('发送失败:', error)
    ElMessage.error('发送失败')
  }
}

// ==================== 刷新数据 ====================
const refreshData = async () => {
  await getReviewList()
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  page.value = 1
  getReviewList()
}

const resetSearch = () => {
  searchForm.productName = ''
  searchForm.userName = ''
  searchForm.rating = null
  searchForm.replyStatus = ''
  handleSearch()
}

const filterByRating = (rating) => {
  if (rating === 'all') {
    searchForm.rating = null
  } else if (rating === 'bad') {
    searchForm.rating = 3
  } else {
    searchForm.rating = rating
  }
  handleSearch()
}

const viewProduct = (productId) => {
  router.push(`/merchant/products/${productId}`)
}

const openReplyDialog = (row) => {
  replyForm.id = row.id
  replyForm.productName = row.productName
  replyForm.userName = row.userName
  replyForm.rating = row.rating
  replyForm.content = row.content
  replyForm.replyContent = row.replyContent || ''
  replyVisible.value = true
}

const openComfortDialog = (row) => {
  comfortForm.id = row.id
  comfortForm.userName = row.userName
  comfortForm.content = row.content
  comfortForm.message = ''
  comfortVisible.value = true
}

const submitReply = async () => {
  if (!replyFormRef.value) return

  await replyFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await submitReplyAPI()
      } finally {
        submitting.value = false
      }
    }
  })
}

const submitComfort = async () => {
  if (!comfortForm.message.trim()) {
    ElMessage.warning('请输入安抚内容')
    return
  }

  submitting.value = true
  try {
    await submitComfortAPI()
  } finally {
    submitting.value = false
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')

  if (!token || userType !== 'MERCHANT') {
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }

  getReviewList()
})
</script>

<style scoped>
.merchant-reviews {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #333;
}

.header-left p {
  margin: 0;
  color: #999;
  font-size: 14px;
}

/* 统计卡片 */
.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
  cursor: pointer;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-icon.total { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.excellent { background-color: rgba(103, 194, 58, 0.15); color: #67c23a; }
.stat-icon.good { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.bad { background-color: rgba(245, 108, 108, 0.15); color: #f56c6c; }

.stat-info { flex: 1; }
.stat-value { font-size: 28px; font-weight: bold; color: #333; }
.stat-title { font-size: 14px; color: #909399; margin-top: 5px; }

/* 搜索栏 */
.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: flex-end;
}

.search-form .el-form-item {
  margin-bottom: 0;
}

/* 评价列表 */
.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reviews-list {
  max-height: 700px;
  overflow-y: auto;
}

.review-item {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  transition: all 0.3s;
}

.review-item:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.12);
}

.review-item.has-reply {
  border-left: 4px solid #67c23a;
}

/* 评价头部 */
.review-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-detail {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.review-time {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.rating-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-tag {
  font-size: 12px;
}

/* 商品信息 */
.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.product-info:hover {
  background-color: #ecf5ff;
}

.product-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  object-fit: cover;
}

.product-image-placeholder {
  width: 48px;
  height: 48px;
  background-color: #e4e7ed;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
}

.product-name {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.arrow-icon {
  color: #909399;
}

/* 评价内容 */
.review-content {
  margin-bottom: 16px;
}

.content-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin-bottom: 12px;
}

.review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.review-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s;
}

.review-image:hover {
  transform: scale(1.05);
}

/* 商家回复 */
.reply-section {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.reply-label {
  font-size: 13px;
  font-weight: 500;
  color: #67c23a;
}

.reply-time {
  font-size: 12px;
  color: #909399;
}

.reply-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

/* 操作按钮 */
.review-actions {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid #ebeef5;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: #c0c4cc;
}

.empty-state .el-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

/* 分页 */
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 回复对话框 */
.review-quote {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 8px;
}

.quote-content {
  margin-top: 8px;
  font-size: 14px;
  color: #606266;
}

.quick-replies {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.quick-reply-tag {
  cursor: pointer;
  transition: all 0.3s;
}

.quick-reply-tag:hover {
  background-color: #409eff;
  color: white;
}

/* 安抚对话框 */
.comfort-reason {
  background-color: #fef0f0;
  padding: 12px;
  border-radius: 8px;
  color: #f56c6c;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-reviews {
    padding: 10px;
  }

  .search-form {
    flex-direction: column;
  }

  .search-form .el-form-item {
    width: 100%;
  }

  .stat-value {
    font-size: 22px;
  }

  .review-header {
    flex-direction: column;
    gap: 12px;
  }

  .product-info {
    flex-wrap: wrap;
  }

  .review-actions {
    flex-wrap: wrap;
  }
}
</style>
