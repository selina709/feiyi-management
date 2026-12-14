<template>
  <div class="login-container">
    <!-- 左侧：新中式叙事面板 -->
    <div class="art-panel">
      <div class="art-top">
        <div class="seal">遗</div>
        <div>
          <div class="art-brand">非遗文化管理系统</div>
          <div class="art-brand-en">INTANGIBLE CULTURAL HERITAGE</div>
        </div>
      </div>
      <div class="art-side-note">薪火相传 · 见人见物见生活</div>

      <div class="art-center">
        <div class="art-eyebrow">Heritage Administration</div>
        <div class="art-title">让千年技艺<br />被<em>看见</em></div>
        <div class="art-en">Intangible Cultural Heritage</div>
        <div class="art-desc">一器一物，皆是时间的回响。<br />守护传承，让文化在当代继续生长。</div>
      </div>

      <div class="art-bottom">
        <svg class="art-pattern" viewBox="0 0 600 80" preserveAspectRatio="none">
          <path d="M0 80 L0 54 Q45 28 88 51 Q135 18 188 47 Q245 8 305 44 Q370 4 430 41 Q492 14 548 47 Q580 30 600 48 L600 80 Z" fill="rgba(198,166,100,.20)" />
          <path d="M0 80 L0 67 Q62 46 116 63 Q178 38 240 61 Q310 35 372 59 Q442 40 502 63 Q556 46 600 65 L600 80 Z" fill="rgba(198,166,100,.10)" />
        </svg>
        <div class="art-footer">
          <span>非遗数字化管理 · 文化传承平台</span>
          <span>EST. 2026 <i class="gold-dot"></i> VERSION 1.0</span>
        </div>
      </div>
    </div>

    <!-- 右侧：登录表单 -->
    <div class="form-panel">
      <div class="login-box">
        <div class="card-mark"></div>
        <div class="login-header">
          <h2>账号登录</h2>
          <p>Sign in to continue</p>
        </div>
        <el-form :model="form" label-width="80px" class="login-form">
          <el-form-item label="用户名">
            <el-input v-model="form.username" placeholder="请输入用户名" size="large" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="form.password" type="password" placeholder="请输入密码" size="large" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="large" @click="handleLogin" class="login-btn">登 录</el-button>
          </el-form-item>
        </el-form>
        <p class="tip-text">默认账号：admin / 123456</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import request from '../utils/request'
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ username: 'admin', password: '123456' })

const handleLogin = async () => {
  const res = await request.post('/admin/login', form.value)
  localStorage.setItem('token', res.data.token)
  localStorage.setItem('username', res.data.username)
  ElMessage.success('登录成功')
  router.push('/')
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  background: var(--paper);
  overflow: hidden;
}

/* ---------- 左侧叙事面板 ---------- */
.art-panel {
  position: relative;
  flex: 0 0 46%;
  background: var(--ink);
  color: #f3ede2;
  padding: 52px 56px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}
.art-panel::before {
  content: '遗';
  position: absolute;
  right: -50px;
  top: 48%;
  transform: translateY(-50%) rotate(-8deg);
  font-family: var(--serif);
  font-size: 520px;
  font-weight: 900;
  line-height: 1;
  color: rgba(198, 166, 100, 0.055);
  pointer-events: none;
  user-select: none;
}
.art-panel::after {
  content: '';
  position: absolute;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  border: 1px solid rgba(198, 166, 100, 0.16);
  right: -120px;
  top: 48%;
  transform: translateY(-50%);
  box-shadow: 0 0 0 60px rgba(198, 166, 100, 0.03), 0 0 0 120px rgba(198, 166, 100, 0.02);
  pointer-events: none;
}
.art-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 14px;
}
.seal {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  background: var(--cinnabar);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: var(--serif);
  font-size: 21px;
  font-weight: 700;
  box-shadow: 0 4px 18px rgba(178, 58, 46, 0.4);
}
.art-brand {
  font-family: var(--serif);
  font-size: 15px;
  letter-spacing: 3px;
}
.art-brand-en {
  font-family: var(--en);
  font-size: 12px;
  letter-spacing: 2px;
  color: var(--gold);
  margin-top: 3px;
}
.art-side-note {
  position: absolute;
  right: 54px;
  top: 52px;
  z-index: 2;
  writing-mode: vertical-rl;
  font-family: var(--serif);
  font-size: 12px;
  letter-spacing: 6px;
  color: #6e655b;
}
.art-center {
  position: relative;
  z-index: 2;
  max-width: 440px;
}
.art-eyebrow {
  font-family: var(--en);
  font-size: 14px;
  letter-spacing: 5px;
  color: var(--gold);
  text-transform: uppercase;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.art-eyebrow::before {
  content: '';
  width: 36px;
  height: 1px;
  background: var(--gold);
}
.art-title {
  font-family: var(--serif);
  font-size: 52px;
  font-weight: 700;
  line-height: 1.32;
  letter-spacing: 5px;
  margin-bottom: 20px;
  color: #faf6ee;
}
.art-title em {
  font-style: normal;
  color: var(--gold);
}
.art-en {
  font-family: var(--en);
  font-size: 20px;
  letter-spacing: 2.5px;
  color: #bdb2a1;
  margin-bottom: 32px;
}
.art-desc {
  font-family: var(--serif);
  font-size: 15px;
  line-height: 2.1;
  color: #9c9284;
  letter-spacing: 2px;
  border-left: 2px solid var(--cinnabar);
  padding-left: 18px;
}
.art-bottom {
  position: relative;
  z-index: 2;
}
.art-pattern {
  width: 100%;
  height: 72px;
}
.art-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #6e655b;
  letter-spacing: 2px;
  margin-top: 10px;
}
.gold-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--gold);
  display: inline-block;
  margin: 0 8px;
}

/* ---------- 右侧表单 ---------- */
.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  position: relative;
}
.form-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at 1px 1px, rgba(33, 29, 25, 0.05) 1px, transparent 0);
  background-size: 26px 26px;
  pointer-events: none;
}
.login-box {
  width: 440px;
  max-width: 100%;
  padding: 52px 44px 42px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 24px 60px rgba(33, 29, 25, 0.12), 0 4px 16px rgba(33, 29, 25, 0.06);
  border: 1px solid rgba(33, 29, 25, 0.05);
  position: relative;
  z-index: 2;
}
.card-mark {
  width: 38px;
  height: 3px;
  background: var(--cinnabar);
  margin-bottom: 26px;
}
.login-header {
  margin-bottom: 34px;
}
.login-header h2 {
  color: var(--ink);
  font-family: var(--serif);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 7px;
  margin: 0 0 8px 0;
}
.login-header p {
  color: var(--muted);
  font-family: var(--en);
  font-size: 14px;
  letter-spacing: 4px;
  margin: 0;
  text-transform: uppercase;
}
.login-form {
  margin-bottom: 16px;
}
.login-form :deep(.el-form-item__label) {
  font-size: 13px;
  letter-spacing: 1px;
}
.login-form :deep(.el-form-item) {
  margin-bottom: 26px;
}
.login-btn {
  width: 100%;
  height: 50px;
  border: none;
  letter-spacing: 9px;
  font-family: var(--serif);
  font-size: 16px;
  font-weight: 600;
  border-radius: 4px;
  transition: transform 0.25s, box-shadow 0.25s;
}
.login-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 26px rgba(178, 58, 46, 0.3);
}
.tip-text {
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  letter-spacing: 1px;
  margin: 8px 0 0;
}

@media (max-width: 1000px) {
  .art-panel { display: none; }
  .form-panel { padding: 32px; }
}
</style>
