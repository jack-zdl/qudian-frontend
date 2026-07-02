<template>
  <div class="store-page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">店铺管理</span>
          <el-button type="primary" @click="openDialog('create')">
            <el-icon><Plus /></el-icon>新增店铺
          </el-button>
        </div>
      </template>

      <!-- 搜索 -->
      <div class="search-bar">
        <el-select
          v-model="platformFilter"
          placeholder="平台筛选"
          clearable
          style="width: 150px"
          @change="handleSearch"
        >
          <el-option
            v-for="item in platformOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索店铺名称"
          clearable
          style="width: 260px; margin-left: 12px"
          @input="handleSearch"
        />
      </div>

      <!-- 表格 -->
      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="displayName" label="对外名称" min-width="160" />
        <el-table-column prop="companyName" label="所属公司" min-width="140" />
        <el-table-column label="平台" width="120" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ row.platformLabel || row.platform }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="storeCode" label="店铺号" width="140" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="openDialog('edit', row)">编辑</el-button>
            <el-button
              size="small"
              :type="isActiveStatus(row.status) ? 'danger' : 'success'"
              @click="handleToggleStatus(row)"
            >
              {{ isActiveStatus(row.status) ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '新增店铺' : '编辑店铺'"
      width="550px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="所属公司" prop="companyId">
          <el-select v-model="form.companyId" placeholder="请选择公司" style="width: 100%">
            <el-option
              v-for="item in companyOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="平台" prop="platform">
          <el-select v-model="form.platform" placeholder="请选择平台" style="width: 100%">
            <el-option
              v-for="item in platformOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="店铺名称" prop="storeName">
          <el-input v-model="form.storeName" placeholder="请输入店铺名称" />
        </el-form-item>
        <el-form-item label="对外名称" prop="displayName">
          <el-input v-model="form.displayName" placeholder="对外展示名称，不填将自动生成" />
          <div class="form-tip">不填写时系统自动根据公司和平台生成</div>
        </el-form-item>
        <el-form-item label="店铺号" prop="storeCode">
          <el-input v-model="form.storeCode" placeholder="请输入店铺号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getStores, createStore, updateStore, updateStoreStatus } from '@/api/store'
import { getCompanyOptions } from '@/api/company'
import { PLATFORM_OPTIONS, getPlatformLabel } from '@/constants/platform'
import { buildPageParams, extractPageData, isActiveStatus, statusLabel, statusTagType, toggleStatusValue } from '@/utils/api'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const searchKeyword = ref('')
const platformFilter = ref('')
const dialogVisible = ref(false)
const dialogType = ref('create')
const formRef = ref(null)
const editingId = ref(null)
const companyOptions = ref([])
const platformOptions = PLATFORM_OPTIONS

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0,
})

const form = reactive({
  companyId: '',
  platform: '',
  storeName: '',
  displayName: '',
  storeCode: '',
})

const rules = {
  companyId: [{ required: true, message: '请选择所属公司', trigger: 'change' }],
  platform: [{ required: true, message: '请选择平台', trigger: 'change' }],
  storeName: [{ required: true, message: '请输入店铺名称', trigger: 'blur' }],
  storeCode: [{ required: true, message: '请输入店铺号', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getStores(buildPageParams({
      keyword: searchKeyword.value,
      platform: platformFilter.value,
      page: pagination.current,
      pageSize: pagination.pageSize,
    }))
    const pageData = extractPageData(res)
    tableData.value = pageData.records
    pagination.total = pageData.total
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  fetchData()
}

const loadOptions = async () => {
  try {
    const companyRes = await getCompanyOptions()
    companyOptions.value = companyRes.data || []
  } catch {
    companyOptions.value = []
  }
}

const openDialog = async (type, row) => {
  dialogType.value = type
  dialogVisible.value = true
  if (type === 'create') {
    await loadOptions()
    editingId.value = null
    form.companyId = ''
    form.platform = ''
    form.storeName = ''
    form.displayName = ''
    form.storeCode = ''
  } else if (type === 'edit' && row) {
    await loadOptions()
    editingId.value = row.id
    form.companyId = row.companyId || ''
    form.platform = row.platform || ''
    form.storeName = row.storeName || ''
    form.displayName = row.displayName || ''
    form.storeCode = row.storeCode || ''
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  submitLoading.value = true
  try {
    const payload = {
      companyId: form.companyId,
      platform: form.platform,
      platformLabel: getPlatformLabel(form.platform),
      storeName: form.storeName,
      storeCode: form.storeCode,
      displayName: form.displayName,
    }
    if (dialogType.value === 'create') {
      await createStore(payload)
      ElMessage.success('创建成功')
    } else {
      await updateStore(editingId.value, payload)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch {
    // 错误已在拦截器中处理
  } finally {
    submitLoading.value = false
  }
}

const handleToggleStatus = (row) => {
  const newStatus = toggleStatusValue(row.status)
  const actionText = isActiveStatus(newStatus) ? '启用' : '禁用'

  ElMessageBox.confirm(`确认${actionText}店铺「${row.displayName || row.storeName}」吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await updateStoreStatus(row.id, newStatus)
      ElMessage.success(`${actionText}成功`)
      fetchData()
    } catch {
      // 错误已在拦截器中处理
    }
  }).catch(() => {})
}

onMounted(() => {
  fetchData()
  loadOptions()
})
</script>

<style scoped>
.store-page {
  max-width: 1200px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.search-bar {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
