/** 顶部一级菜单（对照原型 v4） */
export const topMenus = [
  {
    key: 'strategy',
    label: '战略',
    children: [
      { label: '战略拆解', pending: true },
      { label: '绩效目标', pending: true },
    ],
  },
  {
    key: 'finance',
    label: '业财',
    children: [
      { label: '主数据', route: '/dashboard' },
      { label: '业财管报', pending: true },
    ],
  },
  {
    key: 'performance',
    label: '绩效',
    children: [
      { label: '绩效核算', pending: true },
      { label: '绩效管报', pending: true },
    ],
  },
  {
    key: 'recruit',
    label: '招聘',
    children: [
      { label: '部门管理', pending: true },
      { label: '人员管理', pending: true },
    ],
  },
  {
    key: 'culture',
    label: '企业文化',
    children: [
      { label: '文化理念', pending: true },
      { label: '员工风采', pending: true },
      { label: '公司活动', pending: true },
    ],
  },
  {
    key: 'assistant',
    label: '助手',
    children: [
      { label: '财务合并Excel', route: '/excel-merge' },
    ],
  },
  {
    key: 'ai',
    label: 'AI数字人',
    children: [
      { label: 'AI产品官', badge: '星期五' },
      { label: 'AI运营官', pending: true },
      { label: 'AI技术官', pending: true },
    ],
  },
]

/** 各一级菜单对应的左侧菜单（互不聚合） */
export const sidebarMap = {
  finance: [
    {
      title: '主数据',
      items: [
        { path: '/dashboard', label: '系统概览', icon: '📊' },
        { path: '/company', label: '公司管理', icon: '🏢' },
        { path: '/store', label: '店铺管理', icon: '🏪' },
        { path: '/warehouse', label: '仓库管理', icon: '📦' },
        { path: '/bank', label: '银行账户', icon: '🏦' },
        { path: '/supplier', label: '供应商管理', icon: '🤝' },
      ],
    },
    {
      title: '系统设置',
      items: [
        { path: '/dict', label: '数据字典', icon: '📖' },
        { path: '/logs', label: '操作日志', icon: '📝' },
      ],
    },
    {
      title: '审批H5',
      items: [
        { path: '/h5/company', label: '公司H5', icon: '🏢' },
        { path: '/h5/store', label: '店铺H5', icon: '🏪' },
        { path: '/h5/warehouse', label: '仓库H5', icon: '📦' },
        { path: '/h5/bank', label: '银行账户H5', icon: '🏦' },
        { path: '/h5/supplier', label: '供应商H5', icon: '🤝' },
      ],
    },
  ],
  assistant: [
    {
      title: '助手工具',
      items: [
        { path: '/excel-merge', label: '财务合并Excel', icon: '📑' },
      ],
    },
  ],
  strategy: [],
  performance: [],
  recruit: [],
  culture: [],
  ai: [],
}

/** 兼容旧引用：业财主数据侧边栏 */
export const sidebarGroups = sidebarMap.finance

export const routeMetaMap = {
  '/dashboard': { title: '系统概览', breadcrumb: '业财一账通 / 主数据 / 概览', topMenuKey: 'finance' },
  '/company': { title: '公司管理', breadcrumb: '业财一账通 / 主数据 / 公司管理', topMenuKey: 'finance' },
  '/store': { title: '店铺管理', breadcrumb: '业财一账通 / 主数据 / 店铺管理', topMenuKey: 'finance' },
  '/warehouse': { title: '仓库管理', breadcrumb: '业财一账通 / 主数据 / 仓库管理', topMenuKey: 'finance' },
  '/bank': { title: '银行账户', breadcrumb: '业财一账通 / 主数据 / 银行账户', topMenuKey: 'finance' },
  '/supplier': { title: '供应商管理', breadcrumb: '业财一账通 / 主数据 / 供应商', topMenuKey: 'finance' },
  '/dict': { title: '数据字典', breadcrumb: '业财一账通 / 主数据 / 数据字典', topMenuKey: 'finance' },
  '/logs': { title: '操作日志', breadcrumb: '业财一账通 / 主数据 / 操作日志', topMenuKey: 'finance' },
  '/profile': { title: '个人信息', breadcrumb: '业财一账通 / 个人信息', topMenuKey: 'finance' },
  '/users': { title: '用户管理', breadcrumb: '业财一账通 / 用户管理', topMenuKey: 'finance' },
  '/excel-merge': { title: '财务合并Excel', breadcrumb: '业财一账通 / 助手工具 / 财务合并Excel', topMenuKey: 'assistant' },
  '/h5/company': { title: '公司H5', breadcrumb: '业财一账通 / 审批H5 / 公司H5 · 单选', topMenuKey: 'finance' },
  '/h5/store': { title: '店铺H5', breadcrumb: '业财一账通 / 审批H5 / 店铺H5 · 多选', topMenuKey: 'finance' },
  '/h5/warehouse': { title: '仓库H5', breadcrumb: '业财一账通 / 审批H5 / 仓库H5 · 单选', topMenuKey: 'finance' },
  '/h5/bank': { title: '银行账户H5', breadcrumb: '业财一账通 / 审批H5 / 银行账户H5 · 单选', topMenuKey: 'finance' },
  '/h5/supplier': { title: '供应商H5', breadcrumb: '业财一账通 / 审批H5 / 供应商H5 · 多选', topMenuKey: 'finance' },
}

/** 根据路由解析当前一级菜单 */
export function resolveTopMenuKey(path, query = {}) {
  if (path.startsWith('/placeholder')) {
    const found = topMenus.find((m) => m.label === query.module)
    return found?.key || 'finance'
  }

  for (const [key, meta] of Object.entries(routeMetaMap)) {
    if (path === key || path.startsWith(`${key}/`)) {
      return meta.topMenuKey || 'finance'
    }
  }

  for (const [key, groups] of Object.entries(sidebarMap)) {
    const paths = groups.flatMap((g) => g.items.map((i) => i.path))
    if (paths.some((p) => path === p || path.startsWith(`${p}/`))) {
      return key
    }
  }

  return 'finance'
}

/** 获取当前一级菜单下的侧边栏 */
export function getSidebarGroups(topMenuKey) {
  return sidebarMap[topMenuKey] || []
}
