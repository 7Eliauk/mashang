import axios from 'axios'
import router from '@/router'
import Vue from 'vue'

const service = axios.create({
    baseURL: process.env.VUE_APP_BASE_API,
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json;charset=utf-8'
    }
})

// 合并为1个请求拦截器：同时处理 Token + userAccount（关键修复）
service.interceptors.request.use(
    config => {
        // 1. 处理 Token 传递
        const token = localStorage.getItem('userToken')
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`
        }

        // 2. 处理 userAccount 传递（修复参数覆盖风险）
        const userAccount = localStorage.getItem('userAccount')
        if (userAccount) {
            if (config.method === 'get') {
                // GET 请求：params 可能为 undefined，先默认赋值空对象
                config.params = { ...(config.params || {}), userAccount }
            } else if (['post', 'put', 'delete', 'patch'].includes(config.method)) {
                // POST 等请求：区分 FormData 和普通 JSON
                if (config.data instanceof FormData) {
                    // 若为 FormData（文件上传），用 append 方法添加参数
                    config.data.append('userAccount', userAccount)
                } else {
                    // 普通 JSON：避免覆盖原有数据，兼容 data 为 null 的情况
                    config.data = { ...(config.data || {}), userAccount }
                }
            }
        }

        return config
    },
    error => Promise.reject(error)
)

// 响应拦截器：保留原有逻辑，优化错误提示
service.interceptors.response.use(
    response => {
        const res = response.data
        const isSuccess = res.code === 1 || res.success === true
        if (!isSuccess) {
            Vue.prototype.$message.error(res.message || res.msg || '请求失败，请重试')
            return Promise.reject(res)
        }
        return res
    },
    error => {
        // 优化网络错误提示（区分 401 和其他错误）
        if (error.response?.status === 401) {
            // 清除所有存储的用户信息，避免残留
            localStorage.removeItem('userToken')
            localStorage.removeItem('userAccount')
            localStorage.removeItem('id')
            router.push('/login')
            Vue.prototype.$message.error('登录已过期，请重新登录')
        } else if (error.code === 'ERR_NETWORK') {
            Vue.prototype.$message.error('网络连接失败，请检查接口地址或后端服务状态')
        } else {
            Vue.prototype.$message.error(error.message || '请求异常，请重试')
        }
        return Promise.reject(error)
    }
)

export default service