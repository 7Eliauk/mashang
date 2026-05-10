<template>
  <el-row :gutter="20" class="page-container">
    <!-- 左侧统计区域：学生基础信息统计 -->
    <el-col :span="10">
      <el-card class="stat-card">
        <div slot="header" class="card-header-main">
          <span>学生信息统计</span> 
        </div>

        <!-- 核心统计指标 -->
        <el-row :gutter="15" class="statistic-row">
          <!-- 学生总数 -->
          <el-col :span="8" class="stat-col">
            <div class="stat-item">
              <div class="stat-label">学生总数</div>
              <div class="stat-value">{{ totalStudents }}</div>
              <div class="stat-desc">人</div>
            </div>
          </el-col>
          <!-- 男生比例 -->
          <el-col :span="8" class="stat-col">
            <div class="stat-item">
              <div class="stat-label">男生比例</div>
              <div class="stat-value">{{ maleRatio }}%</div> <!-- 百分比显示 -->
              <div class="stat-desc">共{{ maleCount }}人</div>
            </div>
          </el-col>
          <!-- 女生比例 -->
          <el-col :span="8" class="stat-col">
            <div class="stat-item">
              <div class="stat-label">女生比例</div>
              <div class="stat-value">{{ femaleRatio }}%</div>
              <div class="stat-desc">共{{ femaleCount }}人</div>
            </div>
          </el-col>
        </el-row>

        <!-- 分布图表：性别分布 + 班级人数分布（切换显示） -->
        <div class="chart-section">
          <div class="chart-header">
            <i class="el-icon-pie-chart"></i>
            <span>学生分布</span>
            <!-- 图表按钮 -->
            <el-radio-group v-model="activeChart" size="mini" class="chart-switch">
              <el-radio-button label="gender">性别分布</el-radio-button>
            </el-radio-group>
          </div>
          <div class="chart-container" ref="studentChart"></div>
        </div>
      </el-card>
    </el-col>

    <!-- 右侧学生成绩区域 -->
    <el-col :span="14">
      <!-- 搜索卡片 -->
      <el-card class="search-card">
        <el-form class="search-form" :model="searchForm" :inline="true">
          <!-- 学号 -->
          <el-form-item label="学号" label-width="60px">
            <el-input 
              v-model="searchForm.userAccount" 
              placeholder="请输入学号" 
              size="mini" 
              style="width: 180px"
              clearable>
            </el-input>
          </el-form-item>
          <!-- 姓名 -->
          <el-form-item label="姓名" label-width="60px">
            <el-input 
              v-model="searchForm.name" 
              placeholder="请输入姓名" 
              size="mini" 
              style="width: 180px"
              clearable>
            </el-input>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 学生列表卡片 -->
      <el-card class="student-table-card">
        <el-table 
          :data="filteredStudents" 
          height="600"
          border  
          style="width: 100%;font-size: large;"
          :header-cell-style="{ background: '#f5f7fa' }">
          <!-- 序号 -->
          <el-table-column type="index" label="序号" width="180"></el-table-column>
          <!-- 学号 -->
          <el-table-column prop="userAccount" label="学号" width="180"></el-table-column>
          <!-- 姓名 -->
          <el-table-column prop="name" label="姓名" width="200"></el-table-column>
          <!-- 操作 -->
          <el-table-column fixed="right" label="操作" width="180">
            <template slot-scope="scope">
              <el-button 
                type="text" 
                size="small" 
                @click="openScoreDetail(scope.row)"
                :disabled="!scope.row.userAccount">
                查看成绩
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空状态 -->
        <!-- <div v-if="filteredStudents.length === 0" class="empty-state">
          <el-empty description="暂无学生数据"></el-empty>
        </div> -->
      </el-card>
    </el-col>

    <!-- 学生成绩详情弹窗 -->
    <!-- 学生成绩详情弹窗 -->
    <el-dialog 
      title="学生成绩详情" 
      :visible.sync="detailVisible" 
      width="47%"  
      :before-close="handleClose"
      custom-class="score-detail-dialog">  
      
      <!-- 头部信息卡片 -->
      <div class="student-info-card">
        <div class="student-avatar">
          <el-avatar icon="el-icon-user" size="large"></el-avatar>
        </div>
        <div class="student-main-info">
          <h3 class="student-name">{{ currentStudent.name || '未知姓名' }}</h3>
          <div class="student-meta">
            <span class="meta-item"><i class="el-icon-user-solid"></i> 学号：{{ currentStudent.userAccount || '未知' }}</span>
            <span class="meta-item"><i class="el-icon-calendar"></i> 考试次数：<span class="count">{{ currentStudentScores.length }}</span></span>
            <span class="meta-item" v-if="currentStudentScores.length > 0">
              <i class="el-icon-line-chart"></i> 平均成绩：
              <span class="avg-score">
                {{ (currentStudentScores.reduce((sum, item) => sum + Number(item.score), 0) / currentStudentScores.length).toFixed(1) }}
              </span>
            </span>
          </div>
        </div>
      </div>

      <!-- 成绩表格区域 -->
      <div class="scores-container" v-if="currentStudentScores.length > 0">
        <el-table 
          :data="currentStudentScores" 
          border 
          style="width: 100%"
          :header-cell-style="{ 
            background: '#f0f2f5', 
            color: '#303133',
            fontWeight: '500',
            borderBottom: '1px solid #e4e7ed'
          }"
          :row-class-name="({row}) => row.score < 60 ? 'score-fail-row' : 'score-pass-row'">
          <!-- 考试名称 -->
          <el-table-column 
            prop="testName" 
            label="考试名称" 
            width="400">
            <template slot-scope="scope">
              <div class="test-name">{{ scope.row.testName }}</div>
            </template>
          </el-table-column>
          <!-- 成绩 -->
          <el-table-column 
            prop="score" 
            label="成绩" 
            width="150"
            align="center">
            <template slot-scope="scope">
              <div class="score-badge" :class="scope.row.score < 60 ? 'fail' : 'pass'">
                {{ scope.row.score }}
              </div>
            </template>
          </el-table-column>
          <!-- 考试时间 -->
          <el-table-column 
            prop="pastTime" 
            label="考试时间" >
            <template slot-scope="scope">
              <div class="test-time">{{ scope.row.pastTime || '未知时间' }}</div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 空状态优化 -->
      <div v-if="!currentStudentScores.length" class="empty-score-state">
        <el-empty 
          description="暂无成绩记录">
        </el-empty>
      </div>

      <!-- 底部按钮 -->
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailVisible = false" size="mini">关闭</el-button>
      </div>
    </el-dialog>
  </el-row>
