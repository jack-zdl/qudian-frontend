import request from './request'

export function getWarehouses(params) {
  return request({
    url: '/api/warehouses',
    method: 'get',
    params,
  })
}

export function getWarehouse(id) {
  return request({
    url: `/api/warehouses/${id}`,
    method: 'get',
  })
}

export function createWarehouse(data) {
  return request({
    url: '/api/warehouses',
    method: 'post',
    data,
  })
}

export function updateWarehouse(id, data) {
  return request({
    url: `/api/warehouses/${id}`,
    method: 'put',
    data,
  })
}

export function updateWarehouseStatus(id, status) {
  return request({
    url: `/api/warehouses/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export function getWarehouseOptions() {
  return request({
    url: '/api/warehouses/options',
    method: 'get',
  })
}
