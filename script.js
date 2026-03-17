// 儿童识字小报生成器 - 主JavaScript文件

// 配置
const API_CONFIG = {
    // 后端API基础URL - 根据当前协议自动选择
    BASE_URL: (() => {
        // 如果是file://协议（直接打开HTML文件），使用127.0.0.1而不是localhost
        if (window.location.protocol === 'file:') {
            console.warn('检测到file://协议，使用127.0.0.1代替localhost');
            return 'http://127.0.0.1:3001';
        }
        // 否则使用localhost
        return 'http://localhost:3001'; // 开发环境
    })(),
    // BASE_URL: 'https://your-backend-domain.com', // 生产环境

    // API端点
    ENDPOINTS: {
        GENERATE: '/api/generate',
        STATUS: '/api/status'
    },

    // 生成参数
    GENERATION_PARAMS: {
        aspect_ratio: "3:4",  // 竖版A4比例
        resolution: "1K",
        output_format: "png"
    }
};

// 全局状态
let currentState = {
    theme: '',
    title: '',
    vocabulary: null,
    prompt: '',
    taskId: null,
    generatedImage: null
};

// DOM元素引用
const domElements = {
    themeInput: document.getElementById('theme'),
    titleInput: document.getElementById('title'),
    generateBtn: document.getElementById('generateBtn'),
    coreVocabulary: document.getElementById('coreVocabulary'),
    itemsVocabulary: document.getElementById('itemsVocabulary'),
    environmentVocabulary: document.getElementById('environmentVocabulary'),
    promptPreview: document.getElementById('promptPreview'),
    copyPromptBtn: document.getElementById('copyPromptBtn'),
    togglePromptBtn: document.getElementById('togglePromptBtn'),
    statusContainer: document.getElementById('statusContainer'),
    progressBar: document.getElementById('progressBar'),
    progressFill: document.querySelector('.progress-fill'),
    resultContainer: document.getElementById('resultContainer'),
    resultControls: document.querySelector('.result-controls'),
    downloadBtn: document.getElementById('downloadBtn'),
    regenerateBtn: document.getElementById('regenerateBtn'),
    apiConfigModal: document.getElementById('apiConfigModal'),
    closeApiModalBtn: document.getElementById('closeApiModalBtn'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    themeTags: document.querySelectorAll('.theme-tag')
};

// 初始化应用
function initApp() {
    // 绑定事件监听器
    bindEvents();

    // 更新主题标签
    updateThemeTags();

    // 显示初始状态
    updateStatus('ready', '请输入主题和标题开始生成儿童识字小报');
}

// 绑定所有事件监听器
function bindEvents() {
    // 主题输入变化
    domElements.themeInput.addEventListener('input', () => {
        currentState.theme = domElements.themeInput.value.trim();
        updateThemeTags();
        if (currentState.theme) {
            loadVocabulary(currentState.theme);

            // 如果标题为空，自动建议一个标题
            if (!currentState.title && !domElements.titleInput.value) {
                domElements.titleInput.value = `《走进${currentState.theme}》`;
                currentState.title = domElements.titleInput.value;
                // 不立即调用updatePrompt，等词汇加载完成后会调用
            }
        } else {
            clearVocabulary();
        }
    });

    // 标题输入变化
    domElements.titleInput.addEventListener('input', () => {
        currentState.title = domElements.titleInput.value.trim();
        updatePrompt();
    });

    // 生成按钮点击
    domElements.generateBtn.addEventListener('click', handleGenerate);

    // 复制提示词按钮
    domElements.copyPromptBtn.addEventListener('click', copyPrompt);

    // 切换提示词显示
    domElements.togglePromptBtn.addEventListener('click', togglePrompt);

    // 下载按钮
    domElements.downloadBtn.addEventListener('click', downloadImage);

    // 重新生成按钮
    domElements.regenerateBtn.addEventListener('click', handleGenerate);

    // API配置相关
    domElements.closeApiModalBtn.addEventListener('click', () => {
        domElements.apiConfigModal.style.display = 'none';
    });

    // 主题标签点击
    domElements.themeTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const theme = tag.getAttribute('data-theme');
            domElements.themeInput.value = theme;
            currentState.theme = theme;
            updateThemeTags();
            loadVocabulary(theme);

            // 自动填充标题
            if (!domElements.titleInput.value) {
                domElements.titleInput.value = `《走进${theme}》`;
                currentState.title = domElements.titleInput.value;
                updatePrompt();
            }
        });
    });

    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target === domElements.apiConfigModal) {
            domElements.apiConfigModal.style.display = 'none';
        }
    });
}

