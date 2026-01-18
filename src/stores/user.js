import { defineStore } from 'pinia'
import axios from '../utils/axios'

export const useUserStore = defineStore('user', {
  state: () => ({
    userId: null,
    isLoading: false
  }),
  getters: {
    getUserId: (state) => state.userId
  },
  actions: {
    initialize() {
      const storedUserId = localStorage.getItem('userId')
      console.log('Stored userId from localStorage:', storedUserId)
      
      if (!storedUserId || storedUserId === 'null' || storedUserId === 'undefined' || storedUserId === 'invalid') {
        console.log('Invalid userId found, clearing localStorage')
        localStorage.removeItem('userId')
        this.userId = null
      } else {
        this.userId = storedUserId
        console.log('UserId loaded successfully:', this.userId)
      }
    },
    async login(username, password) {
      this.isLoading = true
      try {
        const response = await axios.get('/user/login', {
          params: {
            name: username,
            password: password
          }
        })
        if (response.data === 'invalid') {
          return { success: false, message: '用户名或密码错误' }
        } else if (response.data && response.data.length > 0) {
          this.setUserId(response.data)
          return { success: true, message: '登录成功' }
        } else {
          return { success: false, message: '登录失败，用户名或密码错误' }
        }
      } catch (error) {
        console.error('Login error:', error)
        return { success: false, message: error.response?.data || '登录失败，请稍后重试' }
      } finally {
        this.isLoading = false
      }
    },
    async register(username, password) {
      this.isLoading = true
      try {
        const response = await axios.get('/user/register', {
          params: {
            name: username,
            password: password
          }
        })
        const data = response.data?.trim?.() || response.data
        if (data === 'OK') {
          return { success: true, message: '注册成功' }
        } else if (data === 'isexist') {
          return { success: false, message: '用户名已存在' }
        } else {
          return { success: false, message: data || '注册失败' }
        }
      } catch (error) {
        console.error('Register error:', error)
        console.error('Error response:', error.response?.data)
        return { success: false, message: error.response?.data || '注册失败，请稍后重试' }
      } finally {
        this.isLoading = false
      }
    },
    setUserId(id) {      
      if (!id || id === 'null' || id === 'undefined' || id === 'invalid') {
        console.error('Invalid userId attempt:', id)
        return
      }
      
      this.userId = id
      localStorage.setItem('userId', id)
      console.log('UserId saved to localStorage:', id)
      console.log('Current state userId:', this.userId)
    },
    clearUserId() {
      console.log('Clearing userId...')
      this.userId = null
      localStorage.removeItem('userId')
      console.log('UserId cleared. Current state:', this.userId)
      console.log('localStorage userId:', localStorage.getItem('userId'))
    }
  }
})
