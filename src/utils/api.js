/** 后端 status: 1=启用, 0=禁用 */
export const STATUS_ENABLED = 1
export const STATUS_DISABLED = 0

export function isActiveStatus(status) {
  return status === STATUS_ENABLED || status === '1' || status === true
}

export function toggleStatusValue(status) {
  return isActiveStatus(status) ? STATUS_DISABLED : STATUS_ENABLED
}

export function statusLabel(status) {
  return isActiveStatus(status) ? '启用' : '禁用'
}

export function statusTagType(status) {
  return isActiveStatus(status) ? 'success' : 'danger'
}

/** 分页参数：后端使用 page + size */
export function buildPageParams({ page, pageSize, size, ...rest } = {}) {
  return {
    ...rest,
    page: page ?? 1,
    size: size ?? pageSize ?? 20,
  }
}

export function extractPageData(res) {
  const data = res?.data ?? {}
  return {
    records: data.records || data.list || [],
    total: data.total || 0,
  }
}
