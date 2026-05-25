const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,

  devServer: {
    port: 8082,
    open: true,
    host: '0.0.0.0',

    // 代理配置 - 代理所有 /api 开头的请求
    proxy: {
      '/api': {
        target: 'http://localhost:8081',  // 后端地址
        changeOrigin: true,
        secure: false,
        ws: true,
        logLevel: 'debug',
        // 可选：路径重写（如果不需要可以省略）
        // pathRewrite: { '^/api': '/api' }
      }
    },

    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization'
    },

    hot: true,
    static: {
      directory: require('path').join(__dirname, 'public'),
    },
    client: {
      overlay: {
        warnings: false,
        errors: true
      },
      progress: true
    }
  }
})
