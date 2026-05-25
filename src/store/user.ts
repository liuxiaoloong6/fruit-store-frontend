import { defineStore } from 'pinia'
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

export const useUserStore = defineStore('user', () => {
  // 用户状态
  const token = ref('')
  const userInfo = ref<any>(null)

  // 计算属性
  const isLoggedIn = computed(() => {
    // 严格检查：token 存在且 userInfo 也存在
    return !!token.value && token.value.length > 0 && !!userInfo.value
  })

  const userType = computed(() => {
    return userInfo.value?.userType || ''
  })

  const username = computed(() => {
    return userInfo.value?.username || ''
  })

  // 初始化状态
  const initFromStorage = () => {
    const savedToken = localStorage.getItem('token')
    const savedUserInfo = localStorage.getItem('userInfo')

    if (savedToken) {
      token.value = savedToken
    }

    if (savedUserInfo) {
      try {
        userInfo.value = JSON.parse(savedUserInfo)
      } catch (e) {
        console.error('解析用户信息失败:', e)
        localStorage.removeItem('userInfo')
      }
    }
  }

  // 登录
  const login = async (loginData: any) => {
    try {
      // 调用登录API
      const response = await axios.post('/api/user/login', loginData)

      if (response.data && response.data.code === 200) {
        const data = response.data.data

        // 保存 token 和用户信息
        token.value = data.token || ''
        userInfo.value = data

        // 保存到 localStorage
        localStorage.setItem('token', token.value)
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value))

        return { success: true, data }
      } else {
        return { success: false, message: response.data.message }
      }
    } catch (error: any) {
      console.error('登录失败:', error)
      return {
        success: false,
        message: error.response?.data?.message || '登录失败，请检查网络连接'
      }
    }
  }

  // 登出
  const logout = () => {
    token.value = ''
    userInfo.value = null

    // 清理 localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('redirectPath')

    // 可以调用后端的登出接口
    try {
      axios.post('/api/user/logout')
    } catch (error) {
      console.log('后端登出失败，已清理前端状态')
    }
  }

  // 获取用户信息
  const fetchUserInfo = async () => {
    try {
      const response = await axios.get('/api/user/info')

      if (response.data && response.data.code === 200) {
        userInfo.value = response.data.data

        // 更新 localStorage
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value))

        return { success: true, data: userInfo.value }
      } else {
        logout() // 获取信息失败，自动登出
        return { success: false, message: response.data.message }
      }
    } catch (error: any) {
      console.error('获取用户信息失败:', error)
      logout() // 获取信息失败，自动登出
      return {
        success: false,
        message: error.response?.data?.message || '获取用户信息失败'
      }
    }
  }

  // 检查登录状态
  const checkAuth = async () => {
    if (!token.value) {
      initFromStorage()
    }

    if (token.value && !userInfo.value) {
      // 有token但没有用户信息，尝试获取
      return await fetchUserInfo()
    }

    return { success: !!token.value && !!userInfo.value }
  }

  // 组件挂载时初始化
  onMounted(() => {
    initFromStorage()
  })

  return {
    // 状态
    token,
    userInfo,

    // 计算属性
    isLoggedIn,
    userType,
    username,

    // 方法
    login,
    logout,
    fetchUserInfo,
    checkAuth,
    initFromStorage
  }
})
