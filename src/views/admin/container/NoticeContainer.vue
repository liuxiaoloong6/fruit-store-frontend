<template>
  <div class="notice-container">
    <div class="search-box">
      <el-input
        v-model="query.title"
        placeholder="请输入公告标题"
        style="width: 260px"
        clearable
      />
      <el-button type="primary" @click="getList">搜索</el-button>
      <el-button @click="resetQuery">重置</el-button>
      <el-button type="success" @click="openAdd">新增公告</el-button>
    </div>

    <div class="notice-list">
      <div class="notice-card" v-for="item in list" :key="item.id">
        <div class="card-header">
          <h3 class="title">{{ item.title }}</h3>
          <el-tag :type="item.status === 1 ? 'success' : 'info'">
            {{ item.status === 1 ? '显示' : '隐藏' }}
          </el-tag>
        </div>
        <div class="content" v-html="item.content"></div>
        <div class="card-footer">
          <span>发布人：{{ item.publisher || '管理员' }}</span>
          <span>{{ item.createTime }}</span>
        </div>
        <div class="operate">
          <el-button type="primary" size="small" @click="openEdit(item)">编辑</el-button>
          <el-button type="warning" size="small" @click="openDetail(item)">详情</el-button>
          <el-button type="danger" size="small" @click="delNotice(item.id)">删除</el-button>
        </div>
      </div>
    </div>

    <el-pagination
      v-model:current-page="pageNum"
      v-model:page-size="pageSize"
      :total="total"
      layout="total, prev, pager, next"
      @current-change="getList"
      style="text-align:center;margin-top:20px"
    />

    <!-- 新增编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="公告信息" width="600px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="公告标题">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="公告内容">
          <el-input v-model="form.content" type="textarea" :rows="6" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="发布人">
          <el-input v-model="form.publisher" placeholder="发布人" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="显示" inactive-text="隐藏" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="公告详情" width="600px">
      <div style="padding:10px">
        <h2 style="margin:0 0 10px">{{ detail.title }}</h2>
        <div style="color:#666;margin-bottom:10px">
          {{ detail.createTime }} | 发布人：{{ detail.publisher }}
        </div>
        <div v-html="detail.content" style="line-height:1.8"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

// 后端接口基础路径
const api = axios.create({
  baseURL: 'http://localhost:8081/admin/notice',
})

// 查询条件
const query = reactive({ title: '' })
const list = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(8)

const dialogVisible = ref(false)
const detailVisible = ref(false)

const form = reactive({
  id: '',
  title: '',
  content: '',
  publisher: '',
  status: 1,
})

const detail = ref({})

// ===================== 核心：接口全部正确 =====================
// 获取列表
const getList = async () => {
  const res = await api.get('/list', {
    params: {
      title: query.title,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
    },
  })
  list.value = res.data.data.content
  total.value = res.data.data.totalElements
}

// 重置
const resetQuery = () => {
  query.title = ''
  getList()
}

// 新增
const openAdd = () => {
  form.id = ''
  form.title = ''
  form.content = ''
  form.publisher = ''
  form.status = 1
  dialogVisible.value = true
}

// 编辑
const openEdit = async (row) => {
  const res = await api.get(`/${row.id}`)
  form.id = res.data.data.id
  form.title = res.data.data.title
  form.content = res.data.data.content
  form.publisher = res.data.data.publisher
  form.status = res.data.data.status
  dialogVisible.value = true
}

// 详情
const openDetail = async (row) => {
  const res = await api.get(`/${row.id}`)
  detail.value = res.data.data
  detailVisible.value = true
}

// 提交（新增+修改）
const submit = async () => {
  if (form.id) {
    await api.put('', form)
  } else {
    await api.post('', form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  getList()
}

// 删除
const delNotice = async (id) => {
  await ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' })
  await api.delete(`/${id}`)
  ElMessage.success('删除成功')
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.notice-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}
.search-box {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.notice-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}
.notice-card {
  background: #fff;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}
.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}
.title {
  font-size: 16px;
  font-weight: 600;
}
.content {
  color: #555;
  line-height: 1.7;
  margin-bottom: 12px;
}
.card-footer {
  font-size: 12px;
  color: #999;
  display: flex;
  justify-content: space-between;
}
.operate {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
