<template>
  <!-- 下方内容区（侧边栏 + 主内容） -->
  <div class="content-container">
    <!-- 主内容区域 -->
    <div class="per-container">
      <div class="background-image"></div>
      <div class="per-box">
        <div class="per-form">
          <h2><i class="el-icon-user"></i><span>个人信息</span></h2>
          <!-- 加载中状态 -->
          <el-skeleton
            v-if="loading"
            :rows="4"
            :col="1"
            :width="['80%', '80%', '80%', '80%']"
            style="margin-top: 10px"
          />
          <!-- 信息展示区域 -->
          <!-- 信息展示区域 -->
          <el-card class="profile-card" v-else>
            <!-- 新增：编辑/保存按钮 -->
            <div style="text-align: right; margin-bottom: 20px;">
              <el-button 
                v-if="!isEditing" 
                type="primary" 
                @click="enterEditMode"
              >
                <i class="el-icon-edit"></i> 编辑信息
              </el-button>
              <el-button 
                v-else 
                type="success" 
                @click="saveEdit"
                style="margin-right: 10px;"
              >
                <i class="el-icon-check"></i> 保存
              </el-button>
              <el-button v-if="isEditing" type="text"  @click="cancelEdit">
                取消
              </el-button>
            </div>

            <el-form
              :model="userInfo"
              label-width="120px"
              class="profile-form"
            >
              <!-- 用户名：编辑模式下可输入 -->
              <el-form-item label="用户名">
                <el-input
                  v-model="userInfo.userName"
                  :disabled="!isEditing"  
                  placeholder="暂无"
                />
              </el-form-item>
              <!-- 用户账号：始终禁用 -->
              <el-form-item label="用户账号">
                <el-input
                  v-model="userInfo.userAccount"
                  disabled
                  placeholder="暂无"
                />
              </el-form-item>
              <!-- 联系电话：编辑模式下可输入 -->
              <el-form-item label="联系电话">
                <el-input
                  v-model="userInfo.phone"
                  :disabled="!isEditing"  
                  placeholder="未填写"
                  :maxlength="11"  
                />
              </el-form-item>
              <!-- 身份类型：始终禁用 -->
              <el-form-item label="身份类型">
                <el-input
                  v-model="roleName"
                  disabled
                  placeholder="未知身份"
                />
              </el-form-item>
            </el-form>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import service from "@/utils/request";
