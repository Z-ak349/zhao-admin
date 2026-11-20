<template>
  <div class="tags-view">
    <el-scrollbar>
      <div class="tags-wrap">
        <span
          v-for="tag in app.tags"
          :key="tag.path"
          class="tag-item"
          :class="{ active: tag.path === route.path }"
          @click="goTo(tag.path)"
        >
          <span class="tag-dot"></span>
          {{ tag.title }}
          <el-icon
            v-if="!tag.affix"
            class="tag-close"
            @click.stop="close(tag.path)"
          >
            <Close />
          </el-icon>
        </span>
      </div>
    </el-scrollbar>
  </div>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router'
import { Close } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const app = useAppStore()

function goTo(path: string) {
  if (path !== route.path) router.push(path)
}

/** 关闭标签：关掉当前页时回退到最后一个标签 */
function close(path: string) {
  app.removeTag(path)
  if (path === route.path) {
    const last = app.tags[app.tags.length - 1]
    router.push(last ? last.path : '/')
  }
}
</script>

<style lang="scss" scoped>
.tags-view {
  height: 40px;
  flex-shrink: 0;
  padding: 7px 16px 0;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
}

.tags-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  font-size: 12px;
  color: #606266;
  background: #f4f6f8;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: #42b983;
    border-color: #b7e8d4;
  }

  &.active {
    color: #fff;
    background: #42b983;
    border-color: #42b983;

    .tag-dot {
      background: #fff;
    }

    .tag-close:hover {
      background: rgba(255, 255, 255, 0.25);
    }
  }
}

.tag-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #42b983;
}

.tag-close {
  font-size: 10px;
  padding: 2px;
  border-radius: 50%;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(0, 0, 0, 0.12);
  }
}
</style>
