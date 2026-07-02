<template>
  <div class="layout">
    <header class="top-nav">
      <div class="logo">
        <div class="icon-box">📊</div>
        <span>业财一账通</span>
      </div>

      <nav class="top-menu">
        <div
          v-for="menu in topMenus"
          :key="menu.key"
          class="menu-item"
          :class="{ active: menu.key === activeTopMenuKey }"
          @mouseenter="openSubMenu(menu.key)"
          @mouseleave="scheduleCloseSubMenu"
          @click="toggleSubMenu(menu.key)"
        >
          <span>{{ menu.label }}</span>
          <span v-if="menu.children?.length" class="arrow">▾</span>
          <div
            v-if="menu.children?.length"
            class="sub-menu"
            :class="{ show: openMenuKey === menu.key }"
            @mouseenter="openSubMenu(menu.key)"
            @mouseleave="scheduleCloseSubMenu"
            @click.stop
          >
            <a
              v-for="child in menu.children"
              :key="child.label"
              href="javascript:void(0)"
              :class="{ 'sub-active': isSubMenuActive(menu.key, child) }"
              @click="handleTopMenuClick(menu, child)"
            >
              <span>{{ child.label }}</span>
              <span v-if="child.pending" class="tag-pending">待定</span>
              <span v-else-if="child.badge" class="tag-badge">{{ child.badge }}</span>
            </a>
          </div>
        </div>
      </nav>

      <div class="user-area">
        <button type="button" class="msg-btn" title="消息">
          🔔
          <span class="dot"></span>
        </button>
        <el-dropdown trigger="click" @command="handleCommand">
          <button type="button" class="user-btn">
            <el-avatar :size="28" class="user-avatar">
              {{ authStore.displayName?.charAt(0)?.toUpperCase() || 'U' }}
            </el-avatar>
            <span>{{ authStore.displayName || authStore.username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>个人信息
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="layout-body">
      <aside v-if="activeSidebarGroups.length" class="sidebar">
        <template v-for="group in activeSidebarGroups" :key="group.title">
          <div class="section-label">{{ group.title }}</div>
          <div
            v-for="item in group.items"
            :key="item.path"
            class="nav-item"
            :class="{ active: isActivePath(item.path) }"
            @click="goPage(item.path)"
          >
            <span class="icon">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </div>
        </template>
      </aside>

      <main class="main-content" :class="{ 'no-sidebar': !activeSidebarGroups.length }">
        <div v-if="pageMeta.breadcrumb" class="page-breadcrumb">{{ pageMeta.breadcrumb }}</div>
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessageBox } from 'element-plus'
import { ArrowDown, User, SwitchButton } from '@element-plus/icons-vue'
import {
  topMenus,
  routeMetaMap,
  resolveTopMenuKey,
  getSidebarGroups,
} from '@/config/navigation'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const openMenuKey = ref(null)
let closeTimer = null

const activeTopMenuKey = computed(() => resolveTopMenuKey(route.path, route.query))

const activeSidebarGroups = computed(() => getSidebarGroups(activeTopMenuKey.value))

const pageMeta = computed(() => {
  const path = route.path
  for (const [key, meta] of Object.entries(routeMetaMap)) {
    if (path === key || path.startsWith(`${key}/`)) return meta
  }
  return { title: '', breadcrumb: '' }
})

const isActivePath = (path) => route.path === path || route.path.startsWith(`${path}/`)

const isSubMenuActive = (menuKey, child) => {
  if (!child.route) return false
  if (activeTopMenuKey.value !== menuKey) return false
  return route.path === child.route || route.path.startsWith(`${child.route}/`)
}

const goPage = (path) => {
  if (route.path !== path) router.push(path)
}

const openSubMenu = (key) => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  openMenuKey.value = key
}

const scheduleCloseSubMenu = () => {
  if (closeTimer) clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    openMenuKey.value = null
  }, 200)
}

const toggleSubMenu = (key) => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  openMenuKey.value = openMenuKey.value === key ? null : key
}

const handleTopMenuClick = (menu, child) => {
  openMenuKey.value = null
  if (child.route) {
    router.push(child.route)
    return
  }
  router.push({
    path: '/placeholder',
    query: { module: menu.label, page: child.label },
  })
}

