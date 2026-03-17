// 儿童识字小报生成器 - 后端代理服务器
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://your-domain.com'] // 生产环境域名
        : [
            'http://localhost:5500',
            'http://127.0.0.1:5500',
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'http://localhost:5501',
            'http://127.0.0.1:5501',
            'http://localhost:8080',
            'http://127.0.0.1:8080',
            'null'  // 允许文件协议（file://）
          ], // 开发环境
    credentials: true
}));
app.use(express.json());

// 请求日志中间件
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// 健康检查端点
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'Child Literacy Poster Generator Backend'
    });
});

// 词汇数据端点
app.get('/api/vocabulary', async (req, res) => {
    try {
        const vocabulary = require('../vocabulary/vocabulary.json');
        res.json({
            success: true,
            data: vocabulary
        });
    } catch (error) {
        console.error('词汇数据加载失败:', error);
        res.status(500).json({
            success: false,
            error: '词汇数据加载失败'
        });
    }
});

// 生成图片端点
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt, aspect_ratio = "3:4", resolution = "1K" } = req.body;

        // 验证输入
        if (!prompt) {
            return res.status(400).json({
                success: false,
                error: '缺少必需的参数: prompt'
            });
        }

        // 检查API密钥
        const apiKey = process.env.NANO_BANANA_API_KEY;
        if (!apiKey || apiKey === 'your_api_key_here') {
            console.error('API密钥未配置或仍为默认值');
            return res.status(400).json({
                success: false,
                error: 'API密钥未配置。请从 https://kie.ai/api-key 获取API密钥，并配置到backend/.env文件中'
            });
        }

        // 调用Nano Banana Pro API
        const apiResponse = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "nano-banana-pro",
                input: {
                    prompt,
                    image_input: [],
                    aspect_ratio,
                    resolution,
                    output_format: "png"
                }
            })
        });

        if (!apiResponse.ok) {
            const errorText = await apiResponse.text();
            console.error('API请求失败:', apiResponse.status, errorText);

            // 尝试解析错误信息
            let errorMessage = `API请求失败 (${apiResponse.status})`;
            try {
                const errorJson = JSON.parse(errorText);
                if (errorJson.msg) {
                    errorMessage = errorJson.msg;
                }
            } catch (e) {
                // 无法解析JSON，使用原始错误文本
                if (errorText) {
                    errorMessage += `: ${errorText.substring(0, 200)}`;
                }
            }

            return res.status(apiResponse.status).json({
                success: false,
                error: errorMessage
            });
        }

        const apiResult = await apiResponse.json();

        // 检查API是否返回错误
        if (apiResult.code && apiResult.code !== 200) {
            console.error('API返回错误:', apiResult);
            let errorMessage = apiResult.msg || `API错误 (code: ${apiResult.code})`;
            return res.status(400).json({
                success: false,
                error: errorMessage
            });
        }

        // 验证API响应格式
        if (!apiResult.data || !apiResult.data.taskId) {
            console.error('API响应格式错误:', apiResult);
            return res.status(500).json({
                success: false,
                error: 'API响应格式错误'
            });
        }

        // 返回成功响应
        res.json({
            success: true,
            data: {
                taskId: apiResult.data.taskId,
                message: '任务创建成功，请轮询查询状态'
            }
        });

    } catch (error) {
        console.error('生成图片时发生错误:', error);
        res.status(500).json({
            success: false,
            error: `服务器内部错误: ${error.message}`
        });
    }
});

// 查询任务状态端点
app.get('/api/status/:taskId', async (req, res) => {
    try {
        const { taskId } = req.params;

        if (!taskId) {
            return res.status(400).json({
                success: false,
                error: '缺少必需的参数: taskId'
            });
        }

        // 检查API密钥
        const apiKey = process.env.NANO_BANANA_API_KEY;
        if (!apiKey || apiKey === 'your_api_key_here') {
            console.error('API密钥未配置或仍为默认值');
            return res.status(400).json({
                success: false,
                error: 'API密钥未配置。请从 https://kie.ai/api-key 获取API密钥，并配置到backend/.env文件中'
            });
        }

        // 调用Nano Banana Pro API查询状态
        const apiResponse = await fetch(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!apiResponse.ok) {
            const errorText = await apiResponse.text();
            console.error('API状态查询失败:', apiResponse.status, errorText);

            let errorMessage = `状态查询失败 (${apiResponse.status})`;
            try {
                const errorJson = JSON.parse(errorText);
                if (errorJson.msg) {
                    errorMessage = errorJson.msg;
                }
            } catch (e) {
                if (errorText) {
                    errorMessage += `: ${errorText.substring(0, 200)}`;
                }
            }

            return res.status(apiResponse.status).json({
                success: false,
                error: errorMessage
            });
        }

        const apiResult = await apiResponse.json();

        // 返回状态信息
        res.json({
            success: true,
            data: apiResult.data
        });

    } catch (error) {
        console.error('查询任务状态时发生错误:', error);
        res.status(500).json({
            success: false,
            error: `服务器内部错误: ${error.message}`
        });
    }
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error('未捕获的错误:', err);
    res.status(500).json({
        success: false,
        error: '服务器内部错误'
    });
});

// 404处理
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: '请求的资源不存在'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`儿童识字小报生成器后端服务器运行在端口 ${PORT}`);
    console.log(`环境: ${process.env.NODE_ENV || 'development'}`);
    console.log(`健康检查: http://localhost:${PORT}/health`);
});

// 优雅关闭
process.on('SIGTERM', () => {
    console.log('收到SIGTERM信号，正在关闭服务器...');
    server.close(() => {
        console.log('服务器已关闭');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('收到SIGINT信号，正在关闭服务器...');
    server.close(() => {
        console.log('服务器已关闭');
        process.exit(0);
    });
});

module.exports = app;