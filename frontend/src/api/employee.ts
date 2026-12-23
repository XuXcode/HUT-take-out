import request from '@/utils/request'

// HUT外卖管理端员工接口（/admin/employee，代理前缀 /api）

// 登录：POST /admin/employee/login，参数 { username, password }
export const loginAPI = (params: any) => {
  return request({
    url: '/employee/login',
    method: 'post',
    data: { ...params }
  })
}

// 登出：POST /admin/employee/logout
export const logoutAPI = () => {
  return request({
    url: '/employee/logout',
    method: 'post'
  })
}

// 新增员工：POST /admin/employee，EmployeeDTO { username, name, phone, sex, idNumber }
// 后端会给新员工设置默认密码（123456），前端不传密码
export const addEmployeeAPI = (params: any) => {
  return request({
    url: '/employee',
    method: 'post',
    data: { ...params }
  })
}

// 员工分页查询：GET /admin/employee/page
export const getEmployeePageListAPI = (params: any) => {
  return request({
    url: '/employee/page',
    method: 'get',
    params
  })
}

// 根据 id 查询员工：GET /admin/employee/{id}
export const getEmployeeByIdAPI = (id: number) => {
  return request({
    url: `/employee/${id}`,
    method: 'get'
  })
}

// 修改员工：PUT /admin/employee
export const updateEmployeeAPI = (params: any) => {
  return request({
    url: '/employee',
    method: 'put',
    data: { ...params }
  })
}

// 启用/禁用员工：POST /admin/employee/status/{status}?id={id}，status 为目标状态 1 启用 0 禁用
export const updateEmployeeStatusAPI = (id: number, status: number) => {
  return request({
    url: `/employee/status/${status}`,
    method: 'post',
    params: { id }
  })
}
