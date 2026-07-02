import { defineStore } from 'pinia'
import { login as loginApi, wecomLogin as wecomLoginApi, logout as logoutApi } from '@/api/auth'
import router from '@/router'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}'),
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    username: (state) => state.userInfo?.username || '',
    displayName: (state) => state.userInfo?.displayName || state.userInfo?.username || '',
    isAdmin: (state) => state.userInfo?.role === 'ADMIN' || state.userInfo?.role === 'admin',
  },

  actions: {
    async login(credentials) {
      try {
        const res = await loginApi(credentials)
        const { token, userInfo } = res.data
        this.token = token
        this.userInfo = userInfo
        localStorage.setItem('token', token)
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        return res
      } catch (error) {
        throw error
      }
    },

    async wecomLogin(code) {
      try {
        const res = await wecomLoginApi(code)
        const { token, userInfo } = res.data
        this.token = token
        this.userInfo = userInfo
        localStorage.setItem('token', token)
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        return res
      } catch (error) {
        throw error
      }
    },

    async logout() {
      try {
        await logoutApi()
      } catch (e) {
        // 忽略退出接口异常
      } finally {
        this.clearAuth()
      }
    },

    clearAuth() {
      this.token = ''
      this.userInfo = {}
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      router.push('/login')
    },

    checkAuth() {
      if (!this.token) {
        this.clearAuth()
        return false
      }
      return true
    },
  },
})
