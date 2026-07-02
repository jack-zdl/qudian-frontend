/** 店铺平台枚举（写死，不依赖数据字典） */
export const PLATFORM_OPTIONS = [
  { value: 'pinduoduo', label: '拼多多' },
  { value: 'jd', label: '京东' },
  { value: 'douyin', label: '抖音' },
  { value: 'taobao', label: '淘宝' },
  { value: 'tmall', label: '天猫' },
]

export function getPlatformLabel(value) {
  if (!value) return ''
  const found = PLATFORM_OPTIONS.find((item) => item.value === value)
  return found?.label || value
}
