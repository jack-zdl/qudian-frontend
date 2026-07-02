<template>
  <div class="h5-page">
    <van-nav-bar title="选择仓库" left-text="返回" @click-left="$router.back()" />

    <div class="h5-content">
      <van-search v-model="keyword" placeholder="搜索仓库名称" @input="handleSearch" />

      <div v-if="loading" class="loading-wrapper">
        <van-loading />
      </div>

      <van-radio-group v-else v-model="selectedId" @change="handleSelect">
        <van-cell-group>
          <van-cell
            v-for="item in filteredList"
            :key="item.id"
            clickable
            :disabled="!isActiveStatus(item.status)"
            @click="selectedId = item.id; handleSelect(item.id)"
          >
            <template #title>
              <span>{{ item.warehouseName }}</span>
            </template>
            <template #label>
              <span class="company-badge">{{ item.companyName }}</span>
              <span class="warehouse-code">{{ item.warehouseCode }}</span>
            </template>
            <template #right-icon>
              <van-radio :name="item.id" :disabled="!isActiveStatus(item.status)" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>

      <div v-if="!loading && filteredList.length === 0" class="empty-state">
        <van-empty description="暂无仓库数据" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getWarehouses } from '@/api/warehouse'
import { buildPageParams, extractPageData, isActiveStatus } from '@/utils/api'
import { showToast } from 'vant'

const keyword = ref('')
const list = ref([])
const loading = ref(false)
const selectedId = ref('')

const filteredList = computed(() => {
  if (!keyword.value) return list.value
  const kw = keyword.value.toLowerCase()
  return list.value.filter(
    (item) =>
      item.warehouseName?.toLowerCase().includes(kw) ||
      item.warehouseCode?.toLowerCase().includes(kw) ||
      item.companyName?.toLowerCase().includes(kw)
  )
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getWarehouses(buildPageParams({ page: 1, pageSize: 200 }))
    list.value = extractPageData(res).records
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {}

const handleSelect = (id) => {
  const selected = list.value.find((item) => item.id === id)
  if (selected) {
    showToast(`已选择: ${selected.warehouseName}`)
  }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.h5-page {
  min-height: 100vh;
  background: #f7f8fa;
}

.h5-content {
  padding-bottom: 20px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.company-badge {
  display: inline-block;
  background: #fff5e6;
  color: #ff6b35;
  padding: 0 6px;
  border-radius: 3px;
  font-size: 12px;
  margin-right: 8px;
}

.warehouse-code {
  color: #999;
  font-size: 12px;
}

.empty-state {
  padding-top: 40px;
}
</style>
