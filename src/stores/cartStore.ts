// stores/cartStore.ts
import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', {
  state: () => ({
    cartItems: [] as Array<{
      itemid: string;
      productid: string;
      quantity: number;
      listprice: string;
      totalcost: string;
    }>,
  }),
  getters: {
    // 实时计算购物车总价
    cartTotal(state) {
      return state.cartItems.reduce((sum, item) => {
        return sum + item.quantity * parseFloat(item.listprice);
      }, 0);
    },
  },
  actions: {
    // 添加商品
    addToCart(item: any) {
      const existingItem = this.cartItems.find(cartItem => cartItem.itemid === item.itemid);
      if (existingItem) {
        existingItem.quantity += 1;
        existingItem.totalcost = (existingItem.quantity * parseFloat(existingItem.listprice)).toFixed(2);
      } else {
        this.cartItems.push(item);
      }
    },

    // 结算前的准备（不再发请求，只返回状态）
    async submitCart() {
      // 这里不需要做任何网络请求
      // 只是告诉调用者：购物车准备好了，数据都在 state 里，你自己拿去用
      return true; 
    },

    // 清空购物车
    clearCart() {
      this.cartItems = [];
    },
  },
});
