<template>
  <div class="thirdFloor">
    <!-- 无数据提示（优化体验） -->
    <div v-if="testList.length === 0" class="empty-tip">暂无进行中的考试</div>
    <!-- 考试卡片（与AllTest完全一致） -->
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
      <div class="testFooter">
        <el-button 
          type="primary" 
          :style="{background: item.background}"
          @click="enterTest(item.id)"
        >
        {{ item.btnText }}
          
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'UnderWay', // 组件名对应“进行中”
  props: {
    testList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    enterTest(id) {
      console.log(333);
      
      console.log('进入进行中考试ID:', id);
      // 跳转时携带考试ID（可选，方便考试页面获取）
      this.$router.push({ name: 'testPaper', query: { testId: id } });

    }
  }
};
</script>

<style scoped>
/* 完全复用AllTest的样式，仅新增无数据提示 */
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
.testFooter button a {
  color: #ffffff !important;
}
/* 无数据提示样式 */
.empty-tip {
  grid-column: 1 / -1; /* 占满所有列 */
  text-align: center;
  padding: 50px 0;
  color: #909399;
  font-size: 16px;
}
.testDescription{
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}
</style>