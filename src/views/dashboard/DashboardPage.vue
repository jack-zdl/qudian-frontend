<template>
  <div class="dashboard">
    <h2 class="page-title">系统概览</h2>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="4" v-for="stat in stats" :key="stat.key">
        <el-card class="stat-card" shadow="hover" @click="stat.path && $router.push(stat.path)">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-icon" :style="{ color: stat.color }">
            <el-icon :size="32"><component :is="stat.icon" /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷入口 -->
    <el-card class="section-card" shadow="never">
      <template #header>
        <span class="section-title">快捷入口</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="4" v-for="item in quickEntries" :key="item.label">
          <div class="quick-entry" @click="$router.push(item.path)">
            <div class="quick-icon" :style="{ background: item.bgColor }">
              <el-icon :size="28" color="#fff"><component :is="item.icon" /></el-icon>
            </div>
            <div class="quick-label">{{ item.label }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 数据关系说明 -->
    <el-card class="section-card" shadow="never">
      <template #header>
        <span class="section-title">数据关系说明</span>
      </template>
      <div class="relation-desc">
        <p>本系统管理企业核心主数据，各实体间关系如下：</p>
        <ul class="relation-list">
          <li><strong>公司</strong> —— 顶层实体，一个公司可拥有多个店铺、仓库、银行账户和供应商</li>
          <li><strong>店铺</strong> —— 归属于某一公司，对外展示统一名称，按平台区分（如淘宝、京东、拼多多等）</li>
          <li><strong>仓库</strong> —— 归属于某一公司，用于商品存储管理</li>
          <li><strong>银行账户</strong> —— 归属于某一公司，记录账号信息（脱敏展示）</li>
          <li><strong>供应商</strong> —— 与公司合作关系，提供商品或服务</li>
        </ul>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getStats } from '@/api/dashboard'
import {
  OfficeBuilding, Shop, HomeFilled, CreditCard, Van,
  Document, Memo, UserFilled, Cellphone
} from '@element-plus/icons-vue'

const stats = ref([
  { key: 'companyCount', label: '公司', value: '-', icon: OfficeBuilding, color: '#FF6B35', path: '/company' },
  { key: 'storeCount', label: '店铺', value: '-', icon: Shop, color: '#409EFF', path: '/store' },
  { key: 'warehouseCount', label: '仓库', value: '-', icon: HomeFilled, color: '#67C23A', path: '/warehouse' },
  { key: 'bankAccountCount', label: '银行账户', value: '-', icon: CreditCard, color: '#E6A23C', path: '/bank' },
  { key: 'supplierCount', label: '供应商', value: '-', icon: Van, color: '#9B59B6', path: '/supplier' },
])

const quickEntries = [
  { label: '公司管理', icon: OfficeBuilding, bgColor: 'linear-gradient(135deg, #FF6B35, #FF8C42)', path: '/company' },
  { label: '店铺管理', icon: Shop, bgColor: 'linear-gradient(135deg, #409EFF, #66B1FF)', path: '/store' },
  { label: '仓库管理', icon: HomeFilled, bgColor: 'linear-gradient(135deg, #67C23A, #85CE61)', path: '/warehouse' },
  { label: '银行账户', icon: CreditCard, bgColor: 'linear-gradient(135deg, #E6A23C, #EBB563)', path: '/bank' },
  { label: '供应商管理', icon: Van, bgColor: 'linear-gradient(135deg, #9B59B6, #AF7AC5)', path: '/supplier' },
]

onMounted(async () => {
  try {
    const res = await getStats()
    if (res.data) {
      stats.value.forEach((stat) => {
        if (res.data[stat.key] !== undefined) {
          stat.value = res.data[stat.key]
        }
      })
    }
  } catch {
    // 默认显示"-"
  }
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  position: relative;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #888;
}

.stat-icon {
  position: absolute;
  right: 16px;
  top: 16px;
  opacity: 0.6;
}

.section-card {
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.quick-entry {
  text-align: center;
  cursor: pointer;
  padding: 12px 0;
  border-radius: 8px;
  transition: background 0.2s;
}

.quick-entry:hover {
  background: #f5f5f5;
}

.quick-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px;
}

.quick-label {
  font-size: 13px;
  color: #555;
  font-weight: 500;
}

.relation-desc {
  font-size: 14px;
  color: #555;
  line-height: 1.8;
}

.relation-desc p {
  margin-bottom: 8px;
}

.relation-list li {
  margin-bottom: 4px;
}

.relation-list li strong {
  color: #FF6B35;
}
</style>
