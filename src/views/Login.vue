<template>
  <div class="login-container">
    <div class="background-image"></div>
    <div class="login-box">
      <div class="login-form">
        <h2>用户登录</h2>
        <!-- 表单容器 - 统一边框 -->
        <el-form
          :model="loginForm"
          :rules="rules"
          ref="loginForm"
          class="form-wrapper"
        >
          <!-- 用户账号 -->
          <el-form-item prop="userAccount" class="form-item">
            <el-input
              v-model="loginForm.userAccount"
              placeholder="请输入用户账号"
              prefix-icon="el-icon-user"
            >
            </el-input>
          </el-form-item>
          <!-- 用户密码 -->
          <el-form-item prop="password" class="form-item">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="el-icon-lock"
              @keyup.enter.native="handleLogin"
            >
            </el-input>
          </el-form-item>
          <!-- 身份选择 -->
          <el-form-item prop="roleId" class="form-item role-selector">
            <span class="role-label">用户身份：</span>
            <el-radio-group
              v-model="loginForm.roleId"
              class="roleId-radio-group"
            >
              <el-radio :label="1" class="roleId-radio">
                <i class="el-icon-user radio-icon"></i>
                学生
              </el-radio>
              <el-radio :label="2" class="roleId-radio">
                <i class="el-icon-user-solid radio-icon"></i>
                老师
              </el-radio>
              <el-radio :label="3" class="roleId-radio">
                <i class="el-icon-setting radio-icon"></i>
                管理员
              </el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 登录按钮 -->
          <el-form-item class="form-item">
            <el-button
              type="primary"
              :loading="loading"
              @click="handleLogin"
              class="login-btn"
              >登录</el-button
            >
          </el-form-item>
        </el-form>
        <div class="register-link">
          <span>还没有账号？</span>
          <router-link to="/register">立即注册</router-link>
          <span><a href="#">忘记密码</a></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

// 创建axios实例，统一配置请求基础信息
const service = axios.create({
  baseURL: "http://dadd66a9.natappfree.cc", // 后端基础地址
  timeout: 5000, // 请求超时时间（5秒）
  headers: {
    "Content-Type": "application/json;charset=utf-8", // 明确请求数据格式
  },
});

