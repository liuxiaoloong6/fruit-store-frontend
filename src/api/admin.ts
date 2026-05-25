import request from './index'

// 管理员登录接口
export const adminLogin = (data: {
  username: string
  password: string
  captcha?: string
  rememberMe?: boolean
}) => {
  return request({
    url: '/api/admin/login',
    method: 'post',
    data
  })
}

// 获取管理员信息
export const getAdminInfo = () => {
  return request({
    url: '/api/admin/info',
    method: 'get'
  })
}

// 获取统计数据
export const getStatistics = () => {
  return request({
    url: '/api/admin/statistics',
    method: 'get'
  })
}

// 获取待处理数量
export const getPendingCounts = () => {
  return request({
    url: '/api/admin/pending/counts',
    method: 'get'
  })
}

// 获取最近订单
export const getRecentOrders = (params?: { limit?: number }) => {
  return request({
    url: '/api/admin/orders/recent',
    method: 'get',
    params
  })
}

// 获取热销商品
export const getHotProducts = (params?: { limit?: number }) => {
  return request({
    url: '/api/admin/products/hot',
    method: 'get',
    params
  })
}

// 获取销售趋势数据
export const getSalesTrend = (params?: { days?: number }) => {
  return request({
    url: '/api/admin/data/sales-trend',
    method: 'get',
    params
  })
}

// ==================== 用户管理 ====================
export const getUserList = (params: {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
}) => {
  return request({
    url: '/api/admin/users',
    method: 'get',
    params
  })
}

export const getUserDetail = (id: number) => {
  return request({
    url: `/api/admin/users/${id}`,
    method: 'get'
  })
}

export const auditUser = (userId: number, data: {
  status: 'ACTIVE' | 'LOCKED' | 'DISABLED'
  remark?: string
}) => {
  return request({
    url: `/api/admin/users/${userId}/audit`,
    method: 'post',
    data
  })
}

export const updateUserStatus = (userId: number, data: { status: string }) => {
  return request({
    url: `/api/admin/users/${userId}/status`,
    method: 'put',
    data
  })
}

// ==================== 商家管理 ====================
export const getMerchantList = (params: {
  page?: number
  pageSize?: number
  shopName?: string
  status?: string
  level?: string
}) => {
  return request({
    url: '/api/admin/merchants',
    method: 'get',
    params
  })
}

export const getMerchantDetail = (id: number) => {
  return request({
    url: `/api/admin/merchants/${id}`,
    method: 'get'
  })
}

export const auditMerchant = (merchantId: number, data: {
  status: 'APPROVED' | 'REJECTED'
  level?: '1' | '2' | '3'
  remark?: string
}) => {
  return request({
    url: `/api/admin/merchants/${merchantId}/audit`,
    method: 'post',
    data
  })
}

export const batchAuditMerchant = (data: {
  ids: number[]
  status: 'APPROVED' | 'REJECTED'
  level?: string
  remark?: string
}) => {
  return request({
    url: '/api/admin/merchants/batch-audit',
    method: 'post',
    data
  })
}

export const updateMerchantLevel = (merchantId: number, data: { level: string }) => {
  return request({
    url: `/api/admin/merchants/${merchantId}/level`,
    method: 'put',
    data
  })
}

// ==================== 商品管理 ====================
export const getProductList = (params: {
  page?: number
  pageSize?: number
  keyword?: string
  category?: string
  status?: string
  merchant?: string
}) => {
  return request({
    url: '/api/admin/products',
    method: 'get',
    params
  })
}

export const getProductDetail = (id: number) => {
  return request({
    url: `/api/admin/products/${id}`,
    method: 'get'
  })
}

export const auditProduct = (productId: number, data: {
  status: 'APPROVED' | 'REJECTED'
  remark?: string
}) => {
  return request({
    url: `/api/admin/products/${productId}/audit`,
    method: 'post',
    data
  })
}

export const batchAuditProduct = (data: {
  ids: number[]
  status: 'APPROVED' | 'REJECTED'
  remark?: string
}) => {
  return request({
    url: '/api/admin/products/batch-audit',
    method: 'post',
    data
  })
}

export const updateProductStatus = (productId: number, data: { status: string }) => {
  return request({
    url: `/api/admin/products/${productId}/status`,
    method: 'put',
    data
  })
}

// ==================== 订单管理 ====================
export const getOrderList = (params: {
  page?: number
  pageSize?: number
  orderNo?: string
  status?: string
  startTime?: string
  endTime?: string
}) => {
  return request({
    url: '/api/admin/orders',
    method: 'get',
    params
  })
}

export const getOrderDetail = (id: number) => {
  return request({
    url: `/api/admin/orders/${id}`,
    method: 'get'
  })
}

export const updateOrderStatus = (orderId: number, data: { status: string }) => {
  return request({
    url: `/api/admin/orders/${orderId}/status`,
    method: 'put',
    data
  })
}