// 显示API配置指引
function showApiConfigGuide() {
    domElements.apiConfigModal.style.display = 'flex';
}


// 更新主题标签状态
function updateThemeTags() {
    domElements.themeTags.forEach(tag => {
        const theme = tag.getAttribute('data-theme');
        if (currentState.theme === theme) {
            tag.classList.add('active');
        } else {
            tag.classList.remove('active');
        }
    });
}

// 加载词汇
async function loadVocabulary(theme) {
    try {
        let vocabularyData;
        let vocabularyPath = 'vocabulary/vocabulary.json';

        // 尝试多种方式加载词汇数据
        try {
            const response = await fetch(vocabularyPath);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            vocabularyData = await response.json();
        } catch (fetchError) {
            console.warn('通过fetch加载词汇失败，尝试其他方法:', fetchError);

            // 尝试使用绝对路径
            try {
                // 如果是file://协议，尝试构建绝对路径
                if (window.location.protocol === 'file:') {
                    const basePath = window.location.pathname.replace(/[^\/]*$/, '');
                    const absolutePath = basePath + 'vocabulary/vocabulary.json';
                    console.log('尝试绝对路径:', absolutePath);
                    const response = await fetch(absolutePath);
                    vocabularyData = await response.json();
                } else {
                    throw fetchError; // 重新抛出错误
                }
            } catch (absolutePathError) {
                console.warn('绝对路径也失败，使用默认词汇:', absolutePathError);
                // 使用默认词汇数据
                vocabularyData = getDefaultVocabulary();
            }
        }

        // 查找匹配的主题
        let themeData = vocabularyData[theme];

        // 如果没有找到，使用"其他"分类或默认数据
        if (!themeData) {
            themeData = vocabularyData['其他'] || getDefaultVocabulary()[theme] || getDefaultVocabulary()['其他'];
            updateStatus('warning', `未找到"${theme}"的专门词汇，使用通用词汇替代`);
        } else {
            updateStatus('success', `已加载"${theme}"相关词汇`);
        }

        currentState.vocabulary = themeData;
        displayVocabulary(themeData);
        updatePrompt();

    } catch (error) {
        console.error('加载词汇失败:', error);
        updateStatus('warning', '加载词汇失败，使用默认词汇数据');

        // 使用默认的词汇数据
        currentState.vocabulary = getDefaultVocabulary()[theme] || getDefaultVocabulary()['其他'];
        displayVocabulary(currentState.vocabulary);
        updatePrompt();
    }
}

