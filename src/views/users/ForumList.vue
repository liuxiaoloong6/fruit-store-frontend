<template>
  <div class="forum-page">
    <div class="container">
      <!-- 页面头部 -->
      <div class="forum-header">
        <div class="header-left">
          <h2>
            <el-icon><ChatLineSquare /></el-icon>
            论坛交流
          </h2>
          <p>分享水果知识，交流食用心得</p>
        </div>
        <div class="header-right">
          <el-button type="primary" round @click="goToPublish">
            <el-icon><Edit /></el-icon>
            发布帖子
          </el-button>
        </div>
      </div>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索帖子标题或内容..."
          size="large"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
      </div>

      <!-- 分类导航 -->
      <div class="category-nav">
        <div
          v-for="cat in categories"
          :key="cat.value"
          class="category-item"
          :class="{ active: currentCategory === cat.value }"
          @click="selectCategory(cat.value)"
        >
          <span class="category-icon">{{ cat.icon }}</span>
          <span class="category-name">{{ cat.label }}</span>
        </div>
      </div>

      <!-- 帖子列表 -->
      <div v-if="loading" class="loading-state">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在加载帖子...</span>
      </div>

      <div v-else-if="postList.length === 0" class="empty-state">
        <el-icon><ChatLineSquare /></el-icon>
        <p>暂无帖子</p>
        <el-button type="primary" round @click="goToPublish">发布第一个帖子</el-button>
      </div>

      <div v-else class="post-list">
        <div
          v-for="post in postList"
          :key="post.id"
          class="post-card"
          @click="goToDetail(post.id)"
        >
          <!-- 置顶标识 -->
          <div v-if="post.isPinned" class="pin-badge">
            <el-icon><Top /></el-icon>
            置顶
          </div>

          <!-- 精华标识 -->
          <div v-if="post.isEssence" class="essence-badge">
            <el-icon><StarFilled /></el-icon>
            精华
          </div>

          <!-- 帖子内容 -->
          <div class="post-header">
            <div class="post-title">
              <h3>{{ post.title }}</h3>
              <div class="post-tags">
                <el-tag size="small" :type="getCategoryTagType(post.category)">
                  {{ getCategoryName(post.category) }}
                </el-tag>
              </div>
            </div>
            <div class="post-meta">
              <span class="post-author">
                <el-avatar :size="24" :src="post.avatar || defaultAvatar" />
                <span class="author-name">{{ post.authorName }}</span>
              </span>
              <span class="post-time">
                <el-icon><Clock /></el-icon>
                {{ formatTime(post.createTime) }}
              </span>
              <span class="post-view">
                <el-icon><View /></el-icon>
                {{ post.viewCount }}
              </span>
              <span class="post-like">
                <el-icon><Star /></el-icon>
                {{ post.likeCount }}
              </span>
              <span class="post-comment">
                <el-icon><ChatDotRound /></el-icon>
                {{ post.commentCount }}
              </span>
            </div>
          </div>

          <div class="post-summary">
            {{ post.summary || post.content?.substring(0, 150) }}{{ post.content?.length > 150 ? '...' : '' }}
          </div>

          <div class="post-footer">
            <div class="post-images" v-if="post.images && post.images.length">
              <img
                v-for="(img, idx) in post.images.slice(0, 3)"
                :key="idx"
                :src="img"
                @click.stop="previewImage(img)"
              />
              <span v-if="post.images.length > 3" class="more-images">+{{ post.images.length - 3 }}</span>
            </div>
            <div class="post-actions" @click.stop>
              <el-button type="primary" link size="small" @click="likePost(post)">
                <el-icon><Star /></el-icon>
                点赞 {{ post.likeCount }}
              </el-button>
              <el-button type="primary" link size="small" @click="goToDetail(post.id)">
                <el-icon><ChatDotRound /></el-icon>
                评论 {{ post.commentCount }}
              </el-button>
              <el-button type="primary" link size="small" @click="sharePost(post)">
                <el-icon><Share /></el-icon>
                分享
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="total > pageSize" class="pagination">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 30, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- 图片预览弹窗 -->
    <el-image-viewer
      v-if="imagePreviewVisible"
      :url-list="previewImageList"
      @close="imagePreviewVisible = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ChatLineSquare, Edit, Search, Top, StarFilled, Clock, View, Star,
  ChatDotRound, Share, Loading
} from '@element-plus/icons-vue'
import axios from 'axios'

const router = useRouter()
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

// ==================== 状态定义 ====================
const loading = ref(false)
const searchKeyword = ref('')
const currentCategory = ref('all')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const postList = ref([])
const imagePreviewVisible = ref(false)
const previewImageList = ref([])

