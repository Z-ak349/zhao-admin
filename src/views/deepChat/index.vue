<template>
  <div class="chat-page">
    <el-card class="chat-card" shadow="never">
      <div class="chat-head">
        <div class="head-left">
          <span class="dot" />
          <h3>智能聊天</h3>
        </div>
        <el-tag effect="light" round>开发中</el-tag>
      </div>

      <div class="chat-empty">
        <img :src="emptyImg" class="empty-img" alt="暂无对话" />
        <p class="empty-title">还没有接入对话能力</p>
        <p class="empty-desc">
          本页预留为 AI 对话入口。安装 <code>deep-chat</code> 组件库后即可在此渲染聊天窗口，
          也可以先接入自己的流式接口做一次 SSE 练习。
        </p>
      </div>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import emptyImg from '@/assets/images/empty.png'

defineOptions({ name: 'DeepChat' })
</script>

<style lang="scss" scoped>
.chat-page {
  padding: 16px;
  height: 100%;
  box-sizing: border-box;
  background: #f5f7fa;
}

.chat-card {
  height: 100%;
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);

  :deep(.el-card__body) {
    display: flex;
    flex-direction: column;
    height: 100%;
    box-sizing: border-box;
    padding: 0;
  }
}

.chat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.head-left {
  display: flex;
  align-items: center;
  gap: 8px;

  h3 {
    font-size: 15px;
    font-weight: 600;
    color: #1f2937;
  }
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #42b983;
}

.chat-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
}

.empty-img {
  width: 160px;
  opacity: 0.85;
  margin-bottom: 4px;
}

.empty-title {
  font-size: 15px;
  color: #1f2937;
  font-weight: 500;
}

.empty-desc {
  max-width: 460px;
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.7;
  color: #909399;

  code {
    padding: 1px 6px;
    border-radius: 4px;
    background: #e8f5ef;
    color: #2f8f64;
  }
}
</style>
