import request from '@/utils/request'

// 学生信息 CRUD 接口集合
export default {
    // 1. 查询所有学生信息（支持分页，可选参数 pageNum, pageSize）
    getStuList(params) {
        return request({
            url: '/student/list',
            method: 'get',
            params //  url 参数：?pageNum=1&pageSize=10
        })
    },
    // 2. 根据账号查询单个学生信息（编辑/查看详情用）
    getStuByAccount(id, userAccount) {
        return request({
            url: `/student/${id}/${userAccount}`,
            method: 'get'
        })
    },
    // 3. 新增学生信息
    addStu(data) {
        return request({
            url: '/student',
            method: 'post',
            data // 请求体参数（JSON 格式）
        })
    },

    // 5. 删除学生信息
    deleteStu(id, userAccount) {
        return request({
            url: `/student/${id}/${userAccount}`,
            method: 'delete'
        })
    }
}