</template>

<script>
import * as echarts from 'echarts' // 确保已安装echarts
export default {
  name: 'StudentScore',
  data() {
    return {
      // 统计指标（替换原成绩相关指标）
      totalStudents: 0,
      maleCount: 0,       // 男生人数
      femaleCount: 0,     // 女生人数
      maleRatio: 0,       // 男生比例（%）
      femaleRatio: 0,     // 女生比例（%）
      // classCount: 0,      // 班级数量
      classDistribution: {}, // 班级人数分布（{班级名: 人数}）
      activeChart: 'gender', // 当前显示的图表（gender/class）
      studentChartInstance: null, // 图表实例
      // 搜索表单
      searchForm: {
        userAccount: '',
        name: ''
      },
      // 学生列表（对应后端StudentVo）
      allStudents: [],
      // 详情弹窗控制
      detailVisible: false,
      currentStudent: {},
      currentStudentScores: [] // 对应后端StudentScore
    }
  },
  mounted() {
    // 页面加载时获取所有学生列表
    this.fetchStudentList()
  },
  computed: {
    // 重点：学生搜索过滤逻辑（参考你的filteredTest实现）
    filteredStudents() {
      const { userAccount, name } = this.searchForm
      // 遍历原始学生列表，逐个匹配条件
      return this.allStudents.filter(student => {
        // 1. 学号匹配：搜索框有值时才过滤，支持模糊匹配，忽略大小写
        const matchAccount = userAccount
          ? (student.userAccount?.toLowerCase() || '').includes(userAccount.toLowerCase())
          : true; // 空值时不过滤

        // 2. 姓名匹配：同上逻辑
        const matchName = name
          ? (student.name?.toLowerCase() || '').includes(name.toLowerCase())
          : true; // 空值时不过滤

        // 必须同时满足学号和姓名条件
        return matchAccount && matchName;
      })
    }
  },
  methods: {
    // 获取学生列表后，计算基础信息统计（替换原calculateStatistics）
    fetchStudentList() {
      this.$axios({
        url: '	http://dadd66a9.natappfree.cc/student/getdata',
        method: 'get'
      }).then(res => {
        console.log(res)
        if (res.data.code === 1) {
          this.allStudents = res.data.data;
          this.calculateStudentStats(); // 计算学生信息统计
          this.$nextTick(() => {
            this.initStudentChart(); // 初始化图表
          });
        }
      }).catch(err => {
        console.error('获取学生列表失败:', err);
        this.$message.error('获取学生数据失败');
      })
    },

    // 计算学生基础信息统计
    calculateStudentStats() {
      if (!this.allStudents.length) {
        // 无数据时重置
        this.totalStudents = 0;
        this.maleCount = 0;
        this.femaleCount = 0;
        this.maleRatio = 0;
        this.femaleRatio = 0;
        this.classDistribution = {};
        return;
      }

      // 1. 学生总数
      this.totalStudents = this.allStudents.length;

      // 2. 性别统计（假设学生数据中有gender字段，值为'男'/'女'）
      this.maleCount = this.allStudents.filter(s => s.gender === '男').length;
      this.femaleCount = this.totalStudents - this.maleCount;
      this.maleRatio = this.totalStudents > 0 ? Math.round((this.maleCount / this.totalStudents) * 100) : 0;
      this.femaleRatio = 100 - this.maleRatio;
    },

    // 初始化学生分布图表（性别/班级切换）
    initStudentChart() {
      const chartDom = this.$refs.studentChart;
      if (!chartDom) return;

      
      // 销毁已有实例
      if (this.studentChartInstance) {
        this.studentChartInstance.dispose();
      }

      this.studentChartInstance = echarts.init(chartDom);
      this.updateStudentChart(); // 更新图表数据
    },

    // 更新图表（根据activeChart切换显示）
    updateStudentChart() {
      // 性别分布（饼图）
      this.studentChartInstance.setOption({
        tooltip: { trigger: 'item' },
        legend: { 
          orient: 'horizontal', 
          bottom: 0 // 图例放在底部
        },
        series: [{
          name: '性别',
          type: 'pie',
          radius: ['40%', '70%'], // 环形图
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            color: ['#409eff', '#f56c6c'] // 男生蓝色，女生红色
          },
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: true, fontSize: 16, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: [
            { value: this.maleCount, name: '男生' },
            { value: this.femaleCount, name: '女生' }
          ]
        }]
      });
      
    },
     // 关闭弹窗时的处理（重置数据）
    handleClose() {
      this.detailVisible = false; // 关闭弹窗
      this.currentStudent = []; // 清空当前学生信息
      this.currentStudentScores = []; // 清空成绩列表
    },
     // 打开成绩详情弹窗并请求成绩数据
    openScoreDetail(student) {
      this.currentStudent = student
      this.detailVisible = true
      
      // 向前端传学生账号和姓名，请求该学生的所有成绩
      this.$axios({
        url: '	http://dadd66a9.natappfree.cc/student/getstudentscore', 
        method: 'post',
        data: {
          userAccount: student.userAccount,
          name: student.name
        }
      }).then(res => {
        console.log(res)
        if (res.data.code === 1) {
          this.currentStudentScores = res.data.data // 后端返回的StudentScore列表
        } else {
          this.currentStudentScores = []
          this.$message.warning('未查询到成绩记录')
        }
      }).catch(err => {
        console.error('获取成绩详情失败:', err)
        this.$message.error('获取成绩详情失败')
        this.currentStudentScores = []
      })
    },
  },
  watch: {
    // 监听图表切换，实时更新显示
    activeChart() {
      this.updateStudentChart();
    }
  },
  beforeDestroy() {
    // 销毁图表实例
    if (this.studentChartInstance) {
      this.studentChartInstance.dispose();
    }
  }
}
</script>

