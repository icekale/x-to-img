# X 贴文转图卡

刷 X 的时候经常想把一条帖丢进微信群，丢链接又经常打不开。我就在分享按钮旁边加了个图标：点一下出一张图，默认浅色深色跟着 X 走，设置里也能锁浅色或深色。直接粘贴。复制不了就下载。

<img src="docs/demo-light.jpg" width="280" alt="浅色图卡">
<img src="docs/demo-dark.jpg" width="280" alt="深色图卡">

图上是帖子本身：谁发的、写了什么、配图、引用、投票、链接卡片。视频在图卡上是封面。没有渐变框。右下角是这条帖的二维码。

时间线上折叠的正文会先试着展开，展不开会提醒你点进帖再出。私密帖只要你自己看得见就能出。图卡从当前页读取内容。

## AI 贴文总结

点图卡、下载旁边的星光按钮即可总结。首次使用在「设置 → AI 设置」里填写 OpenAI Chat Completions 兼容地址和可选的 API Key，点「拉取模型列表」。输入关键词可筛选模型，唯一匹配时按回车或移开焦点会自动填入完整 ID。也可以直接填写模型 ID。点「测试连接」验证后保存。已配置过自定义翻译的用户可直接沿用。翻译源选择「自定义 LLM」即可共用这套配置。

长文点击后直接发送当前贴文正文，短文会先询问是否继续。默认阈值为 280，一个汉字计 2，英文字母计 1，等于阈值时也会询问。折叠帖会优先读取全文，仍被截断时请打开详情重试。可在 AI 设置中调整阈值、总结语言或关闭按钮。

摘要默认使用简体中文，显示在正文下方。生成中再点一次按钮可以取消。生成后可以复制、收起或重新生成。当前页面最多缓存 50 条摘要，收起再展开直接使用缓存，刷新页面后清空。

## 发帖翻译

写好草稿，点发帖工具栏里的「译成英语」立即翻译。普通短译文直接替换原文。遇到长译文、富文本或换行变化，输入框下方会显示预览，点「一键填入」替换整段草稿，也可以复制译文。箭头可换语言，切换时从原文重新翻译。点「撤销翻译」恢复原文，手动编辑后撤销记录自动清除。翻译中再点一次即可取消。发帖仍由你操作。

在「设置 → AI 设置」中选翻译源，也可以从语言菜单底部进入。默认使用免密钥的 Microsoft Edge。点击翻译或为草稿切换目标语言时，当前草稿文字会直接发送至所选云端服务。Edge 使用微软浏览器内部接口，可用性和限流规则可能变化。

