import { createRouter, createWebHashHistory, RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import { ElMessage, roleTypes } from 'element-plus'
import { compile } from 'vue'
import MerchantAudit from '@/views/admin/MerchantAudit.vue'

// 页面组件导入
const Login = () => import('@/views/Login.vue')
const Register = () => import('@/views/register/index.vue')
const Home = () => import('@/views/Home.vue')

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/proxy-test',
    name: 'ProxyTest',
    component: () => import('@/views/ProxyTest.vue'),
    meta: {
      title: '代理测试',
      requiresAuth: false
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '登录 - 水果销售系统',
      requiresAuth: false,
      hideNav: true
    }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: {
      title: '注册 - 水果销售系统',
      requiresAuth: false,
      hideNav: true
    }
  },
  {
    path: '/home',
    name: 'Home',
    component: Home,
    meta: {
      title: '首页 - 水果销售系统',
      requiresAuth: true
    }
  },
   {
    path: '/cart',
    name: 'ShoppingCart',
    component: () => import('@/views/users/ShoppingCart.vue'),
    meta: {
      title: '购物车',
      requiresAuth: true
    }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/users/ProductDetail.vue'),
    meta: {
      title: '商品详情',
      requiresAuth: true
    }
  },
  {
    path: '/user/profile',
    name: 'UserProfile',
    component: () => import('@/views/users/UserProfile.vue'),
    meta: {
      title: '个人资料',
      requiresAuth: true
    }
  },
   {
    path: '/user/favorites',
    name: 'UserFavorites',
    component: () => import('@/views/users/UserFavorites.vue'),
    meta: {
      title: '我的收藏',
      requiresAuth: true
    }
  },
   {
    path: '/user/address',
    name: 'UserAddress',
    component: () => import('@/views/users/UserAddress.vue'),
    meta: {
      title: '收货地址',
      requiresAuth: true
    }
  },
   {
    path: '/order/confirm',
    name: 'OrderConfirm',
    component: () => import('@/views/users/OrderConfirm.vue'),
    meta: {
      title: '确认订单',
      requiresAuth: true
    }
  },
   {
    path: '/payment',
    name: 'Payment',
    component: () => import('@/views/users/Payment.vue'),
    meta: {
      title: '订单支付',
      requiresAuth: true
    }
  },
  {
  path: '/order/detail/:id',
  name: 'OrderDetail',
  component: () => import('@/views/users/OrderDetail.vue'),
  meta: {
    title: '订单详情',
    requiresAuth: true
  }
},
{
  path: '/user/orders',
  name: 'UserOrders',
  component: () => import('@/views/users/UserOrders.vue'),
  meta: {
    title: '我的订单',
    requiresAuth: true
  }
},
{
  path: '/forum',
  name: 'ForumList',
  component: () => import('@/views/users/ForumList.vue'),
  meta: {
    title: '论坛交流',
    requiresAuth: true
  }
},
{
  path: '/forum/publish',
  name: 'ForumPublish',
  component: () => import('@/views/users/ForumPublish.vue'),
  meta: {
    title: '发布帖子',
    requiresAuth: true
  }
},
{
  path: '/user/coupon',
  name: 'UserCoupon',
  component: () => import('@/views/users/UserCoupon.vue'),
  meta: {
    title: '我的优惠券',
    requiresAuth: true
  }
},
{
  path: '/user/coupons',
  name: 'CouponCenter',
  component: () => import('@/views/users/CouponCenter.vue'),
  meta: {
     title: '领券中心',
     requiresAuth: true
    }
},
{
  path: '/user/after-sale',
  name: 'UserAfterSale',
  component: () => import('@/views/users/UserAfterSale.vue'),
  meta: { title: '我的售后服务', requiresAuth: true, userType: 'USER' }
},
{
    path: '/review/create',
    name: 'CreateReview',
    component: () => import('@/views/users/CreateReview.vue'),
    meta: { title: '发表评价', requiresAuth: true, userType: 'USER' }
  },
  {
    path: '/user/reviews',
    name: 'UserReviews',
    component: () => import('@/views/users/UserReviews.vue'),
    meta: { title: '我的评价', requiresAuth: true, userType: 'USER' }
  },
{
  path: '/after-sale/chat',
  name: 'AfterSaleChat',
  component: () => import('@/views/users/AfterSaleChat.vue'),
  meta: { title: '客服沟通', requiresAuth: true }
},
{
  path: '/ai-chat',
  name: 'AIChat',
  component: () => import('@/views/users/AIChat.vue'),
  meta: { title: 'AI智能客服', requiresAuth: true }
},
// 售后聊天页面
{
  path: '/after-sale/apply',
  name: 'AfterSaleApply',
  component: () => import('@/views/users/ApplyAfterSale.vue'),
  meta: {
    title: '申请售后',
    requiresAuth: true,
    userType: 'USER'
  }
},

  // ==================== 管理员路由 ====================
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/components/admin/AdminLayout.vue'),
    meta: {
      title: '管理员中心',
      requiresAuth: true,
      roles: ['ADMIN']
    },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: {
          title: '仪表盘',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/UserManage.vue'),
        meta: {
          title: '用户列表',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'merchants',
        name: 'AdminMerchants',
        component: () => import('@/views/admin/MerchantManage.vue'),
        meta: {
          title: '商家列表',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'merchants/audit',
        name: 'AdminMerchantAudit',
        component: () => import('@/views/admin/MerchantAudit.vue'),
        meta: {
          title: '商家审核',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'products',
        name: 'AdminProduct',
        component: () => import('@/views/admin/ProductManage.vue'),
        meta: {
          title: '商品列表',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'products/audit',
        name: 'ProductAudit',
        component: () => import('@/views/admin/ProductAudit.vue'),
        meta: {
          title: '商品审核',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'categories',
        name: 'ProductCategories',
        component: () => import('@/views/admin/ProductCategories.vue'),
        meta: {
          title: '分类管理',
          requiresAuth: true,
          roles: ['ADMIN'],
          icon: 'Grid',
          breadcrumb: ['首页', '商品管理', '分类管理']
        }
      },
      {
        path: 'orders',
        name: 'OrderManage',
        component: () => import('@/views/admin/order/OrderManage.vue'),
        meta: {
          title: '订单管理',
          requiresAuth: true,
          roles: ['ADMIN'],
          icon: 'List'
        }
      },
       // ⭐ 优惠券管理
      {
        path: 'coupons',
        name: 'AdminCoupon',
        component: () => import('@/views/admin/AdminCoupon.vue'),
        meta: {
          title: '优惠券管理',
          requireAuth: true,
           roles: ['ADMIN']
         }
      },
      {
  path: '/admin/refund-requests',
  name: 'RefundRequests',
  component: () => import('@/views/admin/order/RefundRequests.vue'),
  meta: { title: '退款请求', requiresAuth: true, roles: ['ADMIN'] }
},
      {
        path: 'products/recommend',
        name: 'RecommendProductManage',
        component: () => import('@/views/admin/RecommendProductManage.vue'),
        meta: {
          title: '商品推荐设计',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'activities',
        name: 'ActivityList',
        component: () => import('@/views/admin/activity/ActivityListContainer.vue'),
        meta: {
          title: '活动管理',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'data/sales',
        name: 'SalesOverview',
        component: () => import('@/views/admin/sales/SalesOverview.vue'),
        meta: {
          title: '销售数据',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'customer-service',
        name: 'CustomerService',
        component: () => import('@/views/admin/customer/CustomerService.vue'),
        meta: {
          title: '客服管理',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'announcements',
        name: 'NoticeContainer',
        component: () => import('@/views/admin/container/NoticeContainer.vue'),
        meta: {
          title: '公告管理',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/profile/AdminProfile.vue'),
        meta: {
          title: '个人中心',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      },
      {
        path: 'change-password',
        name: 'ChangePassword',
        component: () => import('@/views/admin/profile/ChangePassword.vue'),
        meta: {
          title: '修改密码',
          requiresAuth: true,
          roles: ['ADMIN']
        }
      }
    ]
  },

  // ==================== 商家路由 ====================
  {
    path: '/merchant',
    name: 'Merchant',
    component: () => import('@/components/merchant/MerchantLayout.vue'),
    meta: {
      title: '商家中心',
      requiresAuth: true,
      roles: ['MERCHANT']
    },
    children: [
      {
        path: '',
        redirect: '/merchant/home'
      },
      {
        path: 'home',
        name: 'MerchantHome',
        component: () => import('@/views/merchant/MerchantHome.vue'),
        meta: {
          title: '首页',
          requiresAuth: true,
          roles: ['MERCHANT']
        }
      },
       {
        path: 'products',
        name: 'MerchantProducts',
        component: () => import('@/views/merchant/MerchantProducts.vue'),
        meta: {
          title: '商品管理',
          requiresAuth: true,
          roles: ['MERCHANT']
        }
      },
       {
        path: 'orders',                    // ⭐ 添加订单管理路由
        name: 'MerchantOrders',
        component: () => import('@/views/merchant/MerchantOrders.vue'),
        meta: {
          title: '订单管理',
          requiresAuth: true,
          roles: ['MERCHANT']
        }
      },
      {
      path: 'coupon',
      name: 'MerchantCoupon',
      component: () => import('@/views/merchant/MerchantCoupon.vue'),
      meta: {
        title: '优惠券管理',
        requiresAuth: true,
        roles: ['MERCHANT']
      }
    },
      {
        path: 'inventory',
        name: 'MerchantInventory',
        component: () => import('@/views/merchant/MerchantInventory.vue'),
        meta: {
          title: '库存管理',
          requiresAuth: true,
          roles: ['MERCHANT']
        }
      },
      // 在商家路由的 children 中添加
      {
        path: 'after-sale',
        name: 'MerchantAfterSale',
        component: () => import('@/views/merchant/MerchantAfterSale.vue'),
        meta: {
        title: '售后管理',
        requiresAuth: true,
        roles: ['MERCHANT']
        }
      },
      {
        path: 'discount',
        name: 'MerchantPromotion',
        component: () => import('@/views/merchant/MerchantPromotion.vue'),
         meta: {
        title: '优惠管理',
        requiresAuth: true,
        roles: ['MERCHANT']
        }
      },
      {
        path: 'data',
        name: 'MerchantStatistics',
        component: () => import('@/views/merchant/MerchantStatistics.vue'),
        meta: {
        title: '数据可视化',
        requiresAuth: true,
        roles: ['MERCHANT']
         }
      },
      {
        path: 'comment',
        name: 'MerchantReviews',
        component: () => import('@/views/merchant/MerchantReviews.vue'),
         meta: {
        title: '评价管理',
        requiresAuth: true,
        roles: ['MERCHANT']
         }
      },
      {
        path: 'notice',
        name: 'MerchantAnnouncement',
        component: () => import('@/views/merchant/MerchantAnnouncement.vue'),
        meta: {
          title: '公告与信息',
          requiresAuth: true,
          roles: ['MERCHANT']
        }
      },
      {
        path: 'profile',
        name: 'MerchantProfile',
        component: () => import('@/views/merchant/MerchantProfile.vue'),
        meta: {
          title: '个人资料',
          requiresAuth: true,
          roles: ['MERCHANT']
        }
      },
      {
  path: 'refunds',
  name: 'MerchantRefunds',
  component: () => import('@/views/merchant/MerchantRefunds.vue'),
  meta: {
    title: '退款管理',
    requiresAuth: true,
    roles: ['MERCHANT']
  }
}
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫 - 直接从 localStorage 读取数据
router.beforeEach((to, from, next) => {
  // 直接从 localStorage 获取最新的值
  const token = localStorage.getItem('token')
  const userType = localStorage.getItem('userType')
  const userInfoStr = localStorage.getItem('userInfo')
  const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null

  console.log('========== 路由守卫 ==========')
  console.log('目标路径:', to.path)
  console.log('来源路径:', from.path)
  console.log('token:', token)
  console.log('userType:', userType)
  console.log('userInfo:', userInfo)

  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string
  }

  // 判断是否已登录
  const isLoggedIn = !!token && !!userInfo

  // 如果访问的是登录页或注册页
  if (to.path === '/login' || to.path === '/register') {
    if (isLoggedIn) {
      console.log('已登录用户访问登录页，跳转到对应首页')
      // 根据用户类型跳转
      if (userType === 'ADMIN') {
        next('/admin/dashboard')
      } else if (userType === 'MERCHANT') {
        next('/merchant/home')
      } else {
        next('/home')
      }
    } else {
      console.log('未登录用户访问登录页，允许访问')
      next()
    }
    return
  }

  // 检查需要登录的页面
  if (to.meta.requiresAuth) {
    if (!isLoggedIn) {
      console.log('需要登录但未登录，跳转到登录页')
      ElMessage.warning('请先登录')
      next('/login')
      return
    }

    // 检查角色权限
    if (to.meta.roles) {
      const requiredRoles = to.meta.roles as string[]
      if (!userType || !requiredRoles.includes(userType)) {
        console.log('权限不足，用户角色:', userType, '需要角色:', requiredRoles)
        ElMessage.error('权限不足，无法访问该页面')
        // 根据用户角色跳转到对应首页
        if (userType === 'ADMIN') {
          next('/admin/dashboard')
        } else if (userType === 'MERCHANT') {
          next('/merchant/home')
        } else {
          next('/home')
        }
        return
      }
    }

    console.log('权限验证通过，允许访问')
    next()
  } else {
    // 不需要登录的页面，直接放行
    next()
  }
})

// 路由错误处理
router.onError((error) => {
  console.error('路由错误:', error)
  ElMessage.error('页面加载失败，请刷新重试')
})

export default router
