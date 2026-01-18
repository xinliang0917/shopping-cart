<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const registerForm = ref({
  name: '',
  password: '',
  confirmPassword: ''
})

const validateForm = () => {
  if (!registerForm.value.name || !registerForm.value.name) {
    ElMessage.warning('请输入用户名')
    return false
  }
  const username = registerForm.value.name
  if (username.length < 3) {
    ElMessage.warning('用户名至少需要3个字符')
    return false
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    ElMessage.warning('用户名只能包含字母、数字和下划线')
    return false
  }
  if (!registerForm.value.password || registerForm.value.password.length < 6) {
    ElMessage.warning('密码至少需要6个字符')
    return false
  }
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return false
  }
  return true
}

const handleRegister = async () => {
  if (!validateForm()) {
    return
  }

  if (userStore.isLoading) {
    console.log('Registration already in progress, skipping...')
    return
  }

  const result = await userStore.register(
    registerForm.value.name,
    registerForm.value.password
  )

  if (result.success) {
    ElMessage.success(result.message)
    router.push('/login')
  } else {
    ElMessage.error(result.message)
  }
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<template>
  <div class="register-container">
    <el-card class="register-card" shadow="hover">
      <template #header>
        <div class="register-title">
          <h2>用户注册</h2>
        </div>
      </template>
      <el-form label-position="top" :model="registerForm">
        <el-form-item label="用户名（至少3个字符，只能包含字母、数字和下划线）">
          <el-input 
            v-model="registerForm.name" 
            placeholder="请输入用户名" 
            @keyup.enter="handleRegister"
            clearable
          />
        </el-form-item>
        <el-form-item label="密码（至少6个字符）">
          <el-input 
            v-model="registerForm.password" 
            type="password" 
            placeholder="请输入密码" 
            show-password 
            @keyup.enter="handleRegister"
          />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input 
            v-model="registerForm.confirmPassword" 
            type="password" 
            placeholder="请再次输入密码" 
            show-password 
            @keyup.enter="handleRegister"
          />
        </el-form-item>
        <el-button 
          type="primary" 
          @click="handleRegister" 
          class="register-btn" 
          native-type="button"
          :loading="userStore.isLoading"
        >
          注册
        </el-button>
        <el-button 
          @click="goToLogin" 
          class="login-btn" 
          native-type="button"
        >
          已有账号，去登录
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.register-container {
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
}

.register-card {
  width: 400px;
  background-color: #fff;
  border-radius: 8px;
}

.register-title {
  text-align: center;
}

.register-title h2 {
  margin: 0;
  color: #333;
}

.register-btn {
  width: 60%;
  margin-bottom: 20px;
  margin-left: 0;
}

.login-btn {
  width: 60%;
  margin: 0;
}
</style>