export default {
  name: "UserProfile",
  data() {
    return {
      loading: true, // 加载中状态
      isEditing: false,//编辑状态
      originUserInfo:{},//备份原始信息
      userInfo: {
        // 用户信息（初始化空值）
        userName: "",
        userAccount: "",
        phone: "",
        roleId: 0,
      },
    };
  },
  computed: {
    // 计算属性：格式化角色ID为中文
    roleName() {
      const roleMap = {
        1: "普通用户",
        2: "管理员",
        3: "运营人员",
        // 按后端实际定义的roleId扩展
      };
      return roleMap[this.userInfo.roleId] || "未知身份";
    },
  },
  mounted() {
    // 页面挂载后立即请求个人信息
    this.fetchUserProfile();
  },
  methods: {
    // 请求个人信息接口
    async fetchUserProfile() {
  try {
    // 从localStorage读取id（与登录页存储的key一致，保持不变）
    const id = localStorage.getItem("id");
    if (!id) {
      this.$message.error("未检测到登录状态，请先登录");
      this.$router.push("/login"); // 跳转到登录页
      return;
    }
    // 核心修改：用查询参数传递id（最终请求地址：/user/getuser?id=xxx）  //spell-checker:disable-line
    // 替换原来的 `service.get(`/user/getuser/${id}`)`  //spell-checker:disable-line
    const res = await service.get('/user/getuser', {  //spell-checker:disable-line
      params: {
        id: id // 查询参数名是id（对应后端接口的参数名，替换了你之前说的userId）
      }
    });
    if (res.code===1) {
      this.userInfo = res.data; // 存储个人信息到组件
     this.originUserInfo={...res.data},//备份原始信息，（深拷贝）
      this.loading=false;
    } else {
      this.loading=false;
      this.$message.error("获取个人信息失败：" + res.data.message);
    }
  } catch (err) {
    console.error("个人信息请求失败：", err);

    console.error("=== 个人信息请求 catch 错误详情 ===");
    console.error("错误对象:", err);
    console.error("错误响应:", err.response); // 重点！看是否有响应（404/401/500）
    console.error("错误信息:", err.message);
    this.$message.error("获取个人信息失败，请重试");
  }
},
    //进入编辑模式
    enterEditMode(){
         this.isEditing=true;//编辑模式开始
    },
    //取消编辑模式
    cancelEdit(){
      this.isEditing=false;//编辑模式结束
      this.userInfo = {...this.originUserInfo};//恢复原始备份数据
    },
    //保存编辑（更新后端数据库）
    async saveEdit(){
      try{
         //校验用户名和手机号
         if(!this.userInfo.userName.trim()){
          this.$message.warning("用户名不能为空");
           return;
         }
         if (this.userInfo.phone && !/^1[3-9]\d{9}$/.test(this.userInfo.phone)) {
        this.$message.warning("请输入格式正确的手机号");
        return;
      }
         const id = localStorage.getItem("id")
         if(!id){
          this.$message.error("登陆状态失效请重新登录");
          this.$router.push('/login');
          return;
         }
         // 3. 调用后端更新接口（仅传id、userName、phone三个字段）
      const res = await service.put('/user/update', {
        id: id, // 必传：用户唯一标识，后端用它定位要更新的记录
        userName: this.userInfo.userName.trim(), // 修改后的用户名
        phone: this.userInfo.phone.trim() // 修改后的电话（可为空）
      });

      // 4. 处理响应结果
      if (res.code === 1) {
        this.$message.success("信息修改成功");
        this.isEditing = false; // 关闭编辑模式
        this.originUserInfo = { ...this.userInfo }; // 更新备份数据
        // 可选：重新请求个人信息，确保数据与后端一致
        // this.fetchUserProfile();
      } else {
        this.$message.error("修改失败：" + (res.data.message || "服务器错误"));
      }
    } catch (err) {
      console.error("保存个人信息失败：", err);
      this.$message.error("修改失败，请重试");
    }
    },
    //跳转首页
    goToHome() {
      this.$router.push("/home");
    },
    goToStuInfo() {
      this.$router.push("/stuInfo");
    },
    goToTeaInfo() {
      this.$router.push("/teaInfo");
    },
  }
}
</script>
<style scoped>
/*顶部以及侧边导航栏样式*/
/* 整体布局容器 */
.layout-container {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

/* 头部容器 - 修复高度问题（原100vh错误） */
.header-container {
  width: 100%;
  height: auto; /* 自动适应内容高度 */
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
  align-items: center; /* 垂直居中修复 */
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
  margin-left: 10px; /* 与文字保持间距 */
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
  padding: 0 !important; /* 清除默认内边距 */
}

.el-menu-vertical-demo {
  width: 100% !important;
  height: 100% !important;
  border-right: none !important; /* 清除右侧边框 */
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
  margin: 0 !important; /* 清除默认外边距 */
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
/*主内容区域样式*/
.per-box {
  position: relative;
  z-index: 1;
  height: calc(100vh - 200px);
  width: calc(100vw - 1000px);
  padding: 40px;
  background: #f7fbfc;
  backdrop-filter: blur(30px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}
.per-form {
  text-align: center;
}
/*信息框样式*/
.profile-card {
  align-items: center !important;
  text-align: center !important;
  justify-content: center;
  padding-top: 20px;
  height: calc(100vh - 300px);
  width: calc(100vw - 1100px);
  flex: auto;
}
.profile-from {
  align-items: center !important;
  text-align: center;
  justify-content: center !important;
  height: calc(100vh - 250px);
  width: calc(100vw - 1130px);
}
h2 {
  margin-bottom: 15px;
}
</style>