<template>
  <div class="logs-container">
    <!-- 页面标题 -->
    <div class="header">
      <h2>操作日志管理</h2>
    </div>
    <!-- 日志列表区 -->
    <el-table
      :data="logsList"
      border
      stripe
      style="width: 100%; margin-top: 20px"
      @row-click="openDetailDialog"
      row-class-name="row-handle"
    >
      <el-table-column
        label="序号"
        type="index"
        align="center"
        width="80"
      ></el-table-column>
      <el-table-column
        label="操作人账号"
        prop="operatorAccount"
        align="center"
      ></el-table-column>
      <el-table-column
        label="操作人姓名"
        prop="operatorName"
        align="center"
      ></el-table-column>
      <el-table-column label="操作模块" prop="module" align="center">
        <template slot-scope="scope">
          {{ moduleMap[scope.row.module] || "未知模块" }}
        </template>
      </el-table-column>
      <el-table-column label="操作类型" prop="operationType" align="center">
        <template slot-scope="scope">
          <el-tag :type="typeTagMap[scope.row.operationType]">
            {{ typeMap[scope.row.operationType] || "未知操作" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作时间" prop="operationTime" align="center">
        <template slot-scope="scope">
          {{ formatDate(scope.row.operationTime) }}
        </template>
      </el-table-column>
      <el-table-column label="操作结果" prop="result" align="center">
        <template slot-scope="scope">
          <el-tag :type="scope.row.result ? 'success' : 'danger'">
            {{ scope.row.result ? "成功" : "失败" }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页控件区 -->
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      style="margin-top: 20px; text-align: right"
    ></el-pagination>
  </div>
</template>

<script>
import service from "@/utils/request";
import moment from "moment"; // 时间格式化工具（需安装：npm install moment --save）

export default {
  name: "Logs",
  data() {
    return {
      logsList: [], // 操作日志列表
      total: 0, // 总条数
      pageNum: 1, // 当前页码
      pageSize: 10, // 每页条数
      loading: false, // 加载状态
      // 模块映射（后端存储编码 → 前端显示名称）
      moduleMap: {
        学生: "学生管理",
        教师: "教师管理",
        用户: "个人中心",
      },
      // 操作类型映射
      typeMap: {
        添加: "添加",
        修改: "编辑",
        删除: "删除",
        查询: "查询",
      },
      // 操作类型标签颜色映射
      typeTagMap: {
        添加: "success",
        修改: "primary",
        删除: "danger",
        查询: "info",
      },
    };
  },
  mounted() {
    console.log("组件已挂载准备调用");
    // 页面加载时查询日志列表（仅分页，无筛选）
    this.getLogsList();
  },
  methods: {
    // 1. 查询操作日志列表（仅分页，无筛选条件）
    async getLogsList() {
      console.log("getlogslist开始执行");
      this.loading = true;
      try {
        const userAccount = localStorage.getItem("userAccount") || ""; //声明并获取userAccount
        console.log("打印userAccount", userAccount);
        // 仅传递分页核心参数（无任何筛选条件）
        const params = {
          userAccount: userAccount.trim(),
          pageNum: this.pageNum,
          pageSize: this.pageSize,
        };
        console.log("接口参数", params);
        // 调用日志接口（后端提供的操作日志查询接口）
        const res = await service.get("/log/list", params);
        console.log("返回数据", res.data);
        if (res.code === 1) {
          this.logsList = res.data.record; //注意不是this.data.list是this.data.record
          this.total = res.data.total;
          console.log("前端存储数据", this.logsList);
        } else {
          console.log("数据", this.logsList);
          this.$message.error("查询日志失败：" + res.message);
        }
      } catch (err) {
        console.error("查询日志列表失败：", err);
        this.$message.error("查询日志失败，请重试");
      } finally {
        this.loading = false;
      }
    },

    // 2. 分页：每页条数改变
    handleSizeChange(val) {
      this.pageSize = val;
      this.getLogsList();
    },

    // 3. 分页：当前页码改变
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getLogsList();
    },

    // 4. 时间格式化（毫秒时间戳 → 字符串）
    formatDate(time) {
      if (!time) return "";
      // 后端可能返回时间戳（毫秒）或 ISO 字符串，统一用 moment 格式化
      return moment(time).format("YYYY-MM-DD HH:mm:ss");
    },
    // 退出登录（清除Token）
    logout() {
      localStorage.removeItem("userToken");
      this.$message.success("退出登录成功");
      this.$router.push("/login");
    },
  },
};
</script>
<style scoped>
/* 整体布局容器 */
.layout-container {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* 顶部头部样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80px;
  background-color: #4d58b5;
  color: #fff;
  width: 100%;
  border-bottom: 2px solid #85878d;
  box-sizing: border-box;
}

.title-box {
  width: 300px;
  padding-left: 50px;
}
/*个人中心*/
.user {
  display: flex;
  align-items: center;
  height: 80px;
  margin-right: 10px;
  font-size: 18px;
}

.user-icon {
  width: 50px;
  height: 50px;
  align-items: center !important;
  background-color: transparent !important;
  border-color: transparent !important;
  border-radius: 50% !important;
  font-size: 30px !important;
  text-align: center !important;
  margin-left: 10px;
}

/* 下方内容容器 */
.content-container {
  display: flex;
  flex: 1;
  height: calc(100vh - 80px);
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
}

/* 侧边导航容器 */
.aside-container {
  width: 240px !important;
  height: 100% !important;
  background-color: #4d58b5;
  padding: 0 !important;
}

.el-menu-vertical-demo {
  width: 100% !important;
  height: 100% !important;
  border-right: none !important;
}

.el-submenu__title {
  font-size: 20px !important;
  height: 60px !important;
  line-height: 60px !important;
}

.el-menu-item {
  font-size: 16px !important;
  height: 50px !important;
  line-height: 50px !important;
}

/* 内容行容器 */
.content-row {
  width: 100%;
  height: 100%;
  margin: 0 !important;
}

/* 主内容区域 */
.content-area {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #f5f5f5;
  height: 100%;
  box-sizing: border-box;
  margin: 0 !important;
}

.logs-container {
  width: 100% !important;
  height: 100% !important;
  background: #fff;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}
/* 头部容器*/
.header-container {
  width: 100%;
  height: 80px;
}
.header {
  margin-bottom: 20px;
}
.row-handle {
  cursor: pointer;
}
.row-handle:hover {
  background-color: #f0f7ff;
}
pre {
  background-color: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  margin: 0;
}
</style>