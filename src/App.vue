<script setup>
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useUserStore } from "./stores/user";
import { ElMessage } from "element-plus";

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

onMounted(() => {
  userStore.initialize()
  
  const storedUserId = localStorage.getItem('userId')
  if (storedUserId === 'invalid' || !storedUserId) {
    console.log('Found invalid userId in localStorage, clearing...')
    userStore.clearUserId()
  }
})

const isAuthenticated = computed(() => !!userStore.userId && userStore.userId !== 'invalid');

const handleLogout = () => {
  userStore.clearUserId();
  ElMessage.success("退出登录成功");
  router.push("/login");
};
</script>

<template>
  <div class="header" v-if="isAuthenticated">
    <div class="logo">
      <h1>购物系统</h1>
    </div>
    <div class="menu">
      <el-menu mode="horizontal" :default-active="route.path" router>
        <el-menu-item index="/products">商品列表</el-menu-item>
        <el-menu-item index="/cart">购物车</el-menu-item>
        <el-menu-item index="/orders">我的订单</el-menu-item>
      </el-menu>
    </div>
    <div class="user-info">
      <el-button type="primary" @click="handleLogout">退出登录</el-button>
    </div>
  </div>
    <router-view />
</template>

<style scoped>
.header {
  width: 100vw;
  height: 60px;
  margin: 0 auto;
  display: flex;  
  align-items: center;
  padding: 0 20px;
  background-color: #fff;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.logo h1 {
  width: 120px;
  margin: 0;
  font-size: 24px;
  color: #409eff;
}

.menu {
  width: 90%;
}
</style>
