<script setup>
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'
import axios from '../utils/axios'

const userStore = useUserStore()
const products = ref([])
const loading = ref(false)
const cartItems = ref([])

const fetchCartItems = async () => {
  if (!userStore.userId || userStore.userId === 'invalid') {
    cartItems.value = []
    return
  }
  
  try {
    const response = await axios.get('/cart/listByUser', {
      params: {
        userId: userStore.userId
      }
    })
    cartItems.value = response.data || []
  } catch (error) {
    console.error('Failed to fetch cart items:', error)
    cartItems.value = []
  }
}

const fetchProducts = async () => {
  loading.value = true
  try {
    const response = await axios.get('/goods/list')
    products.value = response.data
  } catch (error) {
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

const isInCart = (productId) => {
  return cartItems.value.some(item => item.goodsId === productId)
}

const getCartQuantity = (productId) => {
  const cartItem = cartItems.value.find(item => item.goodsId === productId)
  return cartItem ? cartItem.num : 0
}

const addToCart = async (product) => {  
  if (!userStore.userId || userStore.userId === 'invalid') {
    ElMessage.warning('请先登录')
    return
  }
  
  if (isInCart(product.id)) {
    ElMessage.info('该商品已在购物车中')
    return
  }
  
  try {
    console.log('Adding to cart with params:', {
      userId: userStore.userId,
      goodsId: product.id,
      num: 1,
      price: product.price1
    })
    
    const response = await axios.get('/cart/add', {
      params: {
        userId: userStore.userId,
        goodsId: product.id,
        num: 1,
        price: product.price1
      }
    })
    
    console.log('Add to cart response:', response.data)
    
    if (response.data) {
      ElMessage.success('加入购物车成功')
      await fetchCartItems()
    } else {
      ElMessage.error('加入购物车失败')
    }
  } catch (error) {
    console.error('Add to cart error:', error)
    ElMessage.error('网络错误，请稍后重试')
  }
}

watch(() => userStore.userId, async (newUserId) => {
  if (newUserId && newUserId !== 'invalid') {
    await fetchCartItems()
  } else {
    cartItems.value = []
  }
})

onMounted(async () => {
  await Promise.all([
    fetchProducts(),
    fetchCartItems()
  ])
})
</script>

<template>
  <div class="products-container">
    <div class="products-grid">
      <div class="product-item" v-for="product in products" :key="product.id">
        <el-card class="product-card" shadow="hover">
          <template #header>
            <div class="product-image-container">
              <el-image 
                :src="`http://10.60.83.120:8080/${product.pthumbnail}`" 
                fit="cover" 
                class="product-image"
              />
            </div>
          </template>
          <div class="product-info">
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-price">¥{{ product.price1 }}</div>
            <div class="cart-actions">
              <el-button 
                v-if="!isInCart(product.id)"
                type="primary" 
                @click="addToCart(product)"
                class="add-to-cart-btn"
              >
                加入购物车
              </el-button>
              <el-button 
              v-else 
              class="in-cart-info"
              disabled
              >
                  已加入购物车
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.products-container {
  width: 100%;
  box-sizing: border-box;
  margin: 60px auto 0;
  padding: 20px;
  background-color: #f5f7fa;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  width: 100%;
}

.product-item {
  display: flex;
  flex-direction: column;
}

.product-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.product-image-container {
  height: 200px;
  overflow: hidden;
  background-color: #f5f7fa;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

.product-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 10px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-price {
  font-size: 20px;
  font-weight: bold;
  color: red;
  margin-bottom: 15px;
}

.add-to-cart-btn {
  margin-top: auto;
  width: 100%;
}

.cart-actions {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.in-cart-info {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
  background-color: #f0f9ff;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 15px;
  }
}

@media (max-width: 480px) {
  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 10px;
  }
}
</style>