export default {
  name: "Login",
  data() {
    return {
      loginForm: {
        userName: "",
        userAccount: "",
        password: "",
        roleId: 1, // 默认选中学生身份
        id: "", // 仅作为临时存储，实际以后端返回为准
      },
      rules: {
        userAccount: [
          { required: true, message: "请输入用户账号", trigger: "blur" },
          { min: 4, max: 20, message: "账号长度为4-20个字符", trigger: "blur" },
        ],
        password: [
          { required: true, message: "请输入密码", trigger: "blur" },
          { min: 6, max: 32, message: "密码长度为6-32个字符", trigger: "blur" },
        ],
        roleId: [{ required: true, message: "请选择身份", trigger: "change" }],
      },
      loading: false,
    };
  },
  methods: {
    handleLogin() {
      //this.$router.push('/home')
      this.$refs.loginForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          try {
            // 发送登录请求（统一使用实例的post方法，路径已包含在baseURL中）
            const res = await service.post("/user/login", this.loginForm); // 路径前加 '/'，避免拼接错误

            console.log("这里是handleLogin后端响应数据：", res.data);
            console.log(this.loginForm, "这里是login");
            // ！！统一判断登录成功
            const isSuccess = res.data.code === 1;
            if (isSuccess) {
              // ！！关键：确保从后端返回数据中获取roleId
              const roleId = res.data.data?.roleId; // 用roleId作为变量名
              if (roleId) {
                localStorage.setItem("userAccount", this.loginForm.userAccount);
                localStorage.setItem("userName", res.data.data.userName);
                localStorage.setItem("roleId", String(roleId)); // 存储roleId，而非id
                localStorage.setItem("id", String(res.data.data.id)); // 存储用户唯一标识id
                console.log("已存储用户身份:", roleId);
              } else {
                console.warn("后端返回数据中未找到id,可能影响个人信息查询");
                this.$message.warning("登录成功，但未获取到用户标识");
              }
              // ！！根据roleId(后端写法，前端这用id存储了）跳转到对应角色的页面
              let redirectPath = "";
              switch (roleId) {
                case 1:
                  redirectPath = "/student/home";
                  break;
                case 2:
                  redirectPath = "/teacher/personal";
                  break;
                case 3:
                  redirectPath = "/admin/main";
                  break;
                default:
                  redirectPath = "/login"; // 增加默认值，避免跳转空路径
                  this.$message.error("身份异常，请重新登录");
              }
              this.$message.success("登录成功");
              // !!跳转到身份对应页面
              this.$router.push(redirectPath);
            } else if (res.data.code === -1) {
              this.$message.error(
                res.data.message || "登录失败，请检查账号密码或身份"
              );
            } else {
              this.$message.error(
                "登录失败：" + (res.data.message || "未知错误")
              );
            }
          } catch (err) {
            // 错误处理优化：更精准的错误提示
            let errMsg = "登录失败，请重试";
            if (err.response) {
              // 有响应但状态码异常
              errMsg = `请求错误,${
                err.response.data?.message || "请检查账号、密码或身份"
              }`;
            } else if (err.request) {
              // 无响应（网络问题）
              errMsg = "网络异常，无法连接到服务器";
            } else {
              // 请求配置错误
              errMsg = "请求参数错误：" + err.message;
            }
            this.$message.error(errMsg);
            console.error("登录请求异常：", err);
          } finally {
            this.loading = false; // 无论成功失败，都关闭加载状态
          }
        }
      });
    },
  },
};
</script>
<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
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
  background-image: url("@/assets/images/background.jpg"); /*以@/开头，@相当于src，且不能加文件名*/
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed; /*背景全覆盖*/
}
.login-box {
  position: relative;
  z-index: 1;
  width: 400px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(30px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}
.login-form {
  text-align: center;
}

.login-form h2 {
  color: white;
  margin-bottom: 30px;
  font-size: 28px;
  font-weight: 300;
}

/* 表单项样式 - 增加分隔距离 */
.form-item {
  margin-bottom: 22px;
}

/* 身份选择区域核心调整 - 确保同行且不溢出 */
.role-selector {
  display: flex;
  align-items: center;
  padding: 5px 10px; /* 增加左右内边距，避免贴边 */
  width: 100%; /* 占满表单容器宽度 */
  box-sizing: border-box; /* 防止padding撑大容器 */
}

.role-label {
  color: rgba(255, 255, 255, 0.9);
  margin-right: 15px; /* 增加与单选框的间距 */
  font-size: 14px; /* 调整字体大小，与表单其他文字协调 */
  white-space: nowrap; /* 防止标签换行 */
}

.roleId-radio-group {
  margin: 0;
  display: flex;
  gap: 8px; /* 缩小单选框之间的间距 */
  justify-content: center; /* 靠左排列 */
  flex-wrap: nowrap; /* 强制同行显示 */
  padding: 0;
}

.roleId-radio {
  display: flex;
  align-items: center;
  margin: 0; /* 清除上下边距，避免错位 */
  padding: 6px 12px; /* 调整内边距，优化点击区域 */
  border-radius: 20px; /* 圆角与输入框呼应 */
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
  flex: 1; /* 让三个单选框平均分配空间 */
  justify-content: center; /* 文字和图标居中 */
  gap: 6px; /* 图标与文字间距 */
}

/*登录按钮*/
.login-btn {
  width: 100%;
  height: 45px;
  font-size: 16px;
  background: #7bbdfc;
  border: none;
  border-radius: 25px;
}

.login-btn:hover {
  background: #32cdff;
}

.register-link {
  color: white;
  font-size: 14px;
}

.register-link a {
  color: #fff;
  text-decoration: none;
  margin-left: 5px;
  font-weight: bold;
}

.register-link a:hover {
  text-decoration: underline;
}

/* 自定义Element UI样式 */
.el-input__inner {
  background: rgba(255, 255, 255, 0.1) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  color: white !important;
  border-radius: 25px !important;
  height: 45px;
}

.el-input__inner::placeholder {
  color: rgba(255, 255, 255, 0.7) !important;
}

.el-input__prefix {
  color: rgba(255, 255, 255, 0.7) !important;
}

/* 修复单选按钮样式 */
.el-radio__input.is-checked .el-radio__inner {
  background-color: #165dff;
  border-color: #165dff;
}

.el-radio__inner {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.3);
}
</style>