<script setup lang="ts">
import { useTheme } from "vuetify";
import { useCustomizeThemeStore } from "@/stores/customizeTheme";
import { Icon } from "@iconify/vue";
import axios from "axios";

interface Color {
  colorId: number;
  colorName: string;
  colorValue: string;
}

//我才是奶龙
// 新增：用于存储后端返回的订单ID
const currentOrderId = ref<number | null>(null);

const customizeTheme = useCustomizeThemeStore();
const theme = useTheme();
const themeDrawer = computed({
  get: () => customizeTheme.themeDrawer,
  set: (val) => customizeTheme.themeDrawer = val,
});

const currentColor = ref<Color>({
  colorId: 2,
  colorName: "grey",
  colorValue: "#344767",
});

const primaryColors = ref([
  {
    colorId: 2,
    colorName: "grey",
    colorValue: "#344767",
  },
]);

// 购物车
import { useCartStore } from '@/stores/cartStore';
const cartStore = useCartStore();
const cartitems = cartStore.cartItems;
const cartTotal = computed(() => cartStore.cartTotal);

// 订单
const editedItem = ref({
  userid: "",
  orderdate: "",
  addr1: "901 San Antonio Road",
  addr2: "MS UCUP02-206",
  city: "Palo Alto",
  state: "CA",
  zip: "94303",
  country: "USA",
  status: "PENDING",
  totalprice: 0,
  billtofirstname: "",
  billtolastname: "",
  shiptofirstname: "",
  shiptolastname: "",
  creditcard: "999 9999 9999 9999",
  exprdate: "12/03",
  cardtype: "Visa",
});

import { useProfileStore } from "@/stores/profileStore";
import { userTokenStore } from "@/stores/token";

const profileStore = useProfileStore();
const account = reactive({ ...profileStore.account });
const detailDialog = ref(false);

// 新增：提交状态控制，防止重复提交
const isSubmitting = ref(false);

// 1. 点击 "Proceed To Checkout" - 仅用于预填数据和打开弹窗
const proceedToPay = () => {
  const { account } = profileStore;
  const cartTotal = cartStore.cartTotal; // 获取总价

  if (cartTotal <= 0) {
    alert("购物车为空！");
    return;
  }

  // 预填表单数据
  editedItem.value.userid = account.userid;
  editedItem.value.billtofirstname = account.firstname;
  editedItem.value.billtolastname = account.lastname;
  editedItem.value.shiptofirstname = account.firstname;
  editedItem.value.shiptolastname = account.lastname;
  editedItem.value.totalprice = parseFloat(cartTotal.toFixed(2));
  
  // 打开确认弹窗
  detailDialog.value = true;
};

// 2. 点击 "Confirm" - 这是唯一的提交入口
const save = async () => {
  if (isSubmitting.value) return;

  try {
    isSubmitting.value = true;
    const tokenStore = userTokenStore();
    
    // 构造完整的订单数据对象
    const orderPayload = {
      userid: editedItem.value.userid,
      orderdate: new Date().toISOString(), // 提交时刻的时间
      status: "PAID", // 用户点击确认，视为支付成功
      totalprice: editedItem.value.totalprice,
      addr1: editedItem.value.addr1,
      addr2: editedItem.value.addr2,
      city: editedItem.value.city,
      state: editedItem.value.state,
      zip: editedItem.value.zip,
      country: editedItem.value.country,
      phone: profileStore.account.phone || '',
      
      // 【关键】如果以后后端支持保存商品列表，在这里把购物车数据传过去
      // items: cartStore.cartItems 
    };

    console.log('正在提交订单...', orderPayload);

    // 发送唯一的一次请求
    const response = await axios.post(
      '/sdApi/order',
      orderPayload,
      {
        headers: { Authorization: tokenStore.token }
      }
    );
    
    if (response.data.code === 20011) { // 假设 20011 是 SAVE_OK
      console.log('订单创建且支付成功，ID:', response.data.data);
      
      // 成功后的清理工作
      detailDialog.value = false;
      cartStore.clearCart(); // 清空购物车
      alert("支付成功！");
    } else {
      console.error('提交失败:', response.data.msg);
      alert('提交失败：' + response.data.msg);
    }
  } catch (err) {
    console.error('网络或服务器错误', err);
    alert('系统错误，请稍后重试');
  } finally {
    isSubmitting.value = false;
  }
};

onMounted(() => updatePrimaryColor(customizeTheme.primaryColor));

watch(currentColor, (newVal) => {
  updatePrimaryColor(newVal);
});

const updatePrimaryColor = (newColor: Color) => {
  theme.themes.value.light.colors.primary = newColor.colorValue;
  theme.themes.value.dark.colors.primary = newColor.colorValue;
  customizeTheme.setPrimaryColor(newColor);
  currentColor.value = newColor;
};
</script>

