<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { addEmployeeAPI } from '@/api/employee'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

// HUT外卖原版新增员工：POST /admin/employee，字段见 EmployeeDTO
// 原版后端给新员工设置默认密码 123456，前端不传密码
const formLabelWidth = '80px'
const form = reactive({
  id: 0,
  username: '',
  name: '',
  phone: '',
  sex: '',
  idNumber: ''
})
// 原版 EmployeeDTO.sex 为字符串：1 男，0 女
const sexes = [
  { value: '1', label: '男' },
  { value: '0', label: '女' }
]
const rules = {
  name: [
    { required: true, trigger: 'blur', message: '不能为空' },
    { min: 2, max: 4, message: '姓名长度应在 2 到 4 个字符之间', trigger: 'blur' }
  ],
  username: [
    { required: true, trigger: 'blur', message: '不能为空' },
    { pattern: /^[a-zA-Z0-9]{3,8}$/, message: '用户名长度应在 3 到 8 个字符之间', trigger: 'blur' }
  ],
  phone: [
    { required: true, trigger: 'blur', message: '不能为空' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  sex: [{ required: true, trigger: 'blur', message: '不能为空' }],
  idNumber: [
    { required: true, trigger: 'blur', message: '不能为空' },
    { pattern: /^[1-9][0-9]{16}[0-9xX]$/, message: '身份证号格式有误', trigger: 'blur' }
  ]
}

const addRef = ref()
const router = useRouter()

const submit = async () => {
  const valid = await addRef.value.validate()
  if (!valid) return false
  const { id, ...params } = form
  const res = await addEmployeeAPI(params)
  if (res.data.code !== 1) return false
  ElMessage({ message: '新增员工成功，默认密码 123456', type: 'success' })
  router.push({ path: '/employee' })
}
const cancel = () => router.push({ path: '/employee' })
</script>

<template>
  <h1>添加员工页</h1>
  <el-card>
    <el-form :model="form" :rules="rules" ref="addRef">
      <el-form-item label="姓名" :label-width="formLabelWidth" prop="name">
        <el-input v-model="form.name" autocomplete="off" />
      </el-form-item>
      <el-form-item label="账号" :label-width="formLabelWidth" prop="username">
        <el-input v-model="form.username" autocomplete="off" />
      </el-form-item>
      <el-form-item label="电话" :label-width="formLabelWidth" prop="phone">
        <el-input v-model="form.phone" autocomplete="off" />
      </el-form-item>
      <el-form-item label="性别" :label-width="formLabelWidth" prop="sex">
        <el-select clearable v-model="form.sex" placeholder="请选择性别">
          <el-option v-for="item in sexes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="身份证号" :label-width="formLabelWidth" prop="idNumber">
        <el-input v-model="form.idNumber" autocomplete="off" />
      </el-form-item>
    </el-form>
    <el-form-item>
      <el-button class="submit_btn" type="success" @click="submit">添加</el-button>
      <el-button class="cancel_btn" type="info" plain @click="cancel">取消</el-button>
    </el-form-item>
  </el-card>
</template>

<style lang="less" scoped>
h1 {
  font-size: 20px;
  text-align: center;
  margin: 20px;
}

.el-form {
  margin-top: 30px;
  width: 500px;
  margin: 0 auto;
}

.submit_btn {
  width: 100px;
  height: 40px;
  margin: 30px 0 0 400px;
}

.cancel_btn {
  width: 100px;
  height: 40px;
  margin: 30px 0 0 200px;
}
</style>
