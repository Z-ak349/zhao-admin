<template>
  <div class="page-container">
    <div class="page-card">
      <div class="page-head">
        <div>
          <h3 class="page-title">操作日志</h3>
          <p class="page-desc">记录谁在什么时候做了什么，排障和审计都用得上</p>
        </div>
        <el-button :icon="Download" @click="handleExport">导出</el-button>
      </div>

      <div class="filter-bar">
        <el-input
          v-model="query.keyword"
          class="filter-item"
          placeholder="操作人 / 行为 / IP"
          :prefix-icon="Search"
          clearable
          @keyup.enter="handleSearch"
        />
        <el-select v-model="query.module" class="filter-item" placeholder="全部模块" clearable>
          <el-option v-for="m in moduleOptions" :key="m" :label="m" :value="m" />
        </el-select>
        <el-select v-model="query.status" class="filter-item" placeholder="全部结果" clearable>
          <el-option label="成功" :value="0" />
          <el-option label="失败" :value="1" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="date-range"
        />

        <div class="filter-actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </div>
      </div>

      <el-table v-loading="loading" :data="tableData" class="page-table" stripe>
        <el-table-column prop="username" label="操作人" min-width="110" />
        <el-table-column prop="action" label="操作行为" min-width="100" />
        <el-table-column prop="module" label="所属模块" min-width="110" />
        <el-table-column label="请求方式" width="100">
          <template #default="{ row }">
            <el-tag :type="methodTag(row.method)" effect="plain" size="small">{{ row.method }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP 地址" min-width="120" />
        <el-table-column prop="location" label="归属地" min-width="110" />
        <el-table-column label="耗时" width="90" align="right">
          <template #default="{ row }">
            <span :class="{ slow: row.cost > 200 }">{{ row.cost }} ms</span>
          </template>
        </el-table-column>
        <el-table-column label="结果" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'" effect="light" size="small">
              {{ row.status === 0 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="操作时间" min-width="170" />
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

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
    </div>

    <el-drawer v-model="detailVisible" title="日志详情" size="420px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="操作人">{{ current?.username }}</el-descriptions-item>
        <el-descriptions-item label="模块">{{ current?.module }}</el-descriptions-item>
        <el-descriptions-item label="行为">{{ current?.action }}</el-descriptions-item>
        <el-descriptions-item label="请求方式">{{ current?.method }}</el-descriptions-item>
        <el-descriptions-item label="IP / 归属地">
          {{ current?.ip }} · {{ current?.location }}
        </el-descriptions-item>
        <el-descriptions-item label="耗时">{{ current?.cost }} ms</el-descriptions-item>
        <el-descriptions-item label="结果">
          {{ current?.status === 0 ? '成功' : '失败' }}
        </el-descriptions-item>
        <el-descriptions-item label="时间">{{ current?.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-drawer>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import { getLogList, type LogRow } from '@/api/system'

defineOptions({ name: 'SystemLog' })

const moduleOptions = ['用户管理', '角色权限', '菜单管理', '部门管理', '字典管理', '登录认证']

const loading = ref(false)
const tableData = ref<LogRow[]>([])
const total = ref(0)
const dateRange = ref<string[] | null>(null)

const query = reactive({
  page: 1,
  size: 10,
  keyword: '',
  module: '',
  status: '' as number | '',
})

async function fetchList() {
  loading.value = true
  try {
    const { data } = await getLogList({
      page: query.page,
      size: query.size,
      keyword: query.keyword,
      module: query.module,
      status: query.status,
      range: dateRange.value?.join(',') ?? '',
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
  query.module = ''
  query.status = ''
  dateRange.value = null
  handleSearch()
}

function methodTag(method: LogRow['method']) {
  if (method === 'GET') return 'info'
  if (method === 'POST') return 'success'
  if (method === 'PUT') return 'warning'
  return 'danger'
}

/* ---------------- 详情 ---------------- */
const detailVisible = ref(false)
const current = ref<LogRow | null>(null)

function openDetail(row: LogRow) {
  current.value = row
  detailVisible.value = true
}

function handleExport() {
  ElMessage.success(`已导出当前筛选结果，共 ${total.value} 条（演示环境不生成真实文件）`)
}

// 日期区间变化后自动查一次，避免用户忘了点查询
watch(dateRange, () => handleSearch())

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.date-range {
  width: 260px;
}

.slow {
  color: #e6a23c;
  font-weight: 600;
}
</style>
