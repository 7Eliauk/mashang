<template>
  <div class="register-container">
    <div class="background-image"></div>
    <div class="register-box">
      <div class="register-form">
        <h2>用户注册</h2>
        <el-form
          :model="registerForm"
          :rules="rules"
          ref="registerForm"
          class="form"
        >
          <!-- 用户名 -->
          <el-form-item prop="userName">
            <el-input
              v-model="registerForm.userName"
              placeholder="请输入用户名"
              prefix-icon="el-icon-user"
            >
            </el-input>
          </el-form-item>
          <!-- 用户账号 -->
          <el-form-item prop="userAccount">
            <el-input
              v-model="registerForm.userAccount"
              placeholder="请输入用户账号"
              prefix-icon="el-icon-user"
            >
            </el-input>
          </el-form-item>
          <!-- 电话 -->
          <el-form-item prop="phone">
            <el-input
              v-model="registerForm.phone"
              placeholder="请输入电话"
              prefix-icon="el-icon-message"
            >
            </el-input>
          </el-form-item>
          <!-- 密码 -->
          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="请输入密码(不少于6位)"
              prefix-icon="el-icon-lock"
            >
            </el-input>
          </el-form-item>
          <!-- 确认密码 -->
          <el-form-item prop="confirmPassword">
            <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请确认密码"
              prefix-icon="el-icon-lock"
            >
            </el-input>
          </el-form-item>
          <!--身份选择-->
          <!-- 身份选择 -->
          <el-form-item>
            <el-radio-group v-model="registerForm.roleId" class="role-radio">
              <el-radio :label="1">
                <i class="el-icon-user radio-icon"></i>
                学生
              </el-radio>
              <el-radio :label="2">
                <i class="el-icon-user-solid radio-icon"></i>
                老师
              </el-radio>
              <el-radio :label="3">
                <i class="el-icon-setting radio-icon"></i>
                管理员
              </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              @click="handleRegister"
              class="register-btn"
              >注册</el-button
            >
          </el-form-item>
        </el-form>
        <div class="login-link">
          <span>已有账号？</span>
          <router-link to="/login">立即登录</router-link>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import axios from "axios";
// 创建axios实例，统一配置基础路径和请求头
const request = axios.create({
  baseURL: " 	http://dadd66a9.natappfree.cc", // 后端接口基础路径
  timeout: 5000, // 超时时间
  headers: {
    "Content-Type": "application/json", // 明确请求格式为JSON
  },
});

