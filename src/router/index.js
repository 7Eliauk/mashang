import Vue from 'vue'
import VueRouter from 'vue-router'

// 引入 公共 页面 
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
// 引入 管理员 身份组件
import MainLayout from '../views/MainLayout.vue'
import adminHome from '../views/adminHome.vue'
import Personal from '@/views/Personal.vue'
import StuInfo from '@/views/StuInfo.vue'
import TeaInfo from '@/views/TeaInfo.vue'
import ActLog from '../views/ActLog.vue'


// 引入 老师身份 组件
import PersonalPage from "@/pages/PersonalPage.vue";
import myTest from "@/pages/myTest.vue";
import myQuestion from "@/pages/myQuestion.vue";
import studentScore from "@/pages/studentScore.vue";
import teacherHome from '../pages/teacherHome.vue'

// 引入 学生身份 组件
import voidPage from '../components/voidPage.vue'
import StudentMain from '@/components/StudentMain.vue'//引入学生首页
import stuPersonalPage from "@/pages/stuPersonalPage.vue";//学生个人中心
import studentTest from '@/pages/studentTest.vue'; // 考试中心组件
import underWay from '@/pages/stuTest.vue/underWay.vue';//考试中心-进行中
import completed from '@/pages/stuTest.vue/completed.vue';//考试中心-已完成
import notStart from '@/pages/stuTest.vue/notStart.vue'//考试中心-未开始
import allTest from '@/pages/stuTest.vue/allTest.vue';//考试中心-全部
import testPaper from '@/pages/testPaper.vue';//引入试卷组件
import learningAnalysis from '@/pages/learningAnalysis.vue' // 学情分析组件
import transcripts from '@/pages/transcripts.vue' // 成绩单组件
import examRecords from '@/pages/examRecords.vue' // 考试记录组件

Vue.use(VueRouter)

const routes = [
  // 公共部分
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },

  // 管理员身份
  {
    path: '/admin',
    name: 'Home',
    component: MainLayout,
    children: [
      {
        path: '/admin/main',
        name: 'adminHome ',
        component: adminHome
      },
      {
        path: '/admin/personal',
        name: 'Personal',
        component: Personal
      },
      {
        path: '/admin/stuInfo',
        name: 'StuInfo',
        component: StuInfo
      },
      {
        path: '/admin/teaInfo',
        name: '/TeaInfo',
        component: TeaInfo
      },
      {
        path: '/admin/actLog',
        name: '/ActLog',
        component: ActLog
      },
      // 我的考试
      {
        name: 'myTest',
        path: '/admin/myTest',
        component: myTest
      },
      // 我的题库
      {
        name: 'myQuestion',
        path: '/admin/myQuestion',
        component: myQuestion
      },
      // 学生成绩
      {
        name: 'studentScore',
        path: '/admin/studentScore',
        component: studentScore
      },
    ]
  },


  // 老师身份
  {
    name: 'teacherHome',
    path: '/teacher/home',
    component: teacherHome,
    children: [
      // 个人中心
      {
        name: 'personal',
        path: '/teacher/personal',
        component: PersonalPage
      },
      // 我的考试
      {
        name: 'myTest',
        path: '/teacher/myTest',
        component: myTest
      },
      // 我的题库
      {
        name: 'myQuestion',
        path: '/teacher/myQuestion',
        component: myQuestion
      },
      // 学生成绩
      {
        name: 'studentScore',
        path: '/teacher/studentScore',
        component: studentScore
      },
      {
        name: 'transcripts',
        path: '/teacher/transcripts',
        component: transcripts
      }
    ]
  },

  // 学生身份
  {
    path: '/student/home',
    component: voidPage,
    children: [
      {
        path: '', // 建议路径小写开头，符合路由规范（studentMain 而非 StudentMain）
        component: StudentMain,
      },
      {
        path: '/stuPersonalPage',
        component: stuPersonalPage
      },
      {
        path: '/studentTest',
        component: studentTest,
        children: [
          // 默认跳转到全部
          { path: '/', redirect: 'allTest' },
          {
            path: 'allTest',
            component: allTest,
            meta: { status: 'all' }
          },
          {
            path: 'notStart',
            name: 'notStart',
            component: notStart,
            meta: { status: '未开始' }
          },
          {
            path: 'underWay',
            component: underWay,
            meta: { status: '进行中' }
          },
          {
            path: 'completed',
            component: completed,
            meta: { status: '已完成' }
          }
        ]

      },
      {
        path: 'testPaper',
        name: 'testPaper',
        component: testPaper
      },
      { path: '/learningAnalysis', component: learningAnalysis },
      { path: '/transcripts', component: transcripts },
      { path: '/examRecords', component: examRecords }
    ]
  }


]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫：验证需要登录的路由
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('userToken')
    console.log(token)
    if (token) {
      next()  // 已登录，放行
    } else {
      next('/login')  // 未登录，跳登录页
    }
  } else {
    next()  // 不需要登录的路由直接放行
  }
})

export default router 