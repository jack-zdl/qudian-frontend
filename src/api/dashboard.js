import request from './request'

export function getStats() {
  return request({
    url: '/api/dashboard/stats',
    method: 'get',
  })
}