// 获取默认词汇数据
function getDefaultVocabulary() {
    return {
        '超市': {
            '核心角色与设施': [{'汉字': '收银员', '拼音': 'shōu yín yuán'}, {'汉字': '购物车', '拼音': 'gòu wù chē'}],
            '常见物品工具': [{'汉字': '苹果', '拼音': 'píng guǒ'}, {'汉字': '牛奶', '拼音': 'niú nǎi'}],
            '环境与装饰': [{'汉字': '货架', '拼音': 'huò jià'}, {'汉字': '价格标签', '拼音': 'jià gé biāo qiān'}]
        },
        '医院': {
            '核心角色与设施': [{'汉字': '医生', '拼音': 'yī shēng'}, {'汉字': '护士', '拼音': 'hù shi'}],
            '常见物品工具': [{'汉字': '听诊器', '拼音': 'tīng zhěn qì'}, {'汉字': '体温计', '拼音': 'tǐ wēn jì'}],
            '环境与装饰': [{'汉字': '病床', '拼音': 'bìng chuáng'}, {'汉字': '药柜', '拼音': 'yào guì'}]
        },
        '公园': {
            '核心角色与设施': [{'汉字': '小朋友', '拼音': 'xiǎo péng yǒu'}, {'汉字': '秋千', '拼音': 'qiū qiān'}],
            '常见物品工具': [{'汉字': '足球', '拼音': 'zú qiú'}, {'汉字': '风筝', '拼音': 'fēng zheng'}],
            '环境与装饰': [{'汉字': '长椅', '拼音': 'cháng yǐ'}, {'汉字': '大树', '拼音': 'dà shù'}]
        },
        '其他': {
            '核心角色与设施': [{'汉字': '人物', '拼音': 'rén wù'}, {'汉字': '工具', '拼音': 'gōng jù'}],
            '常见物品工具': [{'汉字': '物品', '拼音': 'wù pǐn'}, {'汉字': '器具', '拼音': 'qì jù'}],
            '环境与装饰': [{'汉字': '环境', '拼音': 'huán jìng'}, {'汉字': '装饰', '拼音': 'zhuāng shì'}]
        }
    };
}

// 显示词汇
function displayVocabulary(vocabularyData) {
    // 清空现有内容
    domElements.coreVocabulary.innerHTML = '';
    domElements.itemsVocabulary.innerHTML = '';
    domElements.environmentVocabulary.innerHTML = '';

    // 显示核心角色与设施
    if (vocabularyData['核心角色与设施'] && vocabularyData['核心角色与设施'].length > 0) {
        vocabularyData['核心角色与设施'].forEach(item => {
            const vocabItem = createVocabularyItem(item);
            domElements.coreVocabulary.appendChild(vocabItem);
        });
    } else {
        domElements.coreVocabulary.innerHTML = '<p class="placeholder">暂无词汇</p>';
    }

    // 显示常见物品工具
    if (vocabularyData['常见物品工具'] && vocabularyData['常见物品工具'].length > 0) {
        vocabularyData['常见物品工具'].forEach(item => {
            const vocabItem = createVocabularyItem(item);
            domElements.itemsVocabulary.appendChild(vocabItem);
        });
    } else {
        domElements.itemsVocabulary.innerHTML = '<p class="placeholder">暂无词汇</p>';
    }

    // 显示环境与装饰
    if (vocabularyData['环境与装饰'] && vocabularyData['环境与装饰'].length > 0) {
        vocabularyData['环境与装饰'].forEach(item => {
            const vocabItem = createVocabularyItem(item);
            domElements.environmentVocabulary.appendChild(vocabItem);
        });
    } else {
        domElements.environmentVocabulary.innerHTML = '<p class="placeholder">暂无词汇</p>';
    }
}

// 创建词汇项
function createVocabularyItem(item) {
    const div = document.createElement('div');
    div.className = 'vocabulary-item';
    div.innerHTML = `
        <div>
            <div class="vocabulary-chinese">${item['汉字']}</div>
            <div class="vocabulary-pinyin">${item['拼音']}</div>
        </div>
        <i class="fas fa-check-circle" style="color: #4CAF50;"></i>
    `;
    return div;
}

// 清空词汇显示
function clearVocabulary() {
    domElements.coreVocabulary.innerHTML = '<p class="placeholder">输入主题后自动显示相关词汇...</p>';
    domElements.itemsVocabulary.innerHTML = '<p class="placeholder">输入主题后自动显示相关词汇...</p>';
    domElements.environmentVocabulary.innerHTML = '<p class="placeholder">输入主题后自动显示相关词汇...</p>';
    currentState.vocabulary = null;
    updatePrompt();
}

