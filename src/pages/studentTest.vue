<template>
  <div class="test-container">
    <!-- 返回按钮 -->
    <div class="back-btn">
      <el-button type="text" icon="el-icon-back" @click="goBack">返回主页</el-button>
    </div>

    <!-- 页面标题 -->
    <div class="firstFloor">
      <i class="el-icon-tickets"></i>
      <span class="firstFloorx">考试中心</span>
      <div class="firstFloory">查看并参加当前可用的考试</div>
    </div>

    <!-- 状态选择行（与考试显示框等宽） -->
    <div class="filter-bar">
      <!-- 考试状态菜单 -->
      <el-menu 
        :default-active="activeIndex" 
        class="status-menu" 
        mode="horizontal" 
        @select="handleSelect"
      >
        <el-menu-item index="1">
          <router-link to="/studentTest/allTest">
            <i class="el-icon-menu"></i>
            <span>全部</span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="2">
          <router-link to="/studentTest/underWay">
            <i class="el-icon-video-play"></i>
            <span>进行中</span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="3">
          <router-link to="/studentTest/notStart">
            <i class="el-icon-time"></i>
            <span>未开始</span>
          </router-link>
        </el-menu-item>
        <el-menu-item index="4">
          <router-link to="/studentTest/completed">
            <i class="el-icon-check"></i>
            <span>已完成</span>
          </router-link>
        </el-menu-item>
      </el-menu>

      <!-- 搜索筛选区 -->
      <el-form :inline="true" :model="formInline" class="search-form">
        <el-form-item label="考试名称" class="form-item">
          <el-input 
            v-model="formInline.keyword" 
            placeholder="请输入考试名称" 
            style="width: 160px;"
          ></el-input>
        </el-form-item>

        <el-form-item label="开始时间≥" class="form-item">
          <el-date-picker
            v-model="formInline.startTime"
            type="date"
            placeholder="选择日期"
            value-format="yyyy-MM-dd"
            :editable="false"
            style="width: 140px;"
          ></el-date-picker>
        </el-form-item>

        <el-form-item label="结束时间≤" class="form-item">
          <el-date-picker
            v-model="formInline.endTime"
            type="date"
            placeholder="选择日期"
            value-format="yyyy-MM-dd"
            :editable="false"
            style="width: 140px;"
          ></el-date-picker>
        </el-form-item>

        <el-form-item class="form-item">
          <el-button type="primary" @click="onSearch">搜索</el-button>
          <el-button @click="resetSearch" style="margin-left: 8px;">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 考试显示框（与状态选择行等宽） -->
    <div class="thirdFloor">
      <div v-for="(item, index) in filteredTestList" :key="index" class="thirdShow">
        <!-- 考试卡片头部 -->
        <div class="testHeader">
          <i class="el-icon-document"></i>
          <span class="testTitle">{{ item.title }}</span>
          <span class="testStatus" :style="{ backgroundColor: item.background }">
            {{ item.testStatus }}
          </span>
        </div>

        <!-- 考试卡片内容 -->
        <div class="testBody">
          <p><span>创建人：</span><span>{{ item.createrName }}</span></p>
          <p><span>考试时长：</span><span>{{ item.testTime }}</span></p>
          <p><span>总分：</span><span>{{ item.totalScore }}</span></p>
          <p><span>开始时间：</span><span>{{ item.startTime }}</span></p>
          <p><span>结束时间：</span><span>{{ item.endTime }}</span></p>
          <p v-if="item.testStatus === '已完成'">
            <span>我的得分：</span><span>{{ item.score }}</span>
          </p>
        </div>

        <!-- 考试卡片底部按钮 -->
        <!-- 考试卡片底部按钮 -->
        <div class="testFooter">
          <el-button 
            :style="{ backgroundColor: item.background, borderColor: item.background }"
          >
            <router-link 
              :to="item.testStatus === '已完成' 
                ? `/studentTest/detail/${item.id}` 
                : `/student/home/testPaper?testId=${item.id}`"  
            >
              {{ item.btnText }}
            </router-link>
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import { DatePicker } from 'element-ui'; // 局部注册日期选择器，确保生效

