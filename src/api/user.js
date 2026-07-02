import request from './request'

export function getUsers(params) {
  return request({
    url: '/user/users',
    method: 'get',
    params,
  })
}

export function getUser(id) {
  return request({
    url: `/user/users/${id}`,
    method: 'get',
  })
}

export function createUser(data) {
  return request({
    url: '/user/users',
    method: 'post',
    data,
  })
}

export function updateUser(id, data) {
  return request({
    url: `/user/users/${id}`,
    method: 'put',
    data,
  })
}

export function updateUserStatus(id, status) {
  return request({
    url: `/user/users/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export function resetPassword(id, newPassword) {
  return request({
    url: `/user/users/${id}/password`,
    method: 'patch',
    data: { newPassword },
  })
}

export function getProfile() {
  return request({
    url: '/user/profile',
    method: 'get',
  })
}
