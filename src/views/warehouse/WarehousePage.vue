<template>
  <div class="warehouse-page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">仓库管理</span>
          <el-button type="primary" @click="openDialog('create')">
            <el-icon><Plus /></el-icon>新增仓库
          </el-button>
        </div>
      </template>

      <!-- 搜索 -->
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索仓库名称/编码"
          clearable
          style="width: 260px"
          @input="handleSearch"
        />
      </div>

      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="warehouseName" label="仓库名称" min-width="150" />
        <el-table-column prop="warehouseCode" label="仓库编码" width="140" />
        <el-table-column prop="companyName" label="所属公司" min-width="140" />
        <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="contactPerson" label="联系人" width="110" />
        <el-table-column prop="contactPhone" label="联系电话" width="130" />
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

    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '新增仓库' : '编辑仓库'"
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
        <el-form-item label="仓库名称" prop="warehouseName">
          <el-input v-model="form.warehouseName" placeholder="请输入仓库名称" />
        </el-form-item>
        <el-form-item label="仓库编码" prop="warehouseCode">
          <el-input v-model="form.warehouseCode" placeholder="请输入仓库编码" />
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" type="textarea" :rows="2" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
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
import { getWarehouses, createWarehouse, updateWarehouse, updateWarehouseStatus } from '@/api/warehouse'
import { getCompanyOptions } from '@/api/company'
import { buildPageParams, extractPageData, isActiveStatus, statusLabel, statusTagType, toggleStatusValue } from '@/utils/api'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const searchKeyword = ref('')
const dialogVisible = ref(false)
const dialogType = ref('create')
const formRef = ref(null)
const editingId = ref(null)
const companyOptions = ref([])

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0,
})

const form = reactive({
  companyId: '',
  warehouseName: '',
  warehouseCode: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  remark: '',
})

const rules = {
  companyId: [{ required: true, message: '请选择所属公司', trigger: 'change' }],
  warehouseName: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
  warehouseCode: [{ required: true, message: '请输入仓库编码', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getWarehouses(buildPageParams({
      keyword: searchKeyword.value,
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

const loadCompanyOptions = async () => {
  try {
    const res = await getCompanyOptions()
    companyOptions.value = res.data || []
  } catch {
    companyOptions.value = []
  }
}

const openDialog = async (type, row) => {
  dialogType.value = type
  dialogVisible.value = true
  await loadCompanyOptions()
  if (type === 'edit' && row) {
    editingId.value = row.id
    form.companyId = row.companyId || ''
    form.warehouseName = row.warehouseName || ''
    form.warehouseCode = row.warehouseCode || ''
    form.contactPerson = row.contactPerson || ''
    form.contactPhone = row.contactPhone || ''
    form.address = row.address || ''
    form.remark = row.remark || ''
  } else {
    editingId.value = null
    form.companyId = ''
    form.warehouseName = ''
    form.warehouseCode = ''
    form.contactPerson = ''
    form.contactPhone = ''
    form.address = ''
    form.remark = ''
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
    if (dialogType.value === 'create') {
      await createWarehouse({ ...form })
      ElMessage.success('创建成功')
    } else {
      await updateWarehouse(editingId.value, { ...form })
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch {
    // 已处理
  } finally {
    submitLoading.value = false
  }
}

const handleToggleStatus = (row) => {
  const newStatus = toggleStatusValue(row.status)
  const actionText = isActiveStatus(newStatus) ? '启用' : '禁用'
  ElMessageBox.confirm(`确认${actionText}仓库「${row.warehouseName}」吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await updateWarehouseStatus(row.id, newStatus)
      ElMessage.success(`${actionText}成功`)
      fetchData()
    } catch { /* 已处理 */ }
  }).catch(() => {})
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.warehouse-page { max-width: 1200px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.card-title { font-size: 16px; font-weight: 600; color: #333; }
.search-bar { margin-bottom: 16px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
