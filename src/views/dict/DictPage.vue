<template>
  <div class="dict-page">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">数据字典</span>
          <el-button type="primary" @click="openDialog('create')">
            <el-icon><Plus /></el-icon>新增字典项
          </el-button>
        </div>
      </template>

      <el-tabs v-model="activeType" @tab-change="handleTypeChange">
        <el-tab-pane
          v-for="type in dictTypes"
          :key="type.dictType"
          :label="type.dictType"
          :name="type.dictType"
        />
      </el-tabs>

      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="dictLabel" label="显示名称" min-width="160" />
        <el-table-column prop="dictCode" label="字典值" width="150" />
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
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
            <el-button size="small" :type="isActiveStatus(row.status) ? 'danger' : 'success'" @click="handleToggleStatus(row)">
              {{ isActiveStatus(row.status) ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'create' ? '新增字典项' : '编辑字典项'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="字典类型">
          <el-input :model-value="activeType" disabled />
        </el-form-item>
        <el-form-item label="显示名称" prop="dictLabel">
          <el-input v-model="form.dictLabel" placeholder="请输入显示名称" />
        </el-form-item>
        <el-form-item label="字典值" prop="dictCode">
          <el-input v-model="form.dictCode" placeholder="请输入字典值" />
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="999" />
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
import { getDictTypes, getDictItems, createDictItem, updateDictItem, updateDictItemStatus } from '@/api/dict'
import { isActiveStatus, statusLabel, statusTagType, toggleStatusValue } from '@/utils/api'

const loading = ref(false)
const submitLoading = ref(false)
const tableData = ref([])
const dictTypes = ref([])
const activeType = ref('')
const dialogVisible = ref(false)
const dialogType = ref('create')
const formRef = ref(null)
const editingId = ref(null)

const form = reactive({
  dictLabel: '',
  dictCode: '',
  sortOrder: 0,
  remark: '',
})

const rules = {
  dictLabel: [{ required: true, message: '请输入显示名称', trigger: 'blur' }],
  dictCode: [{ required: true, message: '请输入字典值', trigger: 'blur' }],
}

const fetchTypes = async () => {
  try {
    const res = await getDictTypes()
    dictTypes.value = res.data || []
    if (dictTypes.value.length > 0) {
      activeType.value = dictTypes.value[0].dictType
      fetchItems()
    }
  } catch {
    dictTypes.value = []
  }
}

const fetchItems = async () => {
  if (!activeType.value) return
  loading.value = true
  try {
    const res = await getDictItems(activeType.value)
    tableData.value = res.data || []
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

const handleTypeChange = () => {
  fetchItems()
}

const openDialog = (type, row) => {
  dialogType.value = type
  dialogVisible.value = true
  if (type === 'edit' && row) {
    editingId.value = row.id
    form.dictLabel = row.dictLabel || ''
    form.dictCode = row.dictCode || ''
    form.sortOrder = row.sortOrder ?? 0
    form.remark = row.remark || ''
  } else {
    editingId.value = null
    form.dictLabel = ''
    form.dictCode = ''
    form.sortOrder = 0
    form.remark = ''
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try { await formRef.value.validate() } catch { return }
  submitLoading.value = true
  try {
    const payload = {
      dictLabel: form.dictLabel,
      dictCode: form.dictCode,
      sortOrder: form.sortOrder,
      remark: form.remark,
    }
    if (dialogType.value === 'create') {
      await createDictItem(activeType.value, payload)
      ElMessage.success('创建成功')
    } else {
      await updateDictItem(editingId.value, payload)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    fetchItems()
  } catch { /* 已处理 */ } finally { submitLoading.value = false }
}

const handleToggleStatus = (row) => {
  const newStatus = toggleStatusValue(row.status)
  const actionText = isActiveStatus(newStatus) ? '启用' : '禁用'
  ElMessageBox.confirm(`确认${actionText}字典项「${row.dictLabel}」吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    try {
      await updateDictItemStatus(row.id, newStatus)
      ElMessage.success(`${actionText}成功`)
      fetchItems()
    } catch { /* 已处理 */ }
  }).catch(() => {})
}

onMounted(() => { fetchTypes() })
</script>

<style scoped>
.dict-page { max-width: 1200px; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.card-title { font-size: 16px; font-weight: 600; color: #333; }
</style>
