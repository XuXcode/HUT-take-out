<script setup lang="ts" name="layout">
import { RouterView, useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserInfoStore } from '@/store'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { logoutAPI } from '@/api/employee'
import { getStatusAPI, fixStatusAPI } from '@/api/shop'
import { ElNotification } from 'element-plus'

// ------ data ------
const dialogStatusVisible = ref(false)
const formLabelWidth = '80px'
const isCollapse = ref(false)

const menuList = [
  {
    title: '控制台',
    path: '/dashboard',
    icon: 'pieChart',
  },
  {
    title: '数据统计',
    path: '/statistics',
    icon: 'memo',
  },
  {
    title: '订单管理',
    path: '/order',
    icon: 'collection',
  },
  {
    title: '分类管理',
    path: '/category',
    icon: 'postcard',
  },
  {
    title: '套餐管理',
    path: '/setmeal',
    icon: 'user',
  },
  {
    title: '菜品管理',
    path: '/dish',
    icon: 'dish',
  },
  {
    title: '员工管理',
    path: '/employee',
    icon: 'setting',
  },
]

const status = ref(1)
const status_active = ref(1) // 单选框绑定的动态值

// ------ method ------
const router = useRouter()
const userInfoStore = useUserInfoStore()
const route = useRoute();
// 根据当前路由的路径返回要激活的菜单项
const getActiveAside = () => {
  console.log('当前路由的路径--------------', route.path)
  return route.path;
};

// 初始化时获取营业状态
const init = async () => {
  const { data: res } = await getStatusAPI()
  console.log('初始化后的status status_active', res.data)
  status.value = res.data
  status_active.value = res.data
}
init()

// 关闭修改店铺状态对话框
const cancelStatus = () => {
  ElMessage({
    type: 'info',
    message: '已取消修改',
  })
  dialogStatusVisible.value = false
}
// 修改店铺状态
const fixStatus = async () => {
  console.log('修改后的店铺状态为')
  console.log(status_active.value)
  const { data: res } = await fixStatusAPI(status_active.value)
  if (res.code != 1) return   // 修改失败信息会在相应拦截器中捕获并提示
  // 修改成功才改变status的值
  status.value = status_active.value
  ElMessage({
    type: 'success',
    message: '修改成功',
  })
  dialogStatusVisible.value = false
}
const quitFn = () => {
  // 为了让用户体验更好，来个确认提示框
  ElMessageBox.confirm(
    '走了，爱是会消失的吗?',
    '退出登录',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    }
  )
    .then(async () => {
      // 登出接口 POST /admin/employee/logout；失败也照常清本地状态
      try { await logoutAPI() } catch (e) { /* ignore */ }
      ElMessage({
        type: 'success',
        message: '退出成功',
      })
      // 清除用户信息，包括token
      userInfoStore.userInfo = null
      console.log(userInfoStore)
      router.push('/login')
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消退出',
      })
    })
}

// refs
const websocket = ref<WebSocket | null>(null)
const shopShow = ref(false)

const audio1 = ref<HTMLAudioElement | null>(null)
const audio2 = ref<HTMLAudioElement | null>(null)

const webSocket = () => {
  const clientId = Math.random().toString(36).slice(2)
  const socketUrl = 'ws://localhost:8080/ws/' + clientId
  console.log('socketUrl', socketUrl)

  if (typeof WebSocket == 'undefined') {
    console.log('当前浏览器无法接收实时报警信息，请使用谷歌浏览器！')
    ElNotification({
      title: '提示',
      message: '当前浏览器无法接收实时报警信息，请使用谷歌浏览器！',
      type: 'warning',
      duration: 0,
    })
  } else {
    websocket.value = new WebSocket(socketUrl)
    websocket.value.onopen = () => {
      console.log('浏览器WebSocket已打开')
    }
    websocket.value.onmessage = (msg) => {
      console.log('接收到的消息', msg)
      audio1.value && audio1.value.click()
      // 重置音频，从头开始播放
      audio1.value!.currentTime = 0
      audio2.value!.currentTime = 0
      // 解析服务器通过WebSocket发送的消息
      const jsonMsg = JSON.parse(msg.data)
      if (jsonMsg.type === 1) {
        audio1.value!.play()
      } else if (jsonMsg.type === 2) {
        audio2.value!.play()
      }
      // 右上角弹窗提示
      ElNotification({
        title: jsonMsg.type === 1 ? '待接单' : '催单',
        message: jsonMsg.type === 1
          ? `<span>您有1个<span style="color:#7965BC">订单待处理</span>,${jsonMsg.content},请及时接单</span>`
          : `${jsonMsg.content}<span style='color:#7965BC;cursor: pointer'>去处理</span>`,
        duration: 0,
        dangerouslyUseHTMLString: true,
        onClick: () => {
          router.push(`/order?orderId=${jsonMsg.orderId}`).catch((err) => {
            console.log(err)
          })
          setTimeout(() => {
            location.reload()
          }, 100)
        },
      })
    }
    websocket.value.onerror = () => {
      ElNotification({
        title: '错误',
        message: '服务器错误，无法接收实时报警信息',
        type: 'error',
        duration: 0,
      })
    }
    websocket.value.onclose = () => {
      console.log('WebSocket已关闭')
    }
  }
}

