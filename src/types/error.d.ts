export interface ApiError {
  code?: number
  message: string
  response?: {
    status: number
    data?: {
      code?: number
      message?: string
    }
  }
  config?: any
  request?: any
}