export default {
  name: "Register",
  data() {
    // 自定义验证规则（保持不变）
    const validatePhone = (rule, value, callback) => {
      if (!value) {
        callback(new Error("请输入电话"));
      } else if (typeof value !== "string") {
        callback(new Error("请输入字符串类型的电话号码"));
      } else if (value.length !== 11 || !/^\d+$/.test(value)) {
        callback(new Error("请输入正确格式的11位手机号码"));
      } else {
        callback();
      }
    };

    const validateUserAccount = (rule, value, callback) => {
      if (!value) {
        callback(new Error("请输入账号"));
      } else if (value.length < 4 || value.length > 16) {
        callback(new Error("账号长度为4到16个字符"));
      } else {
        callback();
      }
    };

    const validatePassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error("请输入密码"));
      } else if (value.length < 6) {
        callback(new Error("密码长度不能少于6位"));
      } else {
        callback();
      }
    };

    const validateConfirmPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error("请确认密码"));
      } else if (value !== this.registerForm.password) {
        callback(new Error("两次输入的密码不一致"));
      } else {
        callback();
      }
    };
    //localstorage存储 key为userInfo
    const userInfo = {
      userName: "",
      userAccount: "",
      phone: "",
      roleId: "",
    };
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    console.log("用户信息已存储");

    return {
      registerForm: {
        userName: "",
        userAccount: "",
        phone: "",
        password: "",
        roleId: "",
        confirmPassword: "",
        roleId: 1, // 保持数字类型
      },
      rules: {
        userName: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          {
            min: 2,
            max: 20,
            message: "用户名长度在2到20个字符",
            trigger: "blur",
          },
        ],
        phone: [{ validator: validatePhone, trigger: "blur" }],
        userAccount: [{ validator: validateUserAccount, trigger: "blur" }],
        password: [{ validator: validatePassword, trigger: "blur" }],
        confirmPassword: [
          { validator: validateConfirmPassword, trigger: "blur" },
        ],
        roleId: [{ required: true, message: "请选择身份", trigger: "change" }],
      },
    };
  },
  mounted() {
    // 监听表单提交事件（保持不变）
    this.$refs.registerForm.$el.addEventListener(
      "submit",
      this.handleFormSubmit
    );
  },
  beforeDestroy() {
    // 清理事件监听器（保持不变）
    if (this.$refs.registerForm && this.$refs.registerForm.$el) {
      this.$refs.registerForm.$el.removeEventListener(
        "submit",
        this.handleFormSubmit
      );
    }
  },
  methods: {
    handleFormSubmit(event) {
      event.preventDefault();
      this.handleRegister();
    },
    async handleRegister() {
      this.$refs.registerForm.validate(async (valid) => {
        if (valid) {
          try {
            // 调用注册接口
            const res = await request.post("/user/register", this.registerForm);
            if (res.data.code === 1) {
              this.$message.success(
                res.data.msg || "注册成功！即将跳转到登录页"
              );
              // 注册成功后跳转到登录页
              setTimeout(() => {
                this.$router.push("/login");
              }, 1500);
            } else if (res.data.code === -1) {
              // 后端返回业务错误（如账号已存在）
              this.$message.error(res.data.msg || "注册失败，请稍后再试");
            }
          } catch (err) {
            // 网络错误或后端异常（如500错误）
            console.error("注册请求失败:", err);
            this.$message.error("网络请求失败，请检查网络连接或联系管理员");
          }
        } else {
          this.$message.error("请完善注册信息");
        }
      });
    },
  },
};
</script>
<style scoped>
.register-container {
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
  background-image: url("@/assets/images/background.jpg");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  background-repeat: no-repeat;
}

.register-box {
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

.register-form {
  text-align: center;
}

.register-form h2 {
  color: white;
  margin-bottom: 30px;
  font-size: 28px;
  font-weight: 300;
}
/*身份选择样式*/

.role-radio {
  display: flex;
  justify-content: center;
  gap: 5px;
  width: 100%;
  padding: 5px 0;
}

.el-radio {
  color: rgba(255, 255, 255, 0.9) !important;
}

/* 选中状态的圆点颜色 */
.el-radio__input.is-checked .el-radio__inner {
  border-color: #667eea !important;
  background-color: #667eea !important;
}

/* 未选中状态的边框颜色 */
.el-radio__inner {
  border-color: rgba(255, 255, 255, 0.5) !important;
}
/* 登录*/
.form {
  margin-bottom: 20px;
}

.register-btn {
  width: 100%;
  height: 45px;
  font-size: 16px;
  background: #5fabff;
  border: none;
  border-radius: 25px;
}

.register-btn:hover {
  background: #34cbfe;
}

.login-link {
  color: white;
  font-size: 14px;
}

.login-link a {
  color: #fff;
  text-decoration: none;
  margin-left: 5px;
  font-weight: bold;
}

.login-link a:hover {
  text-decoration: underline;
}

/* 自定义Element UI样式 */
.el-input__inner {
  background: rgba(255, 255, 255, 0.1) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  color: white !important;
  border-radius: 25px !important;
}

.el-input__inner::placeholder {
  color: rgba(255, 255, 255, 0.7) !important;
}

.el-input__prefix {
  color: rgba(255, 255, 255, 0.7) !important;
}
</style> 