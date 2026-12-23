import request from '@/utils/request'

// 文件上传：POST /admin/common/upload，multipart，字段名 file，返回图片 url 字符串
// token 请求头由 request.ts 拦截器统一携带
export const uploadImageAPI = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/common/upload',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
