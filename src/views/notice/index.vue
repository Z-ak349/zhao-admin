<template>
  <div class="page-container">
    <div class="page-card">
      <div class="page-head">
        <div>
          <h3 class="page-title">通知公告</h3>
          <p class="page-desc">面向全员的通知，支持草稿 / 发布两种状态</p>
        </div>
        <el-button type="primary" :icon="Plus" @click="openForm()">发布公告</el-button>
      </div>

      <div class="filter-bar">
        <el-input
          v-model="query.keyword"
          class="filter-item"
          placeholder="搜索标题"
          :prefix-icon="Search"
          clearable
          @keyup.enter="handleSearch"
        />
        <el-select v-model="query.type" class="filter-item" placeholder="全部类型" clearable>
          <el-option label="通知" :value="1" />
          <el-option label="公告" :value="2" />
        </el-select>
        <el-select v-model="query.status" class="filter-item" placeholder="全部状态" clearable>
          <el-option label="已发布" :value="1" />
          <el-option label="草稿" :value="0" />
        </el-select>

        <div class="filter-actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </div>
      </div>

      <el-table v-loading="loading" :data="tableData" class="page-table" stripe>
        <el-table-column prop="title" label="标题" min-width="240" show-overflow-tooltip />
        <el-table-column label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="row.type === 2 ? 'warning' : 'primary'" effect="light" round size="small">
              {{ row.type === 2 ? '公告' : '通知' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light">
              {{ row.status === 1 ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="author" label="发布人" width="110" />
        <el-table-column prop="views" label="阅读量" width="90" align="right" />
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看</el-button>
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button v-if="row.status === 0" link type="success" @click="handlePublish(row)">
              发布
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          layout="total, prev, pager, next, jumper"
          background
          @current-change="fetchList"
        />
      </div>
    </div>

    <!-- 详情 -->
    <el-dialog v-model="detailVisible" :title="current?.title" width="560px">
      <div class="notice-meta">
        <el-tag :type="current?.type === 2 ? 'warning' : 'primary'" effect="light" size="small">
          {{ current?.type === 2 ? '公告' : '通知' }}
        </el-tag>
        <span>{{ current?.author }}</span>
        <span>{{ current?.createTime }}</span>
        <span>阅读 {{ current?.views }}</span>
      </div>
      <p class="notice-content">{{ current?.content }}</p>
    </el-dialog>

    <!-- 新建 / 编辑 -->
    <el-dialog v-model="formVisible" :title="form.id ? '编辑公告' : '发布公告'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="70px">
        <el-form-item label="类型">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">通知</el-radio>
            <el-radio :value="2">公告</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="一句话说清这件事" maxlength="60" show-word-limit />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="6" placeholder="正文内容" maxlength="500" show-word-limit />
        </el-form-item>
        <el-form-item label="立即发布">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="formVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { getNoticeList, type NoticeRow } from '@/api/notice'

defineOptions({ name: 'Notice' })

const loading = ref(false)
const tableData = ref<NoticeRow[]>([])
const total = ref(0)

const query = reactive({
  page: 1,
  size: 10,
  keyword: '',
  type: '' as number | '',
  status: '' as number | '',
})

async function fetchList() {
  loading.value = true
  try {
    const { data } = await getNoticeList({
      page: query.page,
      size: query.size,
      keyword: query.keyword,
      type: query.type,
      status: query.status,
    })
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.keyword = ''
  query.type = ''
  query.status = ''
  handleSearch()
}

/* ---------------- 详情 ---------------- */
const detailVisible = ref(false)
const current = ref<NoticeRow | null>(null)

function openDetail(row: NoticeRow) {
  current.value = row
  detailVisible.value = true
}

/* ---------------- 新建 / 编辑 ---------------- */
const formVisible = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<NoticeRow>({
  id: 0,
  title: '',
  type: 1,
  status: 1,
  author: 'admin',
  views: 0,
  content: '',
  createTime: '',
})

const rules: FormRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
}

function openForm(row?: NoticeRow) {
  Object.assign(form, {
    id: row?.id ?? 0,
    title: row?.title ?? '',
    type: row?.type ?? 1,
    status: row?.status ?? 1,
    author: row?.author ?? 'admin',
    views: row?.views ?? 0,
    content: row?.content ?? '',
    createTime: row?.createTime ?? '',
  })
  formVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (form.id) {
    const index = tableData.value.findIndex((n) => n.id === form.id)
    if (index > -1) tableData.value[index] = { ...form }
    ElMessage.success('已保存')
  } else {
    tableData.value.unshift({
      ...form,
      id: Date.now(),
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    })
    total.value += 1
    ElMessage.success(form.status === 1 ? '发布成功' : '已存为草稿')
  }
  formVisible.value = false
}

function handlePublish(row: NoticeRow) {
  row.status = 1
  ElMessage.success(`「${row.title}」已发布`)
}

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.notice-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: #909399;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.notice-content {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.9;
  color: #303133;
  white-space: pre-wrap;
}
</style>
