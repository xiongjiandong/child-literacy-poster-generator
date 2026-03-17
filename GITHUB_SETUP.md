# GitHub仓库设置指南

## 步骤1：在GitHub上创建新仓库

1. **登录GitHub**：访问 [https://github.com](https://github.com) 并登录您的账户

2. **创建新仓库**：
   - 点击右上角的"+"图标，选择"New repository"
   - 填写仓库信息：
     - **Repository name**: `child-literacy-poster-generator`（建议）
     - **Description**: 儿童识字小报生成器 - AI驱动的儿童识字学习工具
     - **Visibility**: 选择"Public"（公开）或"Private"（私有）
     - **Initialize this repository with**: 保持所有选项**不勾选**（不要添加README、.gitignore或license）

3. **创建仓库**：点击"Create repository"按钮

## 步骤2：获取远程仓库URL

创建成功后，GitHub会显示类似这样的命令：

```
git remote add origin https://github.com/<your-username>/child-literacy-poster-generator.git
```

请复制这个URL，您将需要它。

## 步骤3：将本地代码推送到GitHub

在项目目录中执行以下命令：

```bash
# 1. 添加远程仓库（将<your-username>替换为您的GitHub用户名）
git remote add origin https://github.com/<your-username>/child-literacy-poster-generator.git

# 2. 重命名主分支为main（GitHub默认使用main）
git branch -M main

# 3. 推送到GitHub
git push -u origin main
```

## 步骤4：验证推送成功

1. 刷新GitHub仓库页面
2. 您应该能看到所有项目文件
3. 确保**没有包含敏感文件**：
   - ✅ `backend/.env.example` - 安全的示例文件
   - ❌ `backend/.env` - 包含真实API密钥，**不应该出现**

## 安全注意事项

### 保护API密钥
您的真实API密钥保存在 `backend/.env` 文件中，该文件已被`.gitignore`排除。请确保：
1. **永远不要**将`backend/.env`提交到Git
2. 使用`backend/.env.example`作为模板创建您的配置
3. 如果意外提交了敏感文件，立即撤销并轮换API密钥

### 检查已提交的文件
运行以下命令检查哪些文件将被推送到GitHub：

```bash
git ls-files
```

确保列表中**不包含**：
- `backend/.env`
- `.claude/` 目录
- 任何日志文件（`*.log`）
- 任何临时文件

## 故障排除

### 问题1：远程仓库已存在
如果您之前已经添加了远程仓库，先移除再添加：
```bash
git remote remove origin
git remote add origin https://github.com/<your-username>/child-literacy-poster-generator.git
```

### 问题2：认证失败
Git可能需要您的GitHub凭据：
1. 使用HTTPS+个人访问令牌（推荐）
2. 或设置SSH密钥

### 问题3：分支名称冲突
如果遇到分支名称问题：
```bash
# 查看当前分支
git branch

# 如果需要，创建并切换到main分支
git checkout -b main
git branch -D master  # 删除旧的master分支（如果存在）
```

## 仓库设置建议

### 添加仓库描述
在GitHub仓库设置中添加详细描述：
```
儿童识字小报生成器 - 基于AI的儿童识字学习工具

功能特性：
- 🎨 智能词汇联想和提示词生成
- ✨ 集成Nano Banana Pro AI API
- 📱 响应式设计和友好用户界面
- 🔒 API密钥安全保护和错误处理
- 🎯 演示模式支持

技术栈：HTML/CSS/JavaScript + Node.js/Express
```

### 添加主题标签
在仓库设置中添加相关主题标签：
- `ai`
- `education`
- `children`
- `chinese-language`
- `learning-tools`

### 设置开源许可证（可选）
如果需要开源，可以添加MIT或Apache 2.0许可证。

## 后续步骤

1. **配置GitHub Pages**（可选）：将前端部署为静态网站
2. **设置CI/CD**：自动化测试和部署
3. **添加问题模板**：方便用户报告问题
4. **编写贡献指南**：欢迎其他开发者贡献代码

## 需要帮助？

如果您在推送过程中遇到问题，请：
1. 检查错误信息
2. 确保GitHub用户名和仓库名称正确
3. 确认有权限推送到该仓库
4. 检查网络连接