- **浏览器本地翻译** 在设备上处理，首次使用可能下载语言包。需要浏览器支持 Translator API。
- **腾讯混元** 通过硅基流动的 `tencent/Hunyuan-MT-7B` 翻译，需要个人 API Key，费用以平台为准。[获取密钥](https://cloud.siliconflow.cn/account/ak) · [价格](https://www.siliconflow.cn/pricing)
- **自定义** 支持 OpenAI Chat Completions 兼容服务。填写 `https://example.com/v1` 或完整的 `/chat/completions` 地址、模型 ID 和可选的 API Key。本机服务可用 `http://127.0.0.1:11434/v1`。切换地址后重新填写密钥。

扩展按需请求访问所选 API 域名。油猴版只预声明媒体、内置服务、`api.openai.com` 和本机地址。使用其他接口时，请在脚本管理器中只授权对应域名。若管理器拦截请求，可在脚本的用户自定义 `@connect` 列表添加该域名，例如 `api.example.com`。

自定义模型和硅基流动的 API Key 使用 AES-256-GCM 在本地加密，首次读取旧配置时自动迁移。在 AI 设置中可输入新密钥替换，或点「清除密钥」后保存。扩展将不可导出的加密密钥保存在扩展专属 IndexedDB。油猴版将解密材料和密文分别保存在脚本管理器的两个存储项中，完整脚本数据备份含有两者，请妥善保管。若解密材料丢失，重新填写 API Key 即可。

时间线也顺手管了：

- **藏黄推、引流机器人和广告。** 强度、屏蔽词、白名单自己定。已关注的默认不藏。白名单里的号不当黄推藏，成人内容提示也会揭开。广告按推广标来认，普通视频不会被误伤。
- **一键下原图、视频、GIF。** 分享旁边那个下载按钮，没媒体的帖不出现。多个文件打成 ZIP，文件名能写 `{handle} {id} {name} {date} {n}`。
- **多图排成网格。**
- **揭开年龄遮罩。** 帖里的成人内容提示、个人资料敏感页，只在当前页拿掉，不改你的 X 账号设置。片子还在。
- **整页聚光。** 左侧栏「更多」上面进入，光带跟当前帖走，周围用纸色压对比，不遮、不虚化。点赞、进帖都还能用。七张纸、长帖开窗、跟随都能改，浅色深色分开记。j/k 换帖，Shift 点帖对准，F 跟随。Alt+S 也能开。

设置在油猴菜单或扩展图标里，长按左侧栏「聚光」也能开。改完立刻生效。图卡颜色、二维码、互动数都在里面。

[Greasy Fork 上安装](https://greasyfork.org/zh-CN/scripts/595869-x-%E8%B4%B4%E6%96%87%E8%BD%AC%E5%9B%BE%E5%8D%A1)。先装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)，再点安装，刷新 x.com。也可以直接打开 [`x-to-img.user.js`](https://github.com/icekale/x-to-img/raw/main/x-to-img.user.js)。

也可以当 Chrome / Edge / Arc 扩展本地加载，不用油猴。`extension/` 已带当前脚本和图标；不要和油猴同时开。

打开 `chrome://extensions`（Edge 是 `edge://extensions`），打开「开发者模式」，「加载已解压的扩展程序」，选仓库里的 `extension/`。打开 x.com，工具栏图标里是设置、聚光、出图卡。还没上架。

开发时修改主脚本、`extension/translation.js`、`extension/summary.js` 或 `extension/composer.js` 后，运行 `./extension/prepare.sh`。它会将 AI 模块打包进油猴版，并单独加载扩展的隔离脚本。在扩展管理页重新加载，再刷新 X。

# X Post to Image Card

I got tired of pasting x.com links into chats that don't unfurl them. There's a small icon next to Share. Click it and you get a card on the clipboard. Light or dark follows X unless you lock it in Settings. If the clipboard is blocked, it downloads a PNG.

It picks up who posted, the text, photos, quotes, polls, and link cards. Videos are just the thumbnail on the card. No gradient frame. The corner QR is this post's link.

Collapsed timeline text is expanded when possible. Otherwise it asks you to open the post. Locked posts work if you can already see them.

Click the sparkles icon to summarize a post with your own OpenAI-compatible model. Configure the endpoint, model and optional API key in AI Settings. Select the custom LLM as your translation provider to reuse it for drafts. Posts up to 280 weighted characters ask for confirmation before sending. You can adjust the threshold and output language. Summaries appear below the post and stay cached until you refresh the page.

Translate drafts from the composer toolbar. Short translations replace the draft directly. Long translations, rich text and changes to line breaks trigger an inline preview with buttons to replace the draft or copy the translation. The arrow changes languages, and Undo restores your original until you edit again. The default Edge endpoint requires no API key and can change or rate-limit requests. Cloud translation sends the draft text directly to the selected service when you click Translate or switch target languages. Settings also offers on-device translation, Hunyuan via SiliconFlow and custom OpenAI-compatible Chat Completions endpoints.

The extension requests access to the selected host. For custom hosts, allow the API domain in your userscript manager's `@connect` settings. Existing API keys migrate to local AES-256-GCM encryption on first use. The extension keeps a non-exportable key in its own IndexedDB. Full userscript backups include both the ciphertext and the separate decryption key. Keep backups private and re-enter API keys if the decryption key is lost.

Also on the timeline:

- **Hide adult spam, bait bots, and ads.** Strength, block words, allowlist. Accounts you follow stay visible by default. Allowlisted handles aren't treated as spam, and their adult-content warnings come off too. Ads are the promoted ones.
- **Download photos, videos, and GIFs.** The download icon only shows when the post has media. ZIP when there's more than one file. Names can use `{handle} {id} {name} {date} {n}`.
- **Photo grid** for multi-image posts.
- **Lift age covers** and the sensitive-profile prompt on this page only. The video stays put.
- **Whole-page spotlight.** Enter it above More in the left rail. The band hugs the current post; everything else drops to a paper veil — no cover, no blur. Likes and opening a post still work. Seven papers, a long-post window, and follow are in Settings; light and dark are remembered separately. Use j/k to move posts, Shift-click to pin one, or F to follow. Alt+S toggles it.

Settings live in the userscript menu or the extension icon; a long-press on Spotlight in the left rail also opens them. Changes apply immediately. Card color, QR, and stats live there.

[Install from Greasy Fork](https://greasyfork.org/en/scripts/595869). You'll need [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/). Or open [`x-to-img.user.js`](https://github.com/icekale/x-to-img/raw/main/x-to-img.user.js) directly.

You can also load it as an unpacked Chrome / Edge / Arc extension. `extension/` already contains the current script and icons. Don't run it next to the userscript.

Open `chrome://extensions` (or `edge://extensions`), turn on Developer mode, Load unpacked, and pick `extension/`. On x.com the toolbar icon is Settings, Spotlight, and Make card. Not on the Chrome Web Store yet.

After changing `x-to-img.user.js` in this repository, run `./extension/prepare.sh`, then click Reload on the extension-management page.

本地看一眼：

```bash
python3 -m http.server 8765
```

http://127.0.0.1:8765/preview.html

MIT
