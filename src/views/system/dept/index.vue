<template>
  <div class="page-container">
    <div class="page-card">
      <div class="page-head">
        <div>
          <h3 class="page-title">部门管理</h3>
          <p class="page-desc">树形组织结构，支持无限层级；表格的树形展开靠 row-key + tree-props</p>
        </div>
        <el-button type="primary" :icon="Plus" @click="openDialog()">新增部门</el-button>
      </div>

      <div class="dept-tools">
        <el-input v-model="keyword" class="filter-item" placeholder="搜索部门名称" :prefix-icon="Search" clearable />
      </div>

      <el-table
        v-loading="loading"
        :data="showData"
        class="page-table"
        row-key="id"
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column prop="name" label="部门名称" min-width="200" />
        <el-table-column prop="leader" label="负责人" min-width="110" />
        <el-table-column prop="phone" label="联系电话" min-width="130" />
        <el-table-column prop="sort" label="排序" width="70" align="center" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light">
              {{ row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(undefined, row)">新增下级</el-button>
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑部门' : '新增部门'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级部门">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            node-key="id"
            check-strictly
            default-expand-all
            placeholder="选择上级部门"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="form.name" placeholder="如：前端组" />
        </el-form-item>
        <el-form-item label="负责人" prop="leader">
          <el-input v-model="form.leader" placeholder="负责人姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="1" :max="99" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { getDeptTree, type DeptRow } from '@/api/system'

defineOptions({ name: 'SystemDept' })

const loading = ref(false)
const deptData = ref<DeptRow[]>([])
const keyword = ref('')

async function fetchData() {
  loading.value = true
  try {
    const { data } = await getDeptTree()
    deptData.value = data.list
  } finally {
    loading.value = false
  }
}

/** 前端做名称过滤：过滤后空壳父节点仍保留，保证树不断裂 */
const showData = computed(() => {
  const kw = keyword.value.trim()
  if (!kw) return deptData.value

  const filter = (list: DeptRow[]): DeptRow[] => {
    const result: DeptRow[] = []
    list.forEach((item) => {
      const children = item.children ? filter(item.children) : []
      if (item.name.includes(kw) || children.length) {
        result.push({ ...item, children: children.length ? children : item.children })
      }
    })
    return result
  }
  return filter(deptData.value)
})

/* ---------------- 新增 / 编辑 ---------------- */
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<DeptRow & { parentId: number }>({
  id: 0,
  parentId: 0,
  name: '',
  leader: '',
  phone: '',
  sort: 1,
  status: 1,
  createTime: '',
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  leader: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
}

const parentOptions = computed(() => [{ id: 0, name: '顶级部门', children: deptData.value }])

function openDialog(row?: DeptRow, parent?: DeptRow) {
  Object.assign(form, {
    id: row?.id ?? 0,
    parentId: parent?.id ?? 1,
    name: row?.name ?? '',
    leader: row?.leader ?? '',
    phone: row?.phone ?? '',
    sort: row?.sort ?? 1,
    status: row?.status ?? 1,
    createTime: row?.createTime ?? '',
  })
  dialogVisible.value = true
}

function findNode(list: DeptRow[], id: number): DeptRow | null {
  for (const item of list) {
    if (item.id === id) return item
    if (item.children) {
      const found = findNode(item.children, id)
      if (found) return found
    }
  }
  return null
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  if (form.id) {
    const node = findNode(deptData.value, form.id)
    if (node) {
      node.name = form.name
      node.leader = form.leader
      node.phone = form.phone
      node.sort = form.sort
      node.status = form.status
    }
    ElMessage.success('编辑成功')
  } else {
    const newNode: DeptRow = {
      id: Date.now(),
      name: form.name,
      leader: form.leader,
      phone: form.phone,
      sort: form.sort,
      status: form.status,
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    }
    const parent = form.parentId === 0 ? null : findNode(deptData.value, form.parentId)
    if (parent) {
      parent.children = parent.children || []
      parent.children.push(newNode)
    } else {
      deptData.value.push(newNode)
    }
    ElMessage.success('新增成功')
  }

  dialogVisible.value = false
}

function removeNode(list: DeptRow[], id: number): boolean {
  const index = list.findIndex((item) => item.id === id)
  if (index > -1) {
    list.splice(index, 1)
    return true
  }
  return list.some((item) => (item.children ? removeNode(item.children, id) : false))
}

function handleDelete(row: DeptRow) {
  ElMessageBox.confirm(`确定删除部门「${row.name}」吗？其下级部门会一并删除。`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      removeNode(deptData.value, row.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

onMounted(fetchData)
</script>

<style lang="scss" scoped>
.dept-tools {
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.w-full {
  width: 100%;
}
</style>
