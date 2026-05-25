<template>
  <div class="merchant-layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar">
      <div class="logo">
        <img src="@/assets/logo.png" alt="logo" v-if="!isCollapse" />
        <span class="logo-text" v-if="!isCollapse">水果销售系统</span>
        <span class="logo-icon" v-else>🍎</span>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="menu"
        :collapse="isCollapse"
        router
      >
        <!-- 首页 -->
        <el-menu-item index="/merchant/home">
          <el-icon><House /></el-icon>
          <span>首页</span>
        </el-menu-item>

        <!-- 商品管理 -->
        <el-menu-item index="/merchant/products">
          <el-icon><Goods /></el-icon>
          <span>商品管理</span>
        </el-menu-item>

        <!-- 订单管理 -->
        <el-menu-item index="/merchant/orders">
          <el-icon><List /></el-icon>
          <span>订单管理</span>
        </el-menu-item>

        <!-- 退款管理 -->
        <el-menu-item index="/merchant/refunds">
          <el-icon><Refresh /></el-icon>
          <span>退款管理</span>
        </el-menu-item>

        <!-- ⭐ 优惠券管理（新增） -->
        <el-menu-item index="/merchant/coupon">
          <el-icon><Ticket /></el-icon>
          <span>优惠券管理</span>
        </el-menu-item>

        <!-- 库存管理 -->
        <el-menu-item index="/merchant/inventory">
          <el-icon><Box /></el-icon>
          <span>库存管理</span>
        </el-menu-item>

        <!-- 售后管理 -->
        <el-menu-item index="/merchant/after-sale">
          <el-icon><Service /></el-icon>
          <span>售后管理</span>
        </el-menu-item>

        <!-- 优惠管理 -->
        <el-menu-item index="/merchant/discount">
          <el-icon><Discount /></el-icon>
          <span>优惠管理</span>
        </el-menu-item>

        <!-- 数据可视化 -->
        <el-menu-item index="/merchant/data">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据可视化</span>
        </el-menu-item>

        <!-- 评价管理 -->
        <el-menu-item index="/merchant/comment">
          <el-icon><ChatDotRound /></el-icon>
          <span>评价管理</span>
        </el-menu-item>

        <!-- 公告与信息 -->
        <el-menu-item index="/merchant/notice">
          <el-icon><Bell /></el-icon>
          <span>公告与信息</span>
        </el-menu-item>

        <!-- 个人资料 -->
        <el-menu-item index="/merchant/profile">
          <el-icon><User /></el-icon>
          <span>个人资料</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <el-container class="main-container">
      <!-- 头部 -->
      <el-header class="header">
        <div class="header-left">
          <el-button :icon="isCollapse ? Expand : Fold" @click="toggleCollapse" text />
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/merchant/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" :src="avatarUrl" />
              <span class="username">{{ storeName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  House, Goods, List, User, Lock,
  Expand, Fold, ArrowDown,
  Box, Refresh, Ticket, DataAnalysis, ChatDotRound, Bell, Service, Discount
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const isCollapse = ref(false)
const storeName = ref('商家名称')
const avatarUrl = ref('')

const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta?.title || '')

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

const handleCommand = (command) => {
  if (command === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('userType')
    localStorage.removeItem('userInfo')
    ElMessage.success('已退出登录')
    router.push('/login')
  } else if (command === 'profile') {
    router.push('/merchant/profile')
  }
}

onMounted(() => {
  const userInfoStr = localStorage.getItem('userInfo')
  if (userInfoStr) {
    const userInfo = JSON.parse(userInfoStr)
    storeName.value = userInfo.storeName || userInfo.username || '商家'
    avatarUrl.value = userInfo.avatar || ''
  }
})
</script>

<style scoped>
.merchant-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  transition: width 0.3s;
  overflow: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: white;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.logo img {
  height: 32px;
}

.logo-icon {
  font-size: 28px;
}

.menu {
  border-right: none;
  background: transparent;
}

.menu :deep(.el-menu-item) {
  color: rgba(255,255,255,0.7);
}

.menu :deep(.el-menu-item:hover) {
  background-color: rgba(255,255,255,0.1);
  color: white;
}

.menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, #409eff, #66b1ff);
  color: white;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  background: white;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f7fa;
}

.username {
  font-size: 14px;
  color: #333;
}

.content {
  padding: 20px;
  overflow-y: auto;
  background: #f5f7fa;
}
</style>
