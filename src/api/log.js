import request from './request'

export function getLogs(params) {
  return request({
    url: '/api/logs',
    method: 'get',
    params,
  })
}

export function getLogDetail(id) {
  return request({
    url: `/api/logs/${id}`,
    method: 'get',
  })
}
