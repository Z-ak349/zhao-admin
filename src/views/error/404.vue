<template>
  <div class="not-found">
    <img :src="emptyImg" class="nf-img" alt="404" />
    <p class="nf-title">404</p>
    <p class="nf-desc">抱歉，你访问的页面不存在或已被移除</p>
    <el-button type="primary" @click="router.push('/')">返回首页</el-button>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import emptyImg from '@/assets/images/empty.png'

defineOptions({ name: 'NotFound' })

const router = useRouter()
</script>

<style lang="scss" scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 80px 16px;
  background: #f5f7fa;
  height: 100%;
}

.nf-img {
  width: 180px;
  opacity: 0.9;
}

.nf-title {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
}

.nf-desc {
  font-size: 14px;
  color: #909399;
  margin-bottom: 12px;
}
</style>
