const http = require('http')

console.log('🔍 诊断直接连接问题...\n')

const testUrls = [
  'http://localhost:8081/',
  'http://127.0.0.1:8081/',
  'http://[::1]:8081/',
  'http://0.0.0.0:8081/'
]

async function testUrl(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        resolve({
          url,
          success: true,
          statusCode: res.statusCode,
          data: data
        })
      })
    })

    req.on('error', (err) => {
      resolve({
        url,
        success: false,
        error: err.message
      })
    })

    req.setTimeout(3000, () => {
      req.destroy()
      resolve({
        url,
        success: false,
        error: '超时'
      })
    })
  })
}

async function runTests() {
  for (const url of testUrls) {
    console.log(`测试 ${url}...`)
    const result = await testUrl(url)

    if (result.success) {
      console.log(`✅ 成功 (${result.statusCode})`)
      try {
        const data = JSON.parse(result.data)
        console.log('   响应:', JSON.stringify(data, null, 2))
      } catch {
        console.log('   响应:', result.data)
      }
    } else {
      console.log(`❌ 失败: ${result.error}`)
    }
    console.log()
  }

  console.log('💡 建议：')
  console.log('1. 检查后端是否绑定到正确的地址')
  console.log('2. 尝试在 application.properties 中添加: server.address=0.0.0.0')
  console.log('3. 检查防火墙设置')
  console.log('4. 重启后端服务')
}

runTests()