const handleClose = () => {
  shopShow.value = false
}

// lifecycle hooks
onMounted(() => {
  document.addEventListener('click', handleClose)
  // getStatus()
  webSocket()
})

onBeforeUnmount(() => {
  if (websocket.value) {
    websocket.value.close()
  }
})
</script>

<template>
  <div class="common-layout">
    <el-dialog v-model="dialogStatusVisible" title="店铺状态设置" width="500">
      <el-radio-group v-model="status_active">
        <el-radio :value="1" size="large">营业中
          <span>当前餐厅处于营业状态，自动接收任何订单，可点击打烊进入店铺打烊状态。</span>
        </el-radio>
        <el-radio :value="0" size="large">打烊中
          <span>当前餐厅处于打烊状态，仅接受营业时间内的预定订单，可点击营业中手动恢复营业状态。</span>
        </el-radio>
      </el-radio-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelStatus">取消</el-button>
          <el-button type="primary" @click="fixStatus">确定</el-button>
        </div>
      </template>
    </el-dialog>
    <el-container class="admin-layout">
      <el-header>
        <img src="../../assets/image/hut-emblem.png" class="logo-emblem" /><span class="logo-text">HUT外卖管理端</span>
        <el-icon class="icon1" v-if="isCollapse">
          <Expand @click.stop="isCollapse = !isCollapse" />
        </el-icon>
        <el-icon class="icon1" v-else>
          <Fold @click.stop="isCollapse = !isCollapse" />
        </el-icon>
        <div class="status" :class="{ open: status == 1 }">{{ status == 1 ? '营业中' : "打烊中" }}</div>
        <div class="rightAudio">
          <audio ref="audio1" hidden>
            <source src="../../assets/preview.mp3" type="audio/mp3" />
          </audio>
          <audio ref="audio2" hidden>
            <source src="../../assets/reminder.mp3" type="audio/mp3" />
          </audio>
        </div>
        <el-dropdown style="float: right">
          <el-button type="primary">
            {{ userInfoStore.userInfo ? userInfoStore.userInfo.name : '未登录' }}
            <el-icon class="arrow-down-icon"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="quitFn">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button class="status-change" @click="dialogStatusVisible = true">店铺状态设置</el-button>
      </el-header>
      <el-container class="admin-body">
        <!-- 左侧导航菜单区域 -->
        <el-menu :width="isCollapse ? '640px' : '200px'" :default-active="getActiveAside()" :collapse="isCollapse"
          background-color="#514579" text-color="#EBE8F5" active-text-color="#fff" unique-opened router>
          <!-- 加了router模式，就会在激活导航时以 :index 作为path进行路径跳转（nb!不用自己写路由了!） -->
          <!-- 根据不同情况选择menu-item/submenu进行遍历，所以外层套template遍历，里面组件做判断看是否该次遍历到自己 -->
          <template v-for="item in menuList" :key="item.path">
            <el-menu-item :index="item.path">
              <el-icon>
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>

        <el-container class="mycontainer">
          <el-main>
            <router-view></router-view>
          </el-main>
          <el-footer>© 2026 HUT外卖 · 湖南工业大学校园外卖平台</el-footer>
        </el-container>
      </el-container>
    </el-container>
  </div>
</template>

<style lang="less" scoped>
.common-layout {
  height: 100%;
  background-color: #eee;
}

