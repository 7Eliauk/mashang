<template>
  <div class="admin-home">
    <!-- 页面标题 -->
    <div class="page-title">
      <h3>系统概览</h3>
    </div>

    <!-- 数据统计板块（3个小卡片） -->
    <el-row :gutter="20" class="statistic-row">
      <el-col :span="8" class="stat-col">
        <div class="stat-card">
          <div class="card-header">
            <i class="el-icon-user"></i>
            <span>用户总数</span>
          </div>
          <div class="card-value">{{ userTotal }}</div>
          <div class="card-trend">
            <span class="trend-up">↑ {{ userGrowth }}%</span>
            <span class="trend-desc">较上月</span>
          </div>
        </div>
      </el-col>
      <el-col :span="8" class="stat-col">
        <div class="stat-card">
          <div class="card-header">
            <i class="el-icon-document"></i>
            <span>试卷总数</span>
          </div>
          <div class="card-value">{{ paperTotal }}</div>
          <div class="card-trend">
            <span class="trend-up">↑ {{ paperGrowth }}%</span>
            <span class="trend-desc">较上月</span>
          </div>
        </div>
      </el-col>
      <el-col :span="8" class="stat-col">
        <div class="stat-card">
          <div class="card-header">
            <i class="el-icon-s-data"></i>
            <span>考试记录</span>
          </div>
          <div class="card-value">{{ examRecordTotal }}</div>
          <div class="card-trend">
            <span class="trend-up">↑ {{ examGrowth }}%</span>
            <span class="trend-desc">较上月</span>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表板块（2个饼图） -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12" class="chart-col">
        <div class="chart-card">
          <div class="card-header">
            <i class="el-icon-sitemap"></i>
            <span>用户角色分布</span>
          </div>
          <!-- ECharts 容器：必须设宽高 -->
          <div class="chart-container" ref="roleChart"></div>
        </div>
      </el-col>
      <el-col :span="12" class="chart-col">
        <div class="chart-card">
          <div class="card-header">
            <i class="el-icon-rank"></i>
            <span>学生成绩分布</span>
          </div>
          <div class="chart-container" ref="scoreChart"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
// 引入 ECharts 核心库
import * as echarts from "echarts";

export default {
  name: "AdminHome",
  data() {
    return {
      // 统计数据
      userTotal: 47, // 用户总数
      userGrowth: 8.5, // 用户增长百分比
      paperTotal: 12, // 试卷总数
      paperGrowth: 8.3, // 试卷增长百分比
      examRecordTotal: 12, // 考试记录总数
      examGrowth: 15.7, // 考试记录增长百分比

      // 用户角色分布数据
      roleData: [
        { name: "学生", value: 40 },
        { name: "教师", value: 5 },
        { name: "管理员", value: 2 },
      ],
      // 学生成绩分布数据
      scoreData: [
        { name: "优秀(90+)", value: 20 },
        { name: "良好(80-89)", value: 10 },
        { name: "合格(60-79)", value: 6 },
        { name: "不合格(<60)", value: 4 },
      ],
    };
  },
  methods: {
    // 初始化角色分布图表
    initRoleChart() {
      // 确保DOM已渲染
      if (!this.$refs.roleChart) return;

      const chartDom = this.$refs.roleChart;
      // 销毁已有图表实例（避免重复初始化）
      if (this.roleChartInstance) {
        this.roleChartInstance.dispose();
      }
      // 初始化图表
      this.roleChartInstance = echarts.init(chartDom);

      const option = {
        tooltip: {
          trigger: "item",
          formatter: "{b}: {c} ({d}%)", // 显示格式：名称+数值+百分比
        },
        legend: {
          orient: "vertical",
          left: "left",
        },
        series: [
          {
            name: "角色分布",
            type: "pie",
            radius: ["60%", "80%"], // 环形图
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: "#fff",
              borderWidth: 2,
            },
            label: {
              show: false,
              position: "center",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 600,
              },
            },
            labelLine: {
              show: false,
            },
            data: this.roleData,
          },
        ],
      };

      this.roleChartInstance.setOption(option);
      // 监听窗口大小变化，图表自适应
      window.addEventListener("resize", this.handleChartResize);
    },

    // 初始化成绩分布图表
    initScoreChart() {
      if (!this.$refs.scoreChart) return;

      const chartDom = this.$refs.scoreChart;
      if (this.scoreChartInstance) {
        this.scoreChartInstance.dispose();
      }
      this.scoreChartInstance = echarts.init(chartDom);

      const option = {
        tooltip: {
          trigger: "item",
          formatter: "{b}: {c} ({d}%)",
        },
        legend: {
          orient: "vertical",
          left: "left",
        },
        series: [
          {
            name: "成绩分布",
            type: "pie",
            radius: ["60%", "80%"],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: "#fff",
              borderWidth: 2,
            },
            label: {
              show: false,
              position: "center",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 600,
              },
            },
            labelLine: {
              show: false,
            },
            data: this.scoreData,
          },
        ],
      };

      this.scoreChartInstance.setOption(option);
      window.addEventListener("resize", this.handleChartResize);
    },

    // 图表自适应窗口大小
    handleChartResize() {
      if (this.roleChartInstance) {
        this.roleChartInstance.resize();
      }
      if (this.scoreChartInstance) {
        this.scoreChartInstance.resize();
      }
    },

    // 从接口获取统计数据
    async fetchStatisticData() {
      try {
        const res = await this.$axios.get("/admin/statistic");
        if (res.data.code === 200) {
          const data = res.data.data;
          // 更新统计数据
          this.userTotal = data.userTotal;
          this.userGrowth = data.userGrowth;
          this.paperTotal = data.paperTotal;
          this.paperGrowth = data.paperGrowth;
          this.examRecordTotal = data.examRecordTotal;
          this.examGrowth = data.examGrowth;
          // 更新图表数据
          this.roleData = data.roleData;
          this.scoreData = data.scoreData;
          // 重新初始化图表
          this.initRoleChart();
          this.initScoreChart();
        }
      } catch (error) {
        console.error("获取统计数据失败", error);
        this.$message.error("加载数据失败，请重试");
      }
    },
  },
  mounted() {
    // 组件挂载后初始化图表
    this.initRoleChart();
    this.initScoreChart();
    // 实际项目中调用接口获取数据
    // this.fetchStatisticData()
  },
  beforeDestroy() {
    // 组件销毁前移除事件监听，销毁图表实例
    window.removeEventListener("resize", this.handleChartResize);
    if (this.roleChartInstance) {
      this.roleChartInstance.dispose();
    }
    if (this.scoreChartInstance) {
      this.scoreChartInstance.dispose();
    }
  },
};
</script>

