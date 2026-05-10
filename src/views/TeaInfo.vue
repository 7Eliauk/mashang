<template>
  <div class="tea-info-container">
    <!-- 页面标题 + 新增按钮 -->
    <div class="header">
      <h2>教师信息管理</h2>
      <!-- <el-button type="primary" @click="openAddDialog">新增教师</el-button> -->
    </div>

    <!-- 教师列表表格-->
    <el-table
      :data="teaList"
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
        <template slot-scope="scope">
          {{ scope.row.roleId === 1 ? "教师" : "管理员" }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="100">
        <template slot-scope="scope">
          <el-button
            type="text"
            style="color: #f56c6c"
            @click="deleteTea(scope.row)"
            v-if="scope.row.id && scope.row.userAccount"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增弹窗表单-->
    <el-dialog title="新增教师" :visible.sync="dialogVisible" width="500px">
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
            maxlength="20"
          ></el-input>
        </el-form-item>
        <el-form-item label="用户名" prop="userName">
          <el-input
            v-model="form.userName"
            placeholder="请输入用户名"
            maxlength="10"
          ></el-input>
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input
            v-model="form.phone"
            placeholder="请输入手机号"
            maxlength="11"
          ></el-input>
        </el-form-item>
        <el-form-item label="身份" prop="roleId">
          <el-select v-model="form.roleId" placeholder="请选择身份">
            <el-option label="教师" value="1"></el-option>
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
// 引入教师信息接口
import teaApi from "@/api/teaInfo";

export default {
  name: "TeaInfo",
  data() {
    return {
      teaList: [], // 教师列表数据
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
          {
            min: 2,
            max: 10,
            message: "用户名长度在 2-10 之间",
            trigger: "blur",
          },
        ],
        phone: [
          { required: true, message: "请输入手机号", trigger: "blur" },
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
    // 页面加载时查询列表
    this.getTeaList();
  },
  methods: {
    // 1. 查询教师列表
    async getTeaList() {
      try {
        // 加时间戳防缓存，确保查询最新数据
        const res = await teaApi.getTeaList({
          timestamp: new Date().getTime(),
        });
        console.log("教师列表接口返回：", res);

        // 兼容3种常见后端返回格式，确保teaList正确赋值
        const listData = Array.isArray(res.data)
          ? res.data // 格式1：res.data直接是数组
          : Array.isArray(res.data?.record)
          ? res.data.record // 格式2：res.data.record是数组
          : Array.isArray(res.data?.data)
          ? res.data.data
          : []; // 格式3：res.data.data是数组

        this.teaList = listData;
        console.log("当前渲染的教师列表：", this.teaList);
      } catch (err) {
        this.teaList = [];
        console.error("查询教师列表失败：", err);
        this.$message.error("查询教师列表失败，请重试");
      }
    },

    // 2. 打开新增弹窗（重置表单+校验状态）
    openAddDialog() {
      // 重置表单字段
      this.form = {
        userAccount: "",
        userName: "",
        phone: "",
        roleId: "",
      };
      // 重置表单校验状态（避免残留校验提示）
      this.$nextTick(() => {
        this.$refs.formRef?.resetFields();
      });
      this.dialogVisible = true;
    },

    // 3. 提交表单（移除classId+修复刷新逻辑+参数格式校验）
    async submitForm() {
      this.$refs.formRef.validate(async (isValid) => {
        if (!isValid) return; // 校验失败直接返回

        try {
          const { userAccount, userName, phone, roleId } = this.form;
          // 构建新增参数（移除classId，确保参数格式正确）
          const addData = {
            userName: this.form.userName?.trim() || "",
            userAccount: this.form.userAccount?.trim() || "",
            phone: this.form.phone?.trim() || "",
            gender: 1, // 默认性别
            roleId: Number(this.form.roleId), // 强制转数字，匹配后端类型
            status: 1, // 默认为启用状态
            isDeleted: 0, // 默认为未删除
            password: "123456", // 新增默认密码
          };

          // 二次校验必填字段（避免空值）
          const requiredFields = [
            "userName",
            "userAccount",
            "phone",
            "roleId",
            "password",
          ];
          const missingFields = requiredFields.filter((key) => !addData[key]);
          if (missingFields.length > 0) {
            throw new Error(`缺少必填字段：${missingFields.join("、")}`);
          }

          // 校验账号冲突（避免与登录账号重复）
          const loginAccount = localStorage.getItem("loginAccount");
          if (addData.userAccount === loginAccount) {
            throw new Error("新增账号不能与登录账号一致");
          }
          console.log("提交给后端的参数：", addData);
          // 调用新增接口，确保后端真正保存数据
          const addRes = await teaApi.addTea(addData);
          console.log("新增教师接口返回：", addRes);

          // 校验后端返回是否真正成功（避免假成功）
          if (addRes.data?.success === false) {
            throw new Error(addRes.data?.message || "新增教师失败");
          }

          this.$message.success("新增教师成功");
          this.dialogVisible = false;

          // 延迟300ms刷新列表（确保后端完成数据写入）
          setTimeout(() => {
            this.getTeaList();
          }, 300);
        } catch (err) {
          const errMsg = "新增教师失败";
          console.error(errMsg, err);
          this.$message.error(`${errMsg}:${err.message || "请重试"}`);
        }
      });
    },

    // 4. 删除教师
    async deleteTea(row) {
      this.$confirm("确定要删除该教师吗？删除后不可恢复！", "警告", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      })
        .then(async () => {
          try {
            await teaApi.deleteTea(row.id, row.userAccount);
            this.$message.success("删除教师成功");
            // 删除后立即刷新列表
            this.getTeaList();
          } catch (err) {
            console.error("删除教师失败：", err);
            this.$message.error("删除教师失败，请重试");
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },

    // 去主页（保持不变）
    goToHome() {
      this.$router.push("/home");
    },

    // 去个人信息页（保持不变）
    goToProfile() {
      this.$router.push("/personal");
    },
  },
};
</script>

<style scoped>
/* 顶部以及侧边导航栏样式 - 完全保持不变 */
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

/* 主内容样式 - 保持不变 */
.tea-info-container {
  padding: 20px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>