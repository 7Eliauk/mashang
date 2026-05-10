<template>
  <div>
    <div class="center">
      <!-- 考试标题 -->
      <div class="exam-title">
        <h2>{{ title }}</h2>
      </div>

      <!-- 题目列表区域 -->
      <div class="question-container" v-if="isExamAvailable">
        <div 
          v-for="(question, index) in questionList" 
          :key="question.questionId" 
          class="question-item"
        >
          <!-- 题目序号、题型和题干 -->
          <div class="question-header">
            <span class="question-number">{{ index + 1 }}. </span>
            <!-- 显示题型 -->
            <span class="question-type-tag">{{ typeMap[question.type] || '未知题型' }}</span>
            <span class="question-content">{{ question.content }}</span>
            <span class="question-score">({{ question.score }}分)</span>
          </div>

          <!-- 选择题（type=1） -->
          <div v-if="isType(question.type, 1)">
            <div 
              v-for="(option, optIndex) in question.options || []" 
              :key="`opt_${question.questionId}_${optIndex}`" 
              class="option-item"
            >
              <label>
                <input 
                  type="radio" 
                  :name="`choice_${question.questionId}`" 
                  :value="optIndex"
                  v-model="stuAnswer[question.questionId]" 
                  @change="markQuestionAnswered(question.questionId)" 
                >
                <span class="option-letter">{{ String.fromCharCode(65 + optIndex) }}. </span>
                <span>{{ option.content || option }}</span>
              </label>
            </div>
            <div v-if="!(question.options && question.options.length)" style="color: #999; margin-left: 20px;">
              暂无选项
            </div>
          </div>

          <!-- 填空题（type=2） -->
          <div v-else-if="isType(question.type, 2)">
            <div class="fill-blank">
              <input 
                type="text" 
                v-model="stuAnswer[question.questionId]"
                placeholder="请输入答案"
                class="fill-input"
                @input="markQuestionAnswered(question.questionId)"
              >
            </div>
          </div>

          <!-- 判断题（type=3） -->
          <div v-else-if="isType(question.type, 3)">
            <div class="judge-options">
              <label>
                <input 
                  type="radio" 
                  :name="`judge_${question.questionId}`" 
                  value="正确"
                  v-model="stuAnswer[question.questionId]"
                  @change="markQuestionAnswered(question.questionId)" 
                >
                正确
              </label>
              <label>
                <input 
                  type="radio" 
                  :name="`judge_${question.questionId}`"
                  value="错误"
                  v-model="stuAnswer[question.questionId]"
                  @change="markQuestionAnswered(question.questionId)" 
                >
                错误
              </label>
            </div>
          </div>

          <!-- 简答题（type=4） -->
          <div v-else-if="isType(question.type, 4)">
            <div class="short-answer">
              <textarea 
                v-model="stuAnswer[question.questionId]"
                placeholder="请输入答案（支持多行）"
                class="short-answer-input"
                @input="markQuestionAnswered(question.questionId)"
              ></textarea>
            </div>
          </div>
          <!-- 未知题型提示 -->
          <div v-else style="color: #f56c6c; margin-left: 20px; padding: 10px 0;">
            未知题型，无法显示答题区域
          </div>
        </div>
 
        <!-- 提交按钮 -->
        <div class="submit-btn-container">
          <el-button type="primary" @click="submitExam">提交试卷</el-button>
        </div>
      </div>

      <!-- 考试不可用时显示 -->
      <div v-else class="exam-unavailable">
        <div class="error-icon">
          <i class="el-icon-info-circle"></i>
        </div>
        <div class="error-message">{{ errorMessage }}</div>
        <el-button type="primary" @click="$router.push('/studentTest/allTest')" style="margin-top: 20px;">
          返回考试列表
        </el-button>
      </div>
    </div>

    <!-- 右侧区域：倒计时 + 题目状态盒子（仅考试可用时显示） -->
    <div class="right-container" v-if="isExamAvailable">
      <!-- 倒计时盒子 -->
      <div class="countdown-box">
        <h3 style="text-align: center; margin: 0 0 15px 0; font-size: 16px; color: #333;">{{ title }}</h3>
        <el-statistic
          format="HH:mm:ss"
          :value="deadline4"
          title="剩余考试时间："
          time-indices
        >
          <template #prefix>
            <i class="el-icon-clock" style="color: #409eff;"></i>
          </template>
        </el-statistic>
      </div>

      <!-- 题目状态盒子 -->
      <div class="question-status-container">
        <div class="question-status-boxes">
          <div 
            v-for="(question, index) in questionList" 
            :key="`status_${question.questionId}`"
            :class="['question-status-box', isQuestionAnswered(question.questionId) ? 'answered' : 'unanswered']"
            @click="scrollToQuestion(index)" 
          >
            {{ index + 1 }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
export default {
  name: 'testPaper',
  data() {
    return {
      userAccount: '',
      title: '考试信息',
      deadline4: '', // 倒计时结束时间
      questionList: [],
      stuAnswer: {}, // 键为 question.questionId
      stuAnswerList: [], // 用于存放学生答案
      startTime: null,
      testTime: 0, // 考试时长（分钟）
      answeredQuestions: new Set(), // 存储已答题ID
      typeMap: {
        '1': '选择题',
        '2': '填空题',
        '3': '判断题',
        '4': '简答题'
      },
      // 新增：考试状态相关
      isExamAvailable: false, // 考试是否可用
      errorMessage: '' // 错误提示信息
    }
  },
  mounted() {
    this.userAccount=localStorage.getItem('userAccount') || '';
    this.startTime = Date.now();
    this.getExam();
  },
  watch: {
    stuAnswer: {
      deep: true,
      handler(newAnswer) {
        this.stuAnswerList = Object.entries(newAnswer).map(([questionId, answer]) => {
          const question = this.questionList.find(q => String(q.questionId) === String(questionId));
          return {
            questionId: questionId,
            stuAnswer: String(answer),
            type: question ? question.type : ''
          };
        });
      }
    }
  },
  methods: {
    // 统一题型判断方法（兼容字符串和数字类型）
    isType(type, target) {
      return String(type) === String(target);
    },

    // 获取考试信息
    getExam() {
      const testId = this.$route.query.testId;
      console.log('当前考试ID：', testId);
      
      if (!testId) {
        this.errorMessage = '未获取到考试ID，请返回考试列表重新选择';
        this.isExamAvailable = false;
        return;
      }

      axios.get('http://dadd66a9.natappfree.cc/exam/gettestpaperdata', {
        params: { 
          testId: testId
        }
      })
      .then(res => {
        console.log('请求成功111111：', res.data.data);
        
        // 检查后端是否返回错误信息（例如“有未开始的考试”）
        if (res.data.code !== 200 && res.data.message) {
          this.errorMessage = res.data.message;
          this.isExamAvailable = false;
          return;
        }

        this.title = res.data.data.testTitle;
        const examData = res.data.data
        console.log('当前考试数据：', examData);

        // 验证考试状态
        if (!this.validateExamStatus(examData)) {
          return; // 状态验证失败，不加载题目
        }
        
        this.questionList = examData.testQuestions ? examData.testQuestions || [] : [];
        console.log('当前考试题目列表：', this.questionList);

        // 计算倒计时
        this.testTime = examData?.testTime || 60;
        const endTime = new Date(Date.now() + this.testTime * 60 * 1000);
        this.deadline4 = endTime;

        // 初始化答案对象
        this.questionList.forEach(question => {
          if (!question.questionId) {
            console.warn('题目缺少 questionId，已生成临时ID', question);
            question.questionId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          }
          this.$set(this.stuAnswer, question.questionId, '');
        });

        this.$nextTick(() => {
          this.stuAnswer = { ...this.stuAnswer };
        });

        // 检查重复题目ID
        const allIds = this.questionList.map(q => q.questionId);
        const duplicateIds = allIds.filter((id, index) => allIds.indexOf(id) !== index);
        if (duplicateIds.length) {
          console.error('存在重复题目ID：', duplicateIds);
          this.$notify.warning({ title: '警告', message: '部分题目ID重复，可能影响答题' });
        }

        // 验证通过，标记考试可用
        this.isExamAvailable = true;
      })
      .catch(error => {
        console.error('获取考试信息失败：', error.response?.data || error);
        this.errorMessage = error.response?.data?.message || '获取考试信息失败，请稍后重试';
        this.isExamAvailable = false;
      });
    },

    // 验证考试状态（核心新增逻辑）
    validateExamStatus(examData) {
      if (!examData) {
        this.errorMessage = '未找到该考试信息';
        return false;
      }

      // 1. 检查考试状态（假设后端用 status 字段标识：0=未开始，1=进行中，2=已结束）
      if (examData.status === 0) {
        this.errorMessage = '当前考试尚未开始，无法进入';
        return false;
      }
      if (examData.status === 2) {
        this.errorMessage = '当前考试已结束，无法进入';
        return false;
      }

      // 2. 检查考试时间（如果后端返回了开始时间）
      if (examData.startTime) {
        const examStartTime = new Date(examData.startTime);
        const now = new Date();
        // 允许1分钟误差，避免网络延迟导致的时间问题
        if (now < new Date(examStartTime.getTime() - 60000)) {
          this.errorMessage = `考试未开始，开始时间：${examStartTime.toLocaleString()}`;
          return false;
        }
      }

      // 3. 检查是否有未完成的考试记录（假设后端用 hasUnfinished 字段标识）
      if (examData.hasUnfinished) {
        this.errorMessage = '您有未完成的该考试记录，请先处理';
        return false;
      }

      return true;
    },


    // 标记题目为已答
    markQuestionAnswered(questionId) {
      this.answeredQuestions.add(questionId);
    },

    // 判断题目是否已答
    isQuestionAnswered(questionId) {
      return this.answeredQuestions.has(questionId) || this.stuAnswer[questionId] !== '';
    },

    // 滚动到指定题目
    scrollToQuestion(index) {
      this.$nextTick(() => {
        const questionElements = document.querySelectorAll('.question-item');
        if (questionElements[index]) {
          questionElements[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
          questionElements[index].classList.add('highlight');
          setTimeout(() => {
            questionElements[index].classList.remove('highlight');
          }, 3000);
        }
      });
    },

    // 提交试卷
    submitExam() {
      const unAnswered = this.questionList.filter(q => !this.stuAnswer[q.questionId]);
      // if (unAnswered.length > 0) {
      //   this.$confirm(`尚有 ${unAnswered.length} 道题目未作答，确定要提交吗？`, '提示', {
      //     confirmButtonText: '确定',
      //     cancelButtonText: '取消',
      //     type: 'warning'
      //   }).then(() => {
      //     this.doSubmit();
      //   }).catch(() => {
      //     this.$notify.info({ title: '提示', message: '已取消提交' });
      //   });
      //   return;
      // }
      this.doSubmit();
    },

    doSubmit() {
    this.$nextTick(async () => {
    const pastTime = Math.floor((Date.now() - this.startTime) / 1000);
    const testId = this.$route.query.testId;

    try {
      // --------------------------
      // 步骤1：筛选简答题，逐个调用exam/aiMark接口
      // --------------------------
        const shortAnswerQuestions = this.stuAnswerList.filter(q => this.isType(q.type, 4));
          for (const question of shortAnswerQuestions) {
            const answer = this.stuAnswer[question.questionId] || '';
            // 调用exam/aiMark接口（假设后端需要questionId、testId、userAccount、stuAnswer）
            const aiMarkRes = await axios.post(
              'http://dadd66a9.natappfree.cc/exam/aiMark',
              {
                questionId: question.questionId,
                testId: testId,
                userAccount: this.userAccount,
                answer: answer
              },
              { headers: { 'Content-Type': 'application/json' } }
            );
            if (aiMarkRes.data.code !== 1) {
              throw new Error(`简答题${question.questionId}评分失败：${aiMarkRes.data.message}`);
            }
            else{
              console.log(`简答题${question.questionId}评分成功：`, aiMarkRes.data);
            }
          }

      // --------------------------
      // 步骤2：筛选非简答题，提交原接口
      // --------------------------
      const nonShortAnswerList = this.stuAnswerList.filter(item => !this.isType(item.type, 4));
      const submitData = {
        testId: testId,
        pastTime: pastTime,
        userAccount: this.userAccount,
        stuAnswerList: nonShortAnswerList,
      };

      const submitRes = await axios.post(
        'http://dadd66a9.natappfree.cc/onexams/calculategrade',
        submitData,
        { headers: { 'Content-Type': 'application/json' } }
      );
      console.log('submitData',submitData);
      
      console.log('submitRes',submitRes);
      
      if (submitRes.data.code !== 1) {
        throw new Error('提交非简答题失败：' + (submitRes.data.message || '服务器异常'));
      }
      else{
        console.log('非简答题提交成功：', submitRes.data);
      }

      // --------------------------
      // 步骤3：调用新接口获取考试成绩
      // --------------------------
      const scoreRes = await axios.post(
        'http://dadd66a9.natappfree.cc/exam/studentscore',
        { userAccount: this.userAccount, testId: testId } 
      );

      if (scoreRes.data.code !== 1) {
        throw new Error('获取成绩失败：' + (scoreRes.data.message || '服务器异常'));
      }
      else{
        console.log('成绩获取成功：', scoreRes.data);
      }
      const totalScore = scoreRes.data.data; // 从新接口获取成绩

      // 展示成功信息和分数
      this.$alert(
        `<div style="text-align:center">
          <p>试卷提交成功！</p>
          <p style="font-size:18px;margin:15px 0;">您的总分为：<span style="color:#409eff;font-weight:bold">${totalScore}</span>分</p>
        </div>`,
        '提交成功',
        {
          confirmButtonText: '返回考试详情',
          type: 'success',
          dangerouslyUseHTMLString: true,
          callback: () => {
            this.$router.push('/studentTest/allTest');
          }
        }
      );
    } catch (error) {
      console.error('提交过程出错：', error);
      this.$notify.error({ title: '错误', message: error.message || '提交失败，请联系管理员' });
    }
  });
  // --------------------------
  // 步骤四：改变此试卷的状态为已完成
  // --------------------------
 try {
         axios.post(
          'http://dadd66a9.natappfree.cc/exam/studentstatus',
          {
            testId: testId,
            userId: this.userId,
          },
          { headers: { 'Content-Type': 'application/json' } }
        );
        if (statusRes.data.code === 1) {
          console.log('试卷状态已成功变更为已完成');
        } else {
          this.$notify.warning({
            title: '状态变更失败',
            message: statusRes.data.message || '试卷状态未能成功变更为已完成'
          });
        }
      } catch (statusErr) {
        console.error('试卷状态变更接口异常：', statusErr);
        // this.$notify.warning({
        //   title: '状态变更异常',
        //   message: '试卷状态变更接口调用失败，请联系管理员'
        // });
      }
      
    

}
  }
};
</script>

<style scoped>
/* 所有原有样式保持不变 */
.right-container {
  position: fixed;
  left: 50%;
  margin-left: 510px;
  top: 100px;
  z-index: 99;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.countdown-box {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  width: 250px;
  padding: 15px;
  background: #fff;
  border-radius: 4px;
}

.question-status-container {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  width: 250px;
  padding: 15px;
  background: #fff;
  border-radius: 4px;
}

.question-status-boxes {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.question-status-box {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.unanswered {
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #e0e0e0;
}

.answered {
  background-color: #409eff;
  color: #fff;
  border: 1px solid #409eff;
  box-shadow: 0 0 8px rgba(64, 158, 255, 0.4);
}

.question-status-box:hover {
  transform: scale(1.1);
}

.el-statistic__content {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}

.el-statistic__title {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.highlight {
  border: 2px solid #409eff !important;
  box-shadow: 0 0 10px rgba(64, 158, 255, 0.3);
}

.center {
  width: 1000px;
  margin: 0 auto;
  padding: 20px;
  background-color: #fff;
  min-height: 100vh;
}

.exam-title {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e5e5e5;
}

.question-container {
  margin-bottom: 50px;
}

.question-item {
  margin-bottom: 25px;
  padding: 15px;
  border-radius: 4px;
  background-color: #f9f9f9;
  transition: all 0.3s ease;
}

.question-header {
  margin-bottom: 15px;
  font-size: 16px;
}

.question-number {
  font-weight: bold;
  color: #333;
}

.question-score {
  margin-left: 10px;
  color: #f56c6c;
  font-size: 14px;
}

/* 题型标签样式 */
.question-type-tag {
  display: inline-block;
  padding: 2px 6px;
  margin: 0 8px;
  background: #e8f3ff;
  color: #1890ff;
  font-size: 12px;
  border-radius: 3px;
  font-weight: 500;
}

.option-item {
  margin-bottom: 10px;
  margin-left: 20px;
  cursor: pointer;
}

.option-letter {
  font-weight: bold;
}

.judge-options {
  margin-left: 20px;
}

.judge-options label {
  margin-right: 20px;
  cursor: pointer;
}

.fill-blank {
  margin-left: 20px;
}

.fill-input {
  width: 300px;
  padding: 8px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-left: 10px;
  font-size: 14px;
}

.fill-input:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.submit-btn-container {
  text-align: center;
  margin-top: 50px;
}

input[type="radio"] {
  margin-right: 8px;
  cursor: pointer;
}

input:focus {
  outline: none;
}

/* 简答题样式 */
.short-answer {
  margin-left: 20px;
}
.short-answer-input {
  width: 80%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  resize: vertical;
}
.short-answer-input:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
  outline: none;
}

/* 新增：考试不可用时的样式 */
.exam-unavailable {
  text-align: center;
  padding: 50px 0;
}

.error-icon {
  font-size: 48px;
  color: #f56c6c;
  margin-bottom: 20px;
}

.error-message {
  font-size: 18px;
  color: #333;
  margin-bottom: 10px;
  line-height: 1.6;
}
</style>