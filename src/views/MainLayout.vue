<template>
  <el-container>
    <!-- 固定头部 -->
    <el-header class="header">
      <div class="title-box">
        <h2 class="title">码上考试系统</h2>
      </div>
      <div class="user-container">
        <el-dropdown @command="handleCommand">
          <el-button class="user-icon" type="text">
            <i class="el-icon-user-solid"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item>
              <router-link to="/admin/personal">个人中心</router-link>
            </el-dropdown-item>
            <el-dropdown-item command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <!-- 固定侧边栏 -->
      <el-aside width="200px" class="aside">
        <el-menu
          :default-active="$route.path"  
          class="menu"
          background-color="#4D58B5"
          text-color="#fff"
          active-text-color="#ffd04b"
          router 
        >
          <!-- 一级导航 -->
          <el-menu-item index="/admin/main">
            <i class="el-icon-s-home"></i>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/admin/myTest">
            <i class="el-icon-tickets"></i>
            <span>我的考试</span>
          </el-menu-item>
          <el-menu-item index="/admin/myQuestion">
            <i class="el-icon-document"></i>
            <span>题库列表</span>
          </el-menu-item>
          <el-menu-item index="/admin/studentScore">
            <i class="el-icon-receiving"></i>
            <span>学生成绩查询</span>
          </el-menu-item>
          <el-menu-item index="/admin/actLog">
            <i class="el-icon-s-tools"></i>
            <span>操作日志</span>
          </el-menu-item>

          <!-- 二级导航（教学管理） -->
          <el-submenu index="teaching">
            <template slot="title">
              <i class="el-icon-school"></i>
              <span>教学管理</span>
            </template>
            <el-menu-item index="/admin/stuInfo">学生信息</el-menu-item>
            <el-menu-item index="/admin/teaInfo">教师信息</el-menu-item>
          </el-submenu>
        </el-menu>
      </el-aside>

      <!-- 动态内容区 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
export default {
  name: 'MainLayout',
  data() {
    return {
      userName: ''
    }
  },
  created() {
    const user = JSON.parse(localStorage.getItem('userInfo') || '{}')
    this.userName = user.userName || '管理员'
  },
  methods: {
    handleCommand(command) {
      if (command === 'logout') {
        localStorage.clear()
        this.$router.push('/login')
        this.$message.success('退出登录成功')
      }
    }
  }
}
</script>

<style scoped>
/* 头部样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80px;
  background-color: #4D58B5;
  color: #fff;
  padding: 0 40px;
  box-sizing: border-box;
  white-space: nowrap;
}
.title-box .title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
}

/* 用户头像样式 */
.user-container {
  display: flex;
  align-items: center;
}
.user-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}
.user-icon:hover {
  background-color: rgba(255, 255, 255, 0.3);
}
.user-icon i {
  font-size: 30px;
  color: #fff;
}

/* 侧边栏样式 */
.aside {
  background-color: #4D58B5;
  padding-top: 20px;
  box-sizing: border-box;
}

/* 菜单容器样式 */
.menu {
  border-right: none;
  height: 100%;
}

/* 核心样式：统一一级/二级菜单的字体大小、高度、间距 */
.menu .el-menu-item,
.menu .el-submenu__title {
  height: 55px !important; /* 适当增加高度，配合大字体 */
  line-height: 55px !important; /* 文字垂直居中 */
  font-size: 16px !important; /* 字体放大到16px（可调整为17px/18px） */
  font-weight: 400 !important; /* 正常粗细，避免过粗 */
  padding-left: 28px !important; /* 增加内边距，避免文字贴边 */
  transition: all 0.2s ease;
}

/* 图标大小同步放大，与文字协调 */
.menu .el-menu-item i,
.menu .el-submenu__title i {
  font-size: 18px !important; /* 图标比文字略大，视觉更协调 */
  margin-right: 12px !important; /* 图标与文字间距 */
}

/* 菜单项 hover 效果 */
.menu .el-menu-item:hover,
.menu .el-submenu__title:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

/* 一级菜单项选中样式 */
.menu .el-menu-item.is-active {
  background-color: #3A46A1 !important;
  border-left: 3px solid #ffd04b;
}

/* 二级菜单容器样式 */
.menu .el-submenu .el-menu {
  background-color: #3F4BA0;
}

/* 二级菜单项选中样式 */
.menu .el-submenu .el-menu-item.is-active {
  background-color: #333F88 !important;
}

/* 主内容区样式 */
.main-content {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: calc(100vh - 80px);
  box-sizing: border-box;
}
</style>

<!-- 全局样式：强制覆盖Element UI默认样式，确保字体大小生效 -->
<style>
.menu .el-menu-item,
.menu .el-submenu__title,
.menu .el-menu-item i,
.menu .el-submenu__title i {
  font-size: 16px !important; /* 全局统一字体大小 */
  font-weight: 400 !important;
}
/* 二级菜单项单独确保字体大小（避免继承失效） */
.menu .el-submenu .el-menu-item {
  font-size: 16px !important;
  height: 55px !important;
  line-height: 55px !important;
  padding-left: 48px !important; /* 二级菜单缩进更多，区分层级 */
}
</style>