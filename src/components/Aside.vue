<template>
  <div style="height: 100%;">
    <!-- 侧边导航栏（全部改为一级导航） -->
    <el-col :span="12">
      <el-menu
        :default-active="$route.path" 
        class="el-menu-vertical-demo"
        background-color="#4D58B5"
        text-color="#fff"
        active-text-color="#ffd04b"
        router  
      >
        <!-- 1、我的考试（一级导航） -->
        <el-menu-item index="/teacher/myTest">
          <i class="el-icon-tickets"></i>
          <span>我的考试</span>
        </el-menu-item>

        <!-- 2、题库列表（一级导航） -->
        <el-menu-item index="/teacher/myQuestion">
          <i class="el-icon-document"></i>
          <span>题库列表</span>
        </el-menu-item>

        <!-- 3、学生成绩查询（一级导航） -->
        <el-menu-item index="/teacher/studentScore">
          <i class="el-icon-receiving"></i>
          <span>学生成绩查询</span>
        </el-menu-item>
      </el-menu>
    </el-col>
  </div>
</template>

<script>
export default {
  name: 'AsidePage'
}
</script>

<style scoped>
/* 导航栏：宽度、高度100%，铺满父容器 */
.el-col-12,
.el-menu-vertical-demo {
  width: 100% !important;
  height: 100% !important;
}

/* 一级导航栏样式：统一高度、字体大小、内边距 */
.el-menu-vertical-demo .el-menu-item {
  height: 60px !important;  /* 导航项高度 */
  line-height: 60px !important;  /* 文字垂直居中 */
  font-size: 18px !important;  /* 统一字体大小（可根据需求调整） */
  padding-left: 30px !important;  /* 文字不贴边，更美观 */
  transition: all 0.2s ease;  /* hover 过渡效果 */
}

/* 导航项 hover 效果：加深背景色 */
.el-menu-vertical-demo .el-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

/* 选中项样式：左侧高亮边框 + 深色背景 */
.el-menu-vertical-demo .el-menu-item.is-active {
  background-color: #3A46A1 !important;
  border-left: 3px solid #ffd04b !important;
}

/* 图标与文字间距调整 */
.el-menu-vertical-demo .el-menu-item i {
  margin-right: 12px !important;
  font-size: 18px !important;  /* 图标大小与字体协调 */
}
</style>