<script setup>
import { ref, computed, onMounted } from "vue";
import { useUserStore } from "../stores/user";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import axios from "../utils/axios";

const userStore = useUserStore();
const router = useRouter();
const cartItems = ref([]);
const loading = ref(false);
const selectedItems = ref([]);

const fetchCartItems = async () => {
  loading.value = true;
  try {
    const response = await axios.get("/cart/listByUser", {
      params: {
        userId: userStore.userId,
      },
    });

    console.log("Cart response:", response.data);
    cartItems.value = response.data;
  } catch (error) {
    console.error("Cart fetch error:", error);
    ElMessage.error("获取购物车列表失败");
  } finally {
    loading.value = false;
  }
};

const deleteCartItem = async (cartId, showMessage = true) => {
  try {
    const response = await axios.get("/cart/deleteById", {
      params: {
        userId: userStore.userId,
        cartId: cartId,
      },
      responseType: "json",
    });

    if (response.data && Array.isArray(response.data)) {
      if (showMessage) {
        ElMessage.success("删除成功");
      }
      cartItems.value = response.data;
      selectedItems.value = selectedItems.value.filter(
        (item) => item.cardid !== cartId
      );
    } else {
      if (showMessage) {
        ElMessage.error("删除失败");
      }
    }
  } catch (error) {
    if (showMessage) {
      ElMessage.error("网络错误，请稍后重试");
    }
  }
};

const deleteSelectedItems = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning("请先选择要删除的商品");
    return;
  }

  const itemCount = selectedItems.value.length;

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${itemCount} 件商品吗？`,
      "确认删除",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    );

    for (const item of selectedItems.value) {
      await deleteCartItem(item.cardid, false);
    }

    selectedItems.value = [];
    ElMessage.success(`已删除 ${itemCount} 件商品`);
  } catch (error) {
    if (error !== "cancel") {
      ElMessage.error("删除失败，请稍后重试");
    }
  }
};

const clearCart = async () => {
  if (cartItems.value.length === 0) {
    ElMessage.warning("购物车已经是空的了");
    return;
  }

  try {
    await ElMessageBox.confirm("确定要清空购物车吗？", "确认清空", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });

    const itemCount = cartItems.value.length;

    for (const item of cartItems.value) {
      await deleteCartItem(item.cardid, false);
    }

    selectedItems.value = [];
    ElMessage.success(`购物车已清空`);
  } catch (error) {
    if (error !== "cancel") {
      ElMessage.error("清空失败，请稍后重试");
    }
  }
};

const handleDelete = (cartId) => {
  ElMessageBox.confirm("确定要删除该商品吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    deleteCartItem(cartId, true);
  });
};

const handleCheckout = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning("请选择要结算的商品");
    return;
  }

  const cartIds = selectedItems.value.map((item) => item.cardid).join(",");

  try {
    ElMessageBox.confirm(
      `确定要结算 ${selectedItems.value.length} 件商品吗？`,
      "确认结算",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    ).then(async () => {
      try {
        const response = await axios.get("/order/addCastOrder", {
          params: {
            userId: userStore.userId,
            cartList: cartIds,
          },
          responseType: "json",
        });

        console.log("Order creation response:", response.data);

        if (response.data) {
          ElMessage.success("下单成功！");
          selectedItems.value = [];
          fetchCartItems();
          setTimeout(() => {
            router.push("/orders");
          }, 500);
        } else {
          ElMessage.error("下单失败，请稍后重试");
        }
      } catch (error) {
        ElMessage.error("网络错误，请稍后重试");
      }
    });
  } catch (error) {
    ElMessage.error("网络错误，请稍后重试");
  }
};

const totalPrice = computed(() => {
  return selectedItems.value.reduce((sum, item) => {
    return sum + item.price * item.num;
  }, 0);
});

const handleSelectionChange = (selection) => {
  selectedItems.value = selection;
};

onMounted(() => {
  fetchCartItems();
});
</script>

<template>
  <div class="cart-container">
    <h2 class="page-title">购物车</h2>
    <el-card class="cart-card">
      <el-table
        v-loading="loading"
        :data="cartItems"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="商品信息" min-width="200">
          <template #default="scope">
            <div class="cart-item-info">
              <el-image
                :src="`http://10.60.83.120:8080/${scope.row.thumbnail}`"
                fit="cover"
                class="cart-item-image"
              />
              <span class="cart-item-name">{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="单价" width="120" align="center">
          <template #default="scope">¥{{ scope.row.price }}</template>
        </el-table-column>
        <el-table-column prop="num" label="数量" width="150" align="center">
          <template #default="scope">{{ scope.row.num }}</template>
        </el-table-column>
        <el-table-column prop="price" label="小计" width="120" align="center">
          <template #default="scope"
            >¥{{ scope.row.price * scope.row.num }}</template
          >
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template #default="scope">
            <el-button
              type="danger"
              text
              @click="handleDelete(scope.row.cardid)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <div class="checkout-bar">
      <div class="checkout-info">
        <div class="cart-actions">
          <el-button
            type="warning"
            size="large"
            @click="deleteSelectedItems"
            :disabled="selectedItems.length === 0"
            class="delete-selected-btn"
          >
            删除选中商品
          </el-button>
          <el-button
            type="danger"
            size="large"
            @click="clearCart"
            :disabled="cartItems.length === 0"
            class="clear-cart-btn"
          >
            清空购物车
          </el-button>
        </div>
        <div class="total-info">
          <div class="selected-info">
            已选择 {{ selectedItems.length }} 件商品
          </div>
          <div class="total-price">
            <span>合计：</span>
            <span class="price">¥{{ totalPrice }}</span>
          </div>
          <el-button
            type="primary"
            size="large"
            @click="handleCheckout"
            class="checkout-btn"
            :disabled="selectedItems.length === 0"
          >
            结算
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-container {
  height: calc(100vh-60px);
  margin: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: #333;
}

.cart-card {
  margin-bottom: 20px;
}

.cart-item-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cart-item-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
}

.cart-item-name {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.checkout-bar {
  background-color: #fff;
  padding: 20px;
  display: flex;
  justify-content: flex-end;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.checkout-info {
  display: flex;
  align-items: center;
  gap: 30px;
  width: 100%;
  justify-content: space-between;
}

.cart-actions {
  display: flex;
  gap: 12px;
}

.delete-selected-btn:disabled {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #c0c4cc;
}

.clear-cart-btn,
.delete-selected-btn {
  background-color: #f56c6c;
  border-color: #f56c6c;
}

.total-info {
  display: flex;
  align-items: center;
  gap: 20px;
  line-height: 40px;
}

.selected-info {
  font-size: 16px;
  color: #606266;
  min-width: 120px;
}

.total-price {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: bold;
}

.total-price span:first-child {
  color: #303133;
}

.price {
  color: #f56c6c;
  font-size: 20px;
}

.checkout-btn {
  background-color: #409eff;
  border-color: #409eff;
  padding: 12px 24px;
  font-size: 16px;
}

.checkout-btn:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

.checkout-btn:disabled {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #c0c4cc;
}
</style>
