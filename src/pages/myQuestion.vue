<template>
  <div>
    <!-- 搜索框 ,新增题目按钮 -->
    <el-card>

      <el-form class="topForm" :inline="true" :model="searchArr">
        <!-- 搜索输入框 -->
        <el-form-item label="题目名称"  >
          <el-input
            v-model="searchArr.searchContent"
            size="mini"
            placeholder="输入题目名称搜索"
            style="width: 250px;"/>
        </el-form-item>

        <!-- 搜索选择框 -->
        <el-form-item label="题目类型">
          <el-select 
            size="mini"
            v-model="searchArr.searchType"
            placeholder="请选择题目类型"
            style="width: 250px;">
            <el-option label="全部类型" value=""></el-option>
            <el-option label="选择题" value="1"></el-option>
            <el-option label="填空题" value="2"></el-option>
            <el-option label="判断题" value="3"></el-option>
            <el-option label="简答题" value="4"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 新增弹框 -->
    <el-card>
      <el-button type="text" @click="addVisible = true">新增题目</el-button>
          <!-- 新增弹框开始 -->
      <el-dialog
        class="add"
        title="新增题目"
        :visible.sync="addVisible"
        width="40%"
      >
        <!-- 新增内容开始 -->
        <el-form ref="addForm" 
          :model="temporaryQuestions" 
          label-width="80px" 
          size="mini"
          :rules="questionFormRule">
          <div class="addRow">   
            <!-- 题目类型 -->
            <el-form-item 
              class="addType" 
              style="flex: 50%;" 
              label="题目类型"
              prop="type">
              <el-select v-model="temporaryQuestions.type" placeholder="请选择题目类型">
                <el-option label="选择题" :value="1"></el-option>
                <el-option label="填空题" :value="2"></el-option>
                <el-option label="判断题" :value="3"></el-option>
                <el-option label="简答题" :value="4"></el-option>
              </el-select>
            </el-form-item>

            <!-- 题目分值 -->
            <el-form-item 
              class="addScore"  
              style="flex: 50%;" 
              label="题目分值"
              prop="score">
              <el-input-number v-model="temporaryQuestions.score" :min="1"></el-input-number>
            </el-form-item>
          </div>

          <!-- 题目内容 -->
          <el-form-item 
            class="addContent" 
            label="题目内容"
            prop="content">
            <el-input type="textarea" v-model="temporaryQuestions.content"></el-input>
          </el-form-item>
          
          <!-- 选择题选项内容 -->
          <div class="optionsContent" v-show="temporaryQuestions.type === 1 ">
            <span>选项内容</span>
            <!--选择题--选项A -->
            <el-form-item
              label="A"
              prop="options"
              >
              <el-input 
              v-model="temporaryQuestions.options[0]"
              size="mini"
              style="flex: 1;"
              ></el-input>
            </el-form-item>

            <!--选择题--选项B -->
            <el-form-item
              label="B"
              prop="options"
              >
              <el-input 
              v-model="temporaryQuestions.options[1]" 
              size="mini"
              style="flex: 1;"
              ></el-input>
            </el-form-item>

            <!--选择题--选项C -->
            <el-form-item
              label="C"
              prop="options"
              >
              <el-input 
              v-model="temporaryQuestions.options[2]" 
              size="mini"
              style="flex: 1;"
              ></el-input>
            </el-form-item>

            <!--选择题--选项D -->
            <el-form-item
              label="D"
              prop="options"
              >
              <el-input 
              v-model="temporaryQuestions.options[3]"  
              size="mini"
              style="flex: 1;"
              ></el-input>
            </el-form-item>
          </div>

          <!-- 题目答案--选择题 -->
          <el-form-item 
            v-show="temporaryQuestions.type === 1" 
            class="addAnswer" 
            label="题目答案"
            prop="answer">
            <el-radio-group v-model="temporaryQuestions.answer">
              <el-radio label="A">A</el-radio>
              <el-radio label="B">B</el-radio>
              <el-radio label="C">C</el-radio>
              <el-radio label="D">D</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 题目答案--填空题 -->
          <el-form-item 
            v-show="temporaryQuestions.type === 2" 
            class="addAnswer" 
            label="题目答案"
            prop="answer">
            <el-input type="textarea" v-model="temporaryQuestions.answer"></el-input>
          </el-form-item>
          <!-- 题目答案--判断题 -->
          <el-form-item 
            v-show="temporaryQuestions.type === 3 " 
            class="addAnswer" 
            label="题目答案"
            prop="answer">
            <el-radio-group v-model="temporaryQuestions.answer">
              <el-radio label="正确" ></el-radio>
              <el-radio label="错误"></el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 参考答案--简答题 -->
          <el-form-item 
            v-show="temporaryQuestions.type === 4" 
            class="addAnswer" 
            label="参考答案"
            prop="answer">
            <el-input type="textarea" v-model="temporaryQuestions.answer"></el-input>
          </el-form-item>
        </el-form>
        <!-- 新增内容结束 -->

        <!-- 新增弹框-操作 -->
        <span slot="footer"  class="dialog-footer">
          <el-button @click="addVisible = false">取 消</el-button>
          <el-button type="primary" @click="handleAdd">确 定</el-button>
        </span>

      </el-dialog>
      <!-- 新增弹框结束 -->
    </el-card>


    <!-- 编辑弹框开始 -->
    <el-dialog
      class="edit"
      title="编辑题干"
      :visible.sync="editVisible"
      width="60%">
      <!-- 编辑内容开始 -->
      <el-form 
        ref="editForm" 
        :model="temporaryQuestions" 
        label-width="80px" 
        size="mini"
        :rules="questionFormRule">
        <div class="editRow">   
          <!-- 题目类型 -->
          <el-form-item 
            class="editType" 
            style="flex: 50%;" 
            label="题目类型"
            prop="type">
            <el-select v-model="temporaryQuestions.type" placeholder="请选择题目类型">
              <el-option label="选择题" :value="1"></el-option>
              <el-option label="填空题" :value="2"></el-option>
              <el-option label="判断题" :value="3"></el-option>
              <el-option label="简答题" :value="4"></el-option>
            </el-select>
          </el-form-item>

          <!-- 题目分值 -->
          <el-form-item 
            class="editScore"  
            style="flex: 50%;" 
            label="题目分值"
            prop="score">
            <el-input-number v-model="temporaryQuestions.score" :min="1" label="题目分值"></el-input-number>
          </el-form-item>
        </div>

        <!-- 题目内容 -->
        <el-form-item 
          class="editContent" 
          label="题目内容"
          prop="content">
          <el-input type="textarea" v-model="temporaryQuestions.content"></el-input>
        </el-form-item>
        
        <!-- 选项内容 -->
        <div class="optionsContent" v-show="temporaryQuestions.type === 1">
          <!--选择题--选项A -->
          <el-form-item
            label="A"
            prop="options"
            >
            <el-input 
            v-model="temporaryQuestions.options[0]"
            size="mini"
            style="flex: 1;"
            ></el-input>
          </el-form-item>

          <!--选择题--选项B -->
          <el-form-item
            label="B"
            prop="options"
            >
            <el-input 
            v-model="temporaryQuestions.options[1]" 
            size="mini"
            style="flex: 1;"
            ></el-input>
          </el-form-item>

          <!--选择题--选项C -->
          <el-form-item
            label="C"
            prop="options"
            >
            <el-input 
            v-model="temporaryQuestions.options[2]" 
            size="mini"
            style="flex: 1;"
            ></el-input>
          </el-form-item>

          <!--选择题--选项D -->
          <el-form-item
            label="D"
            prop="options"
            >
            <el-input 
            v-model="temporaryQuestions.options[3]"  
            size="mini"
            style="flex: 1;"
            ></el-input>
          </el-form-item>
        </div>

        <!-- 题目答案--选择题 -->
        <el-form-item 
          v-show="temporaryQuestions.type === 1" 
          class="editAnswer" 
          label="题目答案"
          prop="answer">
          <el-radio-group v-model="temporaryQuestions.answer">
            <el-radio label="A">A</el-radio>
            <el-radio label="B">B</el-radio>
            <el-radio label="C">C</el-radio>
            <el-radio label="D">D</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 题目答案--填空题 -->
        <el-form-item 
          v-show="temporaryQuestions.type === 2" 
          class="editAnswer" 
          label="题目答案"
          prop="answer">
          <el-input type="textarea" v-model="temporaryQuestions.answer"></el-input>
        </el-form-item>

        <!-- 题目答案--判断题 -->
        <el-form-item 
          v-show="temporaryQuestions.type === 3 " 
          class="editAnswer" 
          label="题目答案"
          prop="answer">
          <el-radio-group v-model="temporaryQuestions.answer">
            <el-radio label="正确" ></el-radio>
            <el-radio label="错误"></el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 参考答案--简答题 -->
        <el-form-item 
          v-show="temporaryQuestions.type === 4" 
          class="editAnswer" 
          label="参考答案"
          prop="answer">
          <el-input type="textarea" v-model="temporaryQuestions.answer"></el-input>
        </el-form-item>
      </el-form>
      <!-- 编辑内容结束 -->

      <!-- 编辑弹框-操作 -->
      <span slot="footer" class="dialog-footer">
        <el-button @click="editVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmEdit">确 定</el-button>
      </span>

    </el-dialog>
     <!-- 编辑弹框结束 -->


    <!-- 题库渲染开始 -->
    <el-card class="questionsListCard">
      <el-table
        class="questionList"
        :data="paginatedData"
        style="width: 100%;">
        <!-- 序列 -->
        <el-table-column
          label="序列"
          prop="index"
          width="80">
          <template slot-scope="scope"> 
            {{ scope.$index + 1 }}
          </template>
        </el-table-column>

        <!-- 题目类型 -->
        <el-table-column
          class="type"
          label="题目类型"
          prop="type"
          width="100"
          >
          <!-- 使用插槽中的作用域插槽 -->
        <template  slot-scope="scope">  {{ typeMap[scope.row.type] || '未知类型' }} </template>
        </el-table-column>

        <!-- 题干内容 -->
        <el-table-column
          label="题干内容"
          prop="content"
          width="500">
        </el-table-column>

        <!-- 题目分值 -->
        <el-table-column
          label="题目分值"
          prop="score"
          width="100">
        </el-table-column>

        <!-- 创建时间 -->
        <el-table-column
          label="创建时间"
          prop="createTime"
          width="300">
        </el-table-column>

        <!-- 操作 -->
        <el-table-column 
          class="handle" 
          label="操作"
          width="250">
          <template slot-scope="scope">
             <!-- 查看按钮 -->
            <el-button
              size="mini"
              type="primary"
              @click="viewQuestions(scope.row.type,scope.row.questionId)">
              查看
            </el-button>
            <!-- 编辑按钮 -->
            <el-button
              size="mini"
              @click="handleEdit(scope.row.type,scope.row.questionId)">编辑</el-button>
            <!-- 删除按钮 -->
            <el-button
              size="mini"
              type="danger"
              @click="handleDelete(scope.row.type,scope.row.questionId)">
              删除
            </el-button>
           
          </template>
        </el-table-column>
      <!-- 操作部分结束 -->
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
    <!-- 我的题库渲染结束 -->


     <!-- 查看抽屉 -->
    <el-drawer
    title="我是标题"
    :visible.sync="viewQuestionsDrawer"
    :with-header="false"
    size="50%"
    style="overflow: auto; padding: 20px;"
  >
    <!-- 标题栏 -->
    <div class="question-detail-header">
      <h2 class="main-title">题目详情</h2>
      <el-divider style="margin: 10px 0;"></el-divider>
    </div>

    <!-- 详情内容 -->
    <el-descriptions  
      :column="1" 
      border
      class="question-descriptions"
      :label-style="{ width: '120px', fontWeight: '500' }"
      :content-style="{ padding: '16px' }"
    >
      <!-- 分值 -->
      <el-descriptions-item>
        <template slot="label">
          <i class="el-icon-coin" style="color: #fa541c;"></i>
          分值
        </template>
        <span class="score-tag">{{ temporaryQuestions.score }} 分</span>
      </el-descriptions-item>

      <!-- 题目类型 -->
      <el-descriptions-item>
        <template slot="label">
          <i class="el-icon-list" style="color: #1890ff;"></i>
          题目类型
        </template>
        <el-tag 
          :type="temporaryQuestions.type === 1 ? 'success' : 'info'"
          size="mini"
        >
          {{ typeMap[temporaryQuestions.type] || '未知类型' }}
        </el-tag>
      </el-descriptions-item>

      <!-- 题干 -->
      <el-descriptions-item>
        <template slot="label">
          <i class="el-icon-file-text" style="color: #722ed1;"></i>
          题干
        </template>
        <div class="question-content">
          {{ temporaryQuestions.content || '无题干信息' }}
        </div>
      </el-descriptions-item>

      <!-- 选项 -->
      <el-descriptions-item v-if="temporaryQuestions.type === 1" class="options-item">
        <template slot="label">
          <i class="el-icon-check-box" style="color: #52c41a;"></i>
          选项
        </template>
        <div class="options-list">
          <div class="option-item">
            <span class="option-letter">A</span>
            <span>{{ temporaryQuestions.options[0] || '无选项' }}</span>
          </div>
          <div class="option-item">
            <span class="option-letter">B</span>
            <span>{{ temporaryQuestions.options[1] || '无选项' }}</span>
          </div>
          <div class="option-item">
            <span class="option-letter">C</span>
            <span>{{ temporaryQuestions.options[2] || '无选项' }}</span>
          </div>
          <div class="option-item">
            <span class="option-letter">D</span>
            <span>{{ temporaryQuestions.options[3] || '无选项' }}</span>
          </div>
        </div>
      </el-descriptions-item>

      <!-- 答案 -->
      <el-descriptions-item>
        <template slot="label">
          <i class="el-icon-flag" style="color: #faad14;"></i>
          答案
        </template>
        <div class="answer-content">
          {{ temporaryQuestions.answer || '无答案信息' }}
        </div>
      </el-descriptions-item>

      <!-- 创建时间 -->
      <el-descriptions-item>
        <template slot="label">
          <i class="el-icon-time" style="color: #8c8c8c;"></i>
          创建时间
        </template>
        <span class="time-text">{{ formatTime(temporaryQuestions.createTime) || '暂无记录' }}</span>
      </el-descriptions-item>

      <!-- 更新时间 -->
      <el-descriptions-item>
        <template slot="label">
          <i class="el-icon-refresh" style="color: #8c8c8c;"></i>
          更新时间
        </template>
        <span class="time-text">{{ formatTime(temporaryQuestions.updateTime) || '暂无记录' }}</span>
      </el-descriptions-item>
    </el-descriptions>
  </el-drawer>
  </div>
