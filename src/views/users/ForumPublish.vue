<template>
  <div class="forum-publish">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <div class="header-left">
          <h2>
            <el-icon><Edit /></el-icon>
            发布新帖
          </h2>
          <p>分享你的水果知识、选购经验或食用心得</p>
        </div>
        <div class="header-right">
          <el-button @click="goBack">取消</el-button>
          <el-button type="primary" @click="submitPost" :loading="submitting">
            发布帖子
          </el-button>
        </div>
      </div>

      <!-- 表单内容 -->
      <div class="form-container">
        <el-form :model="postForm" :rules="formRules" ref="formRef" label-width="100px">
          <!-- 标题 -->
          <el-form-item label="帖子标题" prop="title" required>
            <el-input
              v-model="postForm.title"
              placeholder="请输入标题，让更多人看到你的分享"
              size="large"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>

          <!-- 分类 -->
          <el-form-item label="选择分类" prop="category" required>
            <div class="category-select">
              <div
                v-for="cat in categories"
                :key="cat.value"
                class="category-option"
                :class="{ active: postForm.category === cat.value }"
                @click="postForm.category = cat.value"
              >
                <span class="category-icon">{{ cat.icon }}</span>
                <span class="category-name">{{ cat.label }}</span>
                <span class="category-desc">{{ cat.desc }}</span>
              </div>
            </div>
          </el-form-item>

          <!-- 内容 -->
          <el-form-item label="正文内容" prop="content" required>
            <div class="editor-toolbar">
              <el-button-group class="toolbar-buttons">
                <el-button size="small" @click="insertMarkdown('bold')">
                  <el-icon><Bold /></el-icon>
                </el-button>
                <el-button size="small" @click="insertMarkdown('italic')">
                  <el-icon><Italic /></el-icon>
                </el-button>
                <el-button size="small" @click="insertMarkdown('link')">
                  <el-icon><Link /></el-icon>
                </el-button>
                <el-button size="small" @click="insertMarkdown('image')">
                  <el-icon><Picture /></el-icon>
                </el-button>
                <el-button size="small" @click="insertMarkdown('code')">
                  <el-icon><Code /></el-icon>
                </el-button>
                <el-button size="small" @click="insertMarkdown('quote')">
                  <el-icon><ChatLineSquare /></el-icon>
                </el-button>
              </el-button-group>
              <div class="toolbar-tip">
                <el-icon><InfoFilled /></el-icon>
                支持 Markdown 格式
              </div>
            </div>
            <el-input
              v-model="postForm.content"
              type="textarea"
              :rows="12"
              placeholder="分享你的精彩内容...

支持 Markdown 语法：
# 一级标题
## 二级标题
**粗体文字**
*斜体文字*
[链接文字](链接地址)
![图片描述](图片地址)
> 引用内容
`代码片段`"
            />
          </el-form-item>

          <!-- 图片上传 -->
          <el-form-item label="上传图片" prop="images">
            <div class="upload-container">
              <div class="upload-area">
                <el-upload
                  action="/api/upload/image"
                  list-type="picture-card"
                  :file-list="imageList"
                  :before-upload="beforeUpload"
                  :on-success="handleUploadSuccess"
                  :on-remove="handleRemove"
                  :headers="uploadHeaders"
                  multiple
                  :limit="9"
                >
                  <el-icon><Plus /></el-icon>
                </el-upload>
                <div class="upload-tip">
                  <el-icon><InfoFilled /></el-icon>
                  支持 jpg、png 格式，每张不超过 5MB，最多上传 9 张
                </div>
              </div>
              <div class="image-preview" v-if="imageList.length > 0">
                <div class="preview-title">已选择 {{ imageList.length }} 张图片</div>
              </div>
            </div>
          </el-form-item>

          <!-- 摘要 -->
          <el-form-item label="帖子摘要" prop="summary">
            <el-input
              v-model="postForm.summary"
              type="textarea"
              :rows="3"
              placeholder="选填，会显示在帖子列表中，不填写则自动生成"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>

          <!-- 发布设置 -->
          <el-form-item label="发布设置">
            <div class="publish-settings">
              <el-checkbox v-model="postForm.isAnonymous">匿名发布</el-checkbox>
              <el-tooltip content="匿名发布将隐藏你的昵称和头像" placement="top">
                <el-icon><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
          </el-form-item>

          <!-- 预览 -->
          <el-form-item label="内容预览">
            <div class="preview-card">
              <div class="preview-header">
                <span class="preview-title">预览效果</span>
                <el-button type="primary" link size="small" @click="showPreview = !showPreview">
                  {{ showPreview ? '收起预览' : '展开预览' }}
                </el-button>
              </div>
              <div v-show="showPreview" class="preview-content">
                <div class="post-preview">
                  <h3 class="preview-post-title">{{ postForm.title || '请输入标题' }}</h3>
                  <div class="preview-post-meta">
                    <span class="preview-author">{{ userInfo.nickname || userInfo.username }}</span>
                    <span class="preview-time">{{ getCurrentTime() }}</span>
                    <span v-if="postForm.category" class="preview-category">
                      {{ getCategoryName(postForm.category) }}
                    </span>
                  </div>
                  <div class="preview-post-content" v-html="renderedContent"></div>
                </div>
              </div>
            </div>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Edit, Plus, Bold, Italic, Link, Picture, Code, ChatLineSquare, InfoFilled, QuestionFilled } from '@element-plus/icons-vue'