const handleCommand = async (command) => {
  if (command === 'profile') {
    router.push('/profile')
    return
  }
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确认退出登录吗？', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      })
      await authStore.logout()
    } catch {
      // 取消
    }
  }
}

watch(activeTopMenuKey, (key) => {
  if (openMenuKey.value && openMenuKey.value !== key) {
    openMenuKey.value = null
  }
})
</script>

<style scoped>
.layout {
  min-height: 100vh;
  background: #f5f0eb;
}

.top-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--header-height);
  background: linear-gradient(90deg, #C54400 0%, #9E3600 60%, #7A2900 100%);
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 17px;
  font-weight: 700;
  margin-right: 24px;
  white-space: nowrap;
  flex-shrink: 0;
}

.icon-box {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.top-menu {
  display: flex;
  align-items: center;
  height: 100%;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.top-menu::-webkit-scrollbar {
  display: none;
}

.menu-item {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 18px;
  cursor: pointer;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.75);
  transition: all 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
  user-select: none;
}

.menu-item:hover,
.menu-item.active {
  background: rgba(0, 0, 0, 0.15);
  color: #fff;
}

.menu-item.active {
  background: rgba(0, 0, 0, 0.2);
  font-weight: 500;
}

.menu-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 10px;
  right: 10px;
  height: 3px;
  background: #FFB74D;
  border-radius: 3px 3px 0 0;
}

.arrow {
  font-size: 10px;
  margin-left: 6px;
  color: rgba(255, 255, 255, 0.5);
}

.sub-menu {
  display: none;
  position: absolute;
  top: 60px;
  left: 0;
  background: #fff;
  border-radius: 0 0 10px 10px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
  min-width: 170px;
  padding: 6px 0;
  z-index: 300;
}

.menu-item:hover .sub-menu,
.sub-menu.show {
  display: block;
}

.sub-menu a {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  color: #444;
  font-size: 13px;
  text-decoration: none;
  transition: background 0.15s;
}

.sub-menu a:hover,
.sub-menu a.sub-active {
  background: #FFF4E5;
  color: #C54400;
}

.sub-menu a.sub-active {
  font-weight: 500;
}

.tag-pending {
  font-size: 11px;
  color: #ccc;
}

.tag-badge {
  font-size: 11px;
  color: #C54400;
  background: #FFF4E5;
  padding: 1px 6px;
  border-radius: 4px;
}

.user-area {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.msg-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  border: none;
  color: #fff;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  position: relative;
}

.msg-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.msg-btn .dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 7px;
  height: 7px;
  background: #FF6B35;
  border-radius: 50%;
  border: 2px solid #C54400;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px 5px 5px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  border: none;
  color: #fff;
  font-size: 14px;
  transition: background 0.2s;
}

.user-btn:hover {
  background: rgba(255, 255, 255, 0.18);
}

.user-avatar {
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  font-weight: 600;
}

.layout-body {
  display: flex;
  margin-top: var(--header-height);
  min-height: calc(100vh - var(--header-height));
}

.sidebar {
  width: var(--sidebar-width);
  background: #fff;
  border-right: 1px solid #e8e0d8;
  padding: 12px 0;
  overflow-y: auto;
  flex-shrink: 0;
  position: fixed;
  top: var(--header-height);
  bottom: 0;
  left: 0;
}

.section-label {
  font-size: 10px;
  color: #bbb;
  padding: 14px 20px 4px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  font-weight: 500;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  cursor: pointer;
  color: #555;
  font-size: 13px;
  border-left: 3px solid transparent;
  transition: all 0.2s;
}

.nav-item:hover {
  background: #FFF8F0;
  color: #C54400;
}

.nav-item.active {
  background: #FFF4E5;
  color: #C54400;
  border-left-color: #C54400;
  font-weight: 500;
}

.nav-item .icon {
  width: 18px;
  margin-right: 8px;
  text-align: center;
  font-size: 14px;
}

.main-content {
  flex: 1;
  margin-left: var(--sidebar-width);
  padding: 20px 24px 24px;
  overflow-y: auto;
  min-height: calc(100vh - var(--header-height));
}

.main-content.no-sidebar {
  margin-left: 0;
}

.page-breadcrumb {
  font-size: 12px;
  color: #b8a090;
  margin-bottom: 12px;
}
</style>