.el-header {
  background-color: #7563B8;
  color: #ffffff;
  line-height: 60px;

  .logo-emblem { width:40px; height:40px; border-radius:50%; background:#fff; vertical-align:middle; margin:10px 4px 10px 16px; }
  .logo-text { color:#fff; font-size:20px; font-weight:700; letter-spacing:2px; white-space:nowrap; padding:0 8px; }
  .logo {
    display: inline-block;
    margin: 10px 20px;
    width: 180px;
    height: 40px;
  }

  .icon1 {
    position: absolute;
    top: 18px;
    margin: 5px 10px 0 0;
  }

  .status {
    display: inline-block;
    align-items: center;
    vertical-align: top;
    line-height: 30px;
    margin: 15px 50px;
    padding: 0 10px;
    border-radius: 5px;
    background-color: rgba(255, 255, 255, 0.16);
    &::before {
      content: '';
      display: inline-block;
      width: 7px;
      height: 7px;
      margin-right: 6px;
      vertical-align: 2px;
      border-radius: 50%;
      background: #E5E1EE;
    }
    &.open::before { background: #99F0C7; }
    color: #fff;
  }
}

.rightAudio {
  float: right;
  // margin: 14px 20px;
}

.status-change {
  float: right;
  margin: 14px 20px;
  background-color: rgba(255, 255, 255, 0.15);
  border: none;
  color: #fff;
}

.user {
  float: right;
  margin-right: 20px;
}

.el-dropdown .el-button {
  float: right;
  width: 80px;
  margin: 14px 20px;
  background-color: transparent;
  border-color: transparent;
  color: #fff;

  .arrow-down-icon {
    margin-left: 5px;
  }
}

.status-change:hover,
.el-dropdown .el-button:hover,
.el-dropdown .el-button:focus-visible {
  background-color: rgba(255, 255, 255, 0.24);
}

.admin-layout {
  height: 100vh;
  height: 100dvh;
}

.admin-body {
  min-height: 0;
}

.mycontainer {
  display: flex;
  flex: 6;
  flex-direction: column;
}

.el-main {
  flex: 1;
  background-color: #F6F6FA;
  color: #302D3D;
  /* text-align: center; */
  /* line-height: 80px; */
}

a {
  display: block;
  height: 4rem;
  color: #334455;
  font-size: 20px;
  font-weight: bold;
  text-decoration: none;
}

a:hover {
  background-color: #514579;
  color: #eee;
}

.el-footer {
  background-color: #F6F6FA;
  color: #706A80;
  font-size: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>



<style lang="less">
.el-dialog {
  border-radius: 2%;
}

.el-dialog__header {
  height: 60px;
  line-height: 60px;
  padding: 0 30px;
  font-weight: bold;
}

.el-dialog__body {
  padding: 10px 30px 30px;

  .el-radio,
  .el-radio__input {
    white-space: normal; // 设置其自动换行，别撑不下还挤在一起...
  }

  .el-radio__label {
    padding-top: 15px;
    color: #514579;
    font-weight: 700;

    span {
      display: block;
      line-height: 20px;
      padding: 12px 0 20px 0;
      color: #666;
      font-weight: normal;
    }
  }

  .el-radio-group {
    &>.is-checked {
      border: 1px solid #6955A7;
    }
  }

  .el-radio {
    width: 410px; // 本来想设置100%的，但是设置成固定值能去除el-radio-last-child的样式影响
    height: 100px;
    background: #fbfbfa;
    border: 1px solid #e5e4e4;
    border-radius: 4px;
    padding: 14px 22px;
    margin-top: 20px;
  }

  // .el-radio__input.is-checked+.el-radio__label {
  //   span {}
  // }
}

.el-badge__content.is-fixed {
  top: 24px;
  right: 2px;
  width: 18px;
  height: 18px;
  font-size: 10px;
  line-height: 16px;
  font-size: 10px;
  border-radius: 50%;
  padding: 0;
}

.badgeW {
  .el-badge__content.is-fixed {
    width: 30px;
    border-radius: 20px;
  }
}

.el-menu {
  padding: 30px 0 0 0;
  background-color: #514579;
}

.el-menu-item {
  margin: 10px;
  padding-right: 30px;
  border-radius: 10px;
}

.el-menu-item.is-active {
  background-color: #8874C8;
  color: #fff;
}

.el-menu--collapse {
  width: 85px;
}
</style>