import axios from 'axios'
import { marked } from 'marked'

const router = useRouter()

// ==================== 状态定义 ====================
const submitting = ref(false)
const showPreview = ref(true)
const formRef = ref(null)

const userInfo = reactive({
  id: '',
  username: '',
  nickname: '',
  avatar: ''
})

const postForm = reactive({
  title: '',
  category: 'experience',
  content: '',
  summary: '',
  images: [],
  isAnonymous: false
})

const imageList = ref([])

// 上传请求头
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}))

// 分类选项
const categories = [
  { value: 'fruit_knowledge', label: '水果知识', icon: '📚', desc: '分享水果的营养价值、功效等知识' },
  { value: 'buying_guide', label: '选购指南', icon: '🛒', desc: '教你如何挑选新鲜好吃的水果' },
  { value: 'storage_tips', label: '储存技巧', icon: '❄️', desc: '分享水果保鲜、储存小妙招' },
  { value: 'recipe', label: '食谱分享', icon: '🍳', desc: '分享创意水果食谱和吃法' },
  { value: 'experience', label: '心得交流', icon: '💬', desc: '分享你的水果购买、食用心得' }
]

// ==================== 表单验证规则 ====================
const formRules = {
  title: [
    { required: true, message: '请输入帖子标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在 5 到 100 个字符之间', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择帖子分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入正文内容', trigger: 'blur' },
    { min: 10, message: '内容至少 10 个字符', trigger: 'blur' }
  ]
}

// ==================== 计算属性 ====================
// 渲染 Markdown 内容
const renderedContent = computed(() => {
  if (!postForm.content) return '<p>暂无内容</p>'
  try {
    return marked(postForm.content)
  } catch (e) {
    return postForm.content
  }
})

// ==================== API 请求 ====================
// 获取用户信息
const getUserInfo = async () => {
  try {
    const token = localStorage.getItem('token')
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

// 发布帖子
const submitPost = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const token = localStorage.getItem('token')
        const submitData = {
          title: postForm.title,
          category: postForm.category,
          content: postForm.content,
          summary: postForm.summary,
          images: imageList.value.map(img => img.url),
          isAnonymous: postForm.isAnonymous
        }

        const response = await axios.post('/api/forum/posts', submitData, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.data.code === 200) {
          ElMessage.success('发布成功！')
          setTimeout(() => {
            router.push('/forum')
          }, 1500)
        } else {
          ElMessage.error(response.data.message || '发布失败')
        }
      } catch (error) {
        console.error('发布帖子失败:', error)
        ElMessage.error(error.response?.data?.message || '发布失败，请重试')
      } finally {
        submitting.value = false
      }
    }
  })
}

// 图片上传前校验
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过 5MB')
    return false
  }
  return true
}

