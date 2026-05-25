<template>
  <div class="merchant-announcement">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2>📢 公告与信息</h2>
        <p>平台通知、重要公告、运营资讯</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="refreshData" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button @click="markAllAsRead" :disabled="unreadCount === 0">
          <el-icon><Check /></el-icon>
          全部已读
        </el-button>
      </div>
    </div>

    <!-- 未读公告提醒 -->
    <el-alert
      v-if="unreadCount > 0"
      :title="`您有 ${unreadCount} 条未读公告，请及时查看！`"
      type="warning"
      show-icon
      :closable="false"
      class="unread-alert"
    />

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-item">
            <div class="stat-icon total">
              <el-icon><Notification /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total || 0 }}</div>
              <div class="stat-title">总公告数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByType('IMPORTANT')">
          <div class="stat-item">
            <div class="stat-icon important">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.important || 0 }}</div>
              <div class="stat-title">重要公告</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByType('NOTICE')">
          <div class="stat-item">
            <div class="stat-icon notice">
              <el-icon><InfoFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.notice || 0 }}</div>
              <div class="stat-title">平台通知</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="stat-card" shadow="hover" @click="filterByStatus('unread')">
          <div class="stat-item">
            <div class="stat-icon unread">
              <el-icon><Message /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ unreadCount }}</div>
              <div class="stat-title">未读公告</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="hover">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="公告标题">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入公告标题"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="公告类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 130px">
            <el-option label="重要公告" value="IMPORTANT" />
            <el-option label="平台通知" value="NOTICE" />
            <el-option label="活动资讯" value="ACTIVITY" />
            <el-option label="规则更新" value="RULE" />
          </el-select>
        </el-form-item>
        <el-form-item label="阅读状态">
          <el-select v-model="searchForm.readStatus" placeholder="全部" clearable style="width: 100px">
            <el-option label="已读" value="READ" />
            <el-option label="未读" value="UNREAD" />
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

    <!-- 公告列表 -->
    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>公告列表</span>
          <el-tag type="info" class="total-tag">总计：{{ total }} 条</el-tag>
        </div>
      </template>

      <div class="announcement-list">
        <div
          v-for="item in announcementList"
          :key="item.id"
          class="announcement-item"
          :class="{
            'is-important': item.type === 'IMPORTANT',
            'is-unread': !item.isRead,
            'is-read': item.isRead
          }"
          @click="viewDetail(item)"
        >
          <!-- 未读红点 -->
          <span v-if="!item.isRead" class="unread-dot"></span>

          <!-- 置顶图标 -->
          <span v-if="item.isPinned" class="pin-icon">
            <el-icon><Top /></el-icon>
          </span>

          <!-- 公告图标 -->
          <div class="announcement-icon">
            <el-icon :size="32">
              <WarningFilled v-if="item.type === 'IMPORTANT'" />
              <Bell v-else-if="item.type === 'NOTICE'" />
              <Present v-else-if="item.type === 'ACTIVITY'" />
              <Document v-else />
            </el-icon>
          </div>

          <div class="announcement-content">
            <div class="announcement-header">
              <div class="announcement-title">
                <el-tag
                  :type="getTypeTag(item.type)"
                  size="small"
                  class="type-tag"
                >
                  {{ getTypeText(item.type) }}
                </el-tag>
                <span class="title-text">{{ item.title }}</span>
              </div>
              <div class="announcement-meta">
                <span class="publish-time">
                  <el-icon><Clock /></el-icon>
                  {{ formatDateTime(item.publishTime) }}
                </span>
                <span class="view-count" v-if="item.viewCount > 0">
                  <el-icon><View /></el-icon>
                  {{ item.viewCount }}
                </span>
              </div>
            </div>
            <div class="announcement-summary">{{ item.summary || (item.content ? item.content.substring(0, 100) : '') }}...</div>
          </div>

          <div class="announcement-actions">
            <el-button
              v-if="!item.isRead"
              type="primary"
              link
              size="small"
              @click.stop="markAsRead(item)"
            >
              标记已读
            </el-button>
            <el-button type="info" link size="small" @click.stop="viewDetail(item)">
              查看详情
            </el-button>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!loading && announcementList.length === 0" class="empty-state">
        <el-icon><Notification /></el-icon>
        <p>暂无公告</p>
      </div>

      <!-- 分页 -->
      <div v-if="total > 0" class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 公告详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      :title="currentAnnouncement?.title"
      width="700px"
      class="announcement-dialog"
      @close="handleDialogClose"
    >
      <div v-if="currentAnnouncement" class="announcement-detail">
        <!-- 公告元信息 -->
        <div class="detail-meta">
          <el-tag :type="getTypeTag(currentAnnouncement.type)" size="small">
            {{ getTypeText(currentAnnouncement.type) }}
          </el-tag>
          <span class="publish-time">
            <el-icon><Clock /></el-icon>
            {{ formatDateTime(currentAnnouncement.publishTime) }}
          </span>
          <span class="view-count">
            <el-icon><View /></el-icon>
            阅读 {{ currentAnnouncement.viewCount || 0 }} 次
          </span>
        </div>

        <!-- ⭐ 公告内容 - 使用 v-html 渲染富文本 -->
        <div class="detail-content" v-html="currentAnnouncement.content"></div>

        <!-- 附件列表 -->
        <div v-if="currentAnnouncement.attachments && currentAnnouncement.attachments.length" class="detail-attachments">
          <div class="attachments-title">
            <el-icon><Paperclip /></el-icon>
            附件下载
          </div>
          <div class="attachments-list">
            <div
              v-for="(file, idx) in currentAnnouncement.attachments"
              :key="idx"
              class="attachment-item"
              @click="downloadAttachment(file)"
            >
              <el-icon><Document /></el-icon>
              <span>{{ file.name }}</span>
              <span class="file-size">{{ file.size }}</span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="currentAnnouncement && !currentAnnouncement.isRead"
          type="primary"
          @click="markCurrentAsRead"
        >
          标记已读
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Refresh, Notification, Warning, InfoFilled, Message,
  Check, Top, WarningFilled, Bell, Present, Document,
  Clock, View, Paperclip
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// ==================== 状态定义 ====================
const loading = ref(false)
const announcementList = ref([])
const currentAnnouncement = ref(null)
const detailVisible = ref(false)