export const cancelOrder = (orderId: number, data: { reason: string }) => {
  return request({
    url: `/api/admin/orders/${orderId}/cancel`,
    method: 'post',
    data
  })
}

// ==================== 分类管理 ====================
export const getCategoryList = () => {
  return request({
    url: '/api/admin/categories',
    method: 'get'
  })
}

export const createCategory = (data: {
  name: string
  parentId?: number
  sort?: number
  image?: string
}) => {
  return request({
    url: '/api/admin/categories',
    method: 'post',
    data
  })
}

export const updateCategory = (id: number, data: any) => {
  return request({
    url: `/api/admin/categories/${id}`,
    method: 'put',
    data
  })
}

export const deleteCategory = (id: number) => {
  return request({
    url: `/api/admin/categories/${id}`,
    method: 'delete'
  })
}

// ==================== 活动管理 ====================
export const getActivityList = (params: {
  page?: number
  pageSize?: number
  title?: string
  status?: string
  type?: string
}) => {
  return request({
    url: '/api/admin/activities',
    method: 'get',
    params
  })
}

export const createActivity = (data: any) => {
  return request({
    url: '/api/admin/activities',
    method: 'post',
    data
  })
}

export const updateActivity = (id: number, data: any) => {
  return request({
    url: `/api/admin/activities/${id}`,
    method: 'put',
    data
  })
}

export const deleteActivity = (id: number) => {
  return request({
    url: `/api/admin/activities/${id}`,
    method: 'delete'
  })
}

export const updateActivityStatus = (id: number, data: { status: string }) => {
  return request({
    url: `/api/admin/activities/${id}/status`,
    method: 'put',
    data
  })
}

// ==================== 公告管理 ====================
export const getAnnouncementList = (params: {
  page?: number
  pageSize?: number
  title?: string
  status?: string
}) => {
  return request({
    url: '/api/admin/announcements',
    method: 'get',
    params
  })
}

export const createAnnouncement = (data: {
  title: string
  content: string
  type: 'notice' | 'info' | 'warning'
  target: 'all' | 'user' | 'merchant'
  status: 'published' | 'draft'
}) => {
  return request({
    url: '/api/admin/announcements',
    method: 'post',
    data
  })
}

export const updateAnnouncement = (id: number, data: any) => {
  return request({
    url: `/api/admin/announcements/${id}`,
    method: 'put',
    data
  })
}

export const deleteAnnouncement = (id: number) => {
  return request({
    url: `/api/admin/announcements/${id}`,
    method: 'delete'
  })
}

export const publishAnnouncement = (id: number) => {
  return request({
    url: `/api/admin/announcements/${id}/publish`,
    method: 'post'
  })
}

// ==================== 客服管理 ====================
export const getCustomerServiceList = (params: {
  page?: number
  pageSize?: number
  status?: string
  keyword?: string
}) => {
  return request({
    url: '/api/admin/customer-service',
    method: 'get',
    params
  })
}

export const getMessageDetail = (id: number) => {
  return request({
    url: `/api/admin/customer-service/${id}`,
    method: 'get'
  })
}

export const replyMessage = (id: number, data: { content: string }) => {
  return request({
    url: `/api/admin/customer-service/${id}/reply`,
    method: 'post',
    data
  })
}

export const closeMessage = (id: number, data: { reason?: string }) => {
  return request({
    url: `/api/admin/customer-service/${id}/close`,
    method: 'post',
    data
  })
}

// ==================== 数据统计 ====================
export const getSalesStatistics = (params: {
  startDate?: string
  endDate?: string
  type?: 'day' | 'week' | 'month' | 'year'
}) => {
  return request({
    url: '/api/admin/data/sales',
    method: 'get',
    params
  })
}

export const getProductStatistics = (params: {
  startDate?: string
  endDate?: string
  limit?: number
}) => {
  return request({
    url: '/api/admin/data/products',
    method: 'get',
    params
  })
}

export const getUserStatistics = (params: {
  startDate?: string
  endDate?: string
}) => {
  return request({
    url: '/api/admin/data/users',
    method: 'get',
    params
  })
}

export const exportData = (params: {
  type: 'orders' | 'products' | 'users'
  startDate?: string
  endDate?: string
}) => {
  return request({
    url: '/api/admin/data/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

// ==================== 操作日志 ====================
export const getOperationLogs = (params: {
  page?: number
  pageSize?: number
  adminId?: number
  module?: string
  action?: string
  startTime?: string
  endTime?: string
}) => {
  return request({
    url: '/api/admin/logs',
    method: 'get',
    params
  })
}

// ==================== 文件上传 ====================
export const uploadFile = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)

  return request({
    url: '/api/admin/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const uploadImage = (file: File) => {
  const formData = new FormData()
  formData.append('image', file)

  return request({
    url: '/api/admin/upload/image',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