// 更新提示词
function updatePrompt() {
    if (currentState.theme && currentState.title) {
        // 确保词汇数据存在（即使为空）
        if (!currentState.vocabulary) {
            currentState.vocabulary = {
                '核心角色与设施': [],
                '常见物品工具': [],
                '环境与装饰': []
            };
        }

        currentState.prompt = generatePrompt(
            currentState.theme,
            currentState.title,
            currentState.vocabulary
        );
        domElements.promptPreview.textContent = currentState.prompt;
    } else {
        domElements.promptPreview.textContent = '请输入主题和标题以生成提示词...';
        currentState.prompt = '';
    }
}

// 生成提示词（基于prompt.md模板）
function generatePrompt(theme, title, vocabulary) {
    const coreItems = vocabulary['核心角色与设施'] || [];
    const itemItems = vocabulary['常见物品工具'] || [];
    const envItems = vocabulary['环境与装饰'] || [];

    return `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合5-9岁孩子认字与看图识物。

# 一、小报标题区(顶部)
**顶部居中大标题**:《${title}》
* **风格**:十字小报/儿童学习报感
* **文本要求**:大字、醒目、卡通手写体、彩色描边
* **装饰**:周围添加与${theme}相关的贴纸风装饰，颜色鲜艳

# 二、小报主体(中间主画面)
画面中心是一幅**卡通插画风的「${theme}」场景**:
* **整体气氛**:明亮、温暖、积极
* **构图**:物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1. **核心区域A(主要对象)**:表现 ${theme}的核心活动。
2. **核心区域B(配套设施)**:展示相关的工具或物品。
3. **核心区域C(环境背景)**:体现环境特征(如墙面、指示牌等)。

**主题人物**
* **角色**:1位可爱卡通人物(职业/身份:与 ${theme}匹配)。
* **动作**:正在进行与场景相关的自然互动。

# 三、必画物体与识字清单
**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置:**
**1.核心角色与设施:**
${coreItems.map(v => `${v['拼音']} ${v['汉字']}`).join('，')}
**2.常见物品/工具:**
${itemItems.map(v => `${v['拼音']} ${v['汉字']}`).join('，')}
**3.环境与装饰:**
${envItems.map(v => `${v['拼音']} ${v['汉字']}`).join('，')}

# 四、识字标注规则
对上述清单中的物体，贴上中文识字标签:
* **格式**:两行制(第一行拼音带声调，第二行简体汉字)。
* **样式**:彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**:标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**:儿童绘本风+识字小报风
* **色彩**:高饱和、明快、温暖(High Saturation, Warm Tone)
* **质量**:8k resolution, high detail,vector illustration style, clean lines.`;
}

