import request from './request'

export function getStores(params) {
  return request({
    url: '/api/stores',
    method: 'get',
    params,
  })
}

export function getStore(id) {
  return request({
    url: `/api/stores/${id}`,
    method: 'get',
  })
}

export function createStore(data) {
  return request({
    url: '/api/stores',
    method: 'post',
    data,
  })
}

export function updateStore(id, data) {
  return request({
    url: `/api/stores/${id}`,
    method: 'put',
    data,
  })
}

export function updateStoreStatus(id, status) {
  return request({
    url: `/api/stores/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export function getStoreOptions() {
  return request({
    url: '/api/stores/options',
    method: 'get',
  })
}
