<template>
  <div class="h5-page">
    <van-nav-bar title="选择公司" left-text="返回" @click-left="$router.back()" />

    <div class="h5-content">
      <van-search v-model="keyword" placeholder="搜索公司名称" @input="handleSearch" />

      <div v-if="loading" class="loading-wrapper">
        <van-loading />
      </div>

      <van-radio-group v-else v-model="selectedId" @change="handleSelect">
        <van-cell-group>
          <van-cell
            v-for="item in filteredList"
            :key="item.id"
            :title="item.companyName"
            :label="item.companyCode"
            clickable
            :disabled="!isActiveStatus(item.status)"
            @click="selectedId = item.id; handleSelect(item.id)"
          >
            <template #right-icon>
              <van-radio :name="item.id" :disabled="!isActiveStatus(item.status)" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>

      <div v-if="!loading && filteredList.length === 0" class="empty-state">
        <van-empty description="暂无公司数据" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCompanies } from '@/api/company'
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
    (item) => item.companyName?.toLowerCase().includes(kw) || item.companyCode?.toLowerCase().includes(kw)
  )
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getCompanies(buildPageParams({ page: 1, pageSize: 200 }))
    list.value = extractPageData(res).records
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // computed handles filtering
}

const handleSelect = (id) => {
  const selected = list.value.find((item) => item.id === id)
  if (selected) {
    // 返回选中结果 - 通过 URL 参数或路由传值
    showToast(`已选择: ${selected.companyName}`)
    // 可触发事件通知父页面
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

.empty-state {
  padding-top: 40px;
}
</style>
