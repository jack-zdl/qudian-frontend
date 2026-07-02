<template>
  <div class="bank-page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">银行账户管理</span>
          <el-button type="primary" @click="openDialog('create')">
            <el-icon><Plus /></el-icon>新增账户
          </el-button>
        </div>
      </template>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索支行名称"
          clearable
          style="width: 260px"
          @input="handleSearch"
        />
      </div>

      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="accountName" label="账户名称" min-width="140" />
        <el-table-column prop="bankName" label="开户行" min-width="160" />
        <el-table-column prop="branchName" label="支行名称" min-width="180" />
        <el-table-column prop="companyName" label="所属公司" min-width="140" />
        <el-table-column label="账号" width="180">
          <template #default="{ row }">
            <span v-if="row.showFullAccount">{{ row.accountNumber || row.accountNumberSuffix }}</span>
            <span v-else>{{ maskAccount(row.accountNumberSuffix) }}</span>
            <el-button
              link
              type="primary"
              size="small"
              style="margin-left: 8px"
              @click="handleViewAccount(row)"
            >
              {{ row.showFullAccount ? '隐藏' : '查看' }}
            </el-button>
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
      :title="dialogType === 'create' ? '新增银行账户' : '编辑银行账户'"
      width="550px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="所属公司" prop="companyId">
          <el-select v-model="form.companyId" placeholder="请选择公司" style="width: 100%">
            <el-option v-for="item in companyOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="开户行" prop="bankName">
          <el-input v-model="form.bankName" placeholder="请输入开户行名称" />
        </el-form-item>
        <el-form-item label="支行名称" prop="branchName">
          <el-input v-model="form.branchName" placeholder="请输入支行名称" />
        </el-form-item>
        <el-form-item label="账户名称" prop="accountName" required>
          <el-input v-model="form.accountName" placeholder="请输入账户名称" />
        </el-form-item>
        <el-form-item label="账号" prop="accountNumber" required>
          <el-input v-model="form.accountNumber" placeholder="请输入银行账号" />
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
import { getBankAccounts, getBankAccount, createBankAccount, updateBankAccount, updateBankAccountStatus } from '@/api/bank'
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
  bankName: '',
  branchName: '',
  accountNumber: '',
  accountName: '',
  remark: '',
})

const rules = {
  companyId: [{ required: true, message: '请选择所属公司', trigger: 'change' }],
  bankName: [{ required: true, message: '请输入开户行名称', trigger: 'blur' }],
  accountName: [{ required: true, message: '请输入账户名称', trigger: 'blur' }],
  accountNumber: [{ required: true, message: '请输入银行账号', trigger: 'blur' }],
}

const maskAccount = (account) => {
  if (!account) return ''
  if (account.length <= 4) return `****`
  return `****${account.slice(-4)}`
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getBankAccounts(buildPageParams({
      keyword: searchKeyword.value,
      page: pagination.current,
      pageSize: pagination.pageSize,
    }))
    const pageData = extractPageData(res)
    tableData.value = pageData.records.map((item) => ({ ...item, showFullAccount: false }))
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
    form.bankName = row.bankName || ''
    form.branchName = row.branchName || ''
    form.accountName = row.accountName || ''
    form.remark = row.remark || ''
    try {
      const res = await getBankAccount(row.id)
      form.accountNumber = res.data?.accountNumber || ''
    } catch {
      form.accountNumber = ''
    }
  } else {
    editingId.value = null
    form.companyId = ''
    form.bankName = ''
    form.branchName = ''
    form.accountNumber = ''
    form.accountName = ''
    form.remark = ''
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch { return }
  submitLoading.value = true
  try {
    const payload = {
      accountName: form.accountName,
      branchName: form.branchName,
      accountNumber: form.accountNumber,
      bankName: form.bankName,
    }
    if (dialogType.value === 'create') {
      payload.companyId = form.companyId
      await createBankAccount(payload)
      ElMessage.success('创建成功')
    } else {
      await updateBankAccount(editingId.value, payload)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch { /* 已处理 */ } finally {
    submitLoading.value = false
  }
}

const handleViewAccount = async (row) => {
  if (row.showFullAccount) {
    row.showFullAccount = false
    return
  }
  if (!row.accountNumber) {
    try {
      const res = await getBankAccount(row.id)
      row.accountNumber = res.data?.accountNumber || row.accountNumberSuffix
    } catch {
      row.accountNumber = row.accountNumberSuffix
    }
  }
  row.showFullAccount = true
}

const handleToggleStatus = (row) => {
  const newStatus = toggleStatusValue(row.status)
  const actionText = isActiveStatus(newStatus) ? '启用' : '禁用'
  ElMessageBox.confirm(`确认${actionText}账户「${row.accountName || row.branchName || row.bankName}」吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await updateBankAccountStatus(row.id, newStatus)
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
.bank-page { max-width: 1200px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.card-title { font-size: 16px; font-weight: 600; color: #333; }
.search-bar { margin-bottom: 16px; }
.pagination { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