// 处理生成请求
async function handleGenerate() {
    // 验证输入
    if (!currentState.theme) {
        updateStatus('error', '请输入主题/场景');
        domElements.themeInput.focus();
        return;
    }

    if (!currentState.title) {
        updateStatus('error', '请输入小报标题');
        domElements.titleInput.focus();
        return;
    }

    // 如果提示词为空，尝试自动生成
    if (!currentState.prompt) {
        // 检查是否具备生成提示词的基本条件
        if (!currentState.theme || !currentState.title) {
            // 缺少基本数据，提供具体错误信息
            let missing = [];
            if (!currentState.theme) missing.push('主题/场景');
            if (!currentState.title) missing.push('小报标题');
            updateStatus('error', `请先${missing.join('、')}`);
            return;
        }

        // 如果词汇数据为空，使用空词汇数据继续
        if (!currentState.vocabulary) {
            updateStatus('warning', '词汇数据未加载，使用默认词汇继续生成...');
            currentState.vocabulary = {
                '核心角色与设施': [],
                '常见物品工具': [],
                '环境与装饰': []
            };
        }

        // 生成提示词
        updatePrompt();

        // 再次检查提示词是否成功生成
        if (!currentState.prompt) {
            updateStatus('error', '提示词生成失败，请重试');
            return;
        }
    }

    // 开始生成
    showLoading(true);
    updateStatus('info', '正在生成儿童识字小报...');
    domElements.progressBar.style.display = 'block';
    updateProgress(10);

    try {
        // 调用后端API生成图片
        updateProgress(20);
        updateStatus('info', '正在创建AI生成任务...');

        const generateResult = await callGenerateAPI(currentState.prompt);

        if (!generateResult.success) {
            throw new Error(generateResult.error || '生成任务创建失败');
        }

        const taskId = generateResult.data.taskId;
        currentState.taskId = taskId;
        updateProgress(40);
        updateStatus('info', '任务已创建，正在生成图片...');

        // 轮询任务状态
        const result = await pollTaskStatusWithProgress(taskId);

        updateProgress(100);
        updateStatus('success', '儿童识字小报生成成功！');

        // 显示结果
        displayResult(result.imageUrl);
        domElements.resultControls.style.display = 'flex';
        showLoading(false);

    } catch (error) {
        console.error('生成失败:', error);

        const errorMessage = error.message.toLowerCase();

        // 检查是否是网络连接错误
        const isNetworkError =
            errorMessage.includes('无法连接到后端服务器') ||
            errorMessage.includes('failed to fetch') ||
            errorMessage.includes('networkerror') ||
            errorMessage.includes('cors') ||
            errorMessage.includes('连接');

        // 检查是否是API密钥相关错误
        const isApiKeyError =
            errorMessage.includes('api密钥') ||
            errorMessage.includes('unauthorized') ||
            errorMessage.includes('authentication') ||
            errorMessage.includes('401');

        // 检查是否是余额不足错误
        const isCreditsInsufficient =
            errorMessage.includes('credits insufficient') ||
            errorMessage.includes('余额不足') ||
            errorMessage.includes('balance') ||
            errorMessage.includes('top up');

        // 检查是否是其他API错误
        const isApiError =
            errorMessage.includes('api') ||
            errorMessage.includes('key') ||
            errorMessage.includes('403') ||
            errorMessage.includes('402') ||
            errorMessage.includes('400');

        if (isNetworkError) {
            // 网络错误，提供具体建议
            showLoading(false);
            let suggestion = '请检查：1) 后端服务是否运行 (http://localhost:3001)，2) 网络连接是否正常，3) 浏览器控制台是否有CORS错误。';
            updateStatus('error', `网络连接失败: ${error.message}. ${suggestion}`);
        } else if (isCreditsInsufficient) {
            // 余额不足错误
            showLoading(false);
            let solution = '您的API密钥余额不足。请：1) 访问 https://kie.ai 充值，2) 或使用其他有效的API密钥，3) 或联系管理员。';
            updateStatus('error', `余额不足: ${error.message}. ${solution}`);
            // 显示API配置指引
            setTimeout(() => showApiConfigGuide(), 1500);
        } else if (isApiKeyError) {
            // API密钥错误，使用演示模式
            updateStatus('warning', 'API密钥无效或未配置，使用演示模式...');

            try {
                const result = await simulateGeneration();
                updateStatus('success', '演示模式：生成完成！要使用真实AI生成，请配置有效的API密钥。');
                // 演示模式完成后显示配置指引
                setTimeout(() => showApiConfigGuide(), 2000);
            } catch (demoError) {
                showLoading(false);
                updateStatus('error', `演示模式也失败了: ${demoError.message}`);
                // 演示模式失败也显示配置指引
                setTimeout(() => showApiConfigGuide(), 1500);
            }
        } else if (isApiError) {
            // 其他API错误
            showLoading(false);
            let solution = 'API调用失败。请：1) 检查API密钥是否正确，2) 检查API密钥是否有足够的权限，3) 如果问题持续，请联系技术支持。';
            updateStatus('error', `API错误: ${error.message}. ${solution}`);
            // 显示API配置指引
            setTimeout(() => showApiConfigGuide(), 1500);
        } else {
            // 其他错误
            showLoading(false);
            updateStatus('error', `生成失败: ${error.message}`);
        }
    }
}