</template>

<script>


export default {
  name:'myQuestion',
  data(){
    return {
      // 全局配置
      typeMap:{
        '1':'选择题',
        '2':'填空题',
        '3':'判断题',
        '4':'简答题'
      },        //题目类型
      temporaryQuestions:{
        type:1,//数字类型，后端也是数字类型
        content:'',
        options:['','','',''],
        answer:'',
        score:0,
        createTime:'',
        updateTime:''
      }, // 临时存储的试题信息
      questionFormRule:{
        content:[
          {required:true,message:'请输入题干内容',trigger:'blur'}
        ],
        score:[
          {required:true,message:'请输入题目得分',trigger:'blur'}
        ],
        answer:[
          {required:true,message:'请输入题目答案',trigger:'blur'}
        ],
        options:[
          {required:false,validator:this.optionsValidate,trigger:'blur'}
        ]
      },// 添加 + 编辑弹框表单验证

      // 搜索功能
      searchArr:{searchContent:'',searchType:''},   //搜索框内容

      // 获取功能
      questionData:[],  //获取的题目信息组
      
      // 新增功能
      addVisible:false, //新增弹出框的显示与隐藏
      

      // 编辑功能
      editVisible:false,     //编辑弹出框的显示与隐藏


      // 分页器
      pageSize:10,//一页容纳的题数
      currentPage:1,//分页器当前页数
      total:0,//题目总数

      viewQuestionsDrawer:false // 查看抽屉抽屉
      // listLoading:false
    }
  },
  computed:{
    //搜索内容过滤
    filteredQuestion(){
      const {searchContent,searchType} = this.searchArr
      // 必须通过 filter 遍历 testData 数组，逐个元素判断
       return this.questionData.filter(data => {
      // 1. 题干名称匹配（添加字段存在性判断）
      const matchContent = searchContent 
        ? (data.content?.toLowerCase() || '').includes(searchContent.toLowerCase()) 
        : true;

      // 2. 题目类型匹配（保持不变，确保字段存在）
     const matchType = searchType
      ? (Number(data.type) || '') === (Number(searchType))  // 有值时，按状态精确匹配
      : true;  // 空值时，直接返回 true（所有状态都符合）

      // 同时满足名称和类型条件才保留该元素
      return matchContent && matchType;})
    },
    //搜索内容过滤后的页码过滤
    paginatedData(){
      const startIndex = (this.currentPage -1)*this.pageSize 
      const endIndex  = startIndex + this.pageSize 
      return this.filteredQuestion.slice(startIndex,endIndex)
    }
  },
  methods:{
    // 获得题目列表
     getQuestionList(){
       this.$axios({
        url:'	http://dadd66a9.natappfree.cc/test/getdata',
        method:'GET',
      }).then(res => {
        if(res.data.code === 1){
          this.total = res.data.data.total
          this.questionData = res.data.data.records
          this.questionData.forEach(q =>{
            q.createTime = q.createTime.replace('T',' ')
            
          })
          console.log(this.questionData)
          // this.paperCount = Math.ceil(this.total / this.pageSize);
        }
        else{
          this.$message.error('获取失败')
        }
      }).catch( () =>{
         this.$message.error('网络请求失败' )
      })
    },
    // 页码变化
    handleCurrentChange(newPage){
      this.currentPage = newPage
      this.getQuestionList();     // 关键：重新请求对应页码的题目数据
    },
    // 新增题目 重新渲染页面
    handleAdd(){
      console.log(this.temporaryQuestions.options )
      this.$refs.addForm.validate(valid=>{
        if(valid){
          this.$axios({
            url:'	http://dadd66a9.natappfree.cc/test/addation',
            method: 'post',
            data:{
              type: this.temporaryQuestions.type,       // 数字类型（1/2/3）
              score: this.temporaryQuestions.score,     // 整数
              content: this.temporaryQuestions.content, // 题目
              answer: this.temporaryQuestions.answer,   // 答案（字符串）
              options: this.temporaryQuestions.options  // 字符串数组（仅选择题有值）
            },
          }).then(res => {
            
            // 成功发送请求
            // 后端新增成功，弹出“添加成功”
            if(res.data.code === 1)
            {
              this.$message({
              type: 'success',
              message: '添加成功!'})

              // 重新渲染题目列表
              this.getQuestionList()

              // 重置 temporaryQuestions 初始值
              this.temporaryQuestions = {
                type: 1,
                content: "",
                options: ["", "", "", ""],
                answer: "",
                score: 1
              };
            }
             // 后端添加失败，弹出“添加失败”
            else{
              console.log(res)
              this.$message.error(' 添加失败')
            }
          }).catch(() =>{
          // 无法发送编辑请求，弹出“网络请求失败”
            this.$message.error('网络请求失败')
          }).finally(()=>{
            this.addVisible = false
          })
        }
        else{
          this.message.error('添加题目格式不对，请重新填写')
        }
      })
    },
    // 新增、编辑表单选项验证函数
    optionsValidate(rule,value,callback){
      // 只有题目类型为选择题（type === 1）时才验证选项
      if (this.temporaryQuestions.type === 1) {
        // 检查选项数组是否存在，且前4个选项（A-D）是否有空白
        if (!value || value.length < 4) {
          callback(new Error('请填写所有选项'));
        } else {
          // 遍历A-D选项（索引0-3），检查是否为空
          // 2. 遍历A-D四个选项（索引0-3），严格检查每个选项是否为空
          const hasEmpty = value.slice(0, 4).some((option, index) => {
            const optionName = String.fromCharCode(65 + index); // 转换为A、B、C、D
            // 排除空值或纯空格
            if (!option || option.trim() === '') {
              // 记录具体哪个选项为空（方便调试，不影响提示）
              console.log(`选项${optionName}为空`);
              return true;
            }
            return false;
          });
          if (hasEmpty) {
            callback(new Error('选择题选项不能为空'));
          } else {
            callback(); // 验证通过
          }
        }
      } else {
        // 非选择题类型，不验证选项
        callback();
      }
    },
    // 删除题目 重新渲染页面
    handleDelete(type,questionId){
      // 弹框弹出——确认删除
      this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        // type: 'warning'
      }).then(() => {
        // 确认提交 
        // 向后端发送删除请求 
        this.$axios({
          url:'   	http://dadd66a9.natappfree.cc/test/delete',
          method: 'POST',
          data:{questionId,type},

        }).then(res => {
          console.log(res)
          // 成功发送请求
          // 后端删除成功，弹出“删除成功”
          if(res.data.code === 1){
          this.$message({
          type: 'success',
          message: '删除成功!'})
          // 删除成功 重新渲染
          this.getQuestionList()
        }
        // 后端删除失败，弹出“删除失败”
        else{
          this.$message.error('删除失败')
        }
        }).catch(() =>{
          // 无法发送删除请求，弹出“网络请求失败”
          this.$message.error('网络请求失败')
        })
      }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          });          
        });
    },
    //点击编辑按钮 弹出编辑弹框 更新questionId和type 回显数据
    handleEdit(type,questionId){
      // 显示编辑弹框
      this.editVisible = true
      // 获取当前编辑的题目类型和id'
      this.temporaryQuestions.type = type,
      this.temporaryQuestions.questionId = questionId
      // 发起请求获取修改前该题目信息
      this.$axios({
        url:'	http://dadd66a9.natappfree.cc/test/getquestion',
        method:'get',
        params:{type,questionId}
      }).then( res =>{
        console.log(res)
        if(res.data.code === 1){
          // 获取数据成功
          this.temporaryQuestions.score = res.data.data.score     
          this.temporaryQuestions.content = res.data.data.content 
          this.temporaryQuestions.answer = res.data.data.answer
          this.temporaryQuestions.options = res.data.data.options || ['','','','']
        }
        else{
          this.$message.error('获取失败')
        }
      }).catch( ()=>{
        this.$message.error('网络请求失败')
      })
    },
    //确认编辑 重新渲染页面
    confirmEdit(){
      // 表单验证——验证成功后向后端发起请求
      this.$refs.editForm.validate(valid=>{
        if(valid){
          this.editVisible=true
          this.$axios({
            url:'	http://dadd66a9.natappfree.cc/test/edit',
            method: 'post',
            data:{
              questionId:this.temporaryQuestions.questionId,
              type:this.temporaryQuestions.type,       // 数字类型（1/2/3）
              score: this.temporaryQuestions.score,     // 整数
              content: this.temporaryQuestions.content, // 题目
              answer: this.temporaryQuestions.answer,   // 答案（字符串）
              options: this.temporaryQuestions.options  // 字符串数组（仅选择题有值）},
            }
          }).then(res => {
            console.log(res)
            // 成功发送请求
            // 后端编辑成功，弹出“编辑成功”
            if(res.data.code ===1)
          {
            this.$message({
            type: 'success',
            message: '编辑成功!'})
            this.getQuestionList()
          }
          // 后端编辑失败，弹出“编辑失败”
          else{
            this.$message.error(' 编辑失败')
          }
          }).catch(() =>{
            // 无法发送编辑请求，弹出“网络失败”
            this.$message.error('网络失败')
          }).finally(()=>{
            this.editVisible = false
            // 重置 temporaryQuestions 初始值
            this.temporaryQuestions = {
              type: 1,
              content: "",
              options: ["", "", "", ""],
              answer: "",
              score: 1
            };
          })
        }
        else{
          this.$message.error('请按要求编辑')
          return false
        }
      }
      )},
    //查看题目
    viewQuestions(type,questionId){
      this.viewQuestionsDrawer = true // 打开抽屉
      this.$axios({
        url:'  	http://dadd66a9.natappfree.cc/test/getquestion',
        method:'get',
        params:{
          type,
          questionId
        }
      }).then( res =>{
        // console.log(res)
          if(res.data.code === 1){
            console.log(res)
            this.temporaryQuestions = res.data.data //临时存储的题目信息
            this.temporaryQuestions.createTime = this.temporaryQuestions.createTime.replace('T',' ')
            this.temporaryQuestions.updateTime = this.temporaryQuestions.updateTime.replace('T',' ')
          }
      })
    },
     // 时间格式化函数：将 "2025-11-13T09:35:00" 转为 "2025-11-13 09:35:00"
    formatTime(timeStr) {
      if (!timeStr || typeof timeStr !== 'string') {
        return '暂无记录'; // 非字符串或空值时返回默认文本
      }
      // 替换 T 为空格，处理常见的 ISO 时间格式
      return timeStr.replace('T', ' ');
    },
  },
  mounted(){
    // 渲染题目列表
   this.getQuestionList()
    }
  }
