/// <reference types="vite/client" />

// 声明 .vue 文件模块
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 定义环境变量类型
interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_API_BASE_URL: string
  // 添加你项目中使用的其他 VITE_ 开头的环境变量
  readonly BASE_URL?: string
  readonly MODE?: string
  readonly DEV?: boolean
  readonly PROD?: boolean
  readonly SSR?: boolean
}

// 扩展 ImportMeta 接口
interface ImportMeta {
  readonly env: ImportMetaEnv
}