// 图片上传成功
const handleUploadSuccess = (response, file) => {
  if (response.code === 200) {
    imageList.value.push({
      url: response.data,
      name: file.name,
      uid: file.uid
    })
    postForm.images = imageList.value.map(img => img.url)
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

// 删除图片
const handleRemove = (file) => {
  const index = imageList.value.findIndex(img => img.uid === file.uid)
  if (index !== -1) {
    imageList.value.splice(index, 1)
    postForm.images = imageList.value.map(img => img.url)
  }
}

// ==================== 辅助方法 ====================
const insertMarkdown = (type) => {
  const textarea = document.querySelector('.el-textarea__inner')
  if (!textarea) return

  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = postForm.content.substring(start, end)

  let insertion = ''
  switch (type) {
    case 'bold':
      insertion = `**${selectedText || '粗体文字'}**`
      break
    case 'italic':
      insertion = `*${selectedText || '斜体文字'}*`
      break
    case 'link':
      insertion = `[${selectedText || '链接文字'}](链接地址)`
      break
    case 'image':
      insertion = `![${selectedText || '图片描述'}](图片地址)`
      break
    case 'code':
      insertion = `\`${selectedText || '代码片段'}\``
      break
    case 'quote':
      insertion = `> ${selectedText || '引用内容'}`
      break
    default:
      return
  }

  postForm.content = postForm.content.substring(0, start) + insertion + postForm.content.substring(end)

  // 恢复光标位置
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(start + insertion.length, start + insertion.length)
  }, 10)
}

const getCategoryName = (value) => {
  const cat = categories.find(c => c.value === value)
  return cat ? cat.label : '其他'
}

const getCurrentTime = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

const goBack = () => {
  router.back()
}

// ==================== 生命周期 ====================
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }
  getUserInfo()
})
</script>

<style scoped>
.forum-publish {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0 60px;
}

.container {
  width: 900px;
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

.header-right {
  display: flex;
  gap: 12px;
}

/* 表单容器 */
.form-container {
  background: #fff;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 分类选择 */
.category-select {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.category-option {
  flex: 1;
  min-width: 150px;
  padding: 16px;
  border: 1px solid #eee;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.category-option:hover {
  border-color: #ff6b35;
  background: #fffaf5;
  transform: translateY(-2px);
}

.category-option.active {
  border-color: #ff6b35;
  background: #fff0e8;
}

.category-icon {
  font-size: 32px;
  display: block;
  margin-bottom: 8px;
}

.category-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  display: block;
  margin-bottom: 4px;
}

.category-desc {
  font-size: 12px;
  color: #999;
}

/* 编辑器工具栏 */
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.toolbar-buttons {
  display: flex;
  gap: 4px;
}

.toolbar-tip {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

/* 上传区域 */
.upload-container {
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 16px;
}

.upload-area {
  text-align: center;
}

.upload-tip {
  margin-top: 12px;
  font-size: 12px;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.image-preview {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.preview-title {
  font-size: 13px;
  color: #666;
}

/* 发布设置 */
.publish-settings {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 预览卡片 */
.preview-card {
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #eee;
}

.preview-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.preview-content {
  padding: 20px;
}

.post-preview {
  background: #fff;
}

.preview-post-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.preview-post-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #999;
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.preview-post-content {
  font-size: 14px;
  color: #666;
  line-height: 1.8;
}

.preview-post-content :deep(h1),
.preview-post-content :deep(h2),
.preview-post-content :deep(h3) {
  color: #333;
  margin: 20px 0 12px;
}

.preview-post-content :deep(p) {
  margin-bottom: 12px;
}

.preview-post-content :deep(blockquote) {
  border-left: 4px solid #ff6b35;
  padding-left: 16px;
  color: #666;
  margin: 12px 0;
}

.preview-post-content :deep(code) {
  background: #f5f7fa;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
}

.preview-post-content :deep(img) {
  max-width: 100%;
  border-radius: 8px;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    width: 100%;
    padding: 0 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .category-select {
    flex-direction: column;
  }

  .toolbar-buttons {
    flex-wrap: wrap;
  }
}
</style>
