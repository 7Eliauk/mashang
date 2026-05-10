<template>
  <div class="thirdFloor">
    <div v-if="testList.length === 0" class="empty-tip">暂无已完成的考试</div>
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
        <!-- 已完成考试新增“正确率”显示（可选优化） -->
        <p v-if="item.score !== '未评分'">
          正确率：{{ ((item.score / (item.totalScore.replace('分', ''))) * 100).toFixed(1) }}%
        </p>
      </div>
      <div class="testFooter">
        <el-button 
          type="primary" 
          :style="{background: item.background}"
          @click="enterTest(item.id)"
        >
          <router-link to="/testPaper/result">{{ item.btnText }}</router-link>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Completed', // 组件名对应“已完成”
  props: {
    testList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    enterTest(id) {
      console.log('查看已完成考试详情，ID:', id);
      // 跳转到考试结果页面（需创建result子路由）
      this.$router.push({ path: '/testPaper/result', query: { examId: id } });
    }
  }
};
</script>

<style scoped>
/* 完全复用前两个组件的样式，无额外修改 */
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
.empty-tip {
  grid-column: 1 / -1;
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