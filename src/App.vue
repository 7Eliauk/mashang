<template>
  <div id="app">
    <!-- 路由出口：所有匹配的路由组件都会渲染到这里 -->
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
/* 全局基础样式（作用于整个应用） */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}

/* 解决 Element UI 组件的一些全局样式问题 */
.el-container {
  height: 100vh !important;
}

/* 全局滚动条样式优化（可选） */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-thumb {
  background-color: #ccc;
  border-radius: 4px;
}

::-webkit-scrollbar-track {
  background-color: #f5f5f5;
}
</style>