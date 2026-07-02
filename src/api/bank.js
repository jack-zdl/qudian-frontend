import request from './request'

export function getBankAccounts(params) {
  return request({
    url: '/api/bank-accounts',
    method: 'get',
    params,
  })
}

export function getBankAccount(id) {
  return request({
    url: `/api/bank-accounts/${id}`,
    method: 'get',
  })
}

export function createBankAccount(data) {
  return request({
    url: '/api/bank-accounts',
    method: 'post',
    data,
  })
}

export function updateBankAccount(id, data) {
  return request({
    url: `/api/bank-accounts/${id}`,
    method: 'put',
    data,
  })
}

export function updateBankAccountStatus(id, status) {
  return request({
    url: `/api/bank-accounts/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export function getBankAccountOptions() {
  return request({
    url: '/api/bank-accounts/options',
    method: 'get',
  })
}