export default {
  name: 'StudentTest',
  components: {
    ElDatePicker: DatePicker
  },
  data() {
    return {
      activeIndex: '1', // 默认选中「全部」状态
      formInline: {
        keyword: '', // 考试名称关键词
        startTime: '', // 开始时间筛选
        endTime: '' // 结束时间筛选
      },
      allTestData: [], // 全部考试原始数据
      filteredTestList: [], // 筛选后的考试数据
      statusMap: {
        '1': 'all',
        '2': '进行中',
        '3': '未开始',
        '4': '已完成'
      }
    }
  },
  // 页面挂载时加载全部考试数据
  mounted() {
    this.fetchTestDataByStatus('all');
  },
  // 监听路由变化，同步状态选择
  watch: {
    $route(to) {
      const status = to.meta.status || 'all';
      this.activeIndex = Object.entries(this.statusMap).find(([key, val]) => val === status)?.[0] || '1';
      // 已有数据则直接筛选，无数据则重新请求
      this.allTestData.length > 0 ? this.filterTestData(status) : this.fetchTestDataByStatus(status);
    }
  },
  methods: {
    // 返回主页
    goBack() {
      this.$router.push('/student/home');
    },

    // 根据状态请求考试数据
    fetchTestDataByStatus(status = 'all') {
      // this.$message.info(`正在加载${status === 'all' ? '全部' : status}考试数据`);
      axios.get('http://dadd66a9.natappfree.cc/exam/usergetexam', {
        params: { testStatus: status === 'all' ? '' : status }
      })
      .then(res => {
        if (res && res.data.code === 1 && Array.isArray(res.data.data.records)) {
          this.$message.success(`${status === 'all' ? '全部' : status}考试数据加载成功`);
          this.allTestData = this.formatTestData(res.data.data.records);
          this.filterTestData(status); // 加载后执行筛选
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

    // 格式化考试数据（添加状态样式、按钮文本等）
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
          startDate: item.startTime ? item.startTime.split(' ')[0] : '暂无',
          endDate: item.endTime ? item.endTime.split(' ')[0] : '暂无',
          createrName: item.createrName || '未知创建人',
          background: statusInfo.background,
          btnText: statusInfo.btnText
        };
      });
    },

    // 状态选择切换事件
    handleSelect(index) {
      this.activeIndex = index;
      const status = this.statusMap[index];
      const targetRoute = this.getRouteByStatus(status);
      // 路由不同则跳转
      if (this.$route.path !== targetRoute) {
        this.$router.replace(targetRoute);
      }
      // 请求对应状态的考试数据
      this.fetchTestDataByStatus(status);
    },

    // 核心筛选逻辑（状态+名称+时间）
    filterTestData(status) {
      let result = [...this.allTestData];

      // 1. 状态筛选
      if (status !== 'all') {
        result = result.filter(item => item.testStatus === status);
      }

      // 2. 名称关键词筛选（不区分大小写）
      if (this.formInline.keyword.trim()) {
        const keyword = this.formInline.keyword.trim().toLowerCase();
        result = result.filter(item => 
          item.title.toLowerCase().includes(keyword)
        );
      }

      // 3. 开始时间筛选（考试开始日期 >= 选择日期）
      if (this.formInline.startTime) {
        const selectStart = new Date(this.formInline.startTime);
        result = result.filter(item => {
          if (item.startDate === '暂无') return false;
          return new Date(item.startDate) >= selectStart;
        });
      }

      // 4. 结束时间筛选（考试结束日期 <= 选择日期）
      if (this.formInline.endTime) {
        const selectEnd = new Date(this.formInline.endTime);
        result = result.filter(item => {
          if (item.endDate === '暂无') return false;
          return new Date(item.endDate) <= selectEnd;
        });
      }

      // 筛选结果赋值
      this.filteredTestList = result;
      // this.$message.info(`共找到${this.filteredTestList.length}个符合条件的考试`);
    },

    // 搜索按钮点击事件
    onSearch() {
      // 时间逻辑校验（开始时间不能晚于结束时间）
      if (this.formInline.startTime && this.formInline.endTime) {
        if (new Date(this.formInline.startTime) > new Date(this.formInline.endTime)) {
          this.$message.warning('开始时间不能晚于结束时间');
          return;
        }
      }
      // 执行筛选（当前状态）
      this.filterTestData(this.statusMap[this.activeIndex]);
    },

    // 重置搜索条件
    resetSearch() {
      this.formInline = {
        keyword: '',
        startTime: '',
        endTime: ''
      };
      // 重置后重新筛选
      this.filterTestData(this.statusMap[this.activeIndex]);
    },

    // 根据状态获取对应路由
    getRouteByStatus(status) {
      const routeMap = {
        'all': '/studentTest/allTest',
        '进行中': '/studentTest/underWay',
        '未开始': '/studentTest/notStart',
        '已完成': '/studentTest/completed'
      };
      return routeMap[status] || '/studentTest/allTest';
    }
  }
}
</script>

