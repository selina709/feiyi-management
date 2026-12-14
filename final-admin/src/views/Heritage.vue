<template>
  <div class="heritage-page">
    <!-- 页面标题 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">非遗项目管理</h1>
        <p class="page-sub">HERITAGE PROJECT MANAGEMENT</p>
      </div>
      <div class="page-date">{{ today }}</div>
    </div>

    <!-- 统计卡片（数据由真实数据计算） -->
    <div class="stats">
      <div class="stat">
        <div class="stat-label">非遗项目总数</div>
        <div class="stat-value">{{ stats.total }}<small>项</small></div>
        <div class="stat-bar"></div>
      </div>
      <div class="stat">
        <div class="stat-label">国家级项目</div>
        <div class="stat-value">{{ stats.national }}<small>项</small></div>
        <div class="stat-bar gold"></div>
      </div>
      <div class="stat">
        <div class="stat-label">省级项目</div>
        <div class="stat-value">{{ stats.province }}<small>项</small></div>
        <div class="stat-bar green"></div>
      </div>
      <div class="stat">
        <div class="stat-label">覆盖属地</div>
        <div class="stat-value">{{ stats.regions }}<small>地</small></div>
        <div class="stat-bar purple"></div>
      </div>
    </div>

    <div class="page-card">
      <div class="page-header">
        <el-input
          v-model="keyword"
          placeholder="搜索项目名称"
          style="width:300px"
          clearable
          @input="handleKeywordInput"
          @keyup.enter="doSearch"
          @clear="doSearch"
        />
        <el-button type="primary" @click="openDialog()" class="add-btn">
          <span>+ 新增非遗</span>
        </el-button>
      </div>

      <el-table :data="tableData.list" border stripe class="data-table">
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="title" label="项目名称" />
        <el-table-column prop="level" label="级别" width="110" align="center">
          <template #default="{ row }">
            <span class="level-tag" :class="row.level">{{ row.level }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="属地" width="150" />
        <el-table-column prop="view_count" label="浏览量" width="100" align="center" />
        <el-table-column label="操作" width="180" align="center">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="openDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" link @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          :total="tableData.total"
          :page-size="query.pageSize"
          :current-page="query.page"
          @current-change="pageChange"
          layout="total, prev, pager, next"
          background
        />
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑非遗项目' : '新增非遗项目'" width="640px" class="form-dialog">
      <el-form :model="form" label-width="100px" label-position="right">
        <el-form-item label="所属分类">
          <el-select v-model="form.category_id" placeholder="请选择分类" style="width:100%">
            <el-option v-for="item in categoryList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目名称">
          <el-input v-model="form.title" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="封面图地址">
          <el-input v-model="form.cover" placeholder="请输入图片URL" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="级别">
              <el-select v-model="form.level" style="width:100%">
                <el-option label="国家级" value="国家级" />
                <el-option label="省级" value="省级" />
                <el-option label="市级" value="市级" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="属地">
              <el-input v-model="form.location" placeholder="请输入属地" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目简介">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入简介" />
        </el-form-item>
        <el-form-item label="详细内容">
          <el-input v-model="form.content" type="textarea" :rows="5" placeholder="请输入详细内容" />
        </el-form-item>
        <el-form-item label="音频地址">
          <el-input v-model="form.audio_url" placeholder="请输入音频URL" />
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

const keyword = ref('')
const tableData = ref({ list: [], total: 0 })
const query = ref({ page: 1, pageSize: 10 })
const dialogVisible = ref(false)
const isEdit = ref(false)
const categoryList = ref([])
const stats = ref({ total: 0, national: 0, province: 0, regions: 0 })
const form = ref({
  category_id: '',
  title: '',
  cover: '',
  description: '',
  content: '',
  audio_url: '',
  level: '省级',
  location: ''
})

const today = new Date().toLocaleDateString('zh-CN').replace(/\//g, ' · ')

const getList = async () => {
  const res = await request.get('/heritage', {
    params: { ...query.value, keyword: keyword.value.trim() }
  })
  tableData.value = res.data
}

let searchTimer = null
const doSearch = () => {
  clearTimeout(searchTimer)
  query.value.page = 1
  getList()
}
const handleKeywordInput = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(doSearch, 300)
}

// 统计数据：额外请求一次全量数据（后端分页上限 100 条）后真实计算，不使用假数据
const getStats = async () => {
  const res = await request.get('/heritage', { params: { page: 1, pageSize: 100 } })
  const all = res.data.list
  stats.value = {
    total: res.data.total,
    national: all.filter(item => item.level === '国家级').length,
    province: all.filter(item => item.level === '省级').length,
    regions: new Set(all.map(item => item.location).filter(Boolean)).size
  }
}

const getCategory = async () => {
  const res = await request.get('/category')
  categoryList.value = res.data
}

const openDialog = (row = null) => {
  isEdit.value = !!row
  form.value = row ? { ...row } : {
    category_id: categoryList.value[0]?.id || '',
    title: '',
    cover: '',
    description: '',
    content: '',
    audio_url: '',
    level: '省级',
    location: ''
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await request.put(`/heritage/${form.value.id}`, form.value)
    ElMessage.success('修改成功')
  } else {
    await request.post('/heritage', form.value)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  getList()
  getStats()
}

const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该非遗项目吗？', '提示', { type: 'warning' }).then(async () => {
    await request.delete(`/heritage/${id}`)
    ElMessage.success('删除成功')
    getList()
    getStats()
  }).catch(() => {})
}

const pageChange = (page) => {
  query.value.page = page
  getList()
}

onMounted(() => {
  getList()
  getStats()
  getCategory()
})
</script>

<style scoped>
.heritage-page {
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

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}
.stat {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 5px;
  padding: 20px 22px 0;
  position: relative;
  overflow: hidden;
  transition: transform 0.25s, box-shadow 0.25s;
}
.stat:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 30px rgba(33, 29, 25, 0.09);
}
.stat-label {
  font-size: 13px;
  color: var(--muted);
  letter-spacing: 1px;
  margin-bottom: 12px;
}
.stat-value {
  font-family: var(--en);
  font-size: 34px;
  font-weight: 600;
  line-height: 1;
  color: var(--ink);
}
.stat-value small {
  font-family: var(--sans);
  font-size: 13px;
  color: var(--muted);
  margin-left: 6px;
  font-weight: 400;
}
.stat-bar {
  height: 3px;
  background: var(--cinnabar);
  margin: 18px -22px 0;
}
.stat-bar.gold { background: var(--gold); }
.stat-bar.green { background: #5e7a6b; }
.stat-bar.purple { background: #7a6a82; }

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
.add-btn {
  border: none;
  border-radius: 4px;
  padding: 0 20px;
}
.data-table {
  border-radius: 5px;
  overflow: hidden;
}
.level-tag {
  display: inline-block;
  padding: 3px 11px;
  border-radius: 2px;
  font-size: 11px;
  letter-spacing: 1px;
}
.level-tag.国家级 {
  background: rgba(178, 58, 46, 0.1);
  color: var(--cinnabar);
}
.level-tag.省级 {
  background: rgba(198, 166, 100, 0.18);
  color: #96762f;
}
.level-tag.市级 {
  background: rgba(94, 122, 107, 0.12);
  color: #4e6959;
}
.pagination-wrap {
  margin-top: 24px;
  text-align: right;
}

@media (max-width: 1100px) {
  .stats { grid-template-columns: repeat(2, 1fr); }
}
</style>
