<template>
  <div class="test-container">
    <div class="back-btn">
      <el-button type="text" icon="el-icon-back" @click="goBack">返回主页</el-button>
    </div>
    <div class="firstFloor">
      <i class="el-icon-tickets"></i>
      <span class="firstFloorx">考试中心</span>
      <div class="firstFloory">查看并参加当前可用的考试</div>
    </div>
    <div class="secondFloor">
      <el-menu 
        :default-active="activeIndex" 
        class="el-menu-demo" 
        mode="horizontal" 
        @select="handleSelect"
      >
        <el-menu-item index="1">
          <router-link to="/studentTest/allTest">
            <i class="el-icon-menu"></i>
          <span>全部</span></router-link>
        </el-menu-item>
        <el-menu-item index="2">
          <router-link to="/studentTest/underWay">
            <i class="el-icon-video-play"></i>
          <span>进行中</span></router-link>
        </el-menu-item>
        <el-menu-item index="3">
          <router-link to="/studentTest/notStart">
            <i class="el-icon-time"></i>
          <span>未开始</span></router-link>
        </el-menu-item>
        <el-menu-item index="4">
          <router-link to="/studentTest/completed">
            <i class="el-icon-check"></i>
          <span>已完成</span></router-link>
        </el-menu-item>
      </el-menu>
      <el-form :inline="true" :model="formInline" class="demo-form-inline">
        <div class="search">
          <el-form-item>
            <el-input v-model="formInline.keyword" placeholder="请输入考试名称搜索"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch">搜索</el-button>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <router-view :testList="filteredTestList"></router-view>
  </div>
</template>

