# Markdown 公众号编辑器
一个简单高效的 Chrome 扩展，帮助你使用 Markdown 语法编写微信公众号文章，并自动将内容同步到微信公众号编辑器中。

## 效果预览
![效果预览](demo/preview.png)

## 功能特点
- Markdown实时编辑 ：在侧边栏中使用Markdown语法编写文章
- 自动保存 ：自动保存编辑内容，无需担心内容丢失
- 自动同步 ：将Markdown内容一键同步到微信公众号编辑器
- 精美排版 ：自动应用精美的排版样式，包括标题、段落、列表、代码块等
- 侧边栏模式 ：使用 Chrome 侧边栏功能，不影响公众号编辑器的使用，同时在其他 Tab 也可以显示，很方便搜集资料到编辑器进行信息组织
## 安装方法

### 开发者模式安装
1. 下载本项目的ZIP文件或克隆仓库

2. 打开Chrome浏览器，进入扩展管理页面： chrome://extensions/

3. 开启右上角的"开发者模式"

4. 点击"加载已解压的扩展程序"，选择项目文件夹

## 使用方法
1. 打开微信公众号编辑页面（ https://mp.weixin.qq.com/ ）

2. 点击Chrome工具栏中的扩展图标，打开侧边栏编辑器

3. 在编辑器中使用 Markdown 语法编写文章

4. 内容会自动同步到公众号编辑器中

## Markdown支持

支持标准Markdown语法，包括：

- 标题（H1-H6）
- 段落和换行
- 强调（粗体、斜体）
- 列表（有序、无序）
- 代码块和行内代码
- 链接和图片
- 引用块
- 分割线
- 表格

## 项目结构
```
├── background.js      # 扩展后台脚本
├── content.js         # 内容脚本，用于与公众
号编辑器交互
├── images/            # 图标和图片资源
│   └── icon.png       # 扩展图标
├── manifest.json      # 扩展清单文件
├── marked.min.js      # Markdown解析库
├── sidepanel.css      # 侧边栏样式
├── sidepanel.html     # 侧边栏HTML
└── sidepanel.js       # 侧边栏脚本
```
## 技术实现
- 使用 Chrome 扩展的侧边栏 API 实现编辑器界面
- 使用 marked.js 库解析 Markdown 内容
- 通过 content script 与微信公众号编辑器交互
- 使用 Chrome 存储 API 保存编辑内容
- 自定义渲染器实现精美排版样式

## 注意事项
- 本扩展仅在Chrome浏览器中使用
- 需要在微信公众号编辑页面使用才能正常工作
- 部分复杂的Markdown语法可能在公众号中不被完全支持

## 隐私说明
- 本扩展不会收集或上传您的任何数据
- 所有编辑内容仅保存在您的本地浏览器中
- 不需要任何网络权限，除了与微信公众号页面交互

## 许可证
MIT License

## 贡献指南
欢迎提交问题和功能请求！如果您想贡献代码，请遵循以下步骤：

1. Fork 本仓库
2. 创建您的特性分支 ( git checkout -b feature/amazing-feature )
3. 提交您的更改 ( git commit -m 'Add some amazing feature' )
4. 推送到分支 ( git push origin feature/amazing-feature )
5. 打开一个 Pull Request

## 联系方式
如有任何问题或建议，请通过以下方式联系我们：

- 提交 GitHub Issue
- 联系开发者：kevinY1024(WeChat)