<style scoped>
/* 页面整体背景 */
.test-container {
  background-color: #f5f3f3;
  padding: 0 20px 50px;
  min-height: 100vh;
}

/* 返回按钮样式 */
.back-btn {
  padding: 20px 0 0;
}
.back-btn .el-button {
  color: #5e5f60;
  font-size: 14px;
}
.back-btn .el-button:hover {
  color: #66b1ff;
  background-color: #f0f9ff;
}

/* 页面标题样式 */
.firstFloor {
  padding: 30px 0;
}
.firstFloor i {
  font-size: 28px;
  margin-right: 10px;
  color: #409eff;
}
.firstFloorx {
  font-size: 28px;
  font-weight: 700;
  color: #333;
}
.firstFloory {
  font-size: 15px;
  color: #636363;
  margin-top: 8px;
  display: block;
}

/* 状态选择行（与考试显示框等宽） */
.filter-bar {
  width: 100%;
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  padding: 0 20px;
  height: 60px;
  margin-bottom: 20px;
  box-sizing: border-box; /* 确保padding不撑大宽度 */
}

/* 状态菜单样式 */
.status-menu {
  flex: 0 0 auto;
  height: 100%;
  border-bottom: none !important; /* 去掉默认底部边框 */
}
.status-menu .el-menu-item {
  padding: 0 25px;
  height: 60px;
  line-height: 60px;
  font-size: 14px;
}
.status-menu .el-menu-item.is-active {
  color: #409eff !important;
  border-bottom: 2px solid #409eff !important; /* 选中状态下划线 */
}

/* 搜索区样式 */
.search-form {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end; /* 靠右对齐 */
  flex-wrap: wrap; /* 小屏幕自动换行 */
  gap: 12px; /* 表单项间距 */
  padding: 10px 0;
  overflow: visible; /* 防止日期选择器下拉框被裁剪 */
}

/* 表单项样式 */
.form-item {
  margin-bottom: 0 !important; /* 去掉默认底部间距 */
}
.form-item .el-form-item__label {
  font-size: 13px;
  color: #666;
  padding-right: 8px;
}
.el-input, .el-date-picker {
  font-size: 13px;
}
.el-button {
  font-size: 13px;
  padding: 8px 16px;
}

/* 考试显示框（与状态选择行等宽） */
.thirdFloor {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); /* 自适应列数 */
  gap: 30px; /* 卡片间距 */
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  box-sizing: border-box; /* 确保padding不撑大宽度 */
}

/* 考试卡片样式 */
.thirdShow {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s; /*  hover动画过渡 */
}
.thirdShow:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1); /* hover阴影加深 */
  border-color: #c0c4cc;
}

/* 考试卡片头部 */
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
  color: #fff;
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
  text-overflow: ellipsis; /* 标题过长省略 */
}

/* 考试卡片内容 */
.testBody {
  font-size: 14px;
  padding: 15px 20px;
  line-height: 2;
  color: #606266;
}
.testBody p {
  margin: 0;
  display: flex;
  justify-content: space-between; /* 内容左右对齐 */
}
.testBody p span:last-child {
  color: #303133; /* 数值颜色加深 */
}

/* 考试卡片底部 */
.testFooter {
  padding: 10px 20px;
  border-top: 1px solid #e3e2e2;
  text-align: right;
  font-size: 15px;
  font-weight: 500;
}
.testFooter button a {
  color: #fff !important; /* 按钮链接白色 */
}

/* 响应式适配（小屏幕） */
@media (max-width: 1200px) {
  .filter-bar {
    flex-direction: column; /* 垂直排列 */
    height: auto;
    padding: 15px 20px;
  }
  .status-menu {
    width: 100%;
    margin-bottom: 15px;
  }
  .search-form {
    justify-content: flex-start; /* 靠左对齐 */
  }
  .thirdFloor {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); /* 小屏幕卡片宽度减小 */
  }
}
</style>