<script>
import axios from 'axios';
export default {
  name: 'StudentTest',
  data() {
    return {
      activeIndex: '1',
      formInline: { keyword: '' },
      allTestData: [],
      filteredTestList: [],
      statusMap: {
        '1': 'all',
        '2': '进行中',
        '3': '未开始',
        '4': '已完成'
      }
    }
  },
  mounted() {
    // 修复：初始加载全部数据，传参确保status有效
    this.fetchTestDataByStatus('all');
  },
  watch: {
    // 修复：合并重复watch，同时处理索引匹配和数据筛选
    $route(to) {
      const status = to.meta.status || 'all';
      // 1. 同步导航选中状态
      this.activeIndex = Object.entries(this.statusMap).find(([key, val]) => val === status)?.[0] || '1';
      // 2. 筛选对应状态数据（确保allTestData已加载）
      if (this.allTestData.length > 0) {
        this.filterTestData(status);
      } else {
        // 若数据未加载，重新请求该状态数据
        this.fetchTestDataByStatus(status);
      }
    }
  },
  methods: {
    goBack() {
        this.$router.push('/student/home');
    },

    // 修复：请求后端数据（确保status有效，数据加载后更新筛选列表）
    fetchTestDataByStatus(status = 'all') {
      this.$message.info(`正在加载${status === 'all' ? '全部' : status}考试数据`);
      axios.get('	http://dadd66a9.natappfree.cc/exam/usergetexam', {
        params: {
          testStatus: status === 'all' ? '' : status
        }
      })
      .then(res => {
        console.log('接口返回数据：', res);
        if (res && res.data.code === 1 && Array.isArray(res.data.data.records)) {
          this.$message.success(`${status === 'all' ? '全部' : status}考试数据加载成功`);
          this.allTestData = this.formatTestData(res.data.data.records);
          console.log('加载的全部考试数据allTestData：', this.allTestData);
          // 加载完成后，直接筛选当前状态数据
          this.filterTestData(status);
        } else {
          this.$message.warning('接口返回数据格式异常');
          this.allTestData = [];
          this.filteredTestList = [];
        }
      })
      .catch(error => {
        console.error(`请求${status}数据失败：`, error);
        this.$message.error(`加载${status === 'all' ? '全部' : status}考试数据失败，请重试`);
        this.allTestData = [];
        this.filteredTestList = [];
      });
    },

    // 数据格式转换（保持不变）
    formatTestData(rawList) {
      const statusMap = {
        '进行中': { testStatus: '进行中', background: '#409eff', btnText: '进入考试' },
        '未开始': { testStatus: '未开始', background: '#fa9d3b', btnText: '考试未开始' },
        '已完成': { testStatus: '已完成', background: '#67c23a', btnText: '查看详情' }
      };
      return rawList.map(item => {
        const statusInfo = statusMap[item.testStatus] || statusMap['未开始'];
        return {
          id: item.testId || '',
          title: item.testTitle || '未命名考试',
          testStatus: statusInfo.testStatus,
          testDescription: item.testDescription,
          score: item.userScore ?? '未评分',
          totalScore: `${item.totalScore || 0}分`,
          testTime: `${item.testTime/60 || 0}分钟`,
          startTime: item.startTime || '暂无',
          endTime: item.endTime || '暂无',
          createrName: item.createrName || '未知创建人',
          background: statusInfo.background,
          btnText: statusInfo.btnText
        };
      });
    },

    // 修复：导航切换事件（确保路由和数据请求同步）
    handleSelect(index) {
      this.activeIndex = index;
      const status = this.statusMap[index];
      const targetRoute = this.getRouteByStatus(status);
      // 1. 路由不一致则跳转
      if (this.$route.path !== targetRoute) {
        this.$router.replace(targetRoute);
      }
      // 2. 强制请求该状态的后端数据（确保数据最新）
      this.fetchTestDataByStatus(status);
    },

    // 修复：状态筛选核心方法（确保筛选逻辑正确）
    filterTestData(status) {
      if (status === 'all') {
        // 全部状态：显示所有数据
        this.filteredTestList = [...this.allTestData];
      } else {
        // 按状态筛选：精准匹配testStatus
        this.filteredTestList = this.allTestData.filter(item => item.testStatus === status);
      }
      // 筛选后反馈结果数量
      // this.$message.info(`共找到${this.filteredTestList.length}个${status === 'all' ? '全部' : status}考试`);
    },

    // 状态映射路由（保持不变）
    getRouteByStatus(status) {
      const routeMap = {
        'all': '/studentTest/allTest',
        '进行中': '/studentTest/underWay',
        '未开始': '/studentTest/notStart',
        '已完成': '/studentTest/completed'
      };
      return routeMap[status] || '/studentTest/allTest';
    },

    // 搜索功能（同步修复：基于筛选后的数据搜索）
    onSearch() {
      const keyword = this.formInline.keyword.trim();
      const status = this.statusMap[this.activeIndex];
      // 先筛选状态，再搜索关键词
      this.filterTestData(status);
      if (keyword) {
        const result = this.filteredTestList.filter(item => 
          item.title.toLowerCase().includes(keyword.toLowerCase())
        );
        this.filteredTestList = result;
        // this.$message.info(`搜索到${result.length}个匹配考试`);
        if (result.length === 0) {
          // this.$message.warning('未找到匹配的考试');
        }
      }
    }
  }
}
</script>

<style scoped>

.test-container {
  background-color: #f5f3f3;
  padding-bottom: 50px;
}
/* 返回按钮样式 */
.back-btn {
  padding: 20px 90px 0;
}
.back-btn .el-button {
  color: #5e5f60;
  font-size: 14px;
}
.back-btn .el-button:hover {
  color: #66b1ff;
  background-color: #f0f9ff;
}
/* 第一层 */
.firstFloor {
  margin-left: 90px;
  padding-top: 30px;
}

.firstFloor i {
  font-size: 28px;
  margin-right: 10px;
  color: #409eff;
}

.firstFloorx {
  font-size: 28px;
  font-weight: 700;
}

.firstFloory {
  font-size: 15px;
  color: #636363;
  margin-top: 8px;
  display: block;
}

.secondFloor {
  background-color: white;
  margin: 20px 90px 0;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.search {
  display: flex;
  align-items: center;
  gap: 10px;
}

.el-input {
  width: 240px;
}

.el-menu-item {
  padding: 0 40px;
}

/* 第三层考试列表 */
.thirdFloor {
  margin: 20px 90px 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); /* 自适应列数 */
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

/* 试卷标题行 */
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

/* 试卷详情行 */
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

/* 操作按钮区域 */
.testFooter {
  padding: 10px 20px;
  border-top: 1px solid #e3e2e2;
  text-align: right;
  font-size: 15px;
  font-weight: 500;
}
.testFooter button a{
    color: #ffffff !important
}
</style>