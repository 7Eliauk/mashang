import request from '@/utils/request'

// 教师信息 CRUD 接口集合
export default {
    // 1. 查询所有教师信息（支持分页，可选参数 pageNum, pageSize）
    getTeaList(params) {
        return request({
            url: '/teacher/list',
            method: 'get',
            params //  url 参数：?pageNum=1&pageSize=10
        })
    },
    // 2. 根据账号查询单个教师信息（编辑/查看详情用）
    getTeaByAccount(id, userAccount) {
        return request({
            url: `/teacher/${id}/${userAccount}`,
            method: 'get'
        })
    },
    // 3. 新增教师信息
    addTea(data) {
        return request({
            url: '/teacher',
            method: 'post',
            data // 请求体参数（JSON 格式）
        })
    },

    // 5. 删除教师信息（根据账号删除）
    deleteTea(id, userAccount) {
        return request({
            url: `/teacher/${id}/${userAccount}`,
            method: 'delete'
        })
    }
}