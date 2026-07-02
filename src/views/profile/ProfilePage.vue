<template>
  <div class="profile-page">
    <el-row :gutter="24">
      <!-- 个人信息卡片 -->
      <el-col :span="8">
        <el-card shadow="never">
          <div class="profile-header">
            <el-avatar :size="72" class="profile-avatar">
              {{ authStore.displayName?.charAt(0)?.toUpperCase() || 'U' }}
            </el-avatar>
            <h3 class="profile-name">{{ authStore.displayName }}</h3>
            <p class="profile-role">{{ userInfo.role === 'admin' ? '管理员' : '普通用户' }}</p>
          </div>
          <el-divider />
          <div class="profile-info">
            <div class="info-item">
              <span class="info-label">用户名</span>
              <span class="info-value">{{ userInfo.username }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">部门</span>
              <span class="info-value">{{ userInfo.department || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">手机号</span>
              <span class="info-value">{{ userInfo.phone || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">邮箱</span>
              <span class="info-value">{{ userInfo.email || '-' }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 账户信息 -->
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <span class="section-title">账户信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户名">{{ userInfo.username }}</el-descriptions-item>
            <el-descriptions-item label="显示名">{{ userInfo.displayName || userInfo.username }}</el-descriptions-item>
            <el-descriptions-item label="角色">{{ userInfo.role === 'admin' ? '管理员' : '普通用户' }}</el-descriptions-item>
            <el-descriptions-item label="部门">{{ userInfo.department || '-' }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ userInfo.phone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ userInfo.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatTime(userInfo.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="最后登录">{{ formatTime(userInfo.lastLoginAt) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const userInfo = computed(() => authStore.userInfo)

const formatTime = (time) => {
  if (!time) return '-'
  const d = new Date(time)
  if (isNaN(d.getTime())) return time
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
</script>

<style scoped>
.profile-page { max-width: 1200px; }

.profile-header {
  text-align: center;
  padding: 16px 0;
}

.profile-avatar {
  background: linear-gradient(135deg, var(--gradient-start), var(--gradient-end));
  color: #fff;
  font-weight: 700;
  font-size: 28px;
  margin-bottom: 12px;
}

.profile-name {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.profile-role {
  font-size: 13px;
  color: #999;
}

.profile-info {
  padding: 0 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  color: #888;
}

.info-value {
  color: #333;
  font-weight: 500;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}
</style>
