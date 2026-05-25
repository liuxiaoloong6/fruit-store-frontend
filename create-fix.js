const fs = require('fs')
const path = require('path')

console.log('🔧 修复前后端连接配置...')

// 1. 检查当前配置
const vueConfigPath = path.join(__dirname, 'vue.config.js')
let vueConfigContent = ''

if (fs.existsSync(vueConfigPath)) {
  vueConfigContent = fs.readFileSync(vueConfigPath, 'utf8')
  console.log('✅ vue.config.js 存在')
} else {
  console.log('❌ vue.config.js 不存在，创建中...')
}

// 2. 创建优化的配置
const optimizedConfig = `const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,

  devServer: {
    port: 8080,
    open: true,
    host: 'localhost',

    // 代理配置
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        secure: false,

        // 路径重写配置
        // 如果后端接口没有 /api 前缀，就重写去掉
        pathRewrite: {
          '^/api': ''
        },

        // 如果后端接口有 /api 前缀，就不需要重写
        // pathRewrite: {
        //   '^/api': '/api'
        // },

        // 调试选项
        logLevel: 'debug',

        // 代理事件
        onProxyReq: function(proxyReq, req, res) {
          console.log(\`[代理] \${req.method} \${req.url} -> http://localhost:8081\${proxyReq.path}\`)
        },

        onError: function(err, req, res) {
          console.error('[代理错误]', err.message)
          res.writeHead(500, {
            'Content-Type': 'text/plain'
          })
          res.end('代理请求失败，请检查后端服务')
        }
      }
    },

    // CORS 头
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
    }
  }
})`

// 3. 写入配置
fs.writeFileSync(vueConfigPath, optimizedConfig)
console.log('✅ vue.config.js 配置已更新')

// 4. 创建测试脚本
const testScript = `// 前后端连接测试脚本
const http = require('http')

async function testConnection(name, url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        resolve({
          name,
          url,
          success: res.statusCode === 200,
          statusCode: res.statusCode,
          data: data.length > 0 ? data : '无数据'
        })
      })
    })

    req.on('error', (err) => {
      resolve({
        name,
        url,
        success: false,
        error: err.message
      })
    })

    req.setTimeout(3000, () => {
      req.destroy()
      resolve({
        name,
        url,
        success: false,
        error: '超时'
      })
    })
  })
}

async function runAllTests() {
  console.log('🧪 运行连接测试...\\n')

  const tests = [
    { name: '后端服务', url: 'http://localhost:8081/' },
    { name: '前端服务', url: 'http://localhost:8080/' },
    { name: '代理测试1', url: 'http://localhost:8080/api/' },
    { name: '代理测试2', url: 'http://localhost:8080/api/api-test' }
  ]

  for (const test of tests) {
    console.log(\`测试 \${test.name}...\`)
    const result = await testConnection(test.name, test.url)

    if (result.success) {
      console.log(\`✅ \${test.name} 成功 (\${result.statusCode})\`)
      if (result.data && result.data.length < 100) {
        console.log(\`   响应: \${result.data}\`)
      }
    } else {
      console.log(\`❌ \${test.name} 失败\`)
      console.log(\`   错误: \${result.error}\`)
    }
    console.log()
  }
}

runAllTests()`

fs.writeFileSync(path.join(__dirname, 'test-connection.js'), testScript)
console.log('✅ 测试脚本已创建: test-connection.js')

console.log('\n📋 修复完成！')
console.log('请执行以下操作：')
console.log('1. 重启前端服务: npm run serve')
console.log('2. 运行测试: node test-connection.js')
console.log('3. 访问测试页面: http://localhost:8080/proxy-test')
