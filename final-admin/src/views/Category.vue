<template>
  <div class="category-page">
    <!-- 页面标题 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">分类管理</h1>
        <p class="page-sub">CATEGORY MANAGEMENT</p>
      </div>
      <div class="page-date">{{ today }}</div>
    </div>

    <div class="page-card">
      <div class="page-header">
        <span class="section-title">分类列表</span>
        <el-button type="primary" @click="openDialog()" class="add-btn">
          <span>+ 新增分类</span>
        </el-button>
      </div>

      <el-table :data="list" border stripe class="data-table">
        <el-table-column prop="id" label="ID" width="100" align="center" />
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="sort" label="排序" width="120" align="center" />
        <el-table-column label="操作" width="180" align="center">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="openDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" link @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新增分类'" width="460px" class="form-dialog">
      <el-form :model="form" label-width="80px" label-position="right">
        <el-form-item label="分类名称">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="排序值">
          <el-input v-model.number="form.sort" type="number" placeholder="数字越小越靠前" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '../utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'

const list = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const form = ref({ name: '', sort: 0 })

const today = new Date().toLocaleDateString('zh-CN').replace(/\//g, ' · ')

const getList = async () => {
  const res = await request.get('/category')
  list.value = res.data
}

const openDialog = (row = null) => {
  isEdit.value = !!row
  form.value = row ? { ...row } : { name: '', sort: 0 }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await request.put(`/category/${form.value.id}`, form.value)
    ElMessage.success('修改成功')
  } else {
    await request.post('/category', form.value)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  getList()
}

const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该分类吗？', '提示', { type: 'warning' }).then(async () => {
    await request.delete(`/category/${id}`)
    ElMessage.success('删除成功')
    getList()
  }).catch(() => {})
}

onMounted(() => {
  getList()
})
</script>

<style scoped>
.category-page {
  min-height: 100%;
}
.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 26px;
}
.page-title {
  font-family: var(--serif);
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 3px;
  color: var(--ink);
  margin: 0 0 7px;
}
.page-sub {
  font-family: var(--en);
  font-size: 14px;
  letter-spacing: 1.5px;
  color: var(--muted);
  margin: 0;
}
.page-date {
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--muted);
  border-top: 2px solid var(--gold);
  padding-top: 8px;
}
.page-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 5px;
  padding: 22px 24px;
  box-shadow: 0 2px 12px rgba(59, 42, 31, 0.04);
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.section-title {
  font-family: var(--serif);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 2px;
  color: var(--ink);
  border-left: 3px solid var(--cinnabar);
  padding-left: 12px;
}
.add-btn {
  border: none;
  border-radius: 4px;
  padding: 0 20px;
}
.data-table {
  border-radius: 5px;
  overflow: hidden;
}
</style>
