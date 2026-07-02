import request from './request'

export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data,
  })
}

export function wecomLogin(code, agentId) {
  return request({
    url: '/auth/wecom/login',
    method: 'post',
    data: { code, agentId },
  })
}

export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post',
  })
}

export function refresh(refreshToken) {
  return request({
    url: '/auth/refresh',
    method: 'post',
    data: { refreshToken },
  })
}