<style scoped>
.el-row {
  display: flex; /* 启用flex布局，确保子元素能继承高度 */
  height: 100%;
}
.page-container {
  background-color: #f9fafc;
  min-height: 100vh;
  box-sizing: border-box; /* 防止padding导致页面溢出 */
}

.el-col {
  display: flex; /* 子元素（卡片）可继承高度 */
  flex-direction: column; /* 垂直排列子元素 */
  height: 100%; /* 占满row的高度 */
}

/* 统计指标样式 */
/* 最外层（占满左侧）：核心数据 + 图表垂直布局 */
.stat-card {
  flex: 1; /* 强制卡片占满父容器高度 */
  display: flex;
  flex-direction: column; /* 内部元素垂直排列 */
}
/* 核心数据指标内外边距 */
.statistic-row {
  height: 200px;
  margin: 15px 0;
  padding: 0 5px;
}
/* 核心数据统计每一项外盒子内边距 */
.stat-col {
  padding: 5px;
}
/* 核心数据统计每一项内盒子：背景颜色 + 盒子边框 + 内边距 + 居中显示  */
.stat-item {
  background: #f0f7ff;
  border-radius: 6px;
  padding: 15px 10px;
  text-align: center;
}
/* 核心数据统计label; 字体大小 + 颜色 + 下边距 */
.stat-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

