import axios from 'axios'

// 统一请求封装：后端接口前缀 /api，Vite 开发代理到 localhost:3000
const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器：携带 token
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器：直接返回后端的响应体 { code, message, data }
request.interceptors.response.use(
  response => response.data,
  error => Promise.reject(error)
)

export default request