</script>

<style>
.topForm{
  display: flex;
  justify-content: space-between;
  padding: 0 20px;
}
/* 横向布局 ：题目类型和题目得分为一行显示 */
.addRow,
.editRow {
  display: flex;
}
.addType,
.addScore,
.editType,
.editScore{
  flex: 1;
}

/* 分页器居中显示 */
.paginator{
  display: flex;
  justify-content: center;
  margin: 20px;
}

/* 操作页面——宽度 */
.handle{
  width: 200px !important;
}

/* 查看抽屉：内边框 */
.el-drawer__body{
  padding: 20px;
}

/* 标题样式 */
.question-detail-header {
  margin-bottom: 15px;
}
.main-title {
  font-size: 22px;
  font-weight: 600;
  color: #1d2129;
  margin: 0;
  padding-bottom: 8px;
  border-bottom: 2px solid #f0f2f5;
}

/* 描述列表整体样式 */
.question-descriptions {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 分值样式 */
.score-tag {
  display: inline-block;
  background-color: #fff2e8;
  color: #fa541c;
  padding: 3px 10px;
  border-radius: 4px;
  font-weight: 500;
}

/* 题干样式 */
.question-content {
  line-height: 1.8;
  color: #333;
  padding: 5px 0;
}

/* 选项样式 */
.options-item .el-descriptions-item__content {
  padding-top: 10px !important;
}
.options-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.option-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background-color: #f7f8fa;
  border-radius: 4px;
  transition: background-color 0.2s;
}
.option-item:hover {
  background-color: #f0f2f5;
}
.option-letter {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  background-color: #1890ff;
  color: white;
  border-radius: 50%;
  margin-right: 10px;
  font-weight: 600;
  font-size: 14px;
}

/* 答案样式 */
.answer-content {
  color: #52c41a;
  font-weight: 500;
  padding: 5px 0;
}

/* 时间样式 */
.time-text {
  color: #86909c;
  font-size: 14px;
}



</style>