// 分类选项
const categories = [
  { value: 'all', label: '全部', icon: '📱', tagType: '' },
  { value: 'fruit_knowledge', label: '水果知识', icon: '📚', tagType: 'primary' },
  { value: 'buying_guide', label: '选购指南', icon: '🛒', tagType: 'success' },
  { value: 'storage_tips', label: '储存技巧', icon: '❄️', tagType: 'warning' },
  { value: 'recipe', label: '食谱分享', icon: '🍳', tagType: 'danger' },
  { value: 'experience', label: '心得交流', icon: '💬', tagType: 'info' }
]

// ==================== 辅助方法 ====================
const formatTime = (date) => {
  if (!date) return ''
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }
  return date
}

const getCategoryName = (value) => {
  const cat = categories.find(c => c.value === value)
  return cat ? cat.label : '其他'
}

const getCategoryTagType = (value) => {
  const cat = categories.find(c => c.value === value)
  return cat ? cat.tagType : 'info'
}

// ==================== API 请求 ====================
// 获取帖子列表
const getPostList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      category: currentCategory.value === 'all' ? undefined : currentCategory.value
    }
    const response = await axios.get('/api/forum/posts', { params })
    if (response.data.code === 200) {
      postList.value = response.data.data.list || []
      total.value = response.data.data.total || 0
    }
  } catch (error) {
    console.error('获取帖子列表失败:', error)
    ElMessage.error('获取帖子列表失败')
  } finally {
    loading.value = false
  }
}

// 点赞帖子
const likePost = async (post) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.post(`/api/forum/posts/${post.id}/like`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.data.code === 200) {
      post.likeCount = response.data.data
      ElMessage.success('点赞成功')
    }
  } catch (error) {
    console.error('点赞失败:', error)
    ElMessage.error('操作失败')
  }
}

// 预览图片
const previewImage = (img) => {
  previewImageList.value = [img]
  imagePreviewVisible.value = true
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  pageNum.value = 1
  getPostList()
}

const selectCategory = (category) => {
  currentCategory.value = category
  pageNum.value = 1
  getPostList()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  getPostList()
}

const handlePageChange = (val) => {
  pageNum.value = val
  getPostList()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goToDetail = (id) => {
  router.push(`/forum/detail/${id}`)
}

const goToPublish = () => {
  router.push('/forum/publish')
}

const sharePost = (post) => {
  // 复制链接到剪贴板
  const url = `${window.location.origin}/#/forum/detail/${post.id}`
  navigator.clipboard.writeText(url)
  ElMessage.success('链接已复制，快去分享吧~')
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getPostList()
})
</script>

<style scoped>
.forum-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 1000px;
  margin: 0 auto;
}

/* 页面头部 */
.forum-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #ff6b35;
}

.header-left h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  color: #333;
  margin-bottom: 8px;
}

.header-left h2 .el-icon {
  color: #ff6b35;
  font-size: 28px;
}

.header-left p {
  color: #999;
  font-size: 14px;
}

/* 搜索栏 */
.search-bar {
  margin-bottom: 20px;
}

/* 分类导航 */
.category-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  background: #fff;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.category-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.category-item.active {
  background: #ff6b35;
  color: #fff;
}

.category-icon {
  font-size: 16px;
}

.category-name {
  font-size: 14px;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 80px;
  background: #fff;
  border-radius: 16px;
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

/* 帖子列表 */
.post-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.post-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.post-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

/* 置顶和精华标识 */
.pin-badge,
.essence-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.pin-badge {
  background: #fdf6ec;
  color: #e6a23c;
}

.essence-badge {
  background: #fef0e8;
  color: #ff6b35;
  right: 100px;
}

/* 帖子头部 */
.post-header {
  margin-bottom: 12px;
  padding-right: 120px;
}

.post-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.post-title h3 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.post-tags {
  flex-shrink: 0;
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.post-author {
  display: flex;
  align-items: center;
  gap: 6px;
}

.author-name {
  color: #666;
}

.post-meta .el-icon {
  margin-right: 3px;
}

/* 帖子摘要 */
.post-summary {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 12px;
}

/* 帖子底部 */
.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.post-images {
  display: flex;
  gap: 8px;
  align-items: center;
}

.post-images img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s;
}

.post-images img:hover {
  transform: scale(1.05);
}

.more-images {
  width: 60px;
  height: 60px;
  background: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
}

.post-actions {
  display: flex;
  gap: 16px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .forum-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .category-nav {
    overflow-x: auto;
    flex-wrap: nowrap;
  }

  .pin-badge,
  .essence-badge {
    position: static;
    display: inline-flex;
    margin-right: 8px;
  }

  .post-header {
    padding-right: 0;
  }

  .post-title {
    flex-wrap: wrap;
  }

  .post-meta {
    flex-wrap: wrap;
    gap: 12px;
  }

  .post-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
