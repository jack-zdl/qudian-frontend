import request from './request'

export function getCompanies(params) {
  return request({
    url: '/api/companies',
    method: 'get',
    params,
  })
}

export function getCompany(id) {
  return request({
    url: `/api/companies/${id}`,
    method: 'get',
  })
}

export function createCompany(data) {
  return request({
    url: '/api/companies',
    method: 'post',
    data,
  })
}

export function updateCompany(id, data) {
  return request({
    url: `/api/companies/${id}`,
    method: 'put',
    data,
  })
}

export function updateCompanyStatus(id, status) {
  return request({
    url: `/api/companies/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export function getCompanyOptions() {
  return request({
    url: '/api/companies/options',
    method: 'get',
  })
}
