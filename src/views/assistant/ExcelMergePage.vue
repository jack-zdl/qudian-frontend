<template>
  <div class="excel-merge-page">
    <!-- 操作卡片 -->
    <div class="card">
      <div class="card-title">
        <span class="card-icon">📑</span>
        <span>Excel 财务合并</span>
      </div>
      <div class="card-desc">
        上传多个格式相同的 Excel 文件，自动取每个文件的 Sheet1 和 Sheet2 合并为一个 Sheet，并上传至 OSS
      </div>

      <!-- 文件上传区域 -->
      <div
        class="drop-zone"
        :class="{ 'drop-active': dragging }"
        @dragenter.prevent="dragging = true"
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="handleDrop"
      >
        <div class="drop-icon">📂</div>
        <div class="drop-text">
          <label class="upload-link">
            点击选择文件
            <input
              ref="fileInputRef"
              type="file"
              multiple
              accept=".xlsx,.xls"
              style="display: none"
              @change="handleFileSelect"
            />
          </label>
          <span> 或拖拽 Excel 文件到此处</span>
        </div>
        <div class="drop-hint">支持 .xlsx / .xls，多个文件将合并为一个 Sheet</div>
      </div>

      <!-- 已选文件列表 -->
      <div v-if="selectedFiles.length > 0" class="file-list">
        <div class="file-list-title">
          已选择 {{ selectedFiles.length }} 个文件
          <button class="clear-btn" @click="clearFiles">清空</button>
        </div>
        <div
          v-for="(file, idx) in selectedFiles"
          :key="idx"
          class="file-item"
        >
          <span class="file-icon">📄</span>
          <span class="file-name">{{ file.name }}</span>
          <span class="file-size">{{ formatSize(file.size) }}</span>
          <button class="remove-btn" @click="removeFile(idx)">✕</button>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div v-if="selectedFiles.length >= 1" class="actions">
        <button
          class="btn-primary"
          :disabled="loading"
          @click="doMerge"
        >
          <span v-if="loading" class="loading-icon">⏳</span>
          <span v-else>🔗</span>
          <span>{{ loading ? '合并中...' : '合并并上传至 OSS' }}</span>
        </button>
      </div>
    </div>

    <!-- 合并结果 -->
    <div v-if="result" class="card result-card">
      <div class="card-title">
        <span class="card-icon">✅</span>
        <span>合并完成</span>
      </div>
      <div class="result-stats">
        <div class="stat-item">
          <span class="stat-value">{{ result.sheets_count }}</span>
          <span class="stat-label">输出 Sheet 数</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ result.total_rows }}</span>
          <span class="stat-label">数据行数</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ result.filename }}</span>
          <span class="stat-label">文件名</span>
        </div>
      </div>
      <div class="result-url">
        <span class="url-label">OSS 下载链接：</span>
        <a :href="result.url" target="_blank" class="url-value">{{ result.url }}</a>
        <button class="copy-btn" @click="copyUrl">复制</button>
      </div>
    </div>

    <!-- 合并历史 -->
    <div v-if="history.length > 0" class="card history-card">
      <div class="card-title">
        <span class="card-icon">📋</span>
        <span>合并历史</span>
      </div>
      <div class="history-list">
        <div
          v-for="(item, idx) in history"
          :key="idx"
          class="history-item"
        >
          <div class="history-info">
            <span class="history-time">{{ item.time }}</span>
            <span class="history-files">{{ item.fileCount }} 个文件</span>
            <span class="history-rows">{{ item.totalRows }} 行</span>
          </div>
          <a :href="item.url" target="_blank" class="history-link">下载</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { mergeExcelFiles } from '@/api/excelMerge'
import { ElMessage } from 'element-plus'

const fileInputRef = ref(null)
const dragging = ref(false)
const selectedFiles = ref([])
const loading = ref(false)
const result = ref(null)
const history = ref([])

function handleDrop(e) {
  dragging.value = false
  const files = Array.from(e.dataTransfer.files).filter(
    (f) => f.name.endsWith('.xlsx') || f.name.endsWith('.xls')
  )
  if (files.length === 0) {
    ElMessage.warning('仅支持 .xlsx / .xls 文件')
    return
  }
  addFiles(files)
}

function handleFileSelect(e) {
  const files = Array.from(e.target.files)
  addFiles(files)
  e.target.value = ''
}