// 轮询任务状态并更新进度
async function pollTaskStatusWithProgress(taskId) {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 60; // 最多轮询60次（2分钟）
        const pollInterval = 2000; // 每2秒轮询一次

        const poll = async () => {
            attempts++;
            console.log(`轮询任务状态: ${taskId}, 尝试次数: ${attempts}/${maxAttempts}`);

            try {
                const statusResult = await pollTaskStatus(taskId);
                console.log('状态查询结果:', statusResult);

                if (!statusResult.success) {
                    reject(new Error(statusResult.error || '状态查询失败'));
                    return;
                }

                const taskData = statusResult.data;
                const state = taskData.state;
                console.log('任务状态:', state, '任务数据:', taskData);

                // 更新进度和状态
                const progress = 40 + (attempts * 1); // 从40%开始，每次增加1%
                updateProgress(Math.min(progress, 95));

                if (state === 'success') {
                    // 任务成功完成
                    try {
                        console.log('解析resultJson:', taskData.resultJson);
                        const resultJson = JSON.parse(taskData.resultJson);
                        console.log('解析后的resultJson对象:', resultJson);
                        const imageUrl = resultJson.resultUrls && resultJson.resultUrls[0];
                        console.log('提取的图片URL:', imageUrl);

                        if (imageUrl) {
                            resolve({ imageUrl, taskData });
                        } else {
                            reject(new Error('生成的图片URL无效'));
                        }
                    } catch (parseError) {
                        reject(new Error('解析结果失败: ' + parseError.message));
                    }
                    return;
                } else if (state === 'fail') {
                    // 任务失败
                    reject(new Error(taskData.failMsg || 'AI生成任务失败'));
                    return;
                } else if (state === 'waiting' || state === 'processing') {
                    // 任务还在进行中
                    updateStatus('info', `AI正在生成图片... (${attempts}/${maxAttempts})`);

                    if (attempts >= maxAttempts) {
                        reject(new Error('生成超时，请稍后重试'));
                    } else {
                        setTimeout(poll, pollInterval);
                    }
                } else {
                    // 未知状态
                    updateStatus('warning', `未知任务状态: ${state}`);
                    setTimeout(poll, pollInterval);
                }
            } catch (error) {
                reject(error);
            }
        };

        // 开始轮询
        poll();
    });
}

// 显示加载状态
function showLoading(show) {
    if (show) {
        domElements.loadingOverlay.style.display = 'flex';
    } else {
        domElements.loadingOverlay.style.display = 'none';
    }
}

// 更新进度条
function updateProgress(percentage) {
    if (domElements.progressFill) {
        domElements.progressFill.style.width = `${percentage}%`;
    }
}

// 显示结果
function displayResult(imageUrl) {
    // 确保结果容器可见
    domElements.resultContainer.style.display = 'block';

    domElements.resultContainer.innerHTML = `
        <img src="${imageUrl}" alt="生成的儿童识字小报" class="result-image">
    `;
    currentState.generatedImage = imageUrl;

    console.log('显示结果图片:', imageUrl);
}

// 更新状态消息
function updateStatus(type, message) {
    const iconMap = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle',
        ready: 'fas fa-lightbulb'
    };

    const colorMap = {
        success: 'success',
        error: 'error',
        warning: 'warning',
        info: 'info',
        ready: 'info'
    };

    const statusHtml = `
        <div class="status-message ${colorMap[type]}">
            <i class="${iconMap[type]}"></i>
            <span>${message}</span>
        </div>
    `;

    domElements.statusContainer.innerHTML = statusHtml;
}

// 复制提示词到剪贴板
function copyPrompt() {
    if (!currentState.prompt) {
        updateStatus('warning', '没有可复制的提示词');
        return;
    }

    navigator.clipboard.writeText(currentState.prompt)
        .then(() => {
            updateStatus('success', '提示词已复制到剪贴板');

            // 临时改变按钮文本
            const originalText = domElements.copyPromptBtn.innerHTML;
            domElements.copyPromptBtn.innerHTML = '<i class="fas fa-check"></i> 已复制';
            setTimeout(() => {
                domElements.copyPromptBtn.innerHTML = originalText;
            }, 2000);
        })
        .catch(err => {
            console.error('复制失败:', err);
            updateStatus('error', '复制失败，请手动复制');
        });
}

