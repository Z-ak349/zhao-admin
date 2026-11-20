<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

defineOptions({ name: 'Login' })

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)

const loginForm = reactive({
  username: 'admin',
  password: '123456',
})

const loginRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
}

async function submitForm() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.login({ ...loginForm })
    ElMessage.success('登录成功')
    const redirect = (route.query.redirect as string) || '/'
    router.replace(redirect)
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <!-- 左侧品牌区 -->
    <section class="brand-panel">
      <div class="brand-inner">
        <h1 class="brand-title">Zhao-admin</h1>
        <p class="brand-subtitle">中后台管理系统</p>
      </div>
    </section>

    <!-- 右侧登录区 -->
    <section class="form-panel">
      <div class="login-card">
        <div class="card-head">
          <h2 class="card-title">欢迎登录</h2>
          <p class="card-desc">登录您的账号，开启全新管理体验</p>
        </div>

        <el-form
          ref="formRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          hide-required-asterisk
          @keyup.enter="submitForm"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              autocomplete="off"
              :prefix-icon="User"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              show-password
              :prefix-icon="Lock"
            />
          </el-form-item>

          <el-button class="login-btn" type="primary" :loading="loading" @click="submitForm">
            登 录
          </el-button>

          <p class="forgot">忘记密码？</p>
        </el-form>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.login-page {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #fff;
}

/* 左侧品牌区：绿色渐变背景图 */
.brand-panel {
  position: relative;
  flex: 0 0 55%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: url('@/assets/images/login-bg.png') center / cover no-repeat;
}

.brand-inner {
  position: relative;
  z-index: 1;
  text-align: left;
  color: #fff;
  padding: 0 24px;
}

.brand-title {
  font-family: Georgia, 'Times New Roman', 'Songti SC', serif;
  font-size: clamp(38px, 4.4vw, 68px);
  font-weight: 700;
  letter-spacing: 2px;
  line-height: 1.1;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
}

.brand-subtitle {
  margin-top: 20px;
  font-size: clamp(14px, 1.3vw, 20px);
  letter-spacing: 6px;
  opacity: 0.88;
}

/* 右侧表单区 */
.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: #fff;
}

.login-card {
  width: 100%;
  max-width: 380px;
  padding: 40px 36px 28px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 32px rgba(31, 45, 61, 0.1);
}

.card-head {
  text-align: center;
  margin-bottom: 28px;
}

.card-title {
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
  letter-spacing: 1px;
}

.card-desc {
  margin-top: 10px;
  font-size: 13px;
  color: #909399;
}

.login-form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-input__wrapper) {
    height: 44px;
    border-radius: 6px;
    box-shadow: 0 0 0 1px #dcdfe6 inset;
    padding: 0 12px;

    &:hover {
      box-shadow: 0 0 0 1px #c0c4cc inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px #42b983 inset;
    }
  }

  :deep(.el-input__inner) {
    font-size: 14px;
  }
}

.login-btn {
  width: 100%;
  height: 44px;
  margin-top: 6px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 4px;
  color: #fff;
  background: #42b983;
  border: none;
  border-radius: 6px;

  &:hover,
  &:focus {
    background: #36a372;
  }

  &:active {
    background: #2f8f64;
  }
}

.forgot {
  margin-top: 14px;
  text-align: center;
  font-size: 13px;
  color: #909399;
  cursor: pointer;

  &:hover {
    color: #42b983;
  }
}

/* 窄屏：隐藏左侧品牌区，卡片居中 */
@media (max-width: 1024px) {
  .brand-panel {
    display: none;
  }

  .form-panel {
    padding: 20px;
  }
}
</style>
