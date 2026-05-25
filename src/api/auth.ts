/* eslint-disable @typescript-eslint/no-inferrable-types */
import request from './index'

// 登录参数接口
export interface LoginParams {
  username: string
  password: string
  captcha?: string
  rememberMe?: boolean
}

// 登录响应接口（根据你的后端调整）
export interface LoginResponse {
  code: number
  message: string
  data: {
    token: string
    userType: string
    username: string
    nickname?: string
    avatar?: string
    email?: string
    phone?: string
    userId: number
    permissions?: string[]
    roles?: string[]
  }
}

// 注册参数接口
export interface RegisterParams {
  username: string
  password: string
  confirmPassword: string
  email: string
  phone: string
  userType: string
  captcha?: string
}

// 短信登录参数
export interface SmsLoginParams {
  phone: string
  smsCode: string
}

// 验证码响应
export interface CaptchaResponse {
  code: number
  message: string
  data: string  // base64图片
}

// 用户登录 - 连接后端
export function login(data: LoginParams): Promise<LoginResponse> {
  return request({
    url: '/api/user/login',
    method: 'post',
    data
  })
}

// 短信登录
export function smsLogin(data: SmsLoginParams): Promise<LoginResponse> {
  return request({
    url: '/api/user/sms-login',
    method: 'post',
    data
  })
}

// 用户注册
export function register(data: RegisterParams) {
  return request({
    url: '/api/user/register',
    method: 'post',
    data
  })
}

// 获取验证码
export function getCaptcha(key = 'login'): Promise<CaptchaResponse> {
  return request({
    url: `/api/captcha?key=${key}&t=${Date.now()}`,
    method: 'get'
  })
}

// 发送短信验证码
export function sendSmsCode(phone: string, type = 'login') {
  return request({
    url: '/api/sms/send',
    method: 'post',
    data: { phone, type }
  })
}

// 验证验证码
export function verifyCaptcha(key: string, code: string) {
  return request({
    url: '/api/captcha/verify',
    method: 'post',
    data: { key, code }
  })
}

// 忘记密码 - 发送重置邮件
export function sendResetEmail(email: string, captcha: string) {
  return request({
    url: '/api/user/forget-password',
    method: 'post',
    data: { email, captcha }
  })
}

// 重置密码
export function resetPassword(token: string, newPassword: string, confirmPassword: string) {
  return request({
    url: '/api/user/reset-password',
    method: 'post',
    data: { token, newPassword, confirmPassword }
  })
}

// 获取用户信息
export function getUserInfo() {
  return request({
    url: '/api/user/info',
    method: 'get'
  })
}

// 用户登出
export function logout() {
  return request({
    url: '/api/user/logout',
    method: 'post'
  })
}

// 检查用户名是否存在
export function checkUsername(username: string) {
  return request({
    url: `/api/user/checkUsername?username=${username}`,
    method: 'get'
  })
}

// 检查邮箱是否存在
export function checkEmail(email: string) {
  return request({
    url: `/api/user/checkEmail?email=${email}`,
    method: 'get'
  })
}

// 更新用户信息
export function updateUserInfo(data: any) {
  return request({
    url: '/api/user/update',
    method: 'post',
    data
  })
}
