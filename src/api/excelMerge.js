/**
 * Excel 合并 API
 * 对接 http://localhost:8000 的 Excel 合并服务
 * 后期替换 BASE_URL 为正式地址
 */
import request from './request'

const EXCEL_MERGE_BASE = 'http://localhost:8000'

/**
 * 上传多个 Excel 文件并合并
 * @param {File[]} files - Excel 文件列表
 * @returns {Promise<{code: number, message: string, data: {url, filename, sheets_count, total_rows}}>}
 */
export function mergeExcelFiles(files) {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })

  return fetch(`${EXCEL_MERGE_BASE}/api/v1/merge/excel`, {
    method: 'POST',
    body: formData,
  }).then((res) => res.json())
}
