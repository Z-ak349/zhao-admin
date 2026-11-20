<template>
  <div class="page-container">
    <div class="page-card">
      <div class="page-head">
        <div>
          <h3 class="page-title">菜单管理</h3>
          <p class="page-desc">菜单由后端接口下发到前端，这里维护的是下发的数据源</p>
        </div>
        <el-button type="primary" :icon="Plus" @click="openDialog()">新增菜单</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="menuData"
        class="page-table"
        row-key="id"
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column label="菜单名称" min-width="200">
          <template #default="{ row }">
            <span class="menu-name">
              <el-icon v-if="row.icon && iconOf(row.icon)" class="mi"><component :is="iconOf(row.icon)" /></el-icon>
              {{ row.title }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由路径" min-width="150" />
        <el-table-column prop="name" label="名称 / 权限标识" min-width="170" />
        <el-table-column label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="typeTag(row.type)" effect="light" round>{{ typeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="70" align="center" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.hidden === 1 ? 'info' : 'success'" effect="light">
              {{ row.hidden === 1 ? '隐藏' : '显示' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.type !== 2" link type="primary" @click="openDialog(undefined, row)">
              新增
            </el-button>
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑菜单' : '新增菜单'" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'title', value: 'id', children: 'children' }"
            node-key="id"
            check-strictly
            default-expand-all
            placeholder="选择上级菜单"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="菜单类型">
          <el-radio-group v-model="form.type">
            <el-radio :value="1">菜单</el-radio>
            <el-radio :value="0">目录</el-radio>
            <el-radio :value="2">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="title">
          <el-input v-model="form.title" placeholder="显示在侧边栏的文字" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="顶层以 / 开头，子级写相对路径" />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="路由 name，需全局唯一" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="form.icon" placeholder="Element Plus 图标名，如 User" clearable />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="1" :max="99" />
        </el-form-item>
        <el-form-item label="显示">
          <el-switch v-model="form.hidden" :active-value="0" :inactive-value="1" />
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
import { Plus } from '@element-plus/icons-vue'
import * as ElementPlusIcons from '@element-plus/icons-vue'
import { getMenuTree, type MenuRow } from '@/api/system'

defineOptions({ name: 'SystemMenu' })

const loading = ref(false)
const menuData = ref<MenuRow[]>([])

async function fetchData() {
  loading.value = true
  try {
    const { data } = await getMenuTree()
    menuData.value = data.list
  } finally {
    loading.value = false
  }
}

function iconOf(name: string) {
  if (!name) return null
  return (ElementPlusIcons as unknown as Record<string, unknown>)[name] ?? null
}

function typeText(type: number) {
  return type === 0 ? '目录' : type === 1 ? '菜单' : '按钮'
}

function typeTag(type: number) {
  return type === 0 ? 'warning' : type === 1 ? 'success' : 'info'
}

/* ---------------- 新增 / 编辑 ---------------- */
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<MenuRow>({
  id: 0,
  parentId: 0,
  title: '',
  name: '',
  path: '',
  icon: '',
  type: 1,
  sort: 1,
  hidden: 0,
  keepAlive: 0,
  createTime: '',
})

const rules: FormRules = {
  title: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
}

/** 上级菜单只能选目录和菜单，不能选按钮 */
const parentOptions = computed(() => {
  const filter = (list: MenuRow[]): MenuRow[] =>
    list
      .filter((item) => item.type !== 2)
      .map((item) => ({ ...item, children: item.children ? filter(item.children) : undefined }))

  return [
    { id: 0, title: '根目录', children: filter(menuData.value) } as unknown as MenuRow,
  ]
})

function openDialog(row?: MenuRow, parent?: MenuRow) {
  Object.assign(form, {
    id: row?.id ?? 0,
    parentId: row?.parentId ?? parent?.id ?? 0,
    title: row?.title ?? '',
    name: row?.name ?? '',
    path: row?.path ?? '',
    icon: row?.icon ?? '',
    type: row?.type ?? (parent ? 1 : 0),
    sort: row?.sort ?? 1,
    hidden: row?.hidden ?? 0,
    keepAlive: row?.keepAlive ?? 0,
    createTime: row?.createTime ?? '',
  })
  dialogVisible.value = true
}

function findNode(list: MenuRow[], id: number): MenuRow | null {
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
    const node = findNode(menuData.value, form.id)
    if (node) Object.assign(node, { ...form })
    ElMessage.success('编辑成功')
  } else {
    const newNode: MenuRow = {
      ...form,
      id: Date.now(),
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
      children: undefined,
    }
    if (form.parentId === 0) {
      menuData.value.push(newNode)
    } else {
      const parent = findNode(menuData.value, form.parentId)
      if (parent) {
        parent.children = parent.children || []
        parent.children.push(newNode)
      } else {
        menuData.value.push(newNode)
      }
    }
    ElMessage.success('新增成功')
  }

  dialogVisible.value = false
}

function removeNode(list: MenuRow[], id: number): boolean {
  const index = list.findIndex((item) => item.id === id)
  if (index > -1) {
    list.splice(index, 1)
    return true
  }
  return list.some((item) => (item.children ? removeNode(item.children, id) : false))
}

function handleDelete(row: MenuRow) {
  ElMessageBox.confirm(`确定删除菜单「${row.title}」吗？其子菜单会一并删除。`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      removeNode(menuData.value, row.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

onMounted(fetchData)
</script>

<style lang="scss" scoped>
.menu-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mi {
  font-size: 15px;
  color: #606266;
}

.w-full {
  width: 100%;
}
</style>
