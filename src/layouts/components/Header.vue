<template>
  <header class="layout-header">
    <!-- 左侧：折叠按钮 + 面包屑 -->
    <div class="header-left">
      <button class="icon-btn" type="button" @click="app.toggleCollapse()">
        <el-icon :size="18">
          <Fold v-if="!app.collapsed" />
          <Expand v-else />
        </el-icon>
      </button>

      <el-breadcrumb separator="/">
        <el-breadcrumb-item>
          <span class="crumb-home">
            <el-icon><HomeFilled /></el-icon>
            首页
          </span>
        </el-breadcrumb-item>
        <el-breadcrumb-item v-for="(title, index) in pageTitles" :key="index">
          {{ title }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 右侧：搜索 + 通知 + 用户 -->
    <div class="header-right">
      <el-input
        v-model="keyword"
        class="header-search"
        placeholder="搜索内容..."
        :prefix-icon="Search"
        clearable
      />

      <el-badge :value="12" :max="99" class="notice-badge">
        <button class="icon-btn" type="button">
          <el-icon :size="18"><Bell /></el-icon>
        </button>
      </el-badge>

      <el-dropdown trigger="click" @command="handleCommand">
        <span class="user-info">
          <el-avatar :size="30" :src="user.avatar || defaultAvatar" />
          <span class="user-name">{{ user.name || 'Admin' }}</span>
          <el-icon :size="12"><CaretBottom /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Fold, Expand, Search, Bell, CaretBottom, HomeFilled } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { resetRouter } from '@/router'
import defaultAvatar from '@/assets/images/avatar-default.png'

const route = useRoute()
const router = useRouter()
const app = useAppStore()
const user = useUserStore()

const keyword = ref('')

/** 面包屑：跳过没有 title 的外壳路由，只取业务页面层级 */
const pageTitles = computed(() =>
  route.matched
    .filter((item) => item.meta?.title)
    .map((item) => item.meta!.title as string),
)

async function handleCommand(command: string) {
  if (command !== 'logout') return

  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return
  }

  await user.logout()
  resetRouter()
  app.resetTags()
  router.push('/login')
}
</script>

<style lang="scss" scoped>
.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 16px;
  flex-shrink: 0;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  position: relative;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.crumb-home {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

// 面包屑不换行，窄屏时省略
:deep(.el-breadcrumb) {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.el-breadcrumb__inner) {
  font-weight: 400;
  color: #606266;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #606266;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: #f2f3f5;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-search {
  width: 200px;

  :deep(.el-input__wrapper) {
    height: 32px;
    border-radius: 16px;
    background: #f2f3f5;
    box-shadow: none;

    &.is-focus {
      box-shadow: 0 0 0 1px #42b983 inset;
      background: #fff;
    }
  }

  :deep(.el-input__inner) {
    font-size: 13px;
  }
}

.notice-badge {
  line-height: 1;

  :deep(.el-badge__content) {
    background: #ff4d4f;
    border: none;
  }
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  outline: none;
}

.user-name {
  font-size: 14px;
  color: #303133;
}

@media (max-width: 900px) {
  .header-search {
    display: none;
  }
}
</style>
