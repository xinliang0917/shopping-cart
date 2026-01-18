<script setup>
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'
import axios from '../utils/axios'

const userStore = useUserStore()
const orders = ref([])
const goodsList = ref([])
const loading = ref(false)

const fetchGoodsList = async () => {
  try {
    const response = await axios.get('/goods/list')
    goodsList.value = response.data || []
    console.log('Goods list loaded:', goodsList.value.length, 'items')
  } catch (error) {
    console.error('Failed to fetch goods list:', error)
  }
}

const getGoodsImage = (goodsId) => {
  const goods = goodsList.value.find(g => g.id === goodsId)
  return goods ? goods.pthumbnail : ''
}

const mapOrderWithImages = (ordersData) => {
  return ordersData.map(order => ({
    ...order,
    orderDetail: order.orderDetail.map(detail => ({
      ...detail,
      pthumbnail: getGoodsImage(detail.goodsId)
    }))
  }))
}

const fetchOrders = async () => {
  if (!userStore.userId) {
    console.log('userId not available, skipping fetchOrders')
    return
  }
  
  loading.value = true
  try {
    const response = await axios.get('/order/listByUser', {
      params: {
        userId: userStore.userId
      }
    })
    
    console.log('Orders response:', response.data)
    orders.value = mapOrderWithImages(response.data || [])
  } catch (error) {
    console.error('Failed to fetch orders:', error)
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

const parseNums = (numsStr) => {
  const numMatch = numsStr.match(/^(\d+)/)
  return numMatch ? parseInt(numMatch[1]) : 1
}

const parsePrice = (numsStr) => {
  const priceMatch = numsStr.match(/dealPrice=(\d+(?:\.\d+)?)/)
  return priceMatch ? parseFloat(priceMatch[1]) : 0
}

const formatDateTime = (dateStr) => {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

watch(() => userStore.userId, (newUserId) => {
  if (newUserId) {
    fetchGoodsList().then(() => {
      fetchOrders()
    })
  }
})

onMounted(async () => {
  if (userStore.userId) {
    await fetchGoodsList()
    fetchOrders()
  }
})
</script>

<template>
  <div class="orders-container">
    <el-card 
      v-for="order in orders" 
      :key="order.id" 
      class="order-card"
      shadow="hover"
    >
      <template #header>
        <div class="order-header">
          <div class="order-info">
            <span class="order-time">下单时间：{{ formatDateTime(order.orderTime) }}</span>
            <span class="order-id">订单号：{{ order.id }}</span>
          </div>
          <div class="order-status">
            <el-tag type="success">已完成</el-tag>
          </div>
        </div>
      </template>
      <div class="order-details">
        <el-table :data="order.orderDetail" style="width: 100%">
          <el-table-column prop="goodsName" label="商品名称" min-width="200">
            <template #default="scope">
              <div class="order-item-info">
                <el-image 
                  :src="`http://10.60.83.120:8080/${scope.row.pthumbnail}`" 
                  fit="cover" 
                  class="order-item-image"
                />
                <span class="order-item-name">{{ scope.row.goodsName }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="数量" width="100" align="center">
            <template #default="scope">
              {{ parseNums(scope.row.nums) }}
            </template>
          </el-table-column>
          <el-table-column label="单价" width="120" align="center">
            <template #default="scope">
              ¥{{ parsePrice(scope.row.nums) }}
            </template>
          </el-table-column>
          <el-table-column label="小计" width="120" align="center">
            <template #default="scope">
              ¥{{ parseNums(scope.row.nums) * parsePrice(scope.row.nums) }}
            </template>
          </el-table-column>
        </el-table>
        <div class="order-footer">
          <div class="order-total">
            共 {{ order.orderDetail.length }} 件商品
          </div>
        </div>
      </div>
    </el-card>
    <el-empty v-if="!loading && orders.length === 0" description="暂无订单" />
  </div>
</template>

<style scoped>
.orders-container {
  padding: 20px;
  margin-top: 60px;
  width: 100%;
  box-sizing: border-box;
}

.order-card {
  margin-bottom: 20px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-info {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #333;
}

.order-item-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-item-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
}

.order-item-name {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.order-footer {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}

.order-total {
  font-size: 16px;
  font-weight: bold;
  color: red;
}
</style>