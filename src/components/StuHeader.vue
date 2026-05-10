<template>
  <div class="header">
    <!-- 标题 -->
    <div class="title-box">
      <i class="el-icon-reading"></i>
      <h2 class="title">码上考试系统</h2>
    </div>

    <!-- 用户 -->
     <div class="user">
      <!-- hello -->
      <span class="user-hello">你好，同学</span>
      <!-- 头像 -->
       <el-dropdown @command="handleCommand">
          <el-button class="user-icon" type="primary">
            <i class="el-icon-user-solid "></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <!-- <el-dropdown-item><router-link active-class="active" to="/PersonalPage">个人中心</router-link></el-dropdown-item> -->
            <el-dropdown-item command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
     </div>
  </div>
</template>

<script>
export default {
    name:'HeaderPage',
    methods:{
      handleCommand(command) {
      console.log('这里是handleCommand')
      if(command === 'logout'){
        console.log('这里是logout')
        localStorage.removeItem('userAccount')
        localStorage.removeItem('userName')
        this.$router.push('/login')
        this.$message.success('退出登录成功')
      }
    }
  }
}
</script>

<style scoped>
/* 总体布局 + 高度 + 背景颜色 + 字体颜色*/
.header{
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  background-color:  #7EBCDA;
  color: #ffffff;
}

/* 标题：宽度 + 内边距 */
.title-box{
  display: flex; /* 横向排列 */
  align-items: center; /* 垂直居中对齐 */
  gap: 10px; /* 图标与文字间距 */
  padding-left: 30px;
  width: 300px;
 
}
.title-box .el-icon-reading {
  font-size: 38px;
  font-weight: 600;
}

/* 清除标题默认外边距 */
.title {
  margin: 0;
  font-size: 24px;
}

/* 用户盒子:布局 + 高度 + 外边距 + 字体大小 + 行高  */
.user{
  display: flex;
  justify-content: center;
  height: 80px;
  margin-right: 30px;
  font-size: 18px;
  line-height: 80px;

}


/* 用户图标: 宽高 + 背景颜色 + 边框 + 外边距 + 字体大小 + 行高 */
.user-icon{
  width: 50px;
  height: 50px;
  background-color: transparent !important;
  border-color: transparent !important;
  border-radius: 50% !important;
  font-size: 30px !important;
  line-height: 50px !important;
  text-align: center !important;
}
.el-header{
  padding: 0 !important; /* 清除默认内边距 */
  height: 80px !important; /* 确保高度固定 */
}
</style>