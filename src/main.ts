/* eslint-disable */
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import axios from 'axios'

const app = createApp(App)

// ==================== 配置 axios ====================
// 设置基础URL（使用相对路径，通过代理转发）
axios.defaults.baseURL = ''  // 空字符串，使用相对路径
axios.defaults.timeout = 30000
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'

// 请求拦截器 - 自动添加 token
axios.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    console.log(`[Request] ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  error => {
    console.error('[Request Error]', error)
    return Promise.reject(error)
  }
)

// 响应拦截器 - 统一处理错误
axios.interceptors.response.use(
  response => {
    console.log(`[Response] ${response.config.url} - ${response.data.code}`)
    return response
  },
  error => {
    console.error('[Response Error]', error)

    // 处理 401 未授权
    if (error.response?.status === 401) {
      console.warn('登录已过期，请重新登录')
      localStorage.removeItem('token')
      localStorage.removeItem('userType')
      localStorage.removeItem('userInfo')
      router.push('/login')
    }

    // 处理 404
    if (error.response?.status === 404) {
      console.error('接口不存在:', error.config?.url)
    }

    // 处理 500
    if (error.response?.status === 500) {
      console.error('服务器错误:', error.response?.data?.message)
    }

    return Promise.reject(error)
  }
)

// 将 axios 挂载到全局（可选）
app.config.globalProperties.$axios = axios

// ==================== 注册组件 ====================
// 注册所有图标组件
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
