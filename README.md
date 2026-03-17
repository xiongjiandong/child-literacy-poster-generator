# 儿童识字小报生成器

基于AI的儿童识字小报生成器，使用Nano Banana Pro AI模型生成适合5-9岁儿童的识字小报图片。

## 功能特性

- 🎨 **智能词汇联想**：根据主题自动联想相关词汇（汉字+拼音）
- ✨ **提示词自动生成**：基于[ai-docs/prompt.md](ai-docs/prompt.md)模板生成AI绘图提示词
- 🖼️ **AI图片生成**：集成Nano Banana Pro API生成高质量识字小报
- 📱 **响应式设计**：适配桌面和移动设备
- 🔒 **API密钥安全**：后端代理保护API密钥安全
- 📋 **结果预览和下载**：生成结果实时预览和下载

## 项目结构

```
f:\claudeanli\shizibao\
├── index.html                    # 主页面
├── style.css                     # 样式文件
├── script.js                     # 前端JavaScript逻辑
├── vocabulary/                   # 词汇数据库
│   └── vocabulary.json           # 词汇数据（JSON格式）
├── assets/                       # 静态资源
├── backend/                      # 后端代理服务
│   ├── server.js                 # 后端主服务器
│   ├── package.json              # Node.js依赖
│   ├── .env.example              # 环境变量示例
│   └── README.md                 # 后端说明文档
└── ai-docs/                      # AI相关文档
    ├── prompt.md                 # 提示词生成模板
    └── api-nano-banana-pro.md    # Nano Banana Pro API文档
```

## 快速开始

### 1. 前端运行

前端是纯HTML/CSS/JS应用，可以直接在浏览器中打开：

```bash
# 在浏览器中打开index.html
# 或使用本地服务器（推荐）
python -m http.server 5500
# 然后访问 http://localhost:5500
```

### 2. 后端服务设置

后端需要Node.js环境：

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑.env文件，设置NANO_BANANA_API_KEY

# 启动开发服务器
npm run dev
# 服务器运行在 http://localhost:3001
```

### 3. 获取API密钥

1. 访问 [https://kie.ai/api-key](https://kie.ai/api-key)
2. 注册/登录账号
3. 获取API密钥
4. 复制密钥到后端`.env`文件

## 使用说明

### 1. 输入主题和标题
- 输入主题/场景（如：超市、医院、公园）
- 输入小报标题（如：《走进超市》《快乐医院》）
- 或点击主题标签快速选择

### 2. 查看联想词汇
- 系统自动显示相关词汇
- 词汇分为三类：核心角色与设施、常见物品/工具、环境与装饰
- 每项词汇包含汉字和拼音

### 3. 生成提示词
- 自动生成符合AI绘图模型的提示词
- 可以复制提示词或预览/隐藏

### 4. 生成小报图片
- 点击"生成小报"按钮
- 系统调用AI API生成图片
- 实时显示生成进度和状态

### 5. 查看和下载结果
- 预览生成的识字小报图片
- 下载图片到本地
- 支持重新生成

## 开发指南

### 扩展词汇库

编辑 `vocabulary/vocabulary.json` 文件添加新主题：

```json
"新主题": {
  "核心角色与设施": [
    {"汉字": "示例", "拼音": "shì lì"}
  ],
  "常见物品工具": [
    {"汉字": "物品", "拼音": "wù pǐn"}
  ],
  "环境与装饰": [
    {"汉字": "环境", "拼音": "huán jìng"}
  ]
}
```

### 修改界面样式

编辑 `style.css` 文件自定义界面：

- 主题颜色：修改 `:root` 中的CSS变量
- 布局调整：修改各区域的CSS类
- 响应式设计：调整媒体查询断点

### 配置API参数

修改 `script.js` 中的 `API_CONFIG`：

```javascript
const API_CONFIG = {
    BASE_URL: 'http://localhost:3001', // 后端API地址
    GENERATION_PARAMS: {
        aspect_ratio: "3:4",  // 图片比例
        resolution: "1K",     // 分辨率
        output_format: "png"  // 输出格式
    }
};
```

## 技术架构

### 前端技术
- **HTML5**：语义化标记
- **CSS3**：Flexbox/Grid布局，CSS变量
- **JavaScript (ES6+)**：模块化代码，Fetch API
- **Font Awesome**：图标库
- **Google Fonts**：中文字体

### 后端技术
- **Node.js**：JavaScript运行时
- **Express.js**：Web框架
- **CORS**：跨域资源共享
- **dotenv**：环境变量管理

### AI集成
- **Nano Banana Pro API**：AI图片生成
- **自定义提示词模板**：基于Markdown格式
- **异步任务处理**：轮询机制，进度反馈

## 部署指南

### 生产环境部署

#### 前端部署
1. 将前端文件上传到Web服务器（如Nginx、Apache）
2. 配置HTTPS证书
3. 更新 `script.js` 中的 `API_CONFIG.BASE_URL`

#### 后端部署
1. 安装Node.js生产环境
2. 配置生产环境变量
3. 使用PM2进程管理：
```bash
npm install -g pm2
pm2 start server.js --name "literacy-poster-backend"
pm2 save
pm2 startup
```

#### Docker部署
```bash
# 构建镜像
docker build -t literacy-poster-backend ./backend

# 运行容器
docker run -d -p 3001:3001 \
  -e NANO_BANANA_API_KEY=your_key \
  --name literacy-poster-backend \
  literacy-poster-backend
```

## 常见问题

### Q: 图片生成失败怎么办？
- 检查API密钥是否正确配置
- 确认API密钥有足够的余额
- 查看后端服务器日志
- 检查网络连接

### Q: 词汇显示不正确？
- 确认主题名称与vocabulary.json中的键名匹配
- 检查vocabulary.json文件格式是否正确
- 查看浏览器控制台错误信息

### Q: 跨域请求被阻止？
- 确认后端CORS配置正确
- 检查前端请求的URL是否正确
- 开发环境下使用正确的本地服务器

### Q: 如何添加新的主题？
1. 在vocabulary.json中添加新主题的词汇
2. 在前端index.html中添加主题标签（可选）
3. 刷新页面测试

## 安全注意事项

1. **API密钥保护**
   - 永远不要在前端代码中硬编码API密钥
   - 使用后端代理保护敏感信息
   - 定期轮换API密钥

2. **输入验证**
   - 所有用户输入都需要验证
   - 防止XSS攻击
   - 限制请求频率

3. **HTTPS**
   - 生产环境必须使用HTTPS
   - 配置安全HTTP头

## 性能优化

1. **前端优化**
   - 图片懒加载
   - 资源压缩
   - 浏览器缓存

2. **后端优化**
   - API响应缓存
   - 连接池管理
   - 错误重试机制

3. **用户体验**
   - 加载状态提示
   - 进度条显示
   - 错误恢复机制

## 相关文档

- [ai-docs/prompt.md](ai-docs/prompt.md) - 提示词生成模板
- [ai-docs/api-nano-banana-pro.md](ai-docs/api-nano-banana-pro.md) - Nano Banana Pro API文档
- [backend/README.md](backend/README.md) - 后端服务说明

## 许可证

MIT License - 详见LICENSE文件

## 技术支持

如有问题或建议，请：
1. 检查常见问题部分
2. 查看相关文档
3. 提交Issue或联系开发者

---
**儿童识字小报生成器** - 让识字学习更有趣！ 🎨📚✨