// 切换提示词显示/隐藏
function togglePrompt() {
    const isHidden = domElements.promptPreview.style.display === 'none';
    domElements.promptPreview.style.display = isHidden ? 'block' : 'none';

    const icon = isHidden ? 'fa-eye-slash' : 'fa-eye';
    const text = isHidden ? '隐藏' : '显示';
    domElements.togglePromptBtn.innerHTML = `<i class="fas ${icon}"></i> ${text}`;
}

// 下载图片
function downloadImage() {
    if (!currentState.generatedImage) {
        updateStatus('error', '没有可下载的图片');
        return;
    }

    const link = document.createElement('a');
    link.href = currentState.generatedImage;
    link.download = `儿童识字小报-${currentState.theme}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    updateStatus('success', '图片下载已开始');
}

// API调用函数 - 调用后端代理生成图片
async function callGenerateAPI(prompt) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.GENERATE}`;

    let response;
    try {
        response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt: prompt,
                aspect_ratio: API_CONFIG.GENERATION_PARAMS.aspect_ratio,
                resolution: API_CONFIG.GENERATION_PARAMS.resolution,
                output_format: API_CONFIG.GENERATION_PARAMS.output_format
            })
        });
    } catch (networkError) {
        console.error('网络请求失败:', networkError);

        // 检查常见网络错误
        let errorMessage = '无法连接到后端服务器';

        if (networkError.message.includes('Failed to fetch')) {
            errorMessage = '无法连接到后端服务器。请确保后端服务正在运行 (http://localhost:3001)';
        } else if (networkError.message.includes('CORS')) {
            errorMessage = '跨域请求被阻止。请检查后端CORS配置';
        } else if (networkError.message.includes('NetworkError')) {
            errorMessage = '网络错误，请检查网络连接';
        }

        throw new Error(`${errorMessage}: ${networkError.message}`);
    }

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `API请求失败 (${response.status})`;

        try {
            const errorJson = JSON.parse(errorText);
            if (errorJson.error) {
                errorMessage = errorJson.error;
            } else if (errorJson.msg) {
                errorMessage = errorJson.msg;
            }
        } catch (e) {
            // 无法解析JSON
            if (errorText) {
                errorMessage += `: ${errorText.substring(0, 200)}`;
            }
        }

        throw new Error(errorMessage);
    }

    return await response.json();
}

async function pollTaskStatus(taskId) {
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.STATUS}/${taskId}`;

    const response = await fetch(url);
    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `状态查询失败 (${response.status})`;

        try {
            const errorJson = JSON.parse(errorText);
            if (errorJson.error) {
                errorMessage = errorJson.error;
            } else if (errorJson.msg) {
                errorMessage = errorJson.msg;
            }
        } catch (e) {
            if (errorText) {
                errorMessage += `: ${errorText.substring(0, 200)}`;
            }
        }

        throw new Error(errorMessage);
    }

    return await response.json();
}

// 模拟生成过程（当API密钥未配置时使用）
function simulateGeneration() {
    return new Promise((resolve) => {
        updateProgress(20);
        updateStatus('info', '演示模式：正在模拟生成过程...');

        setTimeout(() => {
            updateProgress(40);
            updateStatus('info', '演示模式：AI正在生成图片...');

            setTimeout(() => {
                updateProgress(70);
                updateStatus('info', '演示模式：图片生成完成，正在处理...');

                setTimeout(() => {
                    updateProgress(100);

                    // 使用演示图片URL
                    const demoImageUrl = 'https://static.aiquickdraw.com/tools/example/1763662100739_DlBXJvdR.png';
                    displayResult(demoImageUrl);
                    updateStatus('success', '演示模式：儿童识字小报生成成功！');
                    domElements.resultControls.style.display = 'flex';
                    showLoading(false);

                    resolve({ imageUrl: demoImageUrl });
                }, 2000);
            }, 3000);
        }, 1000);
    });
}

// 初始化应用
document.addEventListener('DOMContentLoaded', initApp);