function addFiles(files) {
  files.forEach((f) => {
    if (!selectedFiles.value.find((s) => s.name === f.name && s.size === f.size)) {
      selectedFiles.value.push(f)
    }
  })
}

function removeFile(idx) {
  selectedFiles.value.splice(idx, 1)
}

function clearFiles() {
  selectedFiles.value = []
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

async function doMerge() {
  if (selectedFiles.value.length === 0) return
  loading.value = true
  result.value = null
  try {
    const res = await mergeExcelFiles(selectedFiles.value)
    if (res.code === 0 || res.code === 200) {
      const data = res.data
      result.value = data
      history.value.unshift({
        time: new Date().toLocaleString(),
        fileCount: selectedFiles.value.length,
        totalRows: data.total_rows,
        url: data.url,
      })
      ElMessage.success(`合并成功，共 ${data.total_rows} 行数据`)
    } else {
      ElMessage.error(res.message || '合并失败')
    }
  } catch (e) {
    ElMessage.error('请求失败，请检查 Excel 合并服务是否已启动（http://localhost:8000）')
  } finally {
    loading.value = false
  }
}

async function copyUrl() {
  if (!result.value?.url) return
  try {
    await navigator.clipboard.writeText(result.value.url)
    ElMessage.success('已复制下载链接')
  } catch {
    ElMessage.warning('复制失败，请手动复制')
  }
}
</script>

<style scoped>
.excel-merge-page {
  max-width: 800px;
  margin: 0 auto;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.card-icon {
  font-size: 18px;
}

.card-desc {
  font-size: 13px;
  color: #999;
  margin-bottom: 20px;
}

/* 文件上传区域 */
.drop-zone {
  border: 2px dashed #ddd;
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafafa;
}

.drop-zone:hover,
.drop-zone.drop-active {
  border-color: #C54400;
  background: #FFF8F0;
}

.drop-icon {
  font-size: 40px;
  margin-bottom: 10px;
}

.drop-text {
  font-size: 14px;
  color: #666;
}

.upload-link {
  color: #C54400;
  cursor: pointer;
  font-weight: 500;
}

.upload-link:hover {
  text-decoration: underline;
}

.drop-hint {
  font-size: 12px;
  color: #bbb;
  margin-top: 8px;
}

/* 文件列表 */
.file-list {
  margin-top: 16px;
}

.file-list-title {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.clear-btn {
  font-size: 12px;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
}

.clear-btn:hover {
  color: #C54400;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f9f9f9;
  border-radius: 8px;
  margin-bottom: 6px;
}

.file-icon {
  font-size: 16px;
}

.file-name {
  flex: 1;
  font-size: 13px;
  color: #444;
}

.file-size {
  font-size: 12px;
  color: #aaa;
}

.remove-btn {
  background: none;
  border: none;
  color: #ccc;
  cursor: pointer;
  font-size: 14px;
  padding: 2px;
}

.remove-btn:hover {
  color: #e74c3c;
}

/* 操作按钮 */
.actions {
  margin-top: 20px;
}

.btn-primary {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #C54400, #9E3600);
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: opacity 0.2s;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 结果 */
.result-card {
  border-left: 4px solid #52c41a;
}

.result-stats {
  display: flex;
  gap: 24px;
  margin: 16px 0;
}

.stat-item {
  flex: 1;
  text-align: center;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 8px;
}

.stat-value {
  display: block;
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.result-url {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #FFF8F0;
  border-radius: 8px;
  font-size: 13px;
}

.url-label {
  color: #888;
  white-space: nowrap;
}

.url-value {
  flex: 1;
  color: #C54400;
  word-break: break-all;
  text-decoration: none;
}

.url-value:hover {
  text-decoration: underline;
}

.copy-btn {
  padding: 4px 12px;
  border: 1px solid #C54400;
  background: #fff;
  color: #C54400;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  white-space: nowrap;
}

.copy-btn:hover {
  background: #FFF4E5;
}

/* 历史 */
.history-card {
  border-left: 4px solid #faad14;
}

.history-list {
  margin-top: 12px;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.history-item:last-child {
  border-bottom: none;
}

.history-info {
  display: flex;
  gap: 16px;
  font-size: 13px;
}

.history-time {
  color: #666;
}

.history-files {
  color: #999;
}

.history-rows {
  color: #999;
}

.history-link {
  color: #C54400;
  text-decoration: none;
  font-size: 13px;
}

.history-link:hover {
  text-decoration: underline;
}
</style>
