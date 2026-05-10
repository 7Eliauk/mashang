<template>
  <el-container>
    <el-header>
      <HeaderPage></HeaderPage>
    </el-header>
    <el-container>
      <el-aside width="200px">
         <AsidePage></AsidePage>
      </el-aside>
      <el-main>
        <router-view class="page-content"></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import HeaderPage from '../components/Header.vue'  // 注意组件名与导出名称一致
import AsidePage from '../components/Aside.vue'

export default {
  name: 'teacherHome',
  // 修复：组件注册用 components（复数），不是 comments
  components: {
    HeaderPage,
    AsidePage
  },
}
</script>

<style scoped>
/* 所有盒子内外边距为0 */
*{
  padding: 0;
  margin: 0;
  font-size: large;
}

/* 卡片:内外边距 */
.el-card {
  margin: 10px; 
}

/* 头部：高度 + 内边距 + 盒子阴影 */
.el-header{
  height: 10% !important;
  padding: 0 !important;
  border-bottom: 1px solid #8a8989;
}
.home-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  display: flex;
  flex: 1;  
  height: calc(100vh - 80px); 
}

.page-content {
  flex: 1;  
  padding: 20px;
  overflow-y: auto;  
  background-color: #f5f7fa;
}
</style>