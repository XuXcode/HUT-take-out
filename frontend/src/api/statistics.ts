import request from '@/utils/request'

// HUT外卖管理端报表接口（/admin/report），参数 { begin, end }，日期格式 yyyy-MM-dd

// 营业额统计
export const getTurnoverStatisticsAPI = (params: any) => {
  return request({
    url: '/report/turnoverStatistics',
    method: 'get',
    params
  })
}

// 用户统计
export const getUserStatisticsAPI = (params: any) => {
  return request({
    url: '/report/userStatistics',
    method: 'get',
    params
  })
}

// 订单统计
export const getOrderStatisticsAPI = (params: any) => {
  return request({
    url: '/report/ordersStatistics',
    method: 'get',
    params
  })
}

// 销量排名 TOP10
export const getTop10StatisticsAPI = (params: any) => {
  return request({
    url: '/report/top10',
    method: 'get',
    params
  })
}

// 导出运营数据报表
export const exportInforAPI = () => {
  return request({
    url: '/report/export',
    method: 'get',
    responseType: 'blob'
  })
}
