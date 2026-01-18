<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const loginForm = ref({
  name: '',
  password: ''
})

const validateForm = () => {
  if (!loginForm.value.name || !loginForm.value.name) {
    ElMessage.warning('请输入用户名')
    return false
  }
  if (!loginForm.value.password || !loginForm.value.password) {
    ElMessage.warning('请输入密码')
    return false
  }
  return true
}

const handleLogin = async () => {
  if (!validateForm()) {
    return
  }

  if (userStore.isLoading) {
    console.log('Login already in progress, skipping...')
    return
  }

  const result = await userStore.login(
    loginForm.value.name,
    loginForm.value.password
  )

  if (result.success) {
    ElMessage.success(result.message)
    router.push('/products')
  } else {
    ElMessage.error(result.message)
  }
}

const goToRegister = () => {
  router.push('/register')
}
</script>

<template>
  <div class="login-container">
    <el-card class="login-card" shadow="hover">
      <template #header>
        <div class="login-title">
          <h2>用户登录</h2>
        </div>
      </template>
      <el-form label-position="top" :model="loginForm">
        <el-form-item label="用户名">
          <el-input 
            v-model="loginForm.name" 
            placeholder="请输入用户名" 
            @keyup.enter="handleLogin"
            clearable
          />
        </el-form-item>
        <el-form-item label="密码">
          <el-input 
            v-model="loginForm.password" 
            type="password" 
            placeholder="请输入密码" 
            show-password 
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-button 
          type="primary" 
          @click="handleLogin" 
          class="login-btn" 
          native-type="button"
          :loading="userStore.isLoading"
        >
          登录
        </el-button>
        <el-button 
          @click="goToRegister" 
          class="register-btn" 
          native-type="button"
        >
          立即注册
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.login-container {
  height: 100vh; 
  width: 100vw; 
  display: flex;  
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
}

.login-card {
  background-color: #fff;
  border-radius: 8px;
  width: 400px;
}

.login-title {
  text-align: center;
}

.login-title h2 {
  margin: 0;
  color: #333;
}

.login-btn {
  width: 60%;
  margin-bottom: 20px;
  margin-left: 0;
}

.register-btn {
  width: 60%;
  margin: 0;
}
</style>
