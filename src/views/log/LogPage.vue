<template>
  <div class="log-page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">操作日志</span>
        </div>
      </template>

      <!-- 筛选条件 -->
      <div class="filter-bar">
        <el-select v-model="filters.module" placeholder="操作模块" clearable style="width: 140px" @change="handleFilter">
          <el-option label="公司管理" value="COMPANY" />
          <el-option label="店铺管理" value="STORE" />
          <el-option label="仓库管理" value="WAREHOUSE" />
          <el-option label="银行账户" value="BANK" />
          <el-option label="供应商管理" value="SUPPLIER" />
          <el-option label="数据字典" value="DICT" />
          <el-option label="用户管理" value="USER" />
          <el-option label="系统设置" value="SYSTEM" />
        </el-select>
        <el-input v-model="filters.operator" placeholder="操作人" clearable style="width: 160px; margin-left: 12px" @input="handleFilter" />
        <el-date-picker
          v-model="filters.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="margin-left: 12px"
          @change="handleFilter"
        />
      </div>

      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="序号" width="80" align="center" />
        <el-table-column prop="module" label="操作模块" width="140">
          <template #default="{ row }">
            <el-tag size="small">{{ row.moduleName || row.module }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operationType" label="操作类型" width="120" />
        <el-table-column prop="content" label="操作内容" min-width="260" show-overflow-tooltip />
        <el-table-column prop="operator" label="操作人" width="120" />
        <el-table-column prop="ipAddress" label="IP地址" width="140" />
        <el-table-column label="操作时间" width="170">
          <template #default="{ row }">
            {{ formatTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="showDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          layout="total, prev, pager, next"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" title="日志详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日志ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ detailData.moduleName || detailData.module }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">{{ detailData.operationType }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ detailData.operator }}</el-descriptions-item>
        <el-descriptions-item label="操作时间">{{ formatTime(detailData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="IP地址">{{ detailData.ipAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请求方法">{{ detailData.requestMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="结果信息">{{ detailData.resultMsg || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作内容" :span="2">
          {{ detailData.content }}
        </el-descriptions-item>
        <el-descriptions-item label="变更前" :span="2">
          <pre class="json-view">{{ formatJson(detailData.changeBefore) }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="变更后" :span="2">
          <pre class="json-view">{{ formatJson(detailData.changeAfter) }}</pre>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getLogs, getLogDetail } from '@/api/log'
import { buildPageParams, extractPageData } from '@/utils/api'

const loading = ref(false)
const tableData = ref([])
const detailVisible = ref(false)
const detailData = ref({})

const filters = reactive({
  module: '',
  operator: '',
  dateRange: null,
})

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0,
})

const formatTime = (time) => {
  if (!time) return '-'
  const d = new Date(time)
  if (isNaN(d.getTime())) return time
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const formatJson = (data) => {
  if (!data) return '-'
  if (typeof data === 'object') {
    try {
      return JSON.stringify(data, null, 2)
    } catch { return String(data) }
  }
  return String(data)
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = buildPageParams({
      page: pagination.current,
      pageSize: pagination.pageSize,
    })
    if (filters.module) params.module = filters.module
    if (filters.operator) params.operator = filters.operator
    if (filters.dateRange) {
      const fmt = (d) => {
        const pad = (n) => String(n).padStart(2, '0')
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      }
      params.startDate = fmt(filters.dateRange[0])
      params.endDate = fmt(filters.dateRange[1])
    }
    const res = await getLogs(params)
    const pageData = extractPageData(res)
    tableData.value = pageData.records
    pagination.total = pageData.total
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  pagination.current = 1
  fetchData()
}

const showDetail = async (row) => {
  try {
    const res = await getLogDetail(row.id)
    detailData.value = res.data || row
    detailVisible.value = true
  } catch {
    detailData.value = row
    detailVisible.value = true
  }
}

onMounted(() => { fetchData() })
</script>

<style scoped>
.log-page { max-width: 1200px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.card-title { font-size: 16px; font-weight: 600; color: #333; }
.filter-bar { margin-bottom: 16px; display: flex; align-items: center; flex-wrap: wrap; gap: 0; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
.json-view {
  background: #f5f5f5;
  padding: 8px;
  border-radius: 4px;
  font-size: 12px;
  max-height: 200px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
