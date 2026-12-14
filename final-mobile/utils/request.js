// 请求封装：统一基地址、超时、响应解包
// 网络异常时自动降级到本地数据，保证真机演示不受防火墙/WiFi 影响
import { getMock } from './mockData'

// H5 在电脑浏览器跑用 localhost；真机调试用电脑局域网 IP
// 条件编译：按运行平台自动选择，改 IP 只改下面这一行
// #ifdef H5
const BASE_URL = 'http://localhost:3000/api'
// #endif
// #ifndef H5
const BASE_URL = 'http://192.168.43.195:3000/api'
// #endif

export function request(options) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...(options.header || {})
      },
      timeout: 6000,
      success: (res) => {
        const body = res.data
        if (res.statusCode === 200 && body && body.code === 200) {
          resolve(body.data)
        } else {
          const msg = (body && body.message) || ('请求失败(' + res.statusCode + ')')
          uni.showToast({ icon: 'none', title: msg })
          reject(body)
        }
      },
      fail: (err) => {
        console.warn('[request fail] 使用离线数据', BASE_URL + options.url, err)
        const mock = getMock(options.url, options.data || {})
        if (mock) {
          resolve(mock)
          return
        }
        uni.showToast({ icon: 'none', title: '网络错误，请检查后端与IP', duration: 2500 })
        reject(err)
      }
    })
  })
}

export default request
