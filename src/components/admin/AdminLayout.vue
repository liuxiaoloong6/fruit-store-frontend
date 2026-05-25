<template>
  <div class="admin-layout">
    <!-- 左侧导航栏 -->
    <el-aside :width="isCollapse ? '64px' : '240px'" class="admin-sidebar">
      <div class="logo-area">
        <img src="@/assets/logo.png" alt="Logo" class="logo" v-if="!isCollapse">
        <span v-else class="mini-logo">果</span>
        <h2 v-if="!isCollapse">水果销售系统</h2>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="admin-menu"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataLine /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>

        <el-sub-menu index="user">
          <template #title>
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </template>
          <el-menu-item index="/admin/users">用户列表</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="merchant">
          <template #title>
            <el-icon><Shop /></el-icon>
            <span>商家管理</span>
          </template>
          <el-menu-item index="/admin/merchants">商家列表</el-menu-item>
          <el-menu-item index="/admin/merchants/audit">商家审核</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="product">
          <template #title>
            <el-icon><Goods /></el-icon>
            <span>商品管理</span>
          </template>
          <el-menu-item index="/admin/products">商品列表</el-menu-item>
          <el-menu-item index="/admin/products/audit">商品审核</el-menu-item>
          <el-menu-item index="/admin/categories">分类管理</el-menu-item>
          <el-menu-item index="/admin/products/recommend">推荐商品设置</el-menu-item>
        </el-sub-menu>

        <!-- ⭐ 优惠券管理（直接跳转） -->
        <el-menu-item index="/admin/coupons">
          <el-icon><Ticket /></el-icon>
          <span>优惠券管理</span>
        </el-menu-item>

        <el-sub-menu index="order">
          <template #title>
            <el-icon><List /></el-icon>
            <span>订单管理</span>
          </template>
          <el-menu-item index="/admin/orders">订单列表</el-menu-item>
          <el-menu-item index="/admin/refund-requests">退款请求</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="activity">
          <template #title>
            <el-icon><Promotion /></el-icon>
            <span>活动管理</span>
          </template>
          <el-menu-item index="/admin/activities">活动列表</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="data">
          <template #title>
            <el-icon><PieChart /></el-icon>
            <span>数据管理</span>
          </template>
          <el-menu-item index="/admin/data/sales">销售数据</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/admin/customer-service">
          <el-icon><ChatDotRound /></el-icon>
          <span>客服管理</span>
        </el-menu-item>

        <el-menu-item index="/admin/announcements">
          <el-icon><Bell /></el-icon>
          <span>公告管理</span>
        </el-menu-item>

        <el-sub-menu index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统设置</span>
          </template>
          <el-menu-item index="/admin/profile">个人中心</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 右侧主内容区 -->
    <el-container class="admin-main">
      <!-- 头部 -->
      <el-header class="admin-header">
        <div class="header-left">
          <el-icon @click="toggleCollapse" class="collapse-btn">
            <Expand v-if="isCollapse" />
            <Fold v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentBreadcrumb }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-badge :value="notificationCount" :hidden="notificationCount === 0" class="notification-badge">
            <el-icon @click="showNotifications"><Bell /></el-icon>
          </el-badge>

          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="36" :src="userInfo?.avatar || defaultAvatar" />
              <span class="username">{{ userInfo?.realName || userInfo?.username || '管理员' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="changePwd">修改密码</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区域 -->
      <el-main class="content-area">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  DataLine, User, Shop, Goods, List, Promotion,
  PieChart, ChatDotRound, Bell, Setting, Expand,
  Fold, ArrowDown, Ticket
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

// 状态
const isCollapse = ref(false)
const notificationCount = ref(3)
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

// 获取用户信息
const userInfo = computed(() => {
  const info = localStorage.getItem('userInfo')
  return info ? JSON.parse(info) : null
})

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 当前面包屑
const currentBreadcrumb = computed(() => {
  const path = route.path
  const map = {
    '/admin/dashboard': '仪表盘',
    '/admin/users': '用户列表',
    '/admin/merchants': '商家列表',
    '/admin/merchants/audit': '商家审核',
    '/admin/merchants/level': '商家等级设置',
    '/admin/products': '商品列表',
    '/admin/products/audit': '商品审核',
    '/admin/categories': '分类管理',
    '/admin/products/recommend': '推荐商品设置',
    '/admin/coupons': '优惠券管理',
    '/admin/orders': '订单列表',
    '/admin/refund-requests': '退款请求',
    '/admin/activities': '活动列表',
    '/admin/activities/create': '创建活动',
    '/admin/data/sales': '销售数据',
    '/admin/data/hot-products': '热销排行榜',
    '/admin/data/statistics': '统计分析',
    '/admin/customer-service': '客服管理',
    '/admin/announcements': '公告管理',
    '/admin/profile': '个人中心',
    '/admin/logs': '操作日志'
  }
  return map[path] || '未知页面'
})

// 切换侧边栏
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 显示通知
const showNotifications = () => {
  ElMessage.info('暂无新通知')
}

// 处理下拉菜单命令
const handleCommand = (command) => {
  switch(command) {
    case 'profile':
      router.push('/admin/profile')
      break
    case 'changePwd':
      router.push('/admin/change-password')
      break
    case 'logout':
      handleLogout()
      break
    default:
      console.log('未知命令:', command)
      break
  }
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确认退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('userType')
    ElMessage.success('退出成功')
    router.push('/login')
  }).catch(() => {
    ElMessage.info('已取消退出')
  })
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  display: flex;
}

.admin-sidebar {
  background-color: #304156;
  transition: width 0.3s;
  overflow-x: hidden;
  overflow-y: auto;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  z-index: 1000;
}

.admin-sidebar::-webkit-scrollbar {
  width: 6px;
}

.admin-sidebar::-webkit-scrollbar-thumb {
  background-color: #263445;
  border-radius: 3px;
}

.admin-sidebar::-webkit-scrollbar-track {
  background-color: #304156;
}

.logo-area {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background-color: #2b3a4a;
  color: #fff;
  overflow: hidden;
}

.logo {
  width: 32px;
  height: 32px;
  margin-right: 10px;
}

.mini-logo {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  width: 100%;
  text-align: center;
}

.logo-area h2 {
  font-size: 16px;
  margin: 0;
  white-space: nowrap;
}

.admin-menu {
  border-right: none;
}

.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 240px;
  transition: margin-left 0.3s;
}

.admin-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e9f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
  margin-right: 20px;
  cursor: pointer;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notification-badge {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.username {
  font-size: 14px;
  color: #333;
}

.content-area {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
  height: calc(100vh - 60px);
}

@media (max-width: 768px) {
  .admin-main {
    margin-left: 64px;
  }

  .username {
    display: none;
  }
}
</style>
