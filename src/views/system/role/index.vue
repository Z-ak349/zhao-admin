<template>
  <div class="role-page">
    <el-card class="page-card" shadow="never">
      <div class="card-head">
        <div>
          <h3 class="title">角色列表</h3>
          <p class="desc">给不同角色分配菜单与操作权限</p>
        </div>
        <el-button type="primary" :icon="Plus">新增角色</el-button>
      </div>

      <el-table v-loading="loading" :data="roles" stripe>
        <el-table-column prop="name" label="角色名称" min-width="130" />
        <el-table-column prop="code" label="角色标识" min-width="120" />
        <el-table-column prop="desc" label="描述" min-width="220" show-overflow-tooltip />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openAssign(row)">分配权限</el-button>
            <el-button link type="danger">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 权限分配抽屉 -->
    <el-drawer v-model="drawerVisible" :title="`分配权限 - ${currentRole?.name ?? ''}`" size="380px">
      <div class="drawer-tools">
        <el-checkbox v-model="checkAll" @change="handleCheckAll">全选 / 全不选</el-checkbox>
      </div>

      <el-tree
        ref="treeRef"
        :data="permissions"
        node-key="id"
        show-checkbox
        default-expand-all
        :default-checked-keys="checkedKeys"
        :props="{ label: 'label', children: 'children' }"
        class="perm-tree"
      />

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script lang="ts" setup>
import { nextTick, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { ElTree } from 'element-plus'
import { getPermissionTree, getRoleList, type PermissionNode, type RoleRow } from '@/api/role'

defineOptions({ name: 'SystemRole' })

const loading = ref(false)
const roles = ref<RoleRow[]>([])
const permissions = ref<PermissionNode[]>([])

async function fetchData() {
  loading.value = true
  try {
    const [roleRes, permRes] = await Promise.all([getRoleList(), getPermissionTree()])
    roles.value = roleRes.data.list
    permissions.value = permRes.data.tree
  } finally {
    loading.value = false
  }
}

/* ---------------- 权限分配 ---------------- */
const drawerVisible = ref(false)
const currentRole = ref<RoleRow | null>(null)
const treeRef = ref<InstanceType<typeof ElTree>>()
const checkAll = ref(false)
let checkedKeys: string[] = []

function openAssign(row: RoleRow) {
  currentRole.value = row
  // 演示：不同角色给一份不同的默认勾选
  checkedKeys = row.code === 'admin' ? ['dashboard:view', 'system:user:query', 'system:role:query', 'chat:use'] : ['dashboard:view']
  drawerVisible.value = true

  // 等树渲染完再回填勾选状态
  nextTick(() => {
    treeRef.value?.setCheckedKeys(checkedKeys, false)
  })
}

function handleCheckAll(val: boolean | string | number) {
  const isAll = Boolean(val)
  const allKeys = permissions.value.map((node) => node.id)
  treeRef.value?.setCheckedKeys(isAll ? allKeys : [], false)
}

async function handleSave() {
  const keys = treeRef.value?.getCheckedKeys(false) ?? []
  ElMessage.success(`已保存 ${currentRole.value?.name} 的权限（${keys.length} 项）`)
  drawerVisible.value = false
}

onMounted(fetchData)
</script>

<style lang="scss" scoped>
.role-page {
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
    padding: 20px;
  }
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 16px;
  margin-bottom: 4px;
  border-bottom: 1px solid #ebeef5;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.desc {
  margin-top: 6px;
  font-size: 12px;
  color: #909399;
}

:deep(.el-table th.el-table__cell) {
  background: #fafafa;
  color: #1f2937;
  font-weight: 600;
  height: 48px;
}

:deep(.el-table td.el-table__cell) {
  height: 48px;
}

.drawer-tools {
  padding-bottom: 12px;
  margin-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

.perm-tree {
  :deep(.el-tree-node__content) {
    height: 34px;
    font-size: 13px;
  }
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
