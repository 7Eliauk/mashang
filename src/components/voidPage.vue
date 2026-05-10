<template>
 <div id="app">
    <!-- 头部 -->
    <el-header>
      <StuHeader></StuHeader>
    </el-header>
    <!-- <StudentMain></StudentMain> -->
     <router-view></router-view>
    

  </div>
</template>

<script>
import StuHeader from '../components/StuHeader.vue'

export default {
  name: 'voidPage',
  components: {StuHeader }
}
</script>

<style>
/* 头部：高度 + 内边距 + 盒子阴影 */
.el-header{
  height: 80px !important;
  padding: 0 !important;
  border-bottom: 1px solid #8a8989;
}
</style>