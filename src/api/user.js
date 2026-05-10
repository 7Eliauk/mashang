import request from '@/utils/request'

/**
 * 登录接口（与后端对接）
 */
export function login(data) {
    return request({
        url: 'http://j46a9bad.natappfree.cc/user/login',  // 后端登录接口地址
        method: 'POST',
        data
    })
}

import axios from 'axios'; // 先导入 axios

// 1. 定义 service 实例（和 Login.vue 里的配置一致，避免冲突）
const service = axios.create({
    baseURL: '	http://dadd66a9.natappfree.cc', // 后端基础域名（和登录接口一致）
    timeout: 5000, // 超时时间 5 秒
    headers: { 'Content-Type': 'application/json;charset=utf-8' } // 请求头格式
});

// @/api/user.js 修正后
export function getUserProfile(id) {
    // 路径拼接 id（后端如果是 /user/getuser/{id} 格式，就这么写）
    return service.get(`/user/getuser/${id}`);
}