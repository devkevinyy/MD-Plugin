document.addEventListener('DOMContentLoaded', function() {
    const markdownInput = document.getElementById('markdown-input');
    
    // 自动更新状态 - 默认开启
    let autoUpdateEnabled = true;
    let debounceTimer = null;
    
    // 从Chrome存储中加载上次编辑的内容
    chrome.storage.local.get(['markdownContent'], function(result) {
        if (result.markdownContent) {
            markdownInput.value = result.markdownContent;
        }
        
        // 默认开启自动更新，并保存状态
        chrome.storage.local.set({autoUpdateEnabled: true});
    });
    
    // 设置marked选项
    marked.setOptions({
        breaks: true,  // 启用换行符
        gfm: true      // 启用GitHub风格的Markdown
    });
    
    // 自定义渲染器
    const renderer = new marked.Renderer();
    
    // 自定义标题渲染 - 添加内联样式
    renderer.heading = function(text, level) {
        // 确保text是字符串
        const textStr = String(text);
        
        // 基础标题样式 - 添加!important确保样式优先级
        let styles = 'font-family: "方正楷体", "FangZhengKaiTi", "STKaiti", "KaiTi", sans-serif !important; margin-bottom: 30px !important;';
        
        // 如果是二级标题，添加特殊样式
        if (level === 2) {
            styles += 'font-size: 20px !important; font-weight: bold !important; margin-bottom: 25px !important; position: relative !important; padding-bottom: 12px !important;';
            
            // 如果是纯数字的二级标题，使用章节样式
            if (/^\d+$/.test(textStr.trim())) {
                return `<h2 style="${styles} font-weight: bold !important; position: relative !important; margin-bottom: 25px !important; padding-bottom: 12px !important;">${textStr}<span style="position: absolute !important; bottom: 0 !important; left: 0 !important; width: 35px !important; height: 3px !important; background-color: #000 !important;"></span></h2>`;
            }
            
            // 普通二级标题，添加下划线
            return `<h2 style="${styles}">${textStr}<span style="position: absolute !important; bottom: 0 !important; left: 0 !important; width: 35px !important; height: 3px !important; background-color: #000 !important;"></span></h2>`;
        }
        
        // 其他级别标题
        return `<h${level} style="${styles}">${textStr}</h${level}>`;
    };
    
    // 自定义段落渲染 - 添加内联样式
    renderer.paragraph = function(text) {
        return `<p style="margin-bottom: 14px !important; font-size: 14px !important; line-height: 1.7 !important; color: #333 !important; font-family: '方正楷体', 'FangZhengKaiTi', 'STKaiti', 'KaiTi', sans-serif !important;">${text}</p>`;
    };
    
    // 自定义列表渲染 - 添加内联样式
    renderer.list = function(body, ordered, start) {
        const type = ordered ? 'ol' : 'ul';
        const startAttr = (ordered && start !== 1) ? ` start="${start}"` : '';
        return `<${type}${startAttr} style="margin-bottom: 14px !important; padding-left: 20px !important; font-family: '方正楷体', 'FangZhengKaiTi', 'STKaiti', 'KaiTi', sans-serif !important;">${body}</${type}>`;
    };
    
    // 自定义列表项渲染 - 添加内联样式
    renderer.listitem = function(text) {
        return `<li style="font-size: 14px !important; line-height: 1.7 !important; color: #333 !important; margin-bottom: 8px !important; font-family: '方正楷体', 'FangZhengKaiTi', 'STKaiti', 'KaiTi', sans-serif !important;">${text}</li>`;
    };
    
    // 添加自定义代码块渲染 - 添加内联样式
    renderer.code = function(code, language) {
        // 对代码进行HTML转义，防止XSS攻击
        const escapedCode = code.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        
        // 将代码按行分割，并为每一行包裹一个 <code> 标签，添加内联样式
        const lines = escapedCode.split('\n').map((line, index) => 
            `<div style="display: block; position: relative;" class="code-line"><code style="display: block; font-size: 12px; line-height: 1.5; color: #333; white-space: pre; font-family: Consolas, Monaco, 'Andale Mono', monospace;" class="${language ? 'language-' + language : ''}" data-line-number="${index + 1}">${line || ' '}</code></div>`
        ).join('');

        // 使用 <pre> 标签包裹整个代码块，并添加内联样式
        return `<pre style="background-color: #f5f5f5; border-radius: 4px; padding: 12px; margin: 15px 0; overflow: auto; white-space: normal;" class="code-block ${language ? 'language-' + language : ''}">${lines}</pre>`;
    };
    
    // 自定义行内代码渲染 - 添加内联样式
    renderer.codespan = function(code) {
        return `<code style="background-color: #f5f5f5; padding: 2px 4px; border-radius: 3px; font-size: 12px; white-space: pre-wrap; word-wrap: break-word; font-family: Consolas, Monaco, 'Andale Mono', monospace; color: #333;">${code}</code>`;
    };
    
    // 设置渲染器
    marked.use({ renderer });
    
    // 监听输入变化
    markdownInput.addEventListener('input', function() {
        // 保存到Chrome存储
        chrome.storage.local.set({markdownContent: markdownInput.value});
        
        // 使用防抖动，避免频繁更新
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            updateWeixinContent();
        }, 1000); // 1秒后更新
    });
    
    // 更新微信公众号内容
    function updateWeixinContent() {
        // 获取当前活动标签页
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            const activeTab = tabs[0];
            
            // 检查是否获取到活动标签页
            if (!activeTab || !activeTab.url) {
                console.log('无法获取当前标签页信息');
                return;
            }
            
            // 检查是否在微信公众号页面
            if (!activeTab.url.includes('mp.weixin.qq.com')) {
                console.log('当前不是微信公众号编辑页面');
                return;
            }
            
            // 渲染Markdown为HTML
            const markdown = markdownInput.value;
            try {
                const html = marked.parse(markdown);
                
                // 首先尝试注入内容脚本
                chrome.scripting.executeScript(
                    {
                        target: {tabId: activeTab.id},
                        files: ['content.js']
                    },
                    () => {
                        if (chrome.runtime.lastError) {
                            console.error('注入脚本错误:', chrome.runtime.lastError);
                        }
                        
                        // 然后发送消息
                        setTimeout(() => { // 给脚本加载一点时间
                            chrome.tabs.sendMessage(activeTab.id, {
                                action: "replaceContent",
                                html: html
                            }, function(response) {
                                if (chrome.runtime.lastError) {
                                    console.error('发送消息错误:', chrome.runtime.lastError);
                                    return;
                                }
                                
                                if (response && response.success) {
                                    console.log('内容已自动更新');
                                } else {
                                    console.log(response ? response.message : '自动更新失败');
                                }
                            });
                        }, 500);
                    }
                );
            } catch (error) {
                console.error('Markdown解析错误:', error);
            }
        });
    }
});