<template>
  <div>
    <!-- <div class="drawer-button" @click="themeDrawer = true">
      <v-icon class="text-white">mdi-cog-outline</v-icon>
    </div> -->

    <v-navigation-drawer
      v-model="themeDrawer"
      location="right"
      temporary
      width="500"
      class="theme-drawer"
    >
      <div class="pa-5">
        <div class="top-area">
          <div class="d-flex align-center">
            <h1><b>ShoppingCart</b></h1>
            <v-spacer></v-spacer>
          </div>
          <div>See our items options.</div>
        </div>

        <hr class="my-6" />
        <div class="theme-area">
          <!-- <b>Global Theme Mode</b> -->
          <v-data-table
            :items="cartitems"
            hide-default-footer
            :pagination="false">
          </v-data-table>

        </div>
        <hr class="my-6" />
        <hr class="my-6" />
        <div class="">
          <h2><b>TotalPrice:¥{{ cartTotal.toFixed(2) }}</b></h2>

        </div>
        <hr class="mb-6" />
        <div>
          <v-btn color="" class="gradient info" block size="large"
          @click="proceedToPay">
            Proceed To Checkout</v-btn
          >
        </div>
        <div class="ml-5 mt-5 d-flex align-center">
          <v-icon color="primary" class="mr-6">mdi-email-outline</v-icon>
          <a href="mailto:yjkbako@gmail.com">yjkbako@gmail.com</a>
        </div>

      </div>
    </v-navigation-drawer>



    <v-dialog
                v-model="detailDialog"
                persistent
                max-width="600px"
        >
          <v-card>
            <v-card-title>
              <span class="text-h5">订单确认</span>
            </v-card-title>
            <!-- 编辑卡片 -->
            <v-card-text>
              <v-container>
                <v-row>
                  <v-col
                          cols="12"
                          sm="6"
                          md="6"
                  >
                  <v-select
                    label="Card Type"
                    :items="['Visa', 'MasterCard', 'American Express']"
                    v-model="editedItem.cardtype"
                  ></v-select>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="6"
                  >
                    <v-text-field
                            v-model="editedItem.creditcard"
                            label="Card Number"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="4"
                  >
                    <v-text-field
                            v-model="editedItem.billtofirstname"
                            disabled
                            label="First Name"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="4"
                  >
                    <v-text-field
                            v-model="editedItem.billtolastname"
                            disabled
                            label="Last Name"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="4"
                  >
                    <v-text-field
                            v-model="editedItem.exprdate"
                            label="Expiry Date (MM/YYYY):"
                    ></v-text-field>
                  </v-col>

                  <v-col
                          cols="12"
                          sm="6"
                          md="3"
                  >
                    <v-text-field
                            v-model="editedItem.addr1"
                            label="Address 1"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="3"
                  >
                  <v-text-field
                            v-model="editedItem.addr2"
                            label="Address 2"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="3"
                  >
                    <v-text-field
                            v-model="editedItem.city"
                            label="City"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="3"
                  >
                    <v-text-field
                            v-model="editedItem.state"
                            label="State"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="4"
                  >
                    <v-text-field
                            v-model="editedItem.zip"
                            label="Zip"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="4"
                  >
                    <v-text-field
                            v-model="editedItem.country"
                            label="Country"
                    ></v-text-field>
                  </v-col>
                  <v-col
                          cols="12"
                          sm="6"
                          md="4"
                  >
                    <v-text-field
                            v-model="editedItem.totalprice"
                            disabled
                            label="Total Price"
                    >${{cartTotal.toFixed(2)}}</v-text-field>
                  </v-col>
                </v-row>
              </v-container>
            </v-card-text>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                      color="blue darken-1"
                      text
                      @click="detailDialog = false"
              >
                Cancel
              </v-btn>
              <v-btn
                      color="blue darken-1"
                      text
                      @click="save"
              >
                Confirm
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
  </div>
</template>

<style lang="scss" scoped>
.drawer-button {
  position: fixed;
  background-color: #705cf6;
  top: 340px;
  right: -45px;
  z-index: 999;
  padding: 0.5rem 1rem;
  border-top-left-radius: 0.5rem;
  border-bottom-left-radius: 0.5rem;
  box-shadow: 1px 1px 9px #705cf6;
  transition: all 0.5s;
  cursor: pointer;
  &:hover {
    box-shadow: 1px 1px 18px #705cf6;
    right: 0px;
    transition: all 0.5s;
  }

  .v-icon {
    font-size: 1.3rem;
    animation: rotation 1s linear infinite;
  }

  @keyframes rotation {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
}

hr {
  background-image: linear-gradient(
    90deg,
    transparent,
    rgba(0, 0, 0, 0.4),
    transparent
  ) !important;
  background-color: transparent;
  opacity: 0.25;
  border: none;
  height: 1px;
}
</style>
