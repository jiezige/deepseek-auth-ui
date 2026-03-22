// Cloudflare Pages Functions - DeepSeek API 管理界面
// 太子听令，臣已为您创建

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // 静态文件服务（如果有的话）
    if (url.pathname !== '/') {
      return await env.ASSETS.fetch(request);
    }
    
    // 主页面
    const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DeepSeek API 管理系统</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/alpinejs@3.x.x/dist/cdn.min.js" defer></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        .gradient-bg { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
    </style>
</head>
<body class="bg-gray-50 min-h-screen">
    <div x-data="app()" class="flex">
        <!-- 侧边栏 -->
        <div class="w-64 bg-white shadow-lg min-h-screen">
            <div class="p-6">
                <h1 class="text-2xl font-bold text-gray-800">
                    <i class="fas fa-key mr-2 text-blue-500"></i>
                    DeepSeek API
                </h1>
                <p class="text-gray-600 text-sm mt-2">密钥管理系统</p>
            </div>
            
            <nav class="mt-8">
                <a @click="currentView = 'dashboard'" 
                   :class="{'bg-blue-50 text-blue-600 border-r-4 border-blue-600': currentView === 'dashboard'}"
                   class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 cursor-pointer">
                    <i class="fas fa-chart-bar mr-3"></i>
                    仪表盘
                </a>
                <a @click="currentView = 'keys'" 
                   :class="{'bg-blue-50 text-blue-600 border-r-4 border-blue-600': currentView === 'keys'}"
                   class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 cursor-pointer">
                    <i class="fas fa-key mr-3"></i>
                    密钥管理
                </a>
                <a @click="currentView = 'auth-codes'" 
                   :class="{'bg-blue-50 text-blue-600 border-r-4 border-blue-600': currentView === 'auth-codes'}"
                   class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 cursor-pointer">
                    <i class="fas fa-ticket-alt mr-3"></i>
                    授权码管理
                </a>
            </nav>
        </div>

        <!-- 主内容区 -->
        <div class="flex-1 p-8">
            <!-- 仪表盘 -->
            <div x-show="currentView === 'dashboard'" class="space-y-6">
                <div class="flex justify-between items-center">
                    <h2 class="text-3xl font-bold text-gray-800">系统概览</h2>
                    <button @click="refreshStats()" class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        <i class="fas fa-sync-alt mr-2"></i>刷新
                    </button>
                </div>

                <!-- 统计卡片 -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div class="bg-white rounded-xl p-6 shadow-lg card-hover">
                        <div class="flex items-center">
                            <div class="p-3 rounded-full bg-blue-100 text-blue-600">
                                <i class="fas fa-key text-xl"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-sm text-gray-600">总授权码</p>
                                <p class="text-2xl font-bold" x-text="stats.total">0</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-xl p-6 shadow-lg card-hover">
                        <div class="flex items-center">
                            <div class="p-3 rounded-full bg-green-100 text-green-600">
                                <i class="fas fa-check text-xl"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-sm text-gray-600">已使用</p>
                                <p class="text-2xl font-bold" x-text="stats.used">0</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-xl p-6 shadow-lg card-hover">
                        <div class="flex items-center">
                            <div class="p-3 rounded-full bg-yellow-100 text-yellow-600">
                                <i class="fas fa-clock text-xl"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-sm text-gray-600">活跃中</p>
                                <p class="text-2xl font-bold" x-text="stats.active">0</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-xl p-6 shadow-lg card-hover">
                        <div class="flex items-center">
                            <div class="p-3 rounded-full bg-red-100 text-red-600">
                                <i class="fas fa-times text-xl"></i>
                            </div>
                            <div class="ml-4">
                                <p class="text-sm text-gray-600">已过期</p>
                                <p class="text-2xl font-bold" x-text="stats.expired">0</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 快速操作 -->
                <div class="bg-white rounded-xl p-6 shadow-lg">
                    <h3 class="text-xl font-bold mb-4">快速操作</h3>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <button @click="generateAuthCode('1day', 1)" class="bg-blue-500 text-white p-4 rounded-lg hover:bg-blue-600 transition-colors">
                            <i class="fas fa-plus mr-2"></i>
                            生成1天授权码
                        </button>
                        <button @click="generateAuthCode('30day', 1)" class="bg-green-500 text-white p-4 rounded-lg hover:bg-green-600 transition-colors">
                            <i class="fas fa-plus mr-2"></i>
                            生成30天授权码
                        </button>
                        <button @click="testAPI()" class="bg-purple-500 text-white p-4 rounded-lg hover:bg-purple-600 transition-colors">
                            <i class="fas fa-plug mr-2"></i>
                            测试API连接
                        </button>
                    </div>
                </div>
            </div>

            <!-- 密钥管理 -->
            <div x-show="currentView === 'keys'" class="space-y-6">
                <h2 class="text-3xl font-bold text-gray-800">密钥管理</h2>
                <div class="bg-white rounded-xl p-6 shadow-lg">
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">授权码</label>
                        <input x-model="authCodeInput" type="text" placeholder="输入授权码" 
                               class="w-full p-3 border border-gray-300 rounded-lg">
                    </div>
                    <button @click="getAPIKey()" class="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600">
                        获取API密钥
                    </button>

                    <div x-show="apiKeyResult" class="mt-6 p-4 bg-gray-50 rounded-lg">
                        <h4 class="font-semibold mb-2">获取结果：</h4>
                        <pre x-text="JSON.stringify(apiKeyResult, null, 2)" class="text-sm"></pre>
                    </div>
                </div>
            </div>

            <!-- 授权码管理 -->
            <div x-show="currentView === 'auth-codes'" class="space-y-6">
                <h2 class="text-3xl font-bold text-gray-800">授权码管理</h2>
                <div class="bg-white rounded-xl p-6 shadow-lg">
                    <div class="mb-6">
                        <h3 class="text-lg font-semibold mb-3">生成授权码</h3>
                        <div class="flex gap-4">
                            <select x-model="generateType" class="p-2 border border-gray-300 rounded-lg">
                                <option value="1day">1天有效期</option>
                                <option value="30day">30天有效期</option>
                            </select>
                            <input x-model="generateCount" type="number" min="1" max="100" value="1" 
                                   class="p-2 border border-gray-300 rounded-lg w-20">
                            <button @click="generateAuthCode(generateType, generateCount)" 
                                    class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                                生成
                            </button>
                        </div>
                    </div>

                    <div x-show="generatedCodes.length > 0" class="mb-6">
                        <h3 class="text-lg font-semibold mb-3">生成的授权码</h3>
                        <div class="space-y-2">
                            <div x-for="code in generatedCodes" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <code x-text="code" class="font-mono"></code>
                                <button @click="copyToClipboard(code)" class="text-blue-500 hover:text-blue-700">
                                    <i class="fas fa-copy"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 class="text-lg font-semibold mb-3">授权码列表</h3>
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50">
                                        <th class="p-3 text-left">授权码</th>
                                        <th class="p-3 text-left">类型</th>
                                        <th class="p-3 text-left">创建时间</th>
                                        <th class="p-3 text-left">状态</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <template x-for="code in authCodes">
                                        <tr class="border-b">
                                            <td class="p-3 font-mono" x-text="code.code"></td>
                                            <td class="p-3" x-text="code.type === '1day' ? '1天' : '30天'"></td>
                                            <td class="p-3" x-text="new Date(code.createTime * 1000).toLocaleString()"></td>
                                            <td class="p-3">
                                                <span x-show="code.used" class="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">已使用</span>
                                                <span x-show="!code.used && code.expireTime > Date.now()/1000" class="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">有效</span>
                                                <span x-show="!code.used && code.expireTime <= Date.now()/1000" class="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs">过期</span>
                                            </td>
                                        </tr>
                                    </template>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- 消息提示 -->
    <div x-show="message.show" 
         x-transition:enter="transition ease-out duration-300"
         x-transition:enter-start="opacity-0 transform translate-y-4"
         x-transition:enter-end="opacity-100 transform translate-y-0"
         class="fixed top-4 right-4 p-4 rounded-lg shadow-lg"
         :class="{'bg-green-100 text-green-800 border border-green-200': message.type === 'success', 'bg-red-100 text-red-800 border border-red-200': message.type === 'error'}">
        <div class="flex items-center">
            <i :class="{'fas fa-check-circle': message.type === 'success', 'fas fa-exclamation-circle': message.type === 'error'}" class="mr-2"></i>
            <span x-text="message.text"></span>
        </div>
    </div>

    <script>
        function app() {
            return {
                currentView: 'dashboard',
                stats: { total: 0, used: 0, active: 0, expired: 0 },
                authCodes: [],
                generatedCodes: [],
                authCodeInput: '',
                apiKeyResult: null,
                generateType: '1day',
                generateCount: 1,
                apiUrl: 'https://deepseek-auth.chj755811565.workers.dev',
                adminPassword: 'deepseek2024',
                message: { show: false, text: '', type: 'success' },

                async init() {
                    await this.refreshStats();
                },

                async refreshStats() {
                    try {
                        const response = await fetch(`${this.apiUrl}/api/admin/stats`);
                        const data = await response.json();
                        if (data.success) {
                            this.stats = data.data.stats;
                            this.authCodes = data.data.authCodes || [];
                            this.showMessage('数据刷新成功', 'success');
                        }
                    } catch (error) {
                        this.showMessage('刷新失败: ' + error.message, 'error');
                    }
                },

                async generateAuthCode(type, count) {
                    try {
                        const response = await fetch(`${this.apiUrl}/api/admin/generate`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                password: this.adminPassword,
                                type: type,
                                count: count
                            })
                        });
                        
                        const data = await response.json();
                        if (data.success) {
                            this.generatedCodes = data.data.codes;
                            await this.refreshStats();
                            this.showMessage(`成功生成 ${count} 个授权码`, 'success');
                        } else {
                            this.showMessage('生成失败: ' + data.message, 'error');
                        }
                    } catch (error) {
                        this.showMessage('生成失败: ' + error.message, 'error');
                    }
                },

                async getAPIKey() {
                    if (!this.authCodeInput.trim()) {
                        this.showMessage('请输入授权码', 'error');
                        return;
                    }

                    try {
                        const response = await fetch(`${this.apiUrl}/api/get-key`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ auth_code: this.authCodeInput })
                        });
                        
                        const data = await response.json();
                        this.apiKeyResult = data;
                        
                        if (data.success) {
                            this.showMessage('密钥获取成功', 'success');
                            await this.refreshStats();
                        } else {
                            this.showMessage('获取失败: ' + data.message, 'error');
                        }
                    } catch (error) {
                        this.showMessage('获取失败: ' + error.message, 'error');
                    }
                },

                async testAPI() {
                    try {
                        const response = await fetch(`${this.apiUrl}/api/admin/stats`);
                        const data = await response.json();
                        
                        if (data.success) {
                            this.showMessage('API连接正常', 'success');
                        } else {
                            this.showMessage('API连接异常', 'error');
                        }
                    } catch (error) {
                        this.showMessage('API连接失败: ' + error.message, 'error');
                    }
                },

                async copyToClipboard(text) {
                    try {
                        await navigator.clipboard.writeText(text);
                        this.showMessage('已复制到剪贴板', 'success');
                    } catch (error) {
                        this.showMessage('复制失败', 'error');
                    }
                },

                showMessage(text, type = 'success') {
                    this.message = { show: true, text, type };
                    setTimeout(() => {
                        this.message.show = false;
                    }, 3000);
                }
            }
        }

        // 初始化应用
        document.addEventListener('alpine:init', () => {
            Alpine.data('app', app);
        });
    </script>
</body>
</html>`;
    
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  }
};