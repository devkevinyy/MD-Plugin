// 监听扩展安装或更新
chrome.runtime.onInstalled.addListener(function() {
    console.log('Markdown公众号编辑器已安装');
    
    // 设置侧边栏行为，点击扩展图标时打开侧边栏
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
        .catch((error) => console.error('设置侧边栏行为错误:', error));
});

// 监听扩展图标点击
chrome.action.onClicked.addListener((tab) => {
    // 打开侧边栏
    chrome.sidePanel.open({ tabId: tab.id })
        .catch((error) => console.error('打开侧边栏错误:', error));
});