<template>
  <div>
    <!-- 搜索 -->
    <el-card>
      <!-- 搜索表单 -->
      <el-form class="searchForm" :inline="true" :model="searchArr">
        <!-- 考试名称 -->
        <el-form-item label="考试名称">
          <el-input v-model="searchArr.searchTitle" placeholder="请输入试卷名称"></el-input>
        </el-form-item>
        <!-- 试卷状态 -->
        <el-form-item label="考试状态">
          <el-select
            v-model="searchArr.searchStatus"
            placeholder="请选择考试状态"
            style="width: 180px;">
            <el-option label="全部状态" value=""></el-option>
            <el-option label="进行中" value="进行中"></el-option>
            <el-option label="未开始" value="未开始"></el-option>
            <el-option label="已完成" value="已完成"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 新添试卷 -->
    <el-card>
      <!-- 添加考试 -->
      <el-button class="addBtn" type="text" @click="hanldeAdd">新增考试</el-button>
      <!-- 添加考试弹框 -->
      <el-dialog
        class="temporaryTest"
        title="添加考试"
        :visible.sync="addVisible">
        <!-- 添加表单：ref 为 addFormRef -->
        <el-form
          ref="addFormRef"
          :model="temporaryTest"
          :rules="TestFormRules">
          <!-- 考试名称 (必填) -->
          <el-form-item
            prop="testTitle"
            label="考试名称"
            label-width="100px"
            required>
            <el-input v-model="temporaryTest.testTitle" autocomplete="off"></el-input>
          </el-form-item>
          <!-- 考试描述 -->
          <el-form-item
            prop="testDescription"
            label="考试描述"
            label-width="100px">
            <el-input v-model="temporaryTest.testDescription" autocomplete="off"></el-input>
          </el-form-item>
          <!-- 考试总分值 (必填) -->
          <el-form-item
            prop="totalScore"
            label="考试总分值"
            label-width="100px"
            required>
            <el-input v-model.number="temporaryTest.totalScore" style="width: 200px;" autocomplete="off"></el-input>
          </el-form-item>
          <!-- 考试时间 (必填) -->
          <el-form-item
            prop="timeRange"
            label="考试时间"
            label-width="100px"
            required>
            <el-date-picker
              v-model="temporaryTest.timeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              @change="(val)=>{
                temporaryTest.startTime = val ? val[0].toISOString() : '';
                temporaryTest.endTime = val ? val[1].toISOString() : '';
              }">
            </el-date-picker>
          </el-form-item>
          <!-- 打开题库按钮 -->
          <div>
            <el-button type="primary" style="margin-left: 100px;" @click="openQuestions">从题库中选择题目</el-button>
          </div>
        </el-form>
        <!-- 操作部分 -->
        <div slot="footer" class="dialog-footer">
          <el-button @click="addVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmAdd">确 定</el-button>
        </div>
      </el-dialog>
    </el-card>

    <!-- 题库选择弹框 (添加和编辑共用) -->
    <el-dialog
      class="addQuestions"
      width="60%"
      title="题库列表"
      style="max-height:800px; overflow:hidden; top:50px"
      :visible.sync="qustionsVsible"
      append-to-body
      lock-scroll>
      <div class="questionsContainer">
        <el-table
          ref="questionListRef"
          :data="questionData"
          tooltip-effect="dark"
          style="width: 100%"
          @selection-change="handleQuestionSelect">
          <el-table-column type="selection" width="55"></el-table-column>
          <el-table-column label="序号" width="60">
            <template slot-scope="scope">{{ scope.$index + 1 }}</template>
          </el-table-column>
          <el-table-column label="题型" width="100">
            <template slot-scope="scope">{{ typeMap[scope.row.type] || '未知题型' }}</template>
          </el-table-column>
          <el-table-column label="试题内容" prop="content" width="600"></el-table-column>
          <el-table-column label="默认得分" prop="score" width="100"></el-table-column>
        </el-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="qustionsVsible = false">取消选择</el-button>
        <el-button type="primary" @click="confirmSelectQuestions">确认添加</el-button>
      </div>
    </el-dialog>

    <!-- 编辑考试弹框 -->
    <el-dialog class="temporaryTest" title="编辑考试" :visible.sync="editVisible">
      <!-- 编辑表单：ref 为 editFormRef -->
      <el-form
        ref="editFormRef"
        class="editForm"
        :model="temporaryTest"
        :rules="TestFormRules">
        <!-- 考试名称 (必填) -->
        <el-form-item
          prop="testTitle"
          label="考试名称"
          label-width="100px"
          required>
          <el-input v-model="temporaryTest.testTitle" autocomplete="off"></el-input>
        </el-form-item>
        <!-- 考试描述 -->
        <el-form-item
          prop="testDescription"
          label="考试描述"
          label-width="100px">
          <el-input v-model="temporaryTest.testDescription" autocomplete="off"></el-input>
        </el-form-item>
        <!-- 考试总分值 (必填) -->
        <el-form-item
          prop="totalScore"
          label="考试总分值"
          label-width="100px"
          required>
          <el-input v-model.number="temporaryTest.totalScore" style="width: 200px;" autocomplete="off"></el-input>
        </el-form-item>
        <!-- 考试时间 (必填) -->
        <el-form-item
          prop="timeRange"
          label="考试时间"
          label-width="100px"
          required>
          <el-date-picker
            v-model="temporaryTest.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            @change="(val)=>{
              temporaryTest.startTime = val ? val[0].toISOString() : '';
              temporaryTest.endTime = val ? val[1].toISOString() : '';
            }">
          </el-date-picker>
        </el-form-item>
        <!-- 打开题库按钮 -->
        <div>
          <el-button type="primary" style="margin-left: 100px;" @click="openQuestions">从题库中选择题目</el-button>
        </div>
      </el-form>
      <!-- 操作部分 -->
      <div slot="footer" class="dialog-footer">
        <el-button @click="editVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmEdit">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 试卷渲染 -->
    <el-card>
      <!-- 试卷表格 -->
      <el-table
        :data="paginatedData"
        style="width: 100%;font-size: large;">
        <el-table-column label="序列" width="80">
          <template slot-scope="scope">{{ scope.$index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="testTitle" label="考试名称" width="180"></el-table-column>
        <el-table-column prop="totalScore" label="总分" width="180"></el-table-column>
        <el-table-column prop="startTime" label="开始时间"></el-table-column>
        <el-table-column prop="endTime" label="结束时间"></el-table-column>
        <el-table-column prop="testStatus" label="考试状态"></el-table-column>
        <el-table-column fixed="right" label="操作" width="280" style="font-size: large;">
          <template slot-scope="scope">
            <el-button @click="viewTest(scope.row.testId)" type="text" size="small">查看</el-button>
            <el-button type="text" @click="handleEdit(scope.row.testId)" size="small">编辑</el-button>
            <el-button @click="viewTestScore(scope.row.testId)" type="text" size="small">查看考试成绩</el-button>
            <el-button type="text" @click="confirmDelete(scope.row.testId)" size="small">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页器 -->
      <div class="paginator">
        <el-pagination
          @current-change="handleCurrentChange"
          :current-page.sync="currentPage"
          :page-size="pageSize"
          layout="prev, pager, next, jumper"
          :total="total">
        </el-pagination>
      </div>
    </el-card>

    <!-- 查看考试详情抽屉 -->
    <el-drawer
      title="考试详情"
      :visible.sync="testDrawer"
      size="40%"
      :before-close="() => { testDrawer = false; }"
      style="overflow: auto;">
      <!-- 考试基础信息卡片 -->
      <el-card class="exam-info-card" shadow="hover" style="margin-bottom: 20px;">
        <el-descriptions
          class="temporaryTestQuestions"
          :title="testTitle"
          :column="1"
          border
          style="margin-top: 10px;">
          <el-descriptions-item class="testDetailsItem" label="考试总分" required>
            <span class="score-highlight">{{ totalScore }}</span>
          </el-descriptions-item>
          <el-descriptions-item class="testDetailsItem" label="考试总时间">
            <span class="time-highlight">{{ testTime }}分钟</span>
          </el-descriptions-item>
          <el-descriptions-item class="testDetailsItem" label="考试起始时间">
            <div class="time-range">
              <span>{{ startTime }}</span>
              <span class="time-separator">至</span>
              <span>{{ endTime }}</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item class="testDetailsItem" label="考试状态">
            <el-tag
              :type="statusTypeMap[testStatus] || 'info'"
              class="status-tag"
              size="medium">
              {{ testStatus }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 题目列表预览 -->
      <el-card class="questions-card" shadow="hover">
        <div slot="header" class="questions-header">
          <h3 class="previewTitle">题目预览</h3>
          <span class="questions-count">
            共 {{ temporaryTestQuestions?.length || 0 }} 题
          </span>
        </div>
        <div class="questionsList">
          <div
            v-for="(q, index) in temporaryTestQuestions"
            :key="q.questionId"
            class="question-item"
            :class="{ 'question-even': index % 2 === 1 }">
            <div class="question-index">
              {{ index + 1 }}、
              <span class="question-type">{{ typeMap[q.type] || '未知题型' }}</span>
            </div>
            <div class="question-content">
              <span class="mention">题干：</span>
              <span>{{ q.content }}</span>
            </div>
            <div class="question-score">
              <span class="mention">分值：</span>
              <span class="score-badge">{{ q.score }}分</span>
            </div>
            <div v-if="q.type === 1" class="question-options">
              <span class="mention">选项：</span>
              <div class="options-grid">
                <div class="option-item">A、{{ q.options[0] || '无' }}</div>
                <div class="option-item">B、{{ q.options[1] || '无' }}</div>
                <div class="option-item">C、{{ q.options[2] || '无' }}</div>
                <div class="option-item">D、{{ q.options[3] || '无' }}</div>
              </div>
            </div>
            <div class="question-answer">
              <span class="mention">答案：</span>
              <span class="answer-text">{{ q.answer || '未设置' }}</span>
            </div>
            <el-divider></el-divider>
          </div>
          <div v-if="!temporaryTestQuestions || temporaryTestQuestions.length === 0" class="emptyQuestions">
            <el-empty description="暂无题目数据" image-size="100">
              <el-button type="text" @click="openQuestions">去添加题目</el-button>
            </el-empty>
          </div>
        </div>
      </el-card>
    </el-drawer>

    <!-- 查看学生成绩详情 -->
    <el-dialog
      title="学生成绩详情"
      :visible.sync="testScoreVisible"
      width="45%"
      :before-close="handleClose">
      <div v-if="testScore.length > 0">
        <div class="exam-stats">
          <el-row :gutter="20">
            <el-col :span="6"><div class="stat-card"><div class="stat-label">考试名称</div><div class="stat-value">{{ testScore[0].testTitle || '未知考试' }}</div></div></el-col>
            <el-col :span="6"><div class="stat-card"><div class="stat-label">总分</div><div class="stat-value">{{ examStats.totalScore || '0' }}</div></div></el-col>
            <el-col :span="6"><div class="stat-card"><div class="stat-label">平均分</div><div class="stat-value">{{ examStats.averageScore || '0' }}</div></div></el-col>
            <el-col :span="6"><div class="stat-card"><div class="stat-label">参与人数</div><div class="stat-value">{{ examStats.participantNumber || '0' }}</div></div></el-col>
          </el-row>
          <el-row :gutter="20" style="margin-top: 10px;">
            <el-col :span="6"><div class="stat-card"><div class="stat-label">最高分</div><div class="stat-value">{{ examStats.highestScore || '0' }}</div></div></el-col>
            <el-col :span="6"><div class="stat-card"><div class="stat-label">最低分</div><div class="stat-value">{{ examStats.lowestScore || '0' }}分</div></div></el-col>
            <el-col :span="6"><div class="stat-card"><div class="stat-label">通过率</div><div class="stat-value">{{ examStats.passRate || '0' }}%</div></div></el-col>
          </el-row>
        </div>
        <el-table
          :data="testScore"
          border
          style="margin-top: 20px"
          :header-cell-style="{ background: '#f5f7fa' }">
          <el-table-column prop="userName" label="姓名" width="150"></el-table-column>
          <el-table-column prop="score" label="成绩" width="120">
            <template slot-scope="scope">
              <span :class="scope.row.score < 60 ? 'score-fail' : 'score-pass'">{{ scope.row.score }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="scoreRank" label="排名" width="100"></el-table-column>
          <el-table-column prop="pastTime" label="用时(分钟)" width="120"></el-table-column>
          <el-table-column prop="submitTime" label="交卷时间" width="250">
            <template slot-scope="scope">{{ formatTime(scope.row.submitTime) }}</template>
          </el-table-column>
        </el-table>
      </div>
      <div v-else class="empty-score-state">
        <el-empty description="暂无成绩记录"></el-empty>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'myTest',
  data() {
    return {
      typeMap: {
        '1': '选择题',
        '2': '填空题',
        '3': '判断题',
        '4': '简答题'
      },
      temporaryScore: 0,
      temporaryTest: {
        testTitle: '',
        testDescription: '',
        totalScore: '',
        startTime: '',
        endTime: '',
        timeRange: [],
      },
      temporaryTestQuestions: [],
      // 修复：表单验证规则改为对象格式
      TestFormRules: {
        testTitle: [
          { required: true, message: '请输入考试名称', trigger: 'blur' }
        ],
        totalScore: [
          { required: true, message: '请输入考试总分', trigger: 'blur' },
          { type: 'number', message: '总分必须为数字', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value !== null && value < 1) {
                callback(new Error('总分必须大于0'));
              } else {
                callback();
              }
            },
            trigger: 'blur'
          },
          {
            validator: (rule, value, callback) => {
              if (value !== null && !Number.isInteger(value)) {
                callback(new Error('总分必须为整数'));
              } else {
                callback();
              }
            },
            trigger: 'blur'
          }
        ],
        timeRange: [
          { required: true, message: '请选择考试时间范围', trigger: 'change' }
        ]
      },
      selectedQuestionId: [],
      userInfo: [],
      userAccount: '',
      createrName: '',
      testId: '',
      testData: [],
      searchArr: { searchTitle: '', searchStatus: '' },
      addVisible: false,
      qustionsVsible: false,
      questionData: [],
      editVisible: false,
      testTitle: '',
      totalScore: '',
      testTime: '',
      startTime: '',
      endTime: '',
      testStatus: '',
      testDrawer: false,
      statusTypeMap: {
        '未开始': '',
        '进行中': 'success',
        '已结束': 'warning'
      },
      examStats: {},
      testScore: [],
      testScoreVisible: false,
      pageSize: 5,
      total: 0,
      paperCount: 1,
      currentPage: 1,
    }
  },
  computed: {
    filteredTest() {
      const { searchTitle, searchStatus } = this.searchArr
      return this.testData.filter(data => {
        const matchTitle = searchTitle
          ? (data.testTitle?.toLowerCase() || '').includes(searchTitle.toLowerCase())
          : true;
        const matchStatus = searchStatus
          ? (data.testStatus || '') === searchStatus
          : true;
        return matchTitle && matchStatus;
      })
    },
    paginatedData() {
      const startIndex = (this.currentPage - 1) * this.pageSize
      const endIndex = startIndex + this.pageSize
      return this.filteredTest.slice(startIndex, endIndex)
    },
    canTest() {
      const questionTotal = Number(this.temporaryScore) || 0;
      const examTotal = Number(this.temporaryTest.totalScore) || 0;
      return examTotal > 0 && questionTotal > 0 && questionTotal === examTotal;
    },
  },
  methods: {
    getTestList() {
      this.$axios({
        url: 'http://dadd66a9.natappfree.cc/exam/getexam',
        method: 'get',
        params: { userAccount: this.userAccount }
      }).then(res => {
        if (res.data.code === 1) {
          this.total = res.data.data.total
          this.paperCount = res.data.data.paperCount
          this.testData = res.data.data.records
          this.testData.forEach(item => {
            item.startTime = item.startTime.replace('T', ' ')
            item.endTime = item.endTime.replace('T', ' ')
          })
        } else {
          this.$message.error('没有获取权限')
        }
      }).catch(() => {
        // this.$message.error('网络请求失败')
      })
    },
    openQuestions() {
      this.qustionsVsible = true
      this.$axios({
        url: 'http://dadd66a9.natappfree.cc/test/getdata',
        method: 'GET'
      }).then(res => {
        if (res.data.code === 1) {
          this.questionData = res.data.data.records
          this.$nextTick(() => {
            this.loadQuestionData(this.selectedQuestionId)
          })
        } else {
          this.$message.error('加载失败')
        }
      }).catch(() => {
        this.$message.error('获取失败')
      })
    },
    hanldeAdd() {
      this.addVisible = true
      this.$nextTick(() => {
        this.$refs.addFormRef?.clearValidate()
      })
      this.resetTestForm()
    },
    confirmAdd() {
      // 修复：引用正确的表单ref
      this.$refs.addFormRef.validate(valid => {
        if (valid) {
          if (this.canTest) {
            this.$axios({
              url: 'http://dadd66a9.natappfree.cc/exam/addexam',
              method: 'post',
              data: {
                createrName: this.createrName,
                userAccount: this.userAccount,
                testTitle: this.temporaryTest.testTitle,
                testDescription: this.temporaryTest.testDescription,
                totalScore: this.temporaryTest.totalScore,
                startTime: this.temporaryTest.startTime,
                endTime: this.temporaryTest.endTime,
                testQuestions: this.temporaryTestQuestions,
              }
            }).then(res => {
              if (res.data.code === 1) {
                this.$message.success('考试创建成功');
                this.addVisible = false;
                this.getTestList();
                this.resetTestForm();
              } else {
                this.$message.error('创建失败：' + (res.data.message || '服务器异常'));
              }
            }).catch(() => {
              this.$message.error('网络请求失败，请稍后重试');
            });
          } else {
            const questionTotal = Number(this.temporaryScore) || 0;
            const examTotal = Number(this.temporaryTest.totalScore) || 0;
            this.$message.error(`题目总分（${questionTotal}分）与考试总分（${examTotal}分）不匹配`);
          }
        }
      })
    },
    resetTestForm() {
      this.temporaryTest = {
        testTitle: '',
        testDescription: '',
        totalScore: '',
        startTime: '',
        endTime: '',
        timeRange: [],
      }
      this.temporaryTestQuestions = []
      this.selectedQuestionId = []
      this.temporaryScore = 0
    },
    handleEdit(testId) {
      this.editVisible = true
      this.testId = testId
      this.$nextTick(() => {
        this.$refs.editFormRef?.clearValidate()
      })
      this.resetTestForm()

      this.$axios({
        url: 'http://dadd66a9.natappfree.cc/exam/gettestpaperdata',
        method: 'get',
        params: { testId: this.testId }
      }).then(res => {
        if (res.data.code === 1) {
          const data = res.data.data || {};
          this.temporaryTest.testTitle = data.testTitle || '';
          this.temporaryTest.testDescription = data.testDescription || '';
          this.temporaryTest.totalScore = data.totalScore || '';
          this.temporaryTest.startTime = data.startTime || '';
          this.temporaryTest.endTime = data.endTime || '';
          
          this.temporaryTestQuestions = data.testQuestions || [];
          this.selectedQuestionId = this.temporaryTestQuestions.map(item => item.questionId);
          this.temporaryScore = this.temporaryTestQuestions.reduce((sum, item) => {
            return sum + Number(item.score || 0);
          }, 0);

          if (data.startTime && data.endTime) {
            this.temporaryTest.timeRange = [
              new Date(data.startTime),
              new Date(data.endTime)
            ];
          }
        } else {
          this.$message.error('获取编辑前试卷信息失败');
          this.editVisible = false;
        }
      }).catch(() => {
        this.$message.error('网络请求失败');
        this.editVisible = false;
      });
    },
    loadQuestionData(questionIds) {
      if (!this.$refs.questionListRef || !questionIds || questionIds.length === 0) return;
      this.questionData.forEach(row => {
        if (questionIds.includes(row.questionId)) {
          this.$refs.questionListRef.toggleRowSelection(row, true);
        }
      });
    },
    confirmDelete(testId) {
      this.testId = testId
      this.$confirm('此操作将永远删除该试卷，是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(() => {
        this.$axios({
          url: 'http://dadd66a9.natappfree.cc/exam/deleteexam',
          method: 'post',
          data: {
            userAccount: this.userAccount,
            testId: this.testId
          }
        }).then(res => {
          if (res.data.code === 1) {
            this.getTestList()
            this.$message.success('删除成功')
          } else {
            this.$message.error('删除失败')
          }
        }).catch(() => {
          this.$message.error('请求失败')
        })
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    confirmEdit() {
      // 修复：引用正确的表单ref
      this.$refs.editFormRef.validate(valid => {
        if (valid) {
          const questionTotal = Number(this.temporaryScore) || 0;
          const examTotal = Number(this.temporaryTest.totalScore) || 0;
          
          if (examTotal <= 0) {
            this.$message.error('考试总分必须大于0');
            return;
          }
          if (questionTotal <= 0) {
            this.$message.error('请至少选择一道有效题目');
            return;
          }
          if (questionTotal !== examTotal) {
            this.$message.error(`题目总分（${questionTotal}分）与考试总分（${examTotal}分）不匹配`);
            return;
          }

          this.$axios({
            url: 'http://dadd66a9.natappfree.cc/exam/alterexam',
            method: 'post',
            data: {
              createrName: this.createrName,
              userAccount: this.userAccount,
              testId: this.testId,
              testTitle: this.temporaryTest.testTitle,
              testDescription: this.temporaryTest.testDescription,
              totalScore: this.temporaryTest.totalScore,
              startTime: this.temporaryTest.startTime,
              endTime: this.temporaryTest.endTime,
              testQuestions: this.temporaryTestQuestions,
            }
          }).then(res => {
            if (res.data.code === 1) {
              this.$message.success('编辑成功');
              this.editVisible = false;
              this.getTestList();
              this.resetTestForm();
            } else {
              this.$message.error('编辑失败：' + (res.data.message || '服务器异常'));
            }
          }).catch(() => {
            this.$message.error('网络请求失败，请稍后重试');
          });
        }
      })
    },
    viewTest(testId) {
      this.testId = testId
      this.$axios({
        url: 'http://dadd66a9.natappfree.cc/exam/gettestpaperdata',
        method: 'get',
        params: {
          testId: this.testId
        }
      }).then(res => {
        if (res.data.code === 1) {
          this.testDrawer = true
          this.testTitle = res.data.data.testTitle,
          this.totalScore = res.data.data.totalScore,
          this.testTime = res.data.data.testTime,
          this.startTime = res.data.data.startTime.replace('T', ' '),
          this.endTime = res.data.data.endTime.replace('T', ' '),
          this.testStatus = res.data.data.testStatus,
          this.temporaryTestQuestions = res.data.data.testQuestions
        }
      }).catch(() => {
        this.$message.error('网络请求失败')
      })
    },
    viewTestScore(testId) {
      if (!testId || isNaN(Number(testId))) {
        this.$message.error('试卷ID无效');
        return;
      }

      this.$axios({
        url: 'http://dadd66a9.natappfree.cc/exam/getstudentexam',
        method: 'get',
        params: { testId }
      }).then(res => {
        if (res.data.code === 1) {
          const examStats = res.data.data[0] || {};
          const studentScores = Array.isArray(examStats.classTeacher) ? examStats.classTeacher : [];
          this.examStats = examStats;
          this.testScore = studentScores;
          this.testScoreVisible = true;
        } else {
          this.$message.error(res.data.message || '查看失败');
        }
      }).catch(() => {
        this.$message.error('没有获取权限或网络错误');
      });
    },
    handleClose() {
      this.testScoreVisible = false
      this.testScore = []
      this.examStats = {}
    },
    formatTime(timeStr) {
      if (typeof timeStr === 'string') {
        return timeStr.replace('T', ' ')
      }
      return timeStr
    },
    handleCurrentChange(newPage) {
      this.currentPage = newPage
      this.getTestList()
    },
    handleQuestionSelect(selectedRows) {
      this.temporaryTestQuestions = selectedRows
    },
    confirmSelectQuestions() {
      this.selectedQuestionId = this.temporaryTestQuestions.map(q => q.questionId);
      this.temporaryScore = this.temporaryTestQuestions.reduce((sum, item) => {
        return sum + Number(item.score || 0);
      }, 0);

      if (this.temporaryTestQuestions.length === 0) {
        this.$message.warning('请至少选择一道题目');
        return;
      }

      if (this.canTest) {
        this.$message.success(`已选择 ${this.temporaryTestQuestions.length} 道题目，总分${this.temporaryScore}分，可组卷`);
      } else {
        this.$message.error(`题目总分（${this.temporaryScore}分）与考试总分（${this.temporaryTest.totalScore || 0}分）不匹配`);
      }
      this.qustionsVsible = false;
    },
  },
  mounted() {
    this.userAccount = localStorage.getItem('userAccount')
    this.createrName = localStorage.getItem('userName')
    this.getTestList()
  }
}
</script>

<style>
/* 表格：内边距 + 边框 */
.el-table { margin-top: 8px; border: 1px solid #ebeef5; }
/* 搜索表单：按钮间距 */
.searchForm .el-form-item { margin-right: 16px; }
/* 题目列表：高度 + 允许滚动 */
.questionsContainer { height: 400px !important; overflow: auto; }
/* 分页器 */
.paginator { margin-top: 15px; text-align: right; }

/* 其余样式保持不变 */
.exam-info-card { border-radius: 8px; transition: all 0.3s ease; }
.exam-info-card:hover { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); }
.score-highlight { color: #1890ff; font-weight: bold; font-size: 16px; }
.time-highlight { color: #722ed1; font-weight: 500; }
.time-range { display: flex; align-items: center; gap: 8px; color: #666; }
.time-separator { color: #999; padding: 0 4px; }
.questions-card { border-radius: 8px; border-top: 3px solid #1890ff; }
.questions-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; }
.previewTitle { margin: 0; font-size: 18px; color: #1f2329; font-weight: 600; }
.questions-count { color: #86909c; font-size: 14px; background: #f2f3f5; padding: 2px 8px; border-radius: 12px; }
.questionsList { padding: 10px 0; }
.question-item { padding: 16px; border-radius: 6px; margin-bottom: 8px; transition: background 0.2s; }
.question-item:hover { background: #f7f8fa; }
.question-even { background: #fafafa; }
.question-index { font-weight: 600; color: #1890ff; margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
.question-type { font-size: 12px; color: #86909c; background: #e8f3ff; padding: 1px 6px; border-radius: 4px; font-weight: normal; }
.question-content, .question-options, .question-answer, .question-score { margin: 10px 0; line-height: 1.6; }
.mention { color: #4e5969; font-weight: 500; margin-right: 8px; }
.options-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 6px; }
.option-item { padding: 6px 12px; background: #f2f3f5; border-radius: 4px; transition: all 0.2s; }
.option-item:hover { background: #e5e6eb; }
.score-badge { display: inline-block; background: #fff2e8; color: #fa541c; padding: 1px 6px; border-radius: 4px; font-size: 13px; }
.answer-text { color: #52c41a; font-weight: 500; }
.emptyQuestions { text-align: center; padding: 40px 0; color: #86909c; }
.score-pass { color: #67c23a; }
.score-fail { color: #f56c6c; }
.stat-label { font-weight: 700; }
.exam-stats .stat-card { background: #f9fafc; padding: 10px; border-radius: 4px; }
</style>