// 分页
const page = ref(1)
const size = ref(10)
const total = ref(0)

// 未读数量
const unreadCount = ref(0)

// 统计数据
const statistics = ref({
  total: 0,
  important: 0,
  notice: 0,
  activity: 0,
  rule: 0
})

// 搜索表单
const searchForm = reactive({
  title: '',
  type: '',
  readStatus: ''
})

// ==================== 辅助函数 ====================
const formatDateTime = (date) => {
  if (!date) return '-'
  if (Array.isArray(date) && date.length >= 6) {
    const [year, month, day, hour, minute, second] = date
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
  }
  return date
}

const getTypeTag = (type) => {
  const map = {
    'IMPORTANT': 'danger',
    'NOTICE': 'primary',
    'ACTIVITY': 'success',
    'RULE': 'warning'
  }
  return map[type] || 'info'
}

const getTypeText = (type) => {
  const map = {
    'IMPORTANT': '重要公告',
    'NOTICE': '平台通知',
    'ACTIVITY': '活动资讯',
    'RULE': '规则更新'
  }
  return map[type] || type
}

// ==================== API 请求 ====================
// ⭐ 获取公告列表
const getAnnouncementList = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')

    // 构建请求参数
    const params = {
      page: page.value,
      pageSize: size.value
    }

    // 只在有值的时候添加参数
    if (searchForm.title && searchForm.title.trim()) {
      params.title = searchForm.title.trim()
    }
    if (searchForm.type) {
      params.type = searchForm.type
    }
    if (searchForm.readStatus) {
      params.readStatus = searchForm.readStatus
    }

    // 请求公告列表
    const listResponse = await axios.get('/api/merchant/announcements/list', {
      headers: { 'Authorization': `Bearer ${token}` },
      params: params
    })

    if (listResponse.data.code === 200) {
      const data = listResponse.data.data
      announcementList.value = data.list || []
      total.value = data.total || 0
      console.log('公告列表加载成功，共', total.value, '条')
    } else {
      ElMessage.error(listResponse.data.message || '获取公告列表失败')
    }
  } catch (error) {
    console.error('获取公告列表失败:', error)
    ElMessage.error('获取公告列表失败')
  } finally {
    loading.value = false
  }
}

