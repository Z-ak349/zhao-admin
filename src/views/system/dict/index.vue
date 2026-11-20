<template>
  <div class="page-container">
    <div class="page-card">
      <div class="page-head">
        <div>
          <h3 class="page-title">字典管理</h3>
          <p class="page-desc">下拉选项、状态枚举统一在这里维护，业务页面通过 dictType 取值</p>
        </div>
        <el-button type="primary" :icon="Plus">新增字典</el-button>
      </div>

      <div class="filter-bar">
        <el-input
          v-model="keyword"
          class="filter-item"
          placeholder="字典名称 / 类型"
          :prefix-icon="Search"
          clearable
          @keyup.enter="handleSearch"
        />
        <div class="filter-actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </div>
      </div>

      <el-table v-loading="loading" :data="tableData" class="page-table" stripe>
        <el-table-column prop="name" label="字典名称" min-width="140" />
        <el-table-column prop="type" label="字典类型" min-width="180">
          <template #default="{ row }">
            <el-tag effect="plain" round>{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="240" show-overflow-tooltip />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openItems(row)">字典项</el-button>
            <el-button link type="primary">编辑</el-button>
            <el-button link type="danger">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 字典项抽屉 -->
    <el-drawer v-model="drawerVisible" :title="`字典项 - ${currentType?.name ?? ''}`" size="480px">
      <div class="drawer-tools">
        <span class="type-code">{{ currentType?.type }}</span>
        <el-button type="primary" size="small" :icon="Plus" @click="openItemDialog()">新增字典项</el-button>
      </div>

      <el-table v-loading="itemLoading" :data="itemData" stripe>
        <el-table-column prop="label" label="标签" min-width="110" />
        <el-table-column prop="value" label="键值" min-width="110" />
        <el-table-column prop="sort" label="排序" width="70" align="center" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" size="small">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110">
          <template #default="{ row }">
            <el-button link type="primary" @click="openItemDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteItem(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="drawerVisible = false">关闭</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 字典项编辑弹窗 -->
    <el-dialog v-model="itemDialogVisible" :title="itemForm.id ? '编辑字典项' : '新增字典项'" width="460px" destroy-on-close>
      <el-form ref="itemFormRef" :model="itemForm" :rules="itemRules" label-width="70px">
        <el-form-item label="标签" prop="label">
          <el-input v-model="itemForm.label" placeholder="展示给用户的文字" />
        </el-form-item>
        <el-form-item label="键值" prop="value">
          <el-input v-model="itemForm.value" placeholder="代码里使用的值" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="itemForm.sort" :min="1" :max="99" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="itemForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="itemDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitItem">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import {
  getDictItemList,
  getDictTypeList,
  type DictItemRow,
  type DictTypeRow,
} from '@/api/system'

defineOptions({ name: 'SystemDict' })

const loading = ref(false)
const tableData = ref<DictTypeRow[]>([])
const keyword = ref('')

async function fetchList() {
  loading.value = true
  try {
    const { data } = await getDictTypeList({ keyword: keyword.value })
    tableData.value = data.list
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  fetchList()
}

function handleReset() {
  keyword.value = ''
  fetchList()
}

/* ---------------- 字典项 ---------------- */
const drawerVisible = ref(false)
const itemLoading = ref(false)
const itemData = ref<DictItemRow[]>([])
const currentType = ref<DictTypeRow | null>(null)

async function openItems(row: DictTypeRow) {
  currentType.value = row
  itemData.value = []
  drawerVisible.value = true
  itemLoading.value = true
  try {
    const { data } = await getDictItemList({ dictType: row.type })
    itemData.value = data.list
  } finally {
    itemLoading.value = false
  }
}

/* ---------------- 字典项编辑 ---------------- */
const itemDialogVisible = ref(false)
const itemFormRef = ref<FormInstance>()
const itemForm = reactive<DictItemRow>({
  id: 0,
  dictType: '',
  label: '',
  value: '',
  sort: 1,
  status: 1,
})

const itemRules: FormRules = {
  label: [{ required: true, message: '请输入标签', trigger: 'blur' }],
  value: [{ required: true, message: '请输入键值', trigger: 'blur' }],
}

function openItemDialog(row?: DictItemRow) {
  Object.assign(itemForm, {
    id: row?.id ?? 0,
    dictType: currentType.value?.type ?? '',
    label: row?.label ?? '',
    value: row?.value ?? '',
    sort: row?.sort ?? itemData.value.length + 1,
    status: row?.status ?? 1,
  })
  itemDialogVisible.value = true
}

async function handleSubmitItem() {
  if (!itemFormRef.value) return
  const valid = await itemFormRef.value.validate().catch(() => false)
  if (!valid) return

  if (itemForm.id) {
    const index = itemData.value.findIndex((i) => i.id === itemForm.id)
    if (index > -1) itemData.value[index] = { ...itemForm }
    ElMessage.success('编辑成功')
  } else {
    itemData.value.push({ ...itemForm, id: Date.now() })
    ElMessage.success('新增成功')
  }
  itemDialogVisible.value = false
}

function handleDeleteItem(row: DictItemRow) {
  ElMessageBox.confirm(`确定删除字典项「${row.label}」吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      itemData.value = itemData.value.filter((i) => i.id !== row.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.drawer-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

.type-code {
  font-family: Consolas, monospace;
  font-size: 12px;
  color: #2f8f64;
  background: #e8f5ef;
  padding: 2px 8px;
  border-radius: 4px;
}
</style>
