<template>
  <el-container style="height: 100vh; background: var(--paper);">
    <el-aside class="side-aside" width="240px">
      <div class="sidebar-logo">
        <div class="logo-seal">遗</div>
        <div class="logo-text">
          <div class="logo-cn">非遗管理后台</div>
          <div class="logo-en">HERITAGE ADMIN</div>
        </div>
      </div>
      <div class="nav-caption">MANAGEMENT</div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="transparent"
        text-color="#b8afa3"
        active-text-color="#f7f1e7"
        :unique-opened="true"
        class="side-menu"
      >
        <el-menu-item index="/heritage">
          <span class="nav-zh">非遗项目管理</span>
        </el-menu-item>
        <el-menu-item index="/category">
          <span class="nav-zh">分类管理</span>
        </el-menu-item>
      </el-menu>
      <div class="sidebar-footer">© 2026 HERITAGE ADMIN</div>
    </el-aside>
    <el-container>
      <el-header class="header-bar">
        <div class="header-left">
          <span class="header-title">非遗文化数字化展示平台</span>
          <span class="header-en">Intangible Cultural Heritage</span>
        </div>
        <div class="header-right">
          <span class="avatar">管</span>
          <span class="admin-name">管理员</span>
          <el-button type="text" class="logout-btn" @click="logout">退出登录</el-button>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const logout = () => {
  localStorage.clear()
  ElMessage.success('已退出')
  router.push('/login')
}
</script>

<style scoped>
.side-aside {
  background: var(--ink);
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}
.sidebar-logo {
  height: 84px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.logo-seal {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  background: var(--cinnabar);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: var(--serif);
  font-size: 16px;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(178, 58, 46, 0.35);
}
.logo-cn {
  font-family: var(--serif);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #f0e6d8;
}
.logo-en {
  font-family: var(--en);
  font-size: 10px;
  letter-spacing: 1.5px;
  color: var(--gold);
  margin-top: 2px;
}
.nav-caption {
  font-family: var(--en);
  font-size: 11px;
  letter-spacing: 2px;
  color: #6e655b;
  padding: 26px 26px 10px;
}
.side-menu {
  border-right: none;
  flex: 1;
  padding: 0 12px;
}
.side-menu :deep(.el-menu-item) {
  height: 48px;
  line-height: 48px;
  margin-bottom: 6px;
  border-radius: 4px;
  font-size: 14px;
  letter-spacing: 1px;
  transition: background 0.2s;
}
.side-menu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.05) !important;
}
.side-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, rgba(178, 58, 46, 0.26), rgba(178, 58, 46, 0.05)) !important;
  position: relative;
}
.side-menu :deep(.el-menu-item.is-active)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 11px;
  bottom: 11px;
  width: 3px;
  background: var(--cinnabar);
  border-radius: 0 2px 2px 0;
}
.nav-zh {
  font-family: var(--serif);
}
.sidebar-footer {
  flex-shrink: 0;
  padding: 18px 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  font-family: var(--en);
  font-size: 11px;
  letter-spacing: 1px;
  color: #5e564d;
}

.header-bar {
  height: 78px;
  background: #fff;
  border-bottom: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 36px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.03);
}
.header-left {
  display: flex;
  align-items: baseline;
  gap: 16px;
}
.header-title {
  font-family: var(--serif);
  font-size: 19px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 2px;
}
.header-en {
  font-family: var(--en);
  font-size: 14px;
  color: var(--muted);
  letter-spacing: 1px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--paper-2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--serif);
  font-size: 14px;
  color: var(--cinnabar);
  border: 1px solid var(--line);
}
.admin-name {
  font-size: 13px;
  color: var(--ink-3);
}
.logout-btn {
  color: var(--cinnabar);
  font-size: 13px;
  letter-spacing: 1px;
  margin-left: 10px;
}
.logout-btn:hover {
  color: #9a2f24;
}
.main-content {
  background: var(--paper);
  padding: 34px 36px;
  overflow-y: auto;
}
</style>