// ⭐ 获取统计数据
const getStatistics = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/announcements/statistics', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      statistics.value = response.data.data
      console.log('统计数据加载成功:', statistics.value)
    } else {
      console.error('获取统计数据失败:', response.data.message)
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// ⭐ 获取未读数量
const getUnreadCount = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get('/api/merchant/announcements/unread/count', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      // 处理不同的返回格式
      const data = response.data.data
      if (typeof data === 'number') {
        unreadCount.value = data
      } else if (data && typeof data === 'object') {
        // 如果是对象，尝试获取常见的字段名
        unreadCount.value = data.unreadCount || data.count || data.total || 0
      } else {
        unreadCount.value = 0
      }
      console.log('未读数量加载成功:', unreadCount.value)
    } else {
      console.error('获取未读数量失败:', response.data.message)
      unreadCount.value = 0
    }
  } catch (error) {
    console.error('获取未读数量失败:', error)
    unreadCount.value = 0
  }
}

// ⭐ 获取所有数据（并行请求）
const loadAllData = async () => {
  // 并行请求所有数据，提高加载速度
  await Promise.all([
    getAnnouncementList(),
    getStatistics(),
    getUnreadCount()
  ])
}

// 获取公告详情
const getAnnouncementDetail = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.get(`/api/merchant/announcements/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      currentAnnouncement.value = response.data.data

      // 更新列表中的阅读状态
      const index = announcementList.value.findIndex(item => item.id === id)
      if (index !== -1) {
        announcementList.value[index].isRead = true
      }

      // 重新获取未读数量
      await getUnreadCount()

      return true
    } else {
      ElMessage.error(response.data.message || '获取公告详情失败')
      return false
    }
  } catch (error) {
    console.error('获取公告详情失败:', error)
    ElMessage.error('获取公告详情失败')
    return false
  }
}

// 标记为已读
const markAsReadAPI = async (id) => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put(`/api/merchant/announcements/${id}/read`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      // 更新列表中的阅读状态
      const index = announcementList.value.findIndex(item => item.id === id)
      if (index !== -1) {
        announcementList.value[index].isRead = true
      }

      // 更新未读数量
      if (unreadCount.value > 0) {
        unreadCount.value = unreadCount.value - 1
      }

      // 同时重新获取统计数据（因为未读数量变化了）
      await getStatistics()

      return true
    } else {
      ElMessage.error(response.data.message || '操作失败')
      return false
    }
  } catch (error) {
    console.error('标记已读失败:', error)
    ElMessage.error('操作失败')
    return false
  }
}

// 全部标记为已读
const markAllAsReadAPI = async () => {
  try {
    const token = localStorage.getItem('token')
    const response = await axios.put('/api/merchant/announcements/read-all', {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    if (response.data.code === 200) {
      // 更新所有公告的阅读状态
      announcementList.value.forEach(item => {
        item.isRead = true
      })

      // 重置未读数量
      unreadCount.value = 0

      // 重新获取统计数据
      await getStatistics()

      return true
    } else {
      ElMessage.error(response.data.message || '操作失败')
      return false
    }
  } catch (error) {
    console.error('全部标记已读失败:', error)
    ElMessage.error('操作失败')
    return false
  }
}

// ==================== 刷新数据 ====================
const refreshData = async () => {
  await loadAllData()
  ElMessage.success('刷新成功')
}

// ==================== 事件处理 ====================
const handleSearch = () => {
  page.value = 1
  getAnnouncementList()
}

const resetSearch = () => {
  searchForm.title = ''
  searchForm.type = ''
  searchForm.readStatus = ''
  handleSearch()
}

const handleSizeChange = (val) => {
  size.value = val
  getAnnouncementList()
}

const handleCurrentChange = (val) => {
  page.value = val
  getAnnouncementList()
}

const filterByType = (type) => {
  searchForm.type = type
  handleSearch()
}

const filterByStatus = (status) => {
  searchForm.readStatus = status === 'unread' ? 'UNREAD' : ''
  handleSearch()
}

const viewDetail = async (item) => {
  // 先打开对话框
  detailVisible.value = true

  // 如果未读，先标记为已读
  if (!item.isRead) {
    await markAsReadAPI(item.id)
  }

  // 获取详情
  await getAnnouncementDetail(item.id)
}

const markAsRead = async (item) => {
  await markAsReadAPI(item.id)
  ElMessage.success('已标记为已读')
}

const markCurrentAsRead = async () => {
  if (currentAnnouncement.value && !currentAnnouncement.value.isRead) {
    await markAsReadAPI(currentAnnouncement.value.id)
    currentAnnouncement.value.isRead = true
    ElMessage.success('已标记为已读')
  }
}

const markAllAsRead = () => {
  if (unreadCount.value === 0) {
    ElMessage.info('没有未读公告')
    return
  }

  ElMessageBox.confirm(`确定要将全部 ${unreadCount.value} 条未读公告标记为已读吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    await markAllAsReadAPI()
    ElMessage.success('已全部标记为已读')
  }).catch(() => {
    // 用户取消操作
    console.log('用户取消全部标记已读')
  })
}

