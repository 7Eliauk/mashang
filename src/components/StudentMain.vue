<template>
  <div class="center">
    <!-- 第一层：考试中心入口 -->
    <div class="firstFloor">
      <button class="exam-center-btn">
        <i class="el-icon-tickets"></i>
        <router-link to="/studentTest">考试中心</router-link>
      </button>
    </div>

    <!-- 第二层：成绩单、个人中心 -->
    <div class="secondFloor">
      <p class="secondFloorX">Learning and Progression</p>
      <div class="secondFloory">
        <!-- 循环渲染功能模块 -->
        <div 
          class="function-card" 
          v-for="item in secondparts" 
          :key="item.id"
          :style="{ background: activeId === item.id ? item.hoverBg : item.bgColor }"
          @mouseenter="handleMouseEnter(item.id)"
          @mouseleave="handleMouseLeave"
        >
          <i :class="item.iconClass"></i>
          <button class="function-btn">
            <router-link :to="item.routerPath">{{ item.title }}</router-link>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StudentMain',
  data() {
    return {
      secondparts: [
        {
          id: 1,
          title: '成绩单',
          iconClass: 'el-icon-tickets',
          routerPath: '/transcripts',
          bgColor: '#7DBFFE',
          hoverBg: '#13ACF6' // hover时的背景色
        },
        {
          id: 2,
          title: '个人中心',
          iconClass: 'el-icon-user',
          routerPath: '/stuPersonalPage',
          bgColor: '#34C5FB',
          hoverBg: '#13ACF6' // hover时的背景色
        }
      ],
      activeId: null // 记录当前hover的模块ID
    };
  },
  methods: {
    // 鼠标移入模块
    handleMouseEnter(id) {
      this.activeId = id;
    },
    // 鼠标移出模块
    handleMouseLeave() {
      this.activeId = null;
    }
  }
};
</script>

<style scoped>
/* 页面整体容器 */
.center {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 0 20px 80px; /* 底部增加内边距，避免模块贴底 */
  box-sizing: border-box;
}

/* 第一层：考试中心入口 */
.firstFloor {
  background: url('@/assets/fristFloorbg.jpg') no-repeat center center;
  background-size: cover;
  height: 550px; /* 适度降低高度，与第二层比例更协调 */
  margin-bottom: 60px; /* 增加与第二层的间距，避免拥挤 */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-radius: 12px; /* 增加圆角，与模块风格统一 */
}

.exam-center-btn {
  background-color: #7EBCDA;
  border: none;
  border-radius: 15px;
  padding: 20px 45px;
  font-size: 24px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 320px; /* 调整垂直位置，更居中 */
  margin-left: 20%;
  gap: 10px;
  display: inline-flex;
  align-items: center;
}

.exam-center-btn i {
  color: #ffffff;
  font-size: 28px;
  margin-right: 12px;
}

.exam-center-btn:hover {
  background-color: #5ca0c2;
  transform: scale(1.03); /* 降低缩放比例，更沉稳 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.exam-center-btn a {
  color: #ffffff;
  text-decoration: none;
}

/* 第二层核心优化：尺寸、间距、比例统一 */
.secondFloor {
  max-width: 1200px; /* 限制最大宽度，避免大屏拉伸过宽 */
  margin: 0 auto; /* 水平居中 */
  padding: 0 20px;
}

.secondFloorX {
  text-align: center;
  font-size: 48px; /* 大幅降低字体大小，避免突兀 */
  color: #3f3f3f;
  margin-bottom: 45px; /* 增加与模块的间距 */
  font-weight: 700;
  letter-spacing: 2px;
  position: relative;
}

/* 标题下方添加小横线，增强视觉焦点 */
.secondFloorX::after {
  content: '';
  display: block;
  width: 80px;
  height: 4px;
  background-color: #13ACF6;
  margin: 15px auto 0;
  border-radius: 2px;
}

.secondFloory {
  display: flex;
  justify-content: center;
  gap: 80px; /* 减小模块间距，更紧凑协调 */
  flex-wrap: wrap;
}

/* 功能模块：调整尺寸比例，更修长美观 */
.function-card {
  width: 450px; 
  height: 700px;
  border-radius: 16px; /* 增大圆角，更柔和 */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  transition: all 0.3s ease;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08); /* 增强阴影层次感 */
  cursor: pointer;
  padding: 40px 20px;
  box-sizing: border-box;
}

.function-card i {
  font-size: 150px;
  margin-bottom: 40px; 
  opacity: 1; /* 提高不透明度，更醒目 */
  transition: transform 0.3s ease;
}

/* 图标hover联动效果 */
.function-card:hover i {
  transform: scale(1.2);
}

.function-btn {
  background: rgba(255, 255, 255, 0.15); /* 轻微背景色，更有质感 */
  border: 2px solid #fff;
  border-radius: 30px;
  padding: 12px 36px; /* 调整按钮内边距 */
  font-size: 22px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.function-btn a {
  color: #fff;
  text-decoration: none;
}

/* 模块hover效果优化 */
.function-card:hover {
  transform: translateY(-6px); /* 降低上浮高度，更自然 */
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
}

.function-btn:hover {
  background-color: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

  .function-card i {
    font-size: 70px;
    margin-bottom: 30px;
  }

  .function-btn {
    padding: 10px 30px;
    font-size: 20px;
  }

</style>