.stat-desc {
  font-size: 12px;
  color: #909399;
  margin-top: 3px;
}

/* 图表区域样式 */
/* 图表大盒子： 外边距 + 布局方式 */
.chart-section {
  margin: 20px 5px 10px;
  flex: 1; /* 让图表区域占满剩余高度 */
  display: flex;
  flex-direction: column;
}
/* 图表： 宽、高度100% + 最小宽、高度 +  */
.chart-container {
  width: 100%;
  flex: 1;
  min-height: 200px;
  /* 新增：确保容器有具体尺寸 */
  height: 100%; 
  min-width: 300px; /* 避免宽度过窄 */
}
/* 图表标题：布局 + 内外边距 + 文字颜色 + 文字大小 */
.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 标题和按钮两端对齐 */
  padding-right: 10px;
  color: #606266;
  margin-bottom: 10px;
  font-size: 14px;
}

/* 图表按钮大盒子：布局 */
.chart-switch {
  margin-left: auto; /* 靠右显示 */
}

/* 图表按钮：颜色 + 边距 */
.chart-header i {
  margin-right: 6px;
  color: #409eff;
}

/* 图表：宽度 + 最小高度 */
.chart-container {
  width: 100%;
  flex: 1; /* 图表占满剩余高度 */
  min-height: 200px;
}

/* 右侧区域：搜索卡片 + 表格卡片垂直分布 */
.el-col:last-child {
  gap: 15px; /* 两个卡片之间的间距 */
}

/* 搜索卡片：高度自适应内容，宽度铺满 */
.search-card {
  width: 100%;
  box-sizing: border-box;
}

/* 右侧学生信息：占满右侧剩余高度（关键） + 布局 */
.student-table-card {
  flex: 1; /* 强制占满剩余高度 */
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column; /* 内部表格可自适应高度 */
}


.student-avatar {
  margin-right: 16px;
}
/* 学生信息表格 ： flex为1 占满 */
.el-table {
  flex: 1; /* 表格占满卡片剩余高度 */
}

/* 搜索表单：布局 + 内边距 + gap */
.search-form {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 0;
}
/* 数据为空时状态
.empty-state, .empty-score-state {
  padding: 40px 0;
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center; 
} */


/* 对话框整体样式 */
.score-detail-dialog {
  --el-dialog-border-radius: 8px;
}

.score-detail-dialog .el-dialog__header {
  padding: 18px 20px;
  border-bottom: 1px solid #f0f2f5;
}

.score-detail-dialog .el-dialog__title {
  font-size: 16px;
  color: #1f2329;
  font-weight: 500;
}

/* 学生信息卡片 */
.student-info-card {
  display: flex;
  align-items: center;
  padding: 16px 0;
  margin-bottom: 16px;
  border-bottom: 1px dashed #e4e7ed;
}

.student-avatar {
  margin-right: 16px;
}

.student-main-info .student-name {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #1f2329;
}

.student-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  color: #606266;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-item i {
  color: #409eff;
}

.count {
  color: #409eff;
  font-weight: 500;
}

.avg-score {
  color: #67c23a;
  font-weight: 500;
}

/* 成绩表格区域 */
.scores-container {
  margin-top: 12px;
}

.test-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 4px 0;
}

.test-time {
  color: #909399;
  font-size: 13px;
}

/* 成绩徽章样式 */
.score-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 28px;
  border-radius: 4px;
  font-weight: 500;
  color: #fff;
}

.score-badge.pass {
  background-color: #67c23a;
}

.score-badge.fail {
  background-color: #f56c6c;
}

/* 行样式 */
::v-deep .score-pass-row {
  background-color: rgba(103, 194, 58, 0.03);
}

::v-deep .score-fail-row {
  background-color: rgba(245, 108, 108, 0.03);
}

/* 空状态样式 */
.empty-score-state {
  padding: 40px 0;
  text-align: center;
}

/* 底部按钮 */
.dialog-footer {
  display: flex;
  justify-content: center;
  padding: 16px 20px;
  border-top: 1px solid #f0f2f5;
}
</style>