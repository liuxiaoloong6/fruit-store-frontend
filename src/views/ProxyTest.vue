<template>
  <div class="proxy-test">
    <h1>前端代理配置测试</h1>

    <div class="info-box">
      <h3>当前配置：</h3>
      <p><strong>前端地址：</strong> http://localhost:8080</p>
      <p><strong>后端地址：</strong> http://localhost:8081</p>
      <p><strong>代理规则：</strong> /api/* → http://localhost:8081/*</p>
      <p><strong>状态：</strong>
        <span :class="overallStatusClass">{{ overallStatusText }}</span>
      </p>
    </div>

    <div class="test-section">
      <h3>测试代理连接：</h3>

      <div class="test-buttons">
        <el-button
          v-for="test in tests"
          :key="test.name"
          :type="getButtonType(test)"
          @click="runTest(test)"
          :disabled="loading"
        >
          {{ test.name }}
        </el-button>

        <el-button type="primary" @click="testAll" :loading="loading">
          一键测试所有
        </el-button>

        <el-button type="warning" @click="clearResults">
          清空结果
        </el-button>
      </div>

      <div v-if="loading" class="loading">
        <el-icon class="is-loading"><Loading /></el-icon> 测试中...
      </div>

      <div v-if="results.length > 0" class="results">
        <h3>测试结果：</h3>
        <div v-for="(result, index) in results" :key="index" class="result-card">
          <div class="result-header">
            <span :class="['status-dot', result.success ? 'success' : 'error']"></span>
            <strong>{{ result.name }}</strong>
            <span class="method">{{ result.method }}</span>
            <span class="timestamp">{{ result.time }}</span>
          </div>
          <div class="result-details">
            <p><strong>请求URL：</strong> {{ result.requestUrl }}</p>
            <p v-if="result.actualUrl"><strong>实际地址：</strong> {{ result.actualUrl }}</p>
            <p><strong>状态：</strong>
              <span :class="result.success ? 'text-success' : 'text-error'">
                {{ result.success ? '✅ 成功' : '❌ 失败' }}
              </span>
            </p>
            <p v-if="result.response"><strong>响应：</strong>
              <pre class="response-data">{{ formatResponse(result.response) }}</pre>
            </p>
            <p v-if="result.error"><strong>错误：</strong>
              <span class="error-message">{{ result.error }}</span>
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="diagnosis">
      <h3>诊断信息：</h3>
      <div class="diagnosis-content">
        {{ diagnosis }}
      </div>
    </div>

    <div class="summary">
      <h3>连接状态总结：</h3>
      <div class="summary-stats">
        <div class="stat-item">
          <div class="stat-value">{{ successCount }}</div>
          <div class="stat-label">成功</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ totalCount - successCount }}</div>
          <div class="stat-label">失败</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ totalCount }}</div>
          <div class="stat-label">总计</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ successRate }}%</div>
          <div class="stat-label">成功率</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'
import axios from 'axios'

// 响应数据
const loading = ref(false)
const results = ref<any[]>([])
const diagnosis = ref('点击测试按钮开始诊断...')

// 按钮类型计算
const getButtonType = (test: any) => {
  const result = results.value.find(r => r.name === test.name)
  if (!result) return 'primary'  // 默认蓝色
  return result.success ? 'success' : 'danger'  // 成功绿色，失败红色
}

// 测试用例
const tests = [
  {
    name: '测试代理根路径',
    method: 'GET',
    path: '/',
    direct: false,
    description: '通过前端代理访问后端根路径'
  },
  {
    name: '直接连接后端',
    method: 'GET',
    path: '/',
    direct: true,
    description: '直接从浏览器访问后端（可能受CORS限制）'
  },
  {
    name: '测试API接口',
    method: 'GET',
    path: '/api-test',
    direct: false,
    description: '测试简单API接口'
  },
  {
    name: '测试用户接口',
    method: 'GET',
    path: '/user/checkUsername?username=test',
    direct: false,
    description: '测试用户相关接口'
  },
  {
    name: '测试Ping接口',
    method: 'GET',
    path: '/test/ping',
    direct: false,
    description: '测试Ping接口'
  },
  {
    name: '测试Echo接口',
    method: 'GET',
    path: '/test/echo?message=你好',
    direct: false,
    description: '测试Echo接口'
  },
  {
    name: '测试健康检查',
    method: 'GET',
    path: '/health',
    direct: false,
    description: '测试健康检查接口'
  }
]

// 运行单个测试
const runTest = async (test: any) => {
  loading.value = true

  const baseUrl = test.direct
    ? 'http://localhost:8081'
    : '/api'

  const actualUrl = `${baseUrl}${test.path}`
  const displayUrl = test.direct
    ? `http://localhost:8081${test.path}`
    : `/api${test.path}`

  const result: any = {
    name: test.name,
    method: test.method,
    description: test.description,
    requestUrl: displayUrl,
    actualUrl: test.direct ? displayUrl : `http://localhost:8080${displayUrl}`,
    direct: test.direct,
    success: false,
    time: new Date().toLocaleTimeString()
  }

  try {
    console.log(`[测试开始] ${test.name}: ${displayUrl}`)

    const config: any = {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      }
    }

    // 对于直接连接，可能需要处理CORS
    if (test.direct) {
      config.mode = 'cors'
    }

    let response
    if (test.method === 'GET') {
      response = await axios.get(actualUrl, config)
    }

    if (response) {
      result.success = true
      result.response = response.data
      result.status = response.status
      result.statusText = response.statusText

      console.log(`[测试成功] ${test.name}:`, response.data)
      ElMessage.success(`${test.name} 成功`)
    }

  } catch (error: any) {
    result.success = false

    // 详细的错误处理
    if (error.response) {
      // 请求已发出，服务器有响应
      result.status = error.response.status
      result.statusText = error.response.statusText
      result.error = `HTTP ${error.response.status}: ${JSON.stringify(error.response.data) || error.message}`

    } else if (error.request) {
      // 请求已发出，但无响应
      result.error = '网络错误：请求已发出但无响应'

      // 如果是直接连接失败，可能是CORS问题
      if (test.direct) {
        result.error += ' (可能是CORS限制，浏览器禁止跨域请求)'
      }

    } else {
      // 请求配置出错
      result.error = `请求配置错误: ${error.message}`
    }

    // 如果是CORS错误，给出具体建议
    if (error.message && error.message.includes('CORS') ||
        error.message && error.message.includes('cross-origin')) {
      result.error += '\n🔍 CORS跨域问题，请确保后端已配置CORS'
    }

    console.error(`[测试失败] ${test.name}:`, error)
    ElMessage.error(`${test.name} 失败`)
  }

  // 更新结果
  const existingIndex = results.value.findIndex(r => r.name === test.name)
  if (existingIndex >= 0) {
    results.value[existingIndex] = result
  } else {
    results.value.push(result)
  }

  updateDiagnosis()
  loading.value = false
}

// 一键测试所有
const testAll = async () => {
  loading.value = true
  results.value = []
  diagnosis.value = '正在测试所有接口...'

  for (const test of tests) {
    await runTest(test)
    await new Promise(resolve => setTimeout(resolve, 300)) // 间隔300ms
  }

  ElMessage.info(`测试完成：${successCount.value}/${totalCount.value} 成功`)
  loading.value = false
}

// 清空结果
const clearResults = () => {
  results.value = []
  diagnosis.value = '结果已清空，点击测试按钮开始诊断...'
  ElMessage.info('测试结果已清空')
}

// 格式化响应数据
const formatResponse = (data: any) => {
  if (typeof data === 'string') {
    return data
  }
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return String(data)
  }
}

// 统计计算
const successCount = computed(() => {
  return results.value.filter(r => r.success).length
})

const totalCount = computed(() => {
  return results.value.length
})

const successRate = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((successCount.value / totalCount.value) * 100)
})

const overallStatusText = computed(() => {
  if (totalCount.value === 0) return '未测试'
  if (successCount.value === totalCount.value) return '✅ 全部正常'
  if (successCount.value === 0) return '❌ 全部失败'
  return `⚠️ 部分正常 (${successCount.value}/${totalCount.value})`
})

const overallStatusClass = computed(() => {
  if (totalCount.value === 0) return 'status-unknown'
  if (successCount.value === totalCount.value) return 'status-success'
  if (successCount.value === 0) return 'status-error'
  return 'status-warning'
})

// 更新诊断信息
const updateDiagnosis = () => {
  const allTests = results.value
  const directTests = allTests.filter(r => r.direct)
  const proxyTests = allTests.filter(r => !r.direct)

  const directSuccess = directTests.filter(r => r.success).length
  const proxySuccess = proxyTests.filter(r => r.success).length

  if (allTests.length === 0) {
    diagnosis.value = '请点击测试按钮开始诊断'
    return
  }

  if (directTests.length === 0) {
    diagnosis.value = '建议先测试直接连接，了解CORS情况'
    return
  }

  // 构建诊断信息
  let diagText = '📊 诊断报告：\n\n'

  // 直接连接情况
  diagText += '🔗 直接连接：'
  if (directSuccess === directTests.length) {
    diagText += '✅ 全部成功（CORS配置正常）\n'
  } else if (directSuccess > 0) {
    diagText += `⚠️  ${directSuccess}/${directTests.length} 成功（部分CORS问题）\n`
  } else {
    diagText += '❌ 全部失败（可能是CORS限制）\n'
    diagText += '   浏览器出于安全限制，禁止网页直接访问不同端口的服务\n'
    diagText += '   这是正常现象，请使用代理连接\n'
  }

  // 代理连接情况
  diagText += '\n🔄 代理连接：'
  if (proxySuccess === proxyTests.length) {
    diagText += '✅ 全部成功（代理配置正常）\n'
    diagText += '   前后端通信正常！可以开始开发\n'
  } else if (proxySuccess > 0) {
    diagText += `⚠️  ${proxySuccess}/${proxyTests.length} 成功\n`
    diagText += '   部分接口可能尚未实现\n'
  } else {
    diagText += '❌ 全部失败（代理配置问题）\n'
    diagText += '   请检查 vue.config.js 中的代理配置\n'
  }

  // 具体建议
  diagText += '\n💡 建议：\n'
  if (proxySuccess > 0) {
    diagText += '1. ✅ 代理工作正常，可以使用 /api 前缀访问后端\n'
    diagText += '2. 前端开发时，所有API请求都应使用 /api 前缀\n'
    diagText += '3. 示例：axios.get(\'/api/user/login\')\n'
  } else {
    diagText += '1. ❌ 需要修复代理配置\n'
    diagText += '2. 检查 vue.config.js 中的 proxy 配置\n'
    diagText += '3. 重启前端开发服务器\n'
  }

  if (directSuccess === 0 && proxySuccess > 0) {
    diagText += '4. 📝 注意：直接连接失败是正常的CORS限制\n'
    diagText += '   在生产环境中，需要通过Nginx或类似方式解决跨域\n'
  }

  diagnosis.value = diagText
}
</script>

<style scoped>
.proxy-test {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.info-box {
  background: linear-gradient(135deg, #f0f9ff 0%, #e6f7ff 100%);
  border-left: 4px solid #1890ff;
  padding: 20px;
  margin: 20px 0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.info-box h3 {
  margin-top: 0;
  color: #1890ff;
}

.info-box p {
  margin: 8px 0;
}

.status-success {
  color: #52c41a;
  font-weight: bold;
}

.status-error {
  color: #f5222d;
  font-weight: bold;
}

.status-warning {
  color: #fa8c16;
  font-weight: bold;
}

.status-unknown {
  color: #8c8c8c;
  font-weight: bold;
}

.test-section {
  margin: 30px 0;
  padding: 25px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #f0f0f0;
}

.test-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 20px 0;
}

.test-buttons .el-button {
  min-width: 120px;
}

.loading {
  margin: 20px 0;
  color: #1890ff;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  padding: 15px;
  background: #f6ffed;
  border-radius: 8px;
  border: 1px solid #b7eb8f;
}

.results {
  margin-top: 30px;
}

.result-card {
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  margin: 12px 0;
  padding: 20px;
  background: #fafafa;
  transition: all 0.3s ease;
}

.result-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e8e8e8;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.status-dot.success {
  background-color: #52c41a;
  box-shadow: 0 0 8px rgba(82, 196, 26, 0.4);
}

.status-dot.error {
  background-color: #f5222d;
  box-shadow: 0 0 8px rgba(245, 34, 45, 0.4);
}

.method {
  background: #1890ff;
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.timestamp {
  margin-left: auto;
  font-size: 12px;
  color: #8c8c8c;
}

.result-details p {
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.6;
}

.text-success {
  color: #52c41a;
  font-weight: 600;
}

.text-error {
  color: #f5222d;
  font-weight: 600;
}

.response-data {
  background: #2d2d2d;
  color: #f8f8f2;
  padding: 12px;
  border-radius: 6px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  overflow-x: auto;
  margin: 8px 0;
  max-height: 200px;
  overflow-y: auto;
}

.error-message {
  color: #f5222d;
  background: #fff1f0;
  padding: 8px 12px;
  border-radius: 6px;
  border-left: 3px solid #f5222d;
  display: inline-block;
  white-space: pre-line;
}

.diagnosis {
  margin-top: 30px;
  padding: 25px;
  background: linear-gradient(135deg, #f6ffed 0%, #f0fff3 100%);
  border: 1px solid #b7eb8f;
  border-radius: 12px;
}

.diagnosis h3 {
  color: #389e0d;
  margin-top: 0;
}

.diagnosis-content {
  white-space: pre-line;
  line-height: 1.7;
  font-family: 'SF Mono', 'Monaco', 'Consolas', monospace;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.9);
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #d9d9d9;
}

.summary {
  margin-top: 30px;
  padding: 25px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.summary h3 {
  margin-top: 0;
  color: #1890ff;
}

.summary-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  min-width: 120px;
  border-radius: 10px;
  background: #f0f9ff;
  transition: all 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(24, 144, 255, 0.15);
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #595959;
  text-transform: uppercase;
  letter-spacing: 1px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .proxy-test {
    padding: 15px;
  }

  .test-buttons {
    flex-direction: column;
  }

  .test-buttons .el-button {
    width: 100%;
    margin-bottom: 8px;
  }

  .summary-stats {
    flex-direction: column;
    gap: 15px;
  }

  .stat-item {
    width: 100%;
  }
}

/* 动画效果 */
@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.7; }
  100% { opacity: 1; }
}

.loading .el-icon {
  animation: pulse 1.5s infinite;
}
</style>
