<template>
  <!-- 主内容区域 -->
  <div class="stu-info-container">
    <!-- 页面标题 + 新增按钮 -->
    <div class="header">
      <h2>学生信息管理</h2>
      <!--<el-button type="primary" @click="openAddDialog">新增学生</el-button>-->
    </div>

    <!-- 学生列表表格 -->
    <el-table
      :data="stuList"
      border
      stripe
      style="width: 100%; margin-top: 20px"
    >
      <el-table-column
        label="账号"
        prop="userAccount"
        align="center"
      ></el-table-column>
      <el-table-column
        label="用户名"
        prop="userName"
        align="center"
      ></el-table-column>
      <el-table-column
        label="电话"
        prop="phone"
        align="center"
      ></el-table-column>
      <el-table-column label="身份" prop="roleId" align="center">
        <!-- 角色ID转文字 -->
        <template slot-scope="scope">
          {{ scope.row.roleId === 1 ? "学生" : "管理员" }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="100">
        <template slot-scope="scope">
          <!-- 删除按钮 -->
          <el-button
            type="text"
            style="color: #f56c6c"
            @click="deleteStu(scope.row)"
            v-if="scope.row.id && scope.row.userAccount"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!--新增弹窗 -->
    <el-dialog title="新增学生" :visible.sync="dialogVisible" width="500px">
      <el-form
        :model="form"
        :rules="formRules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="账号" prop="userAccount">
          <el-input
            v-model="form.userAccount"
            placeholder="请输入账号"
          ></el-input>
        </el-form-item>
        <el-form-item label="用户名" prop="userName">
          <el-input
            v-model="form.userName"
            placeholder="请输入用户名"
          ></el-input>
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入电话"></el-input>
        </el-form-item>
        <el-form-item label="身份" prop="roleId">
          <el-select v-model="form.roleId" placeholder="请选择身份">
            <el-option label="学生" value="1"></el-option>
            <el-option label="管理员" value="2"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>


<script>
// 引入学生信息接口
import stuApi from "@/api/stuInfo";

export default {
  name: "StuInfo",
  data() {
    return {
      stuList: [], // 学生列表数据
      dialogVisible: false, // 弹窗显示状态
      // 表单数据
      form: {
        userAccount: "",
        userName: "",
        phone: "",
        roleId: "",
      },
      // 表单校验规则
      formRules: {
        userAccount: [
          { required: true, message: "请输入账号", trigger: "blur" },
          { min: 3, max: 20, message: "账号长度在 3-20 之间", trigger: "blur" },
        ],
        userName: [
          { required: true, message: "请输入用户名", trigger: "blur" },
        ],
        phone: [
          { required: true, message: "请输入电话", trigger: "blur" },
          {
            pattern: /^1[3-9]\d{9}$/,
            message: "请输入正确的手机号",
            trigger: "blur",
          },
        ],
        roleId: [{ required: true, message: "请选择身份", trigger: "change" }],
      },
    };
  },
  mounted() {
    // 页面加载时查询学生列表
    this.getStuList();
  },
  methods: {
    // 1. 查询学生列表
    async getStuList() {
      try {
        const res = await stuApi.getStuList();
        console.log("学生列表数据响应：", res);
        this.stuList = Array.isArray(res.data?.record) ? res.data.record : [];
        console.log("stuList 赋值后：", this.stuList);
      } catch (err) {
        this.stuList = [];
        console.error("查询学生列表失败：", err);
        this.$message.error("查询学生列表失败，请重试");
      }
    },

    // 2. 打开新增弹窗
    openAddDialog() {
      // 重置表单：确保每次打开都是空值，没有残留
      this.form = { userAccount: "", userName: "", phone: "", roleId: "" };
      this.$nextTick(() => {
        this.$refs.formRef?.resetFields();
      });
      this.dialogVisible = true;
    },

    // 核心修复：提交表单（确保新增账号正确传递）
    async submitForm() {
      this.$refs.formRef.validate(async (isValid) => {
        if (!isValid) return;

        try {
          // 1. 解构表单数据，确保拿到新增账号（form.userAccount）
          const { userAccount, userName, phone, roleId } = this.form;

          // 2. 构建参数（确保 userAccount 是新增的账号，而非登录账号）
          const addData = {
            userAccount: userAccount || "", // 强制取表单输入的账号
            userName: userName || "",
            phone: phone || "",
            gender: 1,
            roleId: Number(roleId),
            status: 1,
            isDeleted: 0,
            password: "123456",
          };

          // 3. 关键验证：打印参数，确认 userAccount 是新增的账号
          console.log("✅ 提交给后端的参数：", addData);
          console.log(
            "⚠️  登录账号（对比用）：",
            localStorage.getItem("loginAccount")
          );

          // 4. 防止传递登录账号（双重校验）
          const loginAccount = localStorage.getItem("loginAccount");
          if (addData.userAccount === loginAccount) {
            throw new Error("新增账号不能与登录账号一致");
          }
          if (!addData.userAccount) {
            throw new Error("账号不能为空");
          }

          // 5. 兼容后端字段名：若后端要求下划线（如 user_account），这里转换（关键！）
          const finalData = this.camelToUnderscore(addData);

          // 6. 调用接口：直接用 axios 原生调用（避免封装层出错，纯前端兜底方案）
          // 替代 teaApi.addTea，直接用 axios 确保参数传递（如果有 request 封装也可以用）
          const axios = require("axios"); // 若已全局引入可省略
          const addRes = await axios({
            url: import.meta.env.VUE_APP_BASE_API + "/api/tea/add", // 替换为你的接口地址
            method: "POST", // 必须用 POST，GET 会丢失参数
            data: finalData, // 参数放在 data 中（POST 正确传递方式）
            headers: {
              "Content-Type": "application/json", // 确保是 JSON 格式
              // 若有 token，需传递（如后端需要登录验证）
              Authorization: localStorage.getItem("token") || "",
            },
          });

          console.log("新增接口返回：", addRes);

          // 7. 成功逻辑
          if (addRes.status === 200) {
            this.$message.success("新增教师成功");
            this.dialogVisible = false;
            setTimeout(() => this.getTeaList(), 500);
          } else {
            throw new Error("新增失败：" + addRes.data?.message);
          }
        } catch (err) {
          console.error("后端错误详情：", error.response?.data);
          console.error("新增失败详情：", err);
          this.$message.error(`新增失败：${err.message || "服务器错误"}`);
        }
      });
    },

    // 4. 删除学生
    async deleteStu(row) {
      this.$confirm("确定要删除该学生吗？删除后不可恢复！", "警告", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      })
        .then(async () => {
          try {
            await stuApi.deleteStu(row.id, row.userAccount);
            console.log("row.id", row.id);
            this.$message.success("删除学生成功");
            this.getStuList(); // 刷新列表
          } catch (err) {
            console.error("删除学生失败：", err);
            this.$message.error("删除学生失败，请重试");
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },

    // 去主页
    goToHome() {
      this.$router.push("/home");
    },

    // 去个人信息页
    goToProfile() {
      this.$router.push("/personal");
    },
  },
};
</script>

<style scoped>
/*顶部以及侧边导航栏样式*/
.layout-container {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.header-container {
  width: 100%;
  height: auto;
}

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

.content-container {
  display: flex;
  flex: 1;
  height: calc(100vh - 80px);
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
}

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

.content-row {
  width: 100%;
  height: 100%;
  margin: 0 !important;
}

.per-container {
  width: calc(100vw - 240px);
  height: calc(100vh - 80px);
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
}
.background-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #e9ecf3;
  background-size: cover;
  background-position: center;
}

/*主内容样式*/
.stu-info-container {
  padding: 20px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>