// 添加这行代码来确认内容脚本已加载
console.log('微信公众号编辑器扩展的内容脚本已加载');

// 添加隐藏指定元素的函数
function hideSpecificElement() {
  const elementToHide = document.evaluate(
    '/html/body/div[4]',
    document,
    null,
    XPathResult.FIRST_ORDERED_NODE_TYPE,
    null
  ).singleNodeValue;
  
  if (elementToHide) {
    console.log('找到需要隐藏的元素，正在隐藏...');
    elementToHide.style.display = 'none';
  } else {
    console.log('未找到指定的元素：/html/body/div[4]');
  }
}

// 在页面加载完成后执行隐藏元素的操作
document.addEventListener('DOMContentLoaded', hideSpecificElement);

// 为了处理可能的动态加载情况，也在window.onload中执行
window.addEventListener('load', hideSpecificElement);

// 检查脚本是否已运行
if (!window.myContentScriptObserver) {
  // 另外，使用MutationObserver监听DOM变化，以防元素是动态添加的
  const observer = new MutationObserver((mutations) => {
    hideSpecificElement();
  });

  // 开始观察文档体的变化，包括子节点的添加或删除
  observer.observe(document.body, { childList: true, subtree: true });

  // 设置一个标志，表示观察者已经设置
  window.myContentScriptObserver = observer;
}

// 监听来自扩展的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('收到来自扩展的消息:', message);
  
  if (message.action === "replaceContent") {
    try {
      // 使用提供的XPath定位编辑器区域
      const xpath = "/html/body/div[2]/div/div/div/div/div[4]/div/div/div[1]/div[3]/div/div[1]/div[3]/div/div/div/div[13]/div[7]/div[2]/div/div[2]/div/div/div/div";
      const editorElement = getElementByXPath(xpath);
      
      console.log('编辑器元素:', editorElement);
      
      if (editorElement) {
        // 直接插入HTML内容，不添加任何样式
        editorElement.innerHTML = message.html;
        
        // 在插入内容后应用内联样式
        applyInlineStyles(editorElement);
        
        sendResponse({ success: true, message: "内容已成功替换并应用样式" });
      } else {
        // 尝试使用更简单的方法查找编辑器
        console.log('通过XPath未找到编辑器，尝试其他方法...');
        const possibleEditors = document.querySelectorAll('[contenteditable="true"]');
        console.log('找到的可编辑元素数量:', possibleEditors.length);
        
        if (possibleEditors.length > 0) {
          // 直接插入HTML内容，不添加任何样式
          possibleEditors[0].innerHTML = message.html;
          
          // 在插入内容后应用内联样式
          applyInlineStyles(possibleEditors[0]);
          
          sendResponse({ success: true, message: "内容已成功替换并应用样式（使用备用方法）" });
        } else {
          sendResponse({ success: false, message: "未找到编辑器元素，请确认您是否在微信公众号编辑页面" });
        }
      }
    } catch (error) {
      console.error('替换内容时出错:', error);
      sendResponse({ success: false, message: `替换失败: ${error.message}` });
    }
  }
  return true; // 保持消息通道开放，以便异步响应
});

// 通过XPath获取元素
function getElementByXPath(xpath) {
  return document.evaluate(
    xpath, 
    document, 
    null, 
    XPathResult.FIRST_ORDERED_NODE_TYPE, 
    null
  ).singleNodeValue;
}

