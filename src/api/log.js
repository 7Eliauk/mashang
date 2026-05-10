import service from '@/utils/request'

export default {
    // 查询操作日志列表（带筛选+分页）
    getLogsList(params) {
        return service({
            url: '/log/list',
            method: 'get',
            params
        })
    },
    // （可选）根据日志ID查询详情（如果列表接口未返回完整content）
    getLogDetail(logId) {
        return service({
            url: `/log/${logId}`,
            method: 'get'
        })
    }
}