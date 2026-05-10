<template>
  <div class="transcripts-container">
    <!-- 页面标题区域 -->
    <div class="page-header">
      <h2>我的成绩单</h2>
      <p>查看所有已完成考试的成绩详情</p>
    </div>

    <!-- 搜索区域 -->
    <div class="search-box">
      <el-input 
        v-model="searchKey" 
        placeholder="输入试卷名称搜索..." 
        prefix-icon="el-icon-search"
        @input="handleInputSearch" 
      ></el-input>
      <el-button 
        v-if="searchKey" 
        type="text" 
        icon="el-icon-circle-close"
        @click="resetSearch"
        class="reset-btn"
      ></el-button>
    </div>

    <!-- 成绩单卡片容器 -->
    <div class="transcript-card">
      <!-- 成绩单表格 -->
      <el-table
        :data="paginatedData"
        border
        stripe
        style="width: 100%;"
        :empty-text="isLoading ? '加载中...' : '暂无成绩单数据'"
        :header-cell-style="{background: '#f7f8fa', color: '#333', fontWeight: '500'}"
        :cell-style="{borderColor: '#ebeef5'}"
      >
        <el-table-column
          prop="testTitle"
          label="试卷名称"
          width="400"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="pastTime"
          label="用时"
          width="200"
          align="center"
        >
          <template slot-scope="scope">
            {{ formatPastTime(scope.row.pastTime) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="stuScore"
          label="成绩"
          width="200"
          align="center"
        >
          <template slot-scope="scope">
            <span class="score-value">{{ formatScore(scope.row.stuScore) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="totalScore"
          label="总分"
          width="200"
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.totalScore }} 分
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="160"
          align="center"
        >
          <template slot-scope="scope">
            <el-button 
              @click="handleViewDetail(scope.row)" 
              type="text" 
              size="small"
              icon="el-icon-view"
              class="view-detail-btn"
            >查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <div class="pagination-box" v-if="filteredTotal > 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredTotal"
          background
        ></el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'transcriptsPage',
  data() {
    return {
      userAccount: 'student001',
      allData: [],
      searchKey: '',
      isLoading: false,
      currentPage: 1,
      pageSize: 10,
    };
  },
  computed: {
    filteredData() {
      if (!this.searchKey) return this.allData;
      return this.allData.filter(item => 
        item.testTitle?.toLowerCase().includes(this.searchKey.toLowerCase())
      );
    },
    filteredTotal() {
      return this.filteredData.length;
    },
    paginatedData() {
      const startIndex = (this.currentPage - 1) * this.pageSize;
      return this.filteredData.slice(startIndex, startIndex + this.pageSize);
    }
  },
  mounted() {
    this.fetchAllData();
  },
  methods: {
    fetchAllData() {
      this.isLoading = true;
      // 模拟API请求
      setTimeout(() => {
        this.allData = [
          { testTitle: '高等数学（上）期末考试', pastTime: 1180, stuScore: 89, totalScore: 100 },
          { testTitle: '大学物理（下）期中考试', pastTime: 850, stuScore: 76, totalScore: 100 },
          { testTitle: '线性代数基础', pastTime: 520, stuScore: 92, totalScore: 100 },
          { testTitle: 'C语言程序设计', pastTime: 980, stuScore: 85, totalScore: 100 },
          { testTitle: '概率论与数理统计', pastTime: 1050, stuScore: null, totalScore: 100 },
        ];
        this.isLoading = false;
      }, 1000);

      /* 真实API请求
      this.$axios({
        url: 'http://dadd66a9.natappfree.cc/onexams/gettotalgrade',
        method: 'get',
        params: { userAccount: this.userAccount }
      }).then(res => {
        this.isLoading = false;
        if (res.data.code === 1) this.allData = res.data.data || [];
        else this.$message.error('获取成绩单失败');
      }).catch(error => {
        this.isLoading = false;
        console.error('请求错误：', error);
        this.$message.error('网络请求失败');
      });
      */
    },
    handleInputSearch() {
      this.currentPage = 1;
    },
    resetSearch() {
      this.searchKey = '';
      this.currentPage = 1;
    },
    handleViewDetail(row) {
      console.log('查看详情:', row);
      this.$message.info(`查看《${row.testTitle}》的详情`);
    },
    formatPastTime(seconds) {
      if (!seconds || seconds < 0) return '00:00';
      const min = Math.floor(seconds / 60).toString().padStart(2, '0');
      const sec = (seconds % 60).toString().padStart(2, '0');
      return `${min}:${sec}`;
    },
    formatScore(score) {
      return score === null || score === undefined ? '待评分' : `${score} 分`;
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1;
    },
    handleCurrentChange(val) {
      this.currentPage = val;
    }
  },
};
</script>

<style scoped>
/* 页面整体容器 */
.transcripts-container {
  width: 1200px;
  margin: 30px auto;
  padding: 30px 20px;
  background-color: #f4f5f7; /* 统一背景色 */
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

/* 页面标题 */
.page-header {
  margin-bottom: 25px;
  text-align: center;
}
.page-header h2 {
  color: #333;
  font-size: 24px;
  margin-bottom: 8px;
}
.page-header p {
  color: #999;
  font-size: 14px;
}

/* 搜索区域 */
.search-box {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  gap: 10px;
}
.search-box .el-input {
  flex: 1;
  max-width: 400px;
  height: 40px;
}
.search-box .el-input__inner {
  border-radius: 20px;
  border-color: #dcdfe6;
  transition: all 0.3s;
}
.search-box .el-input__inner:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}
.reset-btn {
  color: #999;
  font-size: 18px;
  cursor: pointer;
  transition: color 0.3s;
}
.reset-btn:hover {
  color: #f56c6c;
}

/* 成绩单卡片 */
.transcript-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden; /* 确保内部元素圆角生效 */
}

/* 分页区域 */
.pagination-box {
  padding: 15px 20px;
  text-align: right;
  background-color: #fff;
  border-top: 1px solid #ebeef5;
}
.pagination-box .el-pagination.is-background .btn-prev,
.pagination-box .el-pagination.is-background .btn-next,
.pagination-box .el-pagination.is-background .el-pager li {
  background-color: #f7f8fa;
  color: #666;
}
.pagination-box .el-pagination.is-background .el-pager li.is-active {
  background-color: #409eff;
  color: #fff;
}

/* 成绩数值样式 */
.score-value {
  font-size: 16px;
  font-weight: 500;
  color: #409eff;
}

/* 查看详情按钮 */
.view-detail-btn {
  color: #409eff;
  transition: color 0.3s, background-color 0.3s;
}
.view-detail-btn:hover {
  color: #66b1ff;
  background-color: #f0f7ff;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .transcripts-container {
    width: 95%;
    margin: 20px auto;
    padding: 20px 15px;
  }
}
</style>