const handleDialogClose = () => {
  currentAnnouncement.value = null
}

const downloadAttachment = (file) => {
  if (file.url) {
    window.open(file.url, '_blank')
  } else if (file.fileUrl) {
    window.open(file.fileUrl, '_blank')
  } else {
    ElMessage.warning('无法下载附件，文件链接不存在')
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

  // 加载所有数据
  loadAllData()
})
</script>

<style scoped>
.merchant-announcement {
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

.header-right {
  display: flex;
  gap: 12px;
}

/* 未读提醒 */
.unread-alert {
  margin-bottom: 20px;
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
.stat-icon.important { background-color: rgba(245, 108, 108, 0.15); color: #f56c6c; }
.stat-icon.notice { background-color: rgba(64, 158, 255, 0.15); color: #409eff; }
.stat-icon.unread { background-color: rgba(230, 162, 60, 0.15); color: #e6a23c; }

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

/* 公告列表 */
.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.announcement-list {
  max-height: 600px;
  overflow-y: auto;
}

.announcement-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px;
  margin-bottom: 12px;
  background: white;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  transition: all 0.3s;
  cursor: pointer;
  position: relative;
}

.announcement-item:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}

.announcement-item.is-important {
  border-left: 4px solid #f56c6c;
}

.announcement-item.is-unread {
  background: linear-gradient(135deg, #fff9e6, #ffffff);
}

.announcement-item.is-read {
  opacity: 0.85;
}

.unread-dot {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 8px;
  height: 8px;
  background-color: #f56c6c;
  border-radius: 50%;
}

.pin-icon {
  position: absolute;
  top: 16px;
  right: 16px;
  color: #e6a23c;
}

.announcement-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  border-radius: 12px;
  color: #409eff;
}

.announcement-content {
  flex: 1;
}

.announcement-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
}

.announcement-title {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.type-tag {
  font-size: 12px;
}

.title-text {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.announcement-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #909399;
}

.announcement-meta .el-icon {
  margin-right: 4px;
}

.announcement-summary {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

.announcement-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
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

/* 详情对话框 */
.announcement-dialog .detail-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 16px;
  margin-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.announcement-dialog .detail-meta .el-icon {
  margin-right: 4px;
}

.detail-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  margin-bottom: 24px;
  min-height: 150px;
}

.detail-attachments {
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
}

.attachments-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
}

.attachments-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.attachment-item:hover {
  background-color: #ecf5ff;
  color: #409eff;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

/* 响应式 */
@media (max-width: 768px) {
  .merchant-announcement {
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

  .announcement-item {
    flex-direction: column;
  }

  .announcement-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .announcement-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
