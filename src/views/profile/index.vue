<template>
  <div class="page-container">
    <div class="profile-layout">
      <!-- 左侧个人信息卡 -->
      <div class="page-card info-card">
        <el-avatar :size="88" :src="user.avatar || defaultAvatar" class="avatar" />
        <h3 class="name">{{ user.name || 'Admin' }}</h3>
        <p class="role">{{ roleText }}</p>

        <el-divider />

        <ul class="info-list">
          <li>
            <span class="label">所在部门</span>
            <span>技术中心 / 前端组</span>
          </li>
          <li>
            <span class="label">手机号</span>
            <span>138****0001</span>
          </li>
          <li>
            <span class="label">邮箱</span>
            <span>admin@zhao.com</span>
          </li>
          <li>
            <span class="label">加入时间</span>
            <span>2026-01-01</span>
          </li>
        </ul>
      </div>

      <!-- 右侧设置区 -->
      <div class="page-card form-card">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本资料" name="basic">
            <el-form ref="basicRef" :model="basicForm" :rules="basicRules" label-width="90px" class="settings-form">
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="basicForm.nickname" placeholder="展示在顶栏的名字" />
              </el-form-item>
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="basicForm.phone" placeholder="11 位手机号" maxlength="11" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="basicForm.email" placeholder="用于接收系统通知" />
              </el-form-item>
              <el-form-item label="所在地">
                <el-input v-model="basicForm.city" placeholder="如：广东佛山" />
              </el-form-item>
              <el-form-item label="个人简介">
                <el-input
                  v-model="basicForm.intro"
                  type="textarea"
                  :rows="3"
                  placeholder="一句话介绍自己"
                  maxlength="120"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="saving" @click="saveBasic">保存修改</el-button>
                <el-button @click="resetBasic">重置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="修改密码" name="password">
            <el-form ref="pwdRef" :model="pwdForm" :rules="pwdRules" label-width="110px" class="settings-form">
              <el-form-item label="当前密码" prop="oldPassword">
                <el-input v-model="pwdForm.oldPassword" type="password" show-password placeholder="请输入当前密码" />
              </el-form-item>
              <el-form-item label="新密码" prop="newPassword">
                <el-input v-model="pwdForm.newPassword" type="password" show-password placeholder="至少 6 位" />
              </el-form-item>
              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input v-model="pwdForm.confirmPassword" type="password" show-password placeholder="再输入一次" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="savePassword">确认修改</el-button>
              </el-form-item>
            </el-form>
            <el-alert
              class="pwd-tip"
              type="info"
              :closable="false"
              title="演示环境不会真的改后端密码；真实项目这里应调用修改密码接口，并让 token 失效后重新登录。"
            />
          </el-tab-pane>

          <el-tab-pane label="登录记录" name="login">
            <el-table :data="loginRecords" class="login-table">
              <el-table-column prop="time" label="登录时间" min-width="170" />
              <el-table-column prop="ip" label="IP" min-width="130" />
              <el-table-column prop="device" label="设备" min-width="180" />
              <el-table-column prop="location" label="地点" min-width="110" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'
import defaultAvatar from '@/assets/images/avatar-default.png'

defineOptions({ name: 'Profile' })

const user = useUserStore()
const activeTab = ref('basic')
const saving = ref(false)

const roleText = computed(() => (user.roles.includes('admin') ? '超级管理员' : '普通用户'))

/* ---------------- 基本资料 ---------------- */
const basicRef = ref<FormInstance>()
const basicForm = reactive({
  nickname: user.name || 'Admin',
  phone: '13800000001',
  email: 'admin@zhao.com',
  city: '广东佛山',
  intro: '4 年前端，正在把这个中后台练手项目做成作品集。',
})

const basicRules: FormRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
  email: [{ type: 'email', message: '邮箱格式不正确', trigger: 'blur' }],
}

async function saveBasic() {
  if (!basicRef.value) return
  const valid = await basicRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  setTimeout(() => {
    // 同步到 user store，顶栏名字会跟着变
    user.name = basicForm.nickname
    saving.value = false
    ElMessage.success('资料已保存')
  }, 600)
}

function resetBasic() {
  basicForm.nickname = user.name || 'Admin'
  basicForm.phone = '13800000001'
  basicForm.email = 'admin@zhao.com'
  basicForm.city = '广东佛山'
  basicForm.intro = '4 年前端，正在把这个中后台练手项目做成作品集。'
}

/* ---------------- 修改密码 ---------------- */
const pwdRef = ref<FormInstance>()
const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const pwdRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== pwdForm.newPassword) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
}

async function savePassword() {
  if (!pwdRef.value) return
  const valid = await pwdRef.value.validate().catch(() => false)
  if (!valid) return

  ElMessage.success('密码修改成功（演示）')
  pwdRef.value.resetFields()
}

/* ---------------- 登录记录 ---------------- */
const loginRecords = [
  { time: '2026-11-20 09:12:00', ip: '192.168.1.23', device: 'Chrome 120 / Windows 11', location: '广东佛山' },
  { time: '2026-11-19 18:40:00', ip: '192.168.1.23', device: 'Chrome 120 / Windows 11', location: '广东佛山' },
  { time: '2026-11-18 08:55:00', ip: '10.0.12.8', device: 'Safari 17 / iPhone', location: '广东广州' },
  { time: '2026-11-16 20:30:00', ip: '192.168.1.23', device: 'Chrome 120 / Windows 11', location: '广东佛山' },
]
</script>

<style lang="scss" scoped>
.profile-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.info-card {
  width: 300px;
  flex: 0 0 300px;
  text-align: center;
  padding-top: 28px;
}

.avatar {
  border: 3px solid #e8f5ef;
  background: #f2f9f6;
}

.name {
  margin-top: 14px;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.role {
  margin-top: 6px;
  font-size: 12px;
  color: #42b983;
}

.info-list {
  text-align: left;
  padding: 0 6px;
  font-size: 13px;

  li {
    display: flex;
    justify-content: space-between;
    padding: 11px 0;
    border-bottom: 1px dashed #f0f2f5;
    color: #303133;

    &:last-child {
      border-bottom: none;
    }
  }

  .label {
    color: #909399;
  }
}

.form-card {
  flex: 1;
  min-width: 0;
  padding-top: 8px;
}

.settings-form {
  max-width: 520px;
  padding-top: 12px;
}

.pwd-tip {
  max-width: 520px;
  margin-top: 8px;
}
</style>
