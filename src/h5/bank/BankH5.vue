<template>
  <div class="h5-page">
    <van-nav-bar title="选择银行账户" left-text="返回" @click-left="$router.back()" />

    <div class="h5-content">
      <div v-if="loading" class="loading-wrapper">
        <van-loading />
      </div>

      <van-radio-group v-else v-model="selectedId" @change="handleSelect">
        <div v-for="(group, idx) in groupedList" :key="idx">
          <van-cell-group :title="group.companyName">
            <van-cell
              v-for="item in group.items"
              :key="item.id"
              clickable
              :disabled="!isActiveStatus(item.status)"
              @click="selectedId = item.id; handleSelect(item.id)"
            >
              <template #title>
                <span>{{ item.accountName || item.branchName || item.bankName }}</span>
              </template>
              <template #label>
                <span>{{ item.bankName }}</span>
                <span class="account-masked">{{ maskAccount(item.accountNumberSuffix) }}</span>
              </template>
              <template #right-icon>
                <van-radio :name="item.id" :disabled="!isActiveStatus(item.status)" />
              </template>
            </van-cell>
          </van-cell-group>
        </div>
      </van-radio-group>

      <div v-if="!loading && list.length === 0" class="empty-state">
        <van-empty description="暂无银行账户数据" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getBankAccounts } from '@/api/bank'
import { buildPageParams, extractPageData, isActiveStatus } from '@/utils/api'
import { showToast } from 'vant'

const list = ref([])
const loading = ref(false)
const selectedId = ref('')

const maskAccount = (account) => {
  if (!account) return ''
  if (account.length <= 4) return `****`
  return `****${account.slice(-4)}`
}

const groupedList = computed(() => {
  const map = {}
  list.value.forEach((item) => {
    const key = item.companyName || '未分组'
    if (!map[key]) map[key] = { companyName: key, items: [] }
    map[key].items.push(item)
  })
  return Object.values(map)
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getBankAccounts(buildPageParams({ page: 1, pageSize: 200 }))
    list.value = extractPageData(res).records
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

const handleSelect = (id) => {
  const selected = list.value.find((item) => item.id === id)
  if (selected) {
    showToast(`已选择: ${selected.accountName || selected.branchName || selected.bankName}`)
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

.account-masked {
  display: inline-block;
  color: #999;
  font-size: 12px;
  margin-left: 8px;
  font-family: monospace;
}

.empty-state {
  padding-top: 40px;
}
</style>
