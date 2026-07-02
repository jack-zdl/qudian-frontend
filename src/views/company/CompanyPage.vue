<template>
  <div class="company-page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">公司管理</span>
          <el-button type="primary" @click="openDialog('create')">
            <el-icon><Plus /></el-icon>新增公司
          </el-button>
        </div>
      </template>

      <!-- 搜索 -->
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索公司名称"
          clearable
          style="width: 260px"
          @input="handleSearch"
        />
      </div>

      <!-- 表格 -->
      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="companyName" label="公司名称" min-width="180" />
        <el-table-column prop="companyCode" label="公司编码" width="140" />
        <el-table-column label="关联店铺" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.storeCount ?? 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="关联仓库" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.warehouseCount ?? 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="关联银行账户" width="120" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.bankAccountCount ?? 0 }}</el-tag>
          </template>
        </el-table-column>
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
      :title="dialogType === 'create' ? '新增公司' : '编辑公司'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="公司名称" prop="companyName">
          <el-input v-model="form.companyName" placeholder="请输入公司名称" />
        </el-form-item>
        <el-form-item label="公司编码" prop="companyCode">
          <el-input v-model="form.companyCode" placeholder="请输入公司编码" />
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
import { getCompanies, createCompany, updateCompany, updateCompanyStatus } from '@/api/company'
import { buildPageParams, extractPageData, isActiveStatus, statusLabel, statusTagType, toggleStatusValue } from '@/utils/api'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const searchKeyword = ref('')
const dialogVisible = ref(false)
const dialogType = ref('create')
const formRef = ref(null)
const editingId = ref(null)

const pagination = reactive({
  current: 1,
  pageSize: 20,
  total: 0,
})

const form = reactive({
  companyName: '',
  companyCode: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  remark: '',
})

const rules = {
  companyName: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
  companyCode: [{ required: true, message: '请输入公司编码', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getCompanies(buildPageParams({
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

const openDialog = (type, row) => {
  dialogType.value = type
  dialogVisible.value = true
  if (type === 'edit' && row) {
    editingId.value = row.id
    form.companyName = row.companyName || ''
    form.companyCode = row.companyCode || ''
    form.contactPerson = row.contactPerson || ''
    form.contactPhone = row.contactPhone || ''
    form.address = row.address || ''
    form.remark = row.remark || ''
  } else {
    editingId.value = null
    form.companyName = ''
    form.companyCode = ''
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
      await createCompany({ ...form })
      ElMessage.success('创建成功')
    } else {
      await updateCompany(editingId.value, { ...form })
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

  ElMessageBox.confirm(`确认${actionText}公司「${row.companyName}」吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await updateCompanyStatus(row.id, newStatus)
      ElMessage.success(`${actionText}成功`)
      fetchData()
    } catch {
      // 错误已在拦截器中处理
    }
  }).catch(() => {})
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.company-page {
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
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
