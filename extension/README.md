# X 贴文转图卡 Chrome 扩展

这是油猴脚本的 Chrome / Edge / Arc 未打包版本（Chromium 111+），不需要 Tampermonkey。这个文件夹已带当前脚本和图标；不要和油猴版同时启用。

打开 `chrome://extensions`（Edge：`edge://extensions`），启用「开发者模式」，点「加载已解压的扩展程序」，选择这个 `extension/` 文件夹。

打开或刷新 X。贴文旁的图卡与媒体下载按钮、左栏的聚光都会出现；扩展工具栏图标提供「设置」「聚光」「将当前贴文转成图卡」。长按左栏「聚光」也能开设置。

写帖时点工具栏的翻译按钮，默认使用免密钥的 Microsoft Edge。点旁边箭头可选目标语言或打开翻译设置。扩展选项页也可以改用浏览器本地翻译、混元或 OpenAI 兼容 API。云端服务仅在点击翻译后收到当前草稿文字，首次使用会提示接收方。

开发时修改根目录 `x-to-img.user.js` 主体或扩展里的 `translation.js`、`composer.js` 后运行 `./extension/prepare.sh`，再重新加载扩展并刷新 X。脚本会同步版本、图标和页面逻辑，将两个翻译模块打包到油猴版末尾。扩展单独在隔离环境中加载翻译模块。

目前是本地加载版本，尚未发布到 Chrome Web Store。
