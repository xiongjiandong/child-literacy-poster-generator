# 儿童识字小报生成器 - 后端服务

这是儿童识字小报生成器的后端代理服务，负责安全地调用Nano Banana Pro API生成图片。

## 功能

- **API密钥安全管理**：保护Nano Banana Pro API密钥不在前端暴露
- **图片生成代理**：转发图片生成请求到AI API
- **任务状态查询**：轮询查询生成任务状态
- **词汇数据服务**：提供词汇数据API
- **CORS支持**：安全地处理跨域请求

## 快速开始

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 配置环境变量

复制环境变量示例文件并配置您的API密钥：

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置您的Nano Banana Pro API密钥：

```env
NANO_BANANA_API_KEY=your_actual_api_key_here
```

您可以从 [https://kie.ai/api-key](https://kie.ai/api-key) 获取API密钥。

### 3. 启动开发服务器

```bash
npm run dev
```

服务器将在 `http://localhost:3001` 启动。

### 4. 验证服务运行

访问健康检查端点：
```
http://localhost:3001/health
```

应该返回：
```json
{
  "status": "healthy",
  "timestamp": "...",
  "service": "Child Literacy Poster Generator Backend"
}
```

## API端点

### 健康检查
- **GET** `/health` - 检查服务状态

### 词汇数据
- **GET** `/api/vocabulary` - 获取所有词汇数据

### 图片生成
- **POST** `/api/generate` - 创建图片生成任务

**请求体：**
```json
{
  "prompt": "完整的AI绘图提示词",
  "aspect_ratio": "3:4",
  "resolution": "1K"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "taskId": "任务ID",
    "message": "任务创建成功，请轮询查询状态"
  }
}
```

### 任务状态查询
- **GET** `/api/status/:taskId` - 查询任务状态

## 部署

### 生产环境部署

1. **设置环境变量**：
   ```bash
   export NANO_BANANA_API_KEY=your_production_api_key
   export NODE_ENV=production
   export PORT=3001
   export CORS_ORIGIN=https://your-domain.com
   ```

2. **安装生产依赖**：
   ```bash
   npm install --production
   ```

3. **使用进程管理器**（推荐使用PM2）：
   ```bash
   npm install -g pm2
   pm2 start server.js --name "literacy-poster-backend"
   pm2 save
   pm2 startup
   ```

### Docker部署

创建 `Dockerfile`：
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3001

CMD ["node", "server.js"]
```

构建并运行：
```bash
docker build -t literacy-poster-backend .
docker run -p 3001:3001 --env-file .env literacy-poster-backend
```

## 前端集成

前端需要配置为向后端发送请求。更新前端的API调用：

```javascript
// 在前端script.js中更新API基础URL
const API_BASE_URL = 'http://localhost:3001'; // 开发环境
// 或
const API_BASE_URL = 'https://your-backend-domain.com'; // 生产环境

// 生成图片
const response = await fetch(`${API_BASE_URL}/api/generate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt })
});
```

## 故障排除

### 常见问题

1. **API密钥无效**
   - 检查API密钥是否正确
   - 确认API密钥有足够的余额
   - 验证API密钥是否已激活

2. **CORS错误**
   - 检查CORS配置是否正确
   - 确保前端URL在允许的源列表中
   - 生产环境需要配置正确的CORS_ORIGIN

3. **服务器无法启动**
   - 检查端口是否被占用
   - 验证Node.js版本（需要Node.js 14+）
   - 检查依赖是否安装成功

4. **API调用失败**
   - 检查网络连接
   - 验证Nano Banana Pro API状态
   - 查看服务器日志获取详细错误信息

### 查看日志

```bash
# 开发环境日志
npm run dev

# PM2日志
pm2 logs literacy-poster-backend

# Docker日志
docker logs <container_id>
```

## 安全建议

1. **API密钥保护**
   - 永远不要将API密钥提交到版本控制
   - 使用环境变量管理密钥
   - 定期轮换API密钥

2. **速率限制**
   - 考虑添加速率限制中间件
   - 防止API滥用

3. **输入验证**
   - 所有用户输入都需要验证
   - 防止注入攻击

4. **HTTPS**
   - 生产环境必须使用HTTPS
   - 配置SSL证书

## 扩展开发

### 添加新功能

1. **缓存机制**：
   - 添加Redis缓存频繁查询的结果
   - 减少API调用次数

2. **监控和日志**：
   - 集成Sentry错误监控
   - 添加结构化日志

3. **身份验证**：
   - 添加用户认证系统
   - 实现API密钥管理界面

4. **批量处理**：
   - 支持批量生成图片
   - 添加队列系统

## 许可证

MIT