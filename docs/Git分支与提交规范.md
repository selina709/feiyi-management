# Git 分支与提交规范

本文档约定本项目的分支模型与提交信息格式，对应考核要求"建立 Git 仓库，约定分支规范（main / develop / feature-xxx）与提交信息格式"。

## 一、分支模型

| 分支 | 作用 | 是否可删 | 说明 |
|------|------|----------|------|
| `main` | 稳定主线，随时可运行、可演示 | 否（保护分支） | 只接收来自 `develop` 的合并，不直接提交功能代码 |
| `develop` | 开发主线，汇集所有已完成功能 | 否 | 日常开发基于它切出 feature 分支 |
| `feature-xxx` | 功能分支，一个功能一条分支 | 是（合并后删除） | 命名格式 `feature-功能名`，如 `feature-heritage-list` |
| `fix-xxx` | 修复分支，用于线上问题修复 | 是（合并后删除） | 命名格式 `fix-问题描述`，如 `fix-category-filter` |

### 分支流转

```
main ────●──────────────●────────────●── (稳定版，可演示)
          \            /            /
           ●──●──●─────●            │
        develop (开发主线)           │
              \                    /
               ●──●  feature-xxx ──●  (功能完成后合并回 develop，再合并回 main)
```

**操作顺序**：

```bash
# 1. 从 develop 切功能分支
git checkout develop
git checkout -b feature-heritage-list

# 2. 在功能分支上开发并提交
git add .
git commit -m "feat: 新增非遗列表接口"

# 3. 功能完成，切回 develop 合并
git checkout develop
git merge --no-ff feature-heritage-list

# 4. 删除已合并的功能分支
git branch -d feature-heritage-list

# 5. develop 稳定后合并回 main
git checkout main
git merge --no-ff develop
```

## 二、提交信息格式

采用 Conventional Commits 规范：

```
<类型>: <简短描述>
```

**类型取值**：

| 类型 | 含义 | 示例 |
|------|------|------|
| `feat` | 新增功能 | `feat: 新增非遗列表接口` |
| `fix` | 修复问题 | `fix: 修复真机分类筛选失效` |
| `docs` | 文档变更 | `docs: 补充需求与设计说明书` |
| `style` | 样式/格式调整 | `style: 统一新中式视觉主题` |
| `refactor` | 重构（不改功能） | `refactor: 抽取请求封装模块` |
| `perf` | 性能优化 | `perf: 首页分类改为本地缓存筛选` |
| `test` | 测试相关 | `test: 补充接口自测用例` |
| `chore` | 构建/配置/依赖 | `chore: 初始化项目仓库` |

**硬性要求**：

- 类型后用英文冒号 `:` + 一个空格
- 描述用中文，动词开头，不超过 50 字
- 一次提交只做一件事，不混合多个无关改动

## 三、本仓库约定

- 仓库根目录：`vue-work/`（后端、PC 端、移动端、文档统一在一个仓库）
- 保护分支：`main` 不允许直接 push，所有改动走 `develop` → `main`
- 提交前自查：不提交 `node_modules/`、`dist/`、`.env`（含数据库密码）、Office 临时文件
- 数据库密码通过环境变量 `DB_PASSWORD` 配置，见 `final-server/.env.example`

## 四、远程仓库地址（GitHub）

> 【待填仓库地址】推送成功后，把最终地址写在这里，并填进实验报告的"Git 仓库地址"一栏。

推送步骤：

```bash
# 1. 在 github.com 网页端新建仓库（New repository）
#    - Repository name：如 heritage-management
#    - 不要勾选 README / .gitignore / LICENSE，保持完全空仓库
#    - 复制仓库 HTTPS 地址，形如 https://github.com/用户名/仓库名.git

# 2. 本地关联远程（在 D:/vue-work 目录下执行）
git remote add origin https://github.com/你的用户名/仓库名.git

# 3. 推送 main 和 develop 两个分支
git push -u origin main
git push origin develop

# 4. 验证
git remote -v
git branch -r
```

若 push 时提示登录，GitHub 已不支持账号密码，需用 Personal Access Token（个人访问令牌）：
GitHub → Settings → Developer settings → Personal access tokens → 生成 token（勾选 repo 权限），
在提示输入密码时粘贴 token 即可（token 全程复制，不要截图外传）。


## 五、本仓库提交历史示例

本仓库按上述规范维护，历史中可见以下流程：

- `main` 分支：初始骨架提交（chore）
- `develop` 分支：从 main 切出，承载各模块功能提交（feat / docs）
- `feature-xxx` 分支：从 develop 切出开发单一功能，完成后合并回 develop 并删除
- 最终由 develop 合并回 main，形成可演示的稳定版

查看分支图：`git log --graph --oneline --all`
