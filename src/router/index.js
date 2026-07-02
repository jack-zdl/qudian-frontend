import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginPage.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: () => import('@/views/layout/MainLayout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardPage.vue'),
        meta: { title: '系统概览' },
      },
      {
        path: 'company',
        name: 'Company',
        component: () => import('@/views/company/CompanyPage.vue'),
        meta: { title: '公司管理' },
      },
      {
        path: 'store',
        name: 'Store',
        component: () => import('@/views/store/StorePage.vue'),
        meta: { title: '店铺管理' },
      },
      {
        path: 'warehouse',
        name: 'Warehouse',
        component: () => import('@/views/warehouse/WarehousePage.vue'),
        meta: { title: '仓库管理' },
      },
      {
        path: 'bank',
        name: 'Bank',
        component: () => import('@/views/bank/BankAccountPage.vue'),
        meta: { title: '银行账户管理' },
      },
      {
        path: 'supplier',
        name: 'Supplier',
        component: () => import('@/views/supplier/SupplierPage.vue'),
        meta: { title: '供应商管理' },
      },
      {
        path: 'dict',
        name: 'Dict',
        component: () => import('@/views/dict/DictPage.vue'),
        meta: { title: '数据字典' },
      },
      {
        path: 'logs',
        name: 'Logs',
        component: () => import('@/views/log/LogPage.vue'),
        meta: { title: '操作日志' },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/user/UserPage.vue'),
        meta: { title: '用户管理' },
      },
      {
        path: 'excel-merge',
        name: 'ExcelMerge',
        component: () => import('@/views/assistant/ExcelMergePage.vue'),
        meta: { title: '财务合并Excel' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/ProfilePage.vue'),
        meta: { title: '个人信息' },
      },
      {
        path: 'placeholder',
        name: 'Placeholder',
        component: () => import('@/views/placeholder/PlaceholderPage.vue'),
        meta: { title: '功能建设中' },
      },
      // H5 数据选择页面（管理后台内嵌预览）
      {
        path: 'h5/company',
        name: 'H5Company',
        component: () => import('@/h5/company/CompanyH5.vue'),
        meta: { title: '公司选择' },
      },
      {
        path: 'h5/store',
        name: 'H5Store',
        component: () => import('@/h5/store/StoreH5.vue'),
        meta: { title: '店铺选择' },
      },
      {
        path: 'h5/warehouse',
        name: 'H5Warehouse',
        component: () => import('@/h5/warehouse/WarehouseH5.vue'),
        meta: { title: '仓库选择' },
      },
      {
        path: 'h5/bank',
        name: 'H5Bank',
        component: () => import('@/h5/bank/BankH5.vue'),
        meta: { title: '银行账户选择' },
      },
      {
        path: 'h5/supplier',
        name: 'H5Supplier',
        component: () => import('@/h5/supplier/SupplierH5.vue'),
        meta: { title: '供应商选择' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth !== false && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/')
  } else {
    next()
  }
})

export default router
