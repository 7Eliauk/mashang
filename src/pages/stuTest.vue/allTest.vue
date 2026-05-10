<template>
  <div class="thirdFloor">
    <div class="thirdShow" v-for="item in testList" :key="item.id">
      <div class="testHeader">
        <div class="testStatus" :style="{background: item.background}">
          {{ item.testStatus }}
        </div>
        <i class="el-icon-document"></i>
        <span class="testTitle">{{ item.title }}</span>
        <p class="testDescription">{{ item.testDescription || '无考试描述' }}</p>
      </div>
      <div class="testBody">
        <!-- <p>得分：{{ item.score || '未评分' }}</p> -->
        <p>总分：{{ item.totalScore }}</p>
        <p>考试时长：{{ item.testTime }}</p>
        <p>开始时间：{{ item.startTime }}</p>
        <p>结束时间：{{ item.endTime }}</p>
        <p>创建人：{{ item.createrName }}</p>
      </div>
      <!-- <div class="testFooter">
        <el-button 
          type="primary" 
          :style="{background: item.background}"
          :disabled="['已完成', '未开始'].includes(item.btnText)" 
          @click="enterTest(item.id)"
        >
          
          {{ item.btnText }}
       
        </el-button>
      </div> -->
    </div>
  </div>
</template>

<script>
export default {
  name: 'AllTest',
  // 接收父组件传递的 testList 数据
  props: {
    testList: {
      type: Array,
      default: () => [] // 默认空数组，避免渲染报错
    }
  },
  methods: {
   
    
    // 复用父组件的 enterTest 逻辑（或单独实现）
   enterTest(id) {
  const currentTest = this.testList.find(item => item.id === id);
  if(currentTest.btnText !== '开始考试') {
    return; // 只有在按钮文本为“开始考试”时才允许进入考试
  }
  console.log('进入考试ID:', id);
  // 跳转到试卷页面，带上考试ID
  this.$router.push({ path: '/testPaper', query: { testId: id } });
}
  }
};
</script>

<!-- 复用父组件的样式，直接引入或复制 -->
<style scoped>
/* 复制父组件中 thirdFloor 及以下的所有样式，确保渲染一致 */
.thirdFloor {
  margin: 20px 90px 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 30px;
  padding: 20px;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}
.thirdShow {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s;
}
.thirdShow:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-color: #c0c4cc;
}
.testHeader {
  font-size: 18px;
  font-weight: 600;
  padding: 15px 20px;
  position: relative;
  border-bottom: 1px solid #f0f0f0;
}
.testStatus {
  position: absolute;
  right: 15px;
  top: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  color: white;
  font-weight: normal;
}
.testHeader i {
  margin-right: 8px;
  color: #409eff;
}
.testTitle {
  display: inline-block;
  max-width: 70%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.testBody {
  font-size: 14px;
  padding: 15px 20px;
  line-height: 2;
  color: #606266;
}
.testBody p {
  margin: 0;
  display: flex;
  justify-content: space-between;
}
.testBody p span:last-child {
  color: #303133;
}
.testFooter {
  padding: 10px 20px;
  border-top: 1px solid #e3e2e2;
  text-align: right;
  font-size: 15px;
  font-weight: 500;
}
.testFooter button a{
  color: #ffffff !important;
}
.testDescription{
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}
</style>