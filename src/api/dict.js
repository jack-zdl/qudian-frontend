import request from './request'

export function getDictTypes() {
  return request({
    url: '/api/dict/types',
    method: 'get',
  })
}

export function getDictItems(type, params) {
  return request({
    url: `/api/dict/${type}/items`,
    method: 'get',
    params,
  })
}

export function createDictItem(type, data) {
  return request({
    url: `/api/dict/${type}/items`,
    method: 'post',
    data,
  })
}

export function updateDictItem(id, data) {
  return request({
    url: `/api/dict/items/${id}`,
    method: 'put',
    data,
  })
}

export function updateDictItemStatus(id, status) {
  return request({
    url: `/api/dict/items/${id}/status`,
    method: 'patch',
    data: { status },
  })
}