<style scoped>
/* 页面标题 */
.page-title {
  margin-bottom: 25px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.page-title h3 {
  font-size: 22px;
  color: #333;
  margin: 0;
  font-weight: 600;
}

/* 统计卡片行 */
.statistic-row {
  margin-bottom: 25px !important;
}

/* 统计卡片列 */
.stat-col {
  display: flex;
}

/* 统计卡片样式 */
.stat-card {
  background: linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%);
  border-radius: 8px;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.card-header i {
  font-size: 20px;
  color: #4d58b5;
  margin-right: 10px;
}

.card-header span {
  font-size: 16px;
  color: #666;
  font-weight: 500;
}

.card-value {
  font-size: 28px;
  color: #333;
  font-weight: 700;
  margin-bottom: 10px;
}

.card-trend {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.trend-up {
  color: #52c41a;
  font-weight: 500;
  margin-right: 8px;
}

.trend-desc {
  color: #999;
}

/* 图表行 */
.chart-row {
  flex: 1;
  margin-bottom: 0 !important;
  flex-wrap: nowrap !important; /*控制换行*/
}

/* 图表列 */
.chart-col {
  display: flex;
  height: 100%;
  width: 50% !important; /* 两个图表各占50%宽度 */
  padding: 0 10px !important; /* 配合gutter，避免左右边距过大 */
}
/* 覆盖Element UI默认的响应式换行 */
@media (max-width: 1440px) {
  .chart-row {
    flex-wrap: nowrap !important; /* 大屏保持不换行 */
  }
  .chart-col {
    width: 50% !important; /* 大屏仍占50% */
    margin-bottom: 0 !important;
  }
}

/* 图表卡片样式 */
.chart-card {
  background: #fff;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 图表容器（必须设置宽高） */
.chart-container {
  flex: 1;
  width: 100%;
  min-height: 300px; /* 确保图表有足够高度显示 */
}

/* 响应式适配 */
@media (max-width: 1440px) {
  .statistic-row {
    flex-wrap: wrap !important;
  }
  .stat-col {
    width: 50% !important;
    margin-bottom: 20px !important;
  }
  .chart-row {
    flex-wrap: wrap !important;
  }
  .chart-col {
    width: 100% !important;
    margin-bottom: 20px !important;
  }
}

@media (max-width: 768px) {
  .stat-col {
    width: 100% !important;
  }
  .chart-container {
    min-height: 250px;
  }
}
</style>