const http = require('http')

console.log('🔗 测试前后端连接...\n')

const tests = [
  { name: '前端服务', url: 'http://localhost:8080' },
  { name: '后端服务', url: 'http://localhost:8081' },
  { name: '后端根路径', url: 'http://localhost:8081/' },
  { name: '代理连接', url: 'http://localhost:8080/api/api-test' },
  { name: '后端API测试', url: 'http://localhost:8081/api-test' }
]

async function testConnection(test) {
  return new Promise((resolve) => {
    const req = http.get(test.url, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        resolve({
          name: test.name,
          success: res.statusCode === 200,
          statusCode: res.statusCode,
          data: tryParseJson(data)
        })
      })
    })

    req.on('error', (err) => {
      resolve({
        name: test.name,
        success: false,
        error: err.message
      })
    })

    req.setTimeout(3000, () => {
      req.destroy()
      resolve({
        name: test.name,
        success: false,
        error: '超时'
      })
    })
  })
}

function tryParseJson(str) {
  try {
    return JSON.parse(str)
  } catch {
    return str
  }
}

async function runTests() {
  console.log('🧪 开始测试...\n')

  for (const test of tests) {
    console.log(`正在测试 ${test.name}...`)
    const result = await testConnection(test)

    if (result.success) {
      console.log(`✅ ${test.name} 连接成功 (${result.statusCode})`)
      if (result.data && typeof result.data === 'object') {
        console.log('   响应数据:', JSON.stringify(result.data, null, 2))
      }
    } else {
      console.log(`❌ ${test.name} 连接失败`)
      console.log(`   错误: ${result.error}`)
    }
    console.log()
  }

  console.log('📋 总结:')
  const successCount = tests.filter((t, i) => results[i]?.success).length
  console.log(`成功: ${successCount}/${tests.length}`)

  if (successCount === tests.length) {
    console.log('🎉 所有连接测试通过！')
    console.log('现在可以访问: http://localhost:8081')
  } else {
    console.log('⚠️  部分连接失败，请检查配置')
  }
}

const results = []
runTests()
