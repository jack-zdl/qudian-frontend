<template>
  <div class="h5-page">
    <van-nav-bar title="选择店铺" left-text="返回" @click-left="$router.back()" />

    <div class="h5-content">
      <van-search v-model="keyword" placeholder="搜索店铺名称" @input="handleSearch" />

      <div v-if="loading" class="loading-wrapper">
        <van-loading />
      </div>

      <!-- 按公司分组 -->
      <template v-else-if="groupedList.length > 0">
        <div v-for="(group, idx) in groupedList" :key="idx">
          <van-cell-group :title="group.companyName">
            <van-cell
              v-for="item in group.items"
              :key="item.id"
              clickable
              :disabled="!isActiveStatus(item.status)"
              @click="toggleSelect(item)"
            >
              <template #title>
                <span>{{ item.displayName || item.storeName }}</span>
              </template>
              <template #label>
                <span class="store-label">{{ item.platformLabel || item.platform }}</span>
                <span class="store-code">{{ item.storeCode }}</span>
              </template>
              <template #right-icon>
                <van-checkbox
                  :name="item.id"
                  :model-value="selectedIds.includes(item.id)"
                  :disabled="!isActiveStatus(item.status)"
                />
              </template>
            </van-cell>
          </van-cell-group>
        </div>
      </template>

      <div v-else class="empty-state">
        <van-empty description="暂无店铺数据" />
      </div>

      <div v-if="selectedIds.length > 0" class="bottom-bar">
        <van-button round block type="primary" @click="handleConfirm">
          确认选择 ({{ selectedIds.length }})
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getStores } from '@/api/store'
import { buildPageParams, extractPageData, isActiveStatus } from '@/utils/api'
import { showToast } from 'vant'

const keyword = ref('')
const list = ref([])
const loading = ref(false)
const selectedIds = ref([])

const filteredList = computed(() => {
  if (!keyword.value) return list.value
  const kw = keyword.value.toLowerCase()
  return list.value.filter(
    (item) =>
      (item.displayName || item.storeName)?.toLowerCase().includes(kw) ||
      item.storeCode?.toLowerCase().includes(kw)
  )
})

const groupedList = computed(() => {
  const map = {}
  filteredList.value.forEach((item) => {
    const key = item.companyName || '未分组'
    if (!map[key]) map[key] = { companyName: key, items: [] }
    map[key].items.push(item)
  })
  return Object.values(map)
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getStores(buildPageParams({ page: 1, pageSize: 200 }))
    list.value = extractPageData(res).records
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {}

const toggleSelect = (item) => {
  const idx = selectedIds.value.indexOf(item.id)
  if (idx >= 0) {
    selectedIds.value.splice(idx, 1)
  } else {
    selectedIds.value.push(item.id)
  }
}

const handleConfirm = () => {
  const selected = list.value.filter((item) => selectedIds.value.includes(item.id))
  showToast(`已选择 ${selected.length} 个店铺`)
  // 返回选中的店铺列表
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.h5-page {
  min-height: 100vh;
  background: #f7f8fa;
}

.h5-content {
  padding-bottom: 80px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.store-label {
  display: inline-block;
  background: #ecf5ff;
  color: #409eff;
  padding: 0 6px;
  border-radius: 3px;
  font-size: 12px;
  margin-right: 8px;
}

.store-code {
  color: #999;
  font-size: 12px;
}

.empty-state {
  padding-top: 40px;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: #fff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}
</style>
