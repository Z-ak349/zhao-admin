<template>
  <div class="user-page">
    <el-card class="page-card" shadow="never">
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <el-input
          v-model="query.keyword"
          class="filter-item"
          placeholder="用户名 / 昵称"
          :prefix-icon="Search"
          clearable
          @keyup.enter="handleSearch"
        />
        <el-select v-model="query.status" class="filter-item" placeholder="全部状态" clearable>
          <el-option label="正常" :value="1" />
          <el-option label="禁用" :value="0" />
        </el-select>

        <div class="filter-actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </div>

        <div class="filter-right">
          <el-button type="primary" :icon="Plus" @click="openDialog()">新增用户</el-button>
        </div>
      </div>

      <!-- 表格 -->
      <el-table v-loading="loading" :data="tableData" class="user-table" stripe>
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="nickname" label="昵称" min-width="120" />
        <el-table-column label="角色" width="110">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.role)" effect="light" round>{{ row.role }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>

        <template #empty>
          <div class="empty-box">
            <img :src="emptyImg" class="empty-img" alt="暂无数据" />
            <p>暂无数据</p>
          </div>
        </template>
      </el-table>

      <!-- 分页 -->
      <div class="pager">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="handleSearch"
          @current-change="fetchList"
        />
      </div>
    </el-card>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" :disabled="!!editingId" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="请选择角色" class="w-full">
            <el-option label="管理员" value="管理员" />
            <el-option label="编辑" value="编辑" />
            <el-option label="访客" value="访客" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { getUserList, type UserRow } from '@/api/userList'
import emptyImg from '@/assets/images/empty.png'

defineOptions({ name: 'SystemUser' })

const loading = ref(false)
const tableData = ref<UserRow[]>([])
const total = ref(0)

const query = reactive({
  page: 1,
  size: 10,
  keyword: '',
  status: '' as number | '',
})

async function fetchList() {
  loading.value = true
  try {
    const { data } = await getUserList({
      page: query.page,
      size: query.size,
      keyword: query.keyword,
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
  query.status = ''
  handleSearch()
}

function roleTagType(role: string) {
  if (role === '管理员') return 'success'
  if (role === '编辑') return 'warning'
  return 'info'
}

/* ---------------- 新增 / 编辑 ---------------- */
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const dialogTitle = ref('新增用户')
const formRef = ref<FormInstance>()

const form = reactive({
  username: '',
  nickname: '',
  role: '访客',
  phone: '',
  status: 1,
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
}

function openDialog(row?: UserRow) {
  editingId.value = row?.id ?? null
  dialogTitle.value = row ? '编辑用户' : '新增用户'

  form.username = row?.username ?? ''
  form.nickname = row?.nickname ?? ''
  form.role = row?.role ?? '访客'
  form.phone = row?.phone ?? ''
  form.status = row?.status ?? 1

  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  // 本地演示：直接改当前页数据。真实项目这里应调接口后重新 fetchList
  if (editingId.value) {
    const index = tableData.value.findIndex((u) => u.id === editingId.value)
    if (index > -1) {
      tableData.value[index] = { ...tableData.value[index], ...form } as UserRow
    }
    ElMessage.success('编辑成功')
  } else {
    tableData.value.unshift({
      id: Date.now(),
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
      ...form,
    })
    total.value += 1
    ElMessage.success('新增成功')
  }

  dialogVisible.value = false
}

function handleDelete(row: UserRow) {
  ElMessageBox.confirm(`确定删除用户「${row.username}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      tableData.value = tableData.value.filter((u) => u.id !== row.id)
      total.value -= 1
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.user-page {
  padding: 16px;
  height: 100%;
  box-sizing: border-box;
  background: #f5f7fa;
}

.page-card {
  border-radius: 8px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);

  :deep(.el-card__body) {
    padding: 16px 20px 20px;
  }
}

.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 4px;
  border-bottom: 1px solid #ebeef5;
}

.filter-item {
  width: 200px;
}

.filter-actions {
  display: flex;
  gap: 8px;
}

.filter-right {
  margin-left: auto;
}

.user-table {
  width: 100%;

  :deep(th.el-table__cell) {
    background: #fafafa;
    color: #1f2937;
    font-weight: 600;
    height: 48px;
  }

  :deep(td.el-table__cell) {
    height: 48px;
  }
}

.empty-box {
  padding: 32px 0;
  text-align: center;
  color: #909399;
  font-size: 13px;

  .empty-img {
    width: 140px;
    opacity: 0.85;
    margin-bottom: 8px;
  }
}

.pager {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}

.w-full {
  width: 100%;
}
</style>