// 注入样式函数
function injectStyles() {
  // 检查是否已经注入样式
  if (document.getElementById('math-learn-injected-styles')) {
    return;
  }
  
  // 创建样式元素
  const styleElement = document.createElement('style');
  styleElement.id = 'math-learn-injected-styles';
  styleElement.textContent = `
    /* 全局字体设置 - 使用方正楷体 */
    body, p, div, span, h1, h2, h3, h4, h5, h6, li, ul, ol {
      font-family: "方正楷体", "FangZhengKaiTi", "STKaiti", "KaiTi", sans-serif !important;
    }
    
    /* 预览内容样式 */
    h1, h2, h3, h4, h5, h6 {
      margin-bottom: 30px !important;
    }
    
    h2 {
      font-size: 20px !important;
      font-weight: bold !important;
      margin-bottom: 25px !important;
      position: relative !important;
      padding-bottom: 12px !important;
    }

    h2::after {
      content: '' !important;
      position: absolute !important;
      bottom: 0 !important;
      left: 0 !important;
      width: 35px !important;
      height: 3px !important;
      background-color: #000 !important;
    }

    p {
      margin-bottom: 14px !important;
      font-size: 14px !important;
      line-height: 1.7 !important;
      color: #333 !important;
    }
    
    /* 无序列表样式 - 使用更强的选择器 */
    ul[class*="list-paddingleft"], ol[class*="list-paddingleft"] {
      margin-bottom: 14px !important;
      padding-left: 20px !important;
    }
    
    ul[class*="list-paddingleft"] li, ol[class*="list-paddingleft"] li,
    ul li, ol li, .rich_media_content ul li, .rich_media_content ol li {
      font-size: 14px !important;
      line-height: 1.7 !important;
      color: #333 !important;
      margin-bottom: 8px !important;
    }

    /* 章节数字样式 */
    .chapter-number {
      font-weight: bold !important;
      position: relative !important;
      margin-bottom: 25px !important;
      padding-bottom: 12px !important;
    }

    .chapter-underline {
      position: absolute !important;
      bottom: 0 !important;
      left: 0 !important;
      width: 35px !important;
      height: 3px !important;
      background-color: #000 !important;
    }
    
    /* 分割线样式 */
    hr {
      height: 1px !important;
      border: none !important;
      background-color: #e0e0e0 !important;
      margin: 40px 0 !important; /* 增加了上下边距从30px到40px */
      position: relative !important;
    }
    
    hr::after {
      content: '❖' !important; /* 更改为更精美的小图案 */
      position: absolute !important;
      top: 50% !important;
      left: 50% !important;
      transform: translate(-50%, -50%) !important;
      background-color: #fff !important;
      padding: 0 20px !important; /* 增加左右内边距 */
      color: #555 !important; /* 调整颜色 */
      font-size: 16px !important; /* 增大字号 */
      font-weight: bold !important;
      text-shadow: 0 0 2px rgba(0,0,0,0.1) !important; /* 增强阴影效果 */
    }
    
    /* 移除所有代码块相关的换行样式，因为已在sidepanel.js中内联处理 */
    pre, code {
      font-family: Consolas, Monaco, 'Andale Mono', monospace !important;
    }

    pre.code-block {
      background-color: #f5f5f5 !important;
      border-radius: 4px !important;
      padding: 12px !important;
      margin: 15px 0 !important;
      overflow: auto !important;
      white-space: normal !important;
    }

    .code-line {
      display: block !important;
      position: relative !important;
      padding-left: 3em !important;
    }

    .code-line:hover {
      background-color: rgba(0, 0, 0, 0.05) !important;
    }

    .code-line code {
      display: block !important;
      font-size: 12px !important;
      line-height: 1.5 !important;
      color: #333 !important;
      white-space: pre !important;
    }

    .code-line code::before {
      content: attr(data-line-number) !important;
      position: absolute !important;
      left: 0 !important;
      width: 2em !important;
      text-align: right !important;
      color: #999 !important;
      padding-right: 0.5em !important;
    }
    
    code {
      font-size: 12px !important;
      line-height: 1.5 !important;
      color: #333 !important;
    }
    
    /* 行内代码样式 */
    p code {
      background-color: #f5f5f5 !important;
      padding: 2px 4px !important;
      border-radius: 3px !important;
      font-size: 12px !important;
      white-space: pre-wrap !important;
      word-wrap: break-word !important;
    }
    
    /* 代码高亮 */
    .hljs-keyword, .hljs-selector-tag, .hljs-title, .hljs-section, .hljs-doctag, .hljs-name, .hljs-strong {
      color: #0033B3 !important;
      font-weight: bold !important;
    }
    
    .hljs-comment {
      color: #808080 !important;
      font-style: italic !important;
    }
    
    .hljs-string, .hljs-attr, .hljs-template-tag {
      color: #008000 !important;
    }
    
    .hljs-number, .hljs-literal {
      color: #0000FF !important;
    }
    
    .hljs-variable, .hljs-tag, .hljs-regexp, .hljs-meta {
      color: #BC5454 !important;
    }
    
    .hljs-function, .hljs-built_in {
      color: #7D2727 !important;
    }
  `;
  
  // 将样式添加到文档头部
  document.head.appendChild(styleElement);
}

