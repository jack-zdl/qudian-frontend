import request from './request'

export function getSuppliers(params) {
  return request({
    url: '/api/suppliers',
    method: 'get',
    params,
  })
}

export function getSupplier(id) {
  return request({
    url: `/api/suppliers/${id}`,
    method: 'get',
  })
}

export function createSupplier(data) {
  return request({
    url: '/api/suppliers',
    method: 'post',
    data,
  })
}

export function updateSupplier(id, data) {
  return request({
    url: `/api/suppliers/${id}`,
    method: 'put',
    data,
  })
}

export function updateSupplierStatus(id, status) {
  return request({
    url: `/api/suppliers/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export function getSupplierOptions() {
  return request({
    url: '/api/suppliers/options',
    method: 'get',
  })
}