// 遍历HTML节点并应用内联样式
function applyInlineStyles(rootElement) {
  console.log('开始应用内联样式到所有节点...');
  
  // 基础字体和颜色变量
  const baseFontFamily = '"Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif';
  const baseTextColor = '#3e3e3e';
  const baseFontSize = '15px';
  const baseLineHeight = '1.7';
  
  // 处理标题元素
  const headings = rootElement.querySelectorAll('h1, h2, h3, h4, h5, h6');
  headings.forEach(heading => {
    const level = parseInt(heading.tagName.substring(1));
    
    // 基础标题样式
    let styles = `font-family: ${baseFontFamily}; margin-bottom: 20px; color: #222; line-height: 1.4;`;
    
    // 根据标题级别设置不同的样式
    if (level === 1) {
      styles += 'font-size: 24px; font-weight: bold; margin-top: 30px;';
    } else if (level === 2) {
      styles += 'font-size: 20px; font-weight: bold; margin-top: 25px; padding-bottom: 12px; position: relative;';
      
      // 添加下划线元素作为子元素，而不是使用border-bottom
      const underline = document.createElement('div');
      underline.setAttribute('style', 'position: absolute; bottom: 0; left: 0; width: 35px; height: 3px; background-color: #000;');
      heading.appendChild(underline);
    } else if (level === 3) {
      styles += 'font-size: 18px; font-weight: bold; margin-top: 20px;';
    } else {
      styles += 'font-size: 16px; font-weight: bold; margin-top: 15px;';
    }
    
    heading.setAttribute('style', styles);
  });
  
  // 处理段落元素
  const paragraphs = rootElement.querySelectorAll('p');
  paragraphs.forEach(p => {
    p.setAttribute('style', `margin-bottom: 16px; font-size: ${baseFontSize}; line-height: ${baseLineHeight}; color: ${baseTextColor}; font-family: ${baseFontFamily};`);
  });
  
  // 处理列表元素
  const lists = rootElement.querySelectorAll('ul, ol');
  lists.forEach(list => {
    list.setAttribute('style', `margin-bottom: 16px; padding-left: 26px; font-family: ${baseFontFamily};`);
  });
  
  // 处理列表项元素
  const listItems = rootElement.querySelectorAll('li');
  listItems.forEach(item => {
    item.setAttribute('style', `font-size: ${baseFontSize}; line-height: ${baseLineHeight}; color: ${baseTextColor}; margin-bottom: 8px; font-family: ${baseFontFamily};`);
  });
  
  // 处理代码块
  const preBlocks = rootElement.querySelectorAll('pre');
  preBlocks.forEach(pre => {
    // 创建代码块容器
    const codeContainer = document.createElement('div');
    codeContainer.setAttribute('style', 'background-color: #f8f8f8; border-radius: 4px; padding: 16px; margin: 16px 0; overflow: auto; border: 1px solid #e8e8e8;');
    
    // 将pre的内容移到新容器中
    while (pre.firstChild) {
      const child = pre.firstChild;
      pre.removeChild(child);
      codeContainer.appendChild(child);
    }
    
    // 替换原始pre元素
    pre.parentNode.replaceChild(codeContainer, pre);
    
    // 处理代码行
    const codeElements = codeContainer.querySelectorAll('code');
    codeElements.forEach(code => {
      code.setAttribute('style', `display: block; font-family: Consolas, Monaco, "Andale Mono", monospace; font-size: 13px; line-height: 1.5; color: ${baseTextColor}; white-space: pre;`);
    });
  });
  
  // 处理行内代码
  const inlineCodes = rootElement.querySelectorAll('p code, li code, h1 code, h2 code, h3 code, h4 code, h5 code, h6 code');
  inlineCodes.forEach(code => {
    code.setAttribute('style', 'background-color: #f8f8f8; padding: 2px 5px; border-radius: 3px; font-size: 13px; font-family: Consolas, Monaco, "Andale Mono", monospace; color: #d14; border: 1px solid #e8e8e8;');
  });
  
  // 处理分割线
  const hrs = rootElement.querySelectorAll('hr');
  hrs.forEach(hr => {
    // 创建一个简单的分割线
    const hrContainer = document.createElement('div');
    hrContainer.setAttribute('style', 'height: 1px; background-color: #e0e0e0; margin: 40px 0; border: none;');
    
    // 替换原始hr元素
    hr.parentNode.replaceChild(hrContainer, hr);
  });
  
  // 处理链接
  const links = rootElement.querySelectorAll('a');
  links.forEach(link => {
    link.setAttribute('style', 'color: #576b95; text-decoration: none; border-bottom: 1px solid #d3d3d3;');
  });
  
  // 处理图片
  const images = rootElement.querySelectorAll('img');
  images.forEach(img => {
    // 创建图片容器
    const imgContainer = document.createElement('div');
    imgContainer.setAttribute('style', 'text-align: center; margin: 16px 0;');
    
    // 设置图片样式
    img.setAttribute('style', 'max-width: 100%; height: auto; display: inline-block;');
    
    // 如果图片有alt属性，添加图片说明
    if (img.alt && img.alt.trim() !== '') {
      const caption = document.createElement('div');
      caption.textContent = img.alt;
      caption.setAttribute('style', `font-size: 13px; color: #888; margin-top: 8px; font-family: ${baseFontFamily};`);
      
      // 将图片和说明添加到容器
      const parent = img.parentNode;
      parent.removeChild(img);
      imgContainer.appendChild(img);
      imgContainer.appendChild(caption);
      parent.appendChild(imgContainer);
    }
  });
  
  // 处理引用块
  const blockquotes = rootElement.querySelectorAll('blockquote');
  blockquotes.forEach(blockquote => {
    blockquote.setAttribute('style', 'padding: 10px 15px; margin: 16px 0; border-left: 4px solid #dfe2e5; background-color: #f8f8f8;');
    
    // 处理引用块中的段落
    const paragraphs = blockquote.querySelectorAll('p');
    paragraphs.forEach(p => {
      p.setAttribute('style', `margin-bottom: 8px; font-size: ${baseFontSize}; line-height: ${baseLineHeight}; color: #666; font-family: ${baseFontFamily};`);
    });
  });
  
  // 处理表格
  const tables = rootElement.querySelectorAll('table');
  tables.forEach(table => {
    table.setAttribute('style', 'border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 14px;');
    
    // 处理表头
    const ths = table.querySelectorAll('th');
    ths.forEach(th => {
      th.setAttribute('style', 'border: 1px solid #e8e8e8; padding: 8px; text-align: left; background-color: #f8f8f8; font-weight: bold;');
    });
    
    // 处理表格单元格
    const tds = table.querySelectorAll('td');
    tds.forEach(td => {
      td.setAttribute('style', 'border: 1px solid #e8e8e8; padding: 8px; text-align: left;');
    });
  });
  
  console.log('内联样式应用完成');
}