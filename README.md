# Xink · X 增强助手

**v0.36.1**　用 Xink 整理时间线、导出贴文、生成图卡和批量下载媒体。贴文漏斗里可以添加作者标签、关注关键词、识别图片文字和分析线程。点「AI 回复」可起草回复，发帖或回复时可直接翻译草稿。

[安装或更新脚本](https://raw.githubusercontent.com/icekale/x-to-img/main/x-to-img.user.js) · [自定义 API 域名授权](#自定义-api-域名授权) · [扩展安装说明](extension/README.md) · [English](#xink--x-assistant)

<img src="docs/demo-light.jpg" width="280" alt="浅色图卡">
<img src="docs/demo-dark.jpg" width="280" alt="深色图卡">

## 安装与上手

Xink 原名「X 贴文转图卡」。升级时若脚本管理器把 Xink 识别为新脚本，先停用旧版，确认新脚本中的设置后再清理旧版。安装完成后刷新 x.com，同一浏览器只启用一个版本。

- **脚本版**　先安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)，再打开 [GitHub 最新脚本](https://raw.githubusercontent.com/icekale/x-to-img/main/x-to-img.user.js) 或 [Greasy Fork 安装页](https://greasyfork.org/zh-CN/scripts/595869)，按提示安装。
- **Chrome、Edge 或 Arc 扩展**　下载并解压仓库，在扩展管理页启用「开发者模式」，点「加载已解压的扩展程序」，选择 `extension/` 文件夹。[详细步骤](extension/README.md)

图卡、媒体下载和默认的 Microsoft Edge 翻译都可以直接用。**AI 总结和回复需要配置自己的模型**，也可以让翻译共用这套配置。

## 贴文转图卡

点分享旁的图卡图标，图片会复制到剪贴板。浏览器限制复制时会自动下载 PNG。图卡默认跟随 X 的浅色或深色主题，可在设置中调整主题、二维码和互动数据。

图卡包含作者、正文、配图、引用、投票和链接卡片。视频显示封面，扫描右下角的二维码即可打开原帖。图卡每张源图上限 8 MiB。加载失败时，可在编辑器重试图片或关闭配图。

**右键、长按或 Shift + 单击图卡按钮**打开编辑器。可预览经典、X 原生、极简、渐变、阅读、纯文字六种模板，调整字号、边距、圆角和颜色，分别控制头像、作者、时间、配图、互动数据和二维码。单次编辑只用于当前导出。在「图卡与媒体」中设置单击复制时使用的默认模板。

- **译文、双语和摘要**　选择内容后点「生成译文」或「生成摘要」。优先复用当前页面已有结果。缺少译文时，按阅读翻译的目标语言逐条翻译选中正文。摘要会合并选中正文，短文先确认。云端请求可能产生费用。手动生成译文无需开启自动翻译。
- **线程图卡**　在详情页勾选同一作者连续、已加载的贴文，或点「全选」。遇到其他作者或折叠过滤的贴文时停止。可保留各帖配图与原帖二维码。
- **导出**　支持 1×、2×、3× 三种清晰度，单页 PNG 可复制或下载，JPEG 可下载。过长的内容会自动分页，按顺序打包下载 ZIP。

时间线上折叠的正文会先试着展开，展不开会提醒你点进帖再出。私密帖只要你自己看得见就能出。图卡从当前页读取内容。

## AI 贴文总结、追问和拟回复

点贴文操作栏里、图卡和下载图标旁的**星光按钮**即可总结。已配置自定义翻译的用户可直接沿用同一个模型。首次配置按以下步骤操作。

1. 在 x.com 打开脚本管理器菜单，点「AI 设置」直达「AI 助手」。扩展版从工具栏图标进入「设置 → AI 助手 → 在扩展中编辑 AI 设置」。
2. 填写服务商提供的 OpenAI Chat Completions 兼容地址和 API Key。免密钥服务可留空。更换地址后需要重新填写密钥。
3. 点「拉取模型列表」。输入关键词筛选，只有一个匹配项时按回车或移开焦点即可填入完整 ID。服务商未提供列表时，直接填写模型 ID。
4. 点「测试连接」，看到「连接成功」后点「保存」。若出现跨域请求提示，按下方的[域名授权步骤](#自定义-api-域名授权)操作。
5. 在「翻译设置」将翻译源选为「自定义 LLM」，即可使用分配给翻译的模型。

在「AI 助手」点「新增」，可为不同服务商或模型分别填写配置名称、API 地址、密钥和模型名。旧配置会作为第一项保留。「模型分配」可分别指定贴文总结、翻译和智能过滤使用的配置。删除前先把关联的功能切换到其他配置。更换地址时需重新输入已保存的密钥。

展开「系统提示词」可分别编辑三个任务的指令，或逐项恢复默认。`{language}` 代表目标语言。翻译提示词用于自定义 LLM。修改后点「保存」。

拉取模型默认请求 `GET /v1/models`，可填基础地址、完整的 `/v1/chat/completions` 或 `/v1/models` 地址。若地址是 `https://example.com/models`，Xink 会把 `/models` 作为服务前缀。若要请求根路径下的 `GET /models`，请填写 `https://example.com/chat/completions`。服务商可能单独限制模型列表权限。遇到 401 或 403 请检查密钥和授权，遇到 404 请核对接口路径，也可以手动输入模型 ID 测试连接。

服务商使用其他路径时，展开「自定义模型列表路径」，填入 `/models` 或 `/api/catalog` 这样的同域路径。列表支持刷新和搜索，每个配置保留最近保存的 5 个模型名。点「连接诊断」可以分开查看列表与模型的请求结果及耗时。已填模型名时会发送一次简短的测试请求，可能产生费用。复制脱敏报告会省略域名、路径、密钥、模型名及响应正文。

长文点击后直接发送当前贴文正文，短文会先询问是否继续。默认阈值为 280，一个汉字计 2，英文字母计 1，等于阈值时也会询问。折叠帖会优先读取全文，仍被截断时请打开详情重试。可在 AI 设置中调整阈值、总结语言或关闭按钮。

摘要默认使用简体中文，显示在正文下方。生成中再点一次按钮可以取消。生成后可以复制、收起或重新生成。当前页面最多缓存 50 条摘要和 150 条译文。同一配置下相同内容可复用结果，重新生成会发起新请求。这份页内缓存可在「AI 助手」关闭，在「数据管理」清除，刷新页面后清空。

在「AI 助手 → 贴文总结」选择**一句话、要点或详细摘要**。默认使用要点，线程和图卡也沿用此设置。在摘要上方可临时切换模式，每种模式单独缓存。

点星光旁带闪光的气泡按钮 **「AI 回复」**，即可预览本帖的回复草稿。点击会直接把原帖正文、语气和语言发给总结模型，短帖也会直接生成，可能产生费用。默认使用友好自然的语气，语言跟随原帖，无法识别时使用总结语言。

可调整语气和语言后点「重新生成」。点「填入回复框」将草稿放进本帖的空白回复框，检查或修改后自行发布。已有草稿时可点「复制」后手动粘贴。

想先选语气和语言，可在摘要下方点「拟回复」，或右键点星光按钮打开面板，再点「拟回复」。同一面板的「追问」会将原文、当前问题和最近三轮问答发给总结模型。线程追问包含参与总结的整组正文。关闭面板后清空对话。

## 复制与导出

从贴文漏斗选择「复制与导出」，支持纯文本、Markdown、双语 Markdown、摘要与原文、JSON 和自定义模板。双语和摘要格式使用当前页面已有的译文或摘要。模板可用 `{author}`、`{handle}`、`{date}`、`{text}`、`{translation}`、`{summary}`、`{url}`，复制或下载后在本机记住模板。收藏请使用 X 自带的书签。

**从旧版升级到 v0.35.0**　阅读库已移除。旧收藏、备注与历史片段仍保存在原安装中，旧历史的 7／30／90 天自动清理已停止。升级前可在旧版阅读库导出收藏、清空历史，并单独复制自定义模板。新版使用独立的导出模板。已升级的用户可在同一安装中临时切回 v0.34.0 导出，保留原安装与存储。

如需永久清除旧数据，请先导出所需内容，再在脚本管理器的脚本存储页仅删除 `xink-library-v1` 和 `xink-visits-v1`。

要永久清除扩展旧数据，请先导出所需内容，再从 `chrome://extensions` 打开 Xink 的 Service Worker 控制台，运行 `await chrome.storage.local.remove(["xink-library-v1", "xink-visits-v1"])`。

## 阅读增强

- **单帖翻译和划词翻译。** 点星光旁的翻译图标翻译整帖，再点可收起。只想看某一句时，在正文中选中文字，点「翻译选中内容」。选中时只显示按钮，点击后才翻译选段。两个按钮都能在「翻译设置 → 阅读翻译」中单独关闭。手动翻译使用阅读语言，自动翻译关闭时也能用。
- **翻译术语表。** 在「翻译设置」中每行写一组 `原词 = 译词`，例如 `AI agent = 智能体` 或 `Xink = Xink`。区分大小写，优先匹配较长的词。阅读、划词、图卡和草稿共享通用术语，同名词优先使用目标语言的译词。支持 JSON 导入导出。选中正文后点「加术语」可直接保存到阅读语言。译词在本机替换。
- **阅读翻译。** 在「翻译设置 → 翻译服务」选择翻译源，再到「阅读翻译」开启自动翻译，选择阅读语言和双语或仅译文模式。默认关闭。阅读可单独设置翻译源和目标语言。使用云端服务时，可见的外语贴文正文会自动发给所选服务，可能产生费用。
- **作者线程总结。** 在详情页，星光旁的列表图标显示当前可总结的条数。点击后将同一作者连续、已加载的贴文合并为一次请求。遇到其他作者或被过滤的贴文时停止，短线程先确认。
- **自动展开。** 在「设置 → 阅读增强」开启。优先使用页面已有的全文，也可触发原位展开。只能跳转查看的贴文保留原链接。
- **阅读位置和已读标记。** 可分别开启。在同一标签页从详情返回时间线时尝试恢复原位置。贴文在前台可见约 2 秒后标记已读，本地保留最近 1,000 个贴文 ID，可在设置中清除。
- **页面精简。** 趋势、推荐关注、Grok 和 Premium 入口可分别隐藏。

- **按作者翻译。** 打开贴文漏斗里的「@账号 的翻译偏好」，选择始终翻译、永不自动翻译或跟随全局。可指定翻译源、目标语言和显示方式。「始终翻译」即使全局自动翻译关闭也会处理可见外语贴文。选择「恢复全局」后保存可删除偏好。最多保存 500 个账号。
- **译文操作。** 点译文上方的「···」临时切换翻译源或双语显示。重新翻译会跳过缓存。「翻译设置 → 阅读翻译 → 长文分段对照」开启后先翻译首段，点「翻译下一段」继续。可单独展开原文，全部译完后可复制整篇。每段可能单独计费。
- **本机译文缓存。** 默认关闭，可选 1、7 或 30 天。仅保存阅读译文、匹配摘要和时间，扩展上限 30 MiB，脚本上限 4 MiB，按存储分区淘汰，过期后停止复用并在访问对应分区时清理。草稿、划词、识别到保护标记的贴文和隐私窗口跳过持久化。脚本管理器无法确认隐私状态时也会跳过。可在阅读翻译设置中单独清空。作者偏好和缓存由同一安装内的账号共用。
- **备用翻译服务。** 默认关闭。可按顺序指定两个备用服务，发生超时、限流或服务故障时可能将贴文、划词、图卡或草稿转发给其他服务并产生额外费用。本地翻译转云端需另行勾选。带原帖的回复、改写和回译不自动切换。

## 发帖翻译

在「翻译设置 → 翻译服务」可分别选择发帖、回复、阅读与图卡的翻译源。回复和阅读默认跟随发帖。划词使用阅读翻译源。检测到多条候选原帖时使用回复翻译源，省略原帖上下文。完全未识别出回复框时使用发帖设置。回复框和双向翻译中手选的语言只对当前草稿生效。

- 在「发帖翻译」可单独设置回复语言。开启「回复时跟随原帖语言」后优先采用原帖语言。开启双向翻译后，输入已是目标语言时可切换到第二语言。两种语言都使用拉丁字母时，识别依赖浏览器已安装的语言检测器。识别不准时可用工具栏箭头手选。
- 点箭头选择「预览与优化译文」，可查看估算的加权字数。自定义模型还支持翻译风格、润色和智能缩短。开启「预览时自动回译」后，短译文也先预览，回译语言与译文语言不同时由同一服务回译。改写和回译可能额外计费。
- 跟随原帖语言、双向翻译、回译和「翻译回复时参考原帖」默认关闭。开启参考原帖后，手动或自动翻译回复时会向自定义模型附送原帖正文前 1,200 个字符。原帖可能误导模型，请核对预览后再填入。混元仅用于翻译和回译。

**自动翻译草稿默认关闭。** 在「翻译设置 → 翻译服务」选择翻译源，在「发帖翻译」选择目标语言，勾选「自动翻译草稿」并保存。发帖或回复时停笔约 1 秒，输入框下方会出现译文。继续输入会取消旧译文，中文输入法会等选词结束再翻译。点「一键填入」替换草稿，点「撤销翻译」恢复原文。

使用云端翻译时，每次符合条件的停顿都会将当前草稿发给所选服务，可能产生费用。选择「浏览器本地翻译」可在本机处理。

写好草稿，点发帖工具栏里的「译成英语」立即翻译。普通短译文直接替换原文。遇到长译文、富文本或换行变化，输入框下方会显示预览，点「一键填入」替换整段草稿，也可以复制译文。箭头可换语言，切换时从原文重新翻译。点「撤销翻译」恢复原文，手动编辑后撤销记录自动清除。翻译中再点一次即可取消。发帖仍由你操作。

在「设置 → 翻译设置」中选翻译源，也可以从语言菜单底部进入。默认使用免密钥的 Microsoft Edge。点击翻译或为草稿切换目标语言时，当前草稿文字会直接发送至所选云端服务。Edge 使用微软浏览器内部接口，可用性和限流规则可能变化。

- **浏览器本地翻译** 在设备上处理，首次使用可能下载语言包。需要浏览器支持 Translator API。
- **腾讯混元** 通过硅基流动的 `tencent/Hunyuan-MT-7B` 翻译，需要个人 API Key，费用以平台为准。[获取密钥](https://cloud.siliconflow.cn/account/ak) · [价格](https://www.siliconflow.cn/pricing)
- **自定义** 支持 OpenAI Chat Completions 兼容服务。填写 `https://example.com/v1` 或完整的 `/chat/completions` 地址、模型 ID 和可选的 API Key。本机服务可用 `http://127.0.0.1:11434/v1`。切换地址后重新填写密钥。

## 自定义 API 域名授权

油猴版通过 `@connect *` 支持自定义 API 域名。首次点「拉取模型列表」或「测试连接」时，Tampermonkey 可能会询问是否允许访问服务商的域名。**已经显示「连接成功」就可以直接保存。**

| 填写位置 | 示例 | 填写内容 |
| --- | --- | --- |
| 插件的「API 地址」 | `https://api.example.com/v1` | 服务商提供的完整地址，保留协议和路径 |
| Tampermonkey 的「用户域名白名单」 | `api.example.com` | 只填主机名，省略协议、端口、路径和密钥 |

请把示例换成自己服务商的实际地址。如果本机接口是 `http://127.0.0.1:11434/v1`，主机名就是 `127.0.0.1`。

### Tampermonkey（篡改猴）

**出现授权窗口时**，核对脚本名和目标域名。临时测试可选「允许一次」，长期使用可选「总是允许此域名」。仅允许一次时，后续测试连接或总结可能再次询问。

**出现「油猴已拦截」时**，重试并允许访问该域名。若没有授权弹窗，可在 Xink 的脚本设置里手动授权。

1. 点浏览器工具栏的 Tampermonkey 图标，打开「管理面板」。
2. 在「已安装脚本」中点「Xink · X 增强助手」的名称或编辑图标，打开该脚本的「设置」标签页。
3. 找到「XHR 安全」（XHR Security）。如果「用户域名黑名单」里有目标域名，先移除该条目。
4. 在「用户域名白名单」（User domain whitelist）下点「添加」，输入实际主机名并保存。只授权需要的域名，避免使用 `*`。
5. 回到 X，刷新页面，重新打开「AI 设置」。若刚才的内容还没保存，重新填写后点「测试连接」，看到「连接成功」后保存。[Tampermonkey 域名权限说明](https://www.tampermonkey.net/documentation.php?q=connect)

### Violentmonkey（暴力猴）与独立扩展

- **Violentmonkey** 通常直接点「测试连接」即可。若请求被拦截，检查管理器的网络访问黑名单。若浏览器将该扩展限制为「在特定网站上」，在扩展详情的「网站访问权限」中添加 API 站点后重试。[请求接口说明](https://violentmonkey.github.io/api/gm/) · [网络访问黑名单说明](https://github.com/violentmonkey/violentmonkey/releases/tag/v2.21.0)
- **独立扩展版** 在拉取模型、测试或保存时按需申请站点访问权限。扩展在请求自定义模型或混元前复核授权。撤销权限后，回到 AI 或翻译设置，核对域名并重新授权保存。

### 连接失败时怎么排查

- **请求失败，请检查网络和域名权限**　检查上面的域名授权、服务地址和网络。远程服务使用 HTTPS，本机服务可使用 HTTP。
- **重定向或响应过大**　填写服务商提供的最终接口地址。模型列表、翻译与 AI 请求的单次响应上限均为 8 MiB，流式响应按整次请求累计。列表超限时可手动填写模型 ID。
- **HTTP 401 或 403**　核对 API Key 和账号的接口访问权限。
- **暂无可用模型**　向服务商确认模型 ID，手动填写后点「测试连接」。

## 密钥与隐私

自定义模型和硅基流动的 API Key 使用 AES-256-GCM 在本地加密，首次读取旧配置时自动迁移。在 AI 设置中可输入新密钥替换，或点「清除密钥」后保存。扩展将不可导出的加密密钥保存在扩展专属 IndexedDB。油猴版将解密材料和密文分别保存在脚本管理器的两个存储项中，完整脚本数据备份含有两者，请妥善保管。若解密材料丢失，重新填写 API Key 即可。

## 时间线规则、AI 分析与批量下载

- **时间线规则**　在「设置 → 内容净化」创建规则，或从贴文漏斗打开「时间线规则」预填作者。可选全部或单个分区。作者、两个正文关键词、贴文语言可选「全部满足」或「任一满足」，排除词优先。账号精确匹配，关键词忽略大小写和空白。高亮须匹配至少一个关键词。点「预览命中」可在保存前查看当前页面已加载的匹配贴文。选择「关注并高亮」「添加标签」或「折叠贴文」，保存后可编辑、停用或移除。折叠遵循过滤分区、白名单和误判放行，展开后可见标签。最多 80 条规则，每条关键词最多 80 个字符，纯文本标签最多 16 个 UTF-16 单元，每帖显示前三个不同标签。支持 CSS 高亮的浏览器会标出匹配文本，帖边蓝线标识关注内容。
- **本地过滤**　按 X 的语言标记折叠或只显示所选语言，语言未知时保留。详情页可折叠重复表情、固定套话和引流回复。跨账号去重可选标准化正文相同、均衡（95%）或宽泛（85%）。这些开关默认关闭，均在本机判断。贴文漏斗可临时屏蔽作者或关键词 1 小时、24 小时或 7 天，在设置中可续期或解除。
- **今日统计**　规则下方显示命中和「误判」放行次数。「数据管理」按原因汇总折叠与放行。临时展开不会记录为误判。
- **标签与备份**　标签和高亮仅用于页面显示，图卡、单帖分享及模型请求均使用原文。普通规则随偏好保存在本机，页面脚本可读取站点存储和显示的标签。导出配置含账号和关键词，需另行勾选才含私人标签规则。导入配置会覆盖普通规则。备份含标签规则时一并替换，未含标签规则时保留本机标签。需要回退时请使用升级前的备份。
- **图片识别与解读**　先在「AI 助手」启用总结，分配支持图片的模型。在有配图的贴文点「漏斗 → AI 分析」，选择一张图和「识别文字」或「解读图片」。核对模型、域名和分享权限，点「发送并分析」。从 X 获取的图片上限 8 MiB，本机重新编码为长边不超过 1600 像素的 JPEG 后发给总结模型。识别结果可复制。若接口拒绝图片，请切换到支持视觉输入的模型。
- **作者线程分析**　在详情主帖点「漏斗 → AI 分析」，选择作者线程。仅取当前页面连续、已加载且有正文的同作者贴文，遇到其他作者或折叠项停止。发送前会检查完整性，短线程另行确认。一次请求最多 50 条、合计 60000 个字符，超限会提示。结果按帖序号列出观点、依据、修正和未决问题。可取消请求，结果沿用本页缓存开关。
- **模型用量**　在「AI 助手 → 模型用量」刷新或清除统计。按任务汇总自定义模型和混元的已发送、成功、失败、取消次数。Edge、本机翻译、缓存命中、模型列表和连接测试另行处理。只累加服务商返回的 tokens，缺失次数含失败和取消。明确被拦截的域名授权请求不计入统计。超时及浏览器无法区分发送阶段的网络错误计入失败，失败或取消仍可能产生费用，以服务商账单为准。统计只保存本机汇总，清除后智能过滤每日限额仍生效。
- **媒体管理**　在贴文漏斗或「设置 → 图卡与媒体」打开，按文件、按帖或全选当前渲染且未折叠的媒体，滚动后可刷新列表。建议点「下载选中项 ZIP」。逐项下载可能需要授权多个文件，或多次选择保存位置。队列按顺序执行，支持取消、失败重试和移除。单文件和每批 ZIP 各限 80 MiB，合计超限时移除任务后分批选择，单文件超限请改用原站。队列最多 50 项，已交付记录也占用名额。请到浏览器下载记录核对保存结果。关闭面板或站内切换页面时下载继续，刷新或关闭标签页会清空队列。

## 时间线与媒体

- **可恢复过滤。** 引流、广告和命中屏蔽规则的贴文原位折叠，显示原因。点「展开」查看原帖，点「收起」再次折叠。也可以直接取消账号屏蔽或移除屏蔽词。
- **分区过滤。** 在「设置 → 内容净化」分别控制首页推荐、正在关注、搜索、个人主页、详情主帖、回复区和其他页面。各分区默认开启，共用本地规则。已关注账号默认跳过引流检测。白名单优先于账号、屏蔽词和引流规则，也会揭开成人内容提示。
- **快捷过滤。** 点贴文「更多」或分享旁的漏斗。可折叠单条贴文至刷新、将账号加入白名单，或选择屏蔽时长后屏蔽账号和关键词。支持永久、1 小时、24 小时和 7 天。在「内容净化」可提前解除临时屏蔽。
- **重复贴文。** 在「内容净化」中按需开启。比较当前页面最近 150 条符合条件的贴文，折叠不同账号的相同或高度相似正文。跳过短句、截断贴文及引用贴文。
- **统计与反馈。** 「数据管理」显示当天各类过滤和误判数量。点折叠条上的「误判」可持续放行此贴文，本地保留最近 500 条放行记录，可在「内容净化」中清除。
- **AI 智能过滤。** 默认关闭。在「AI 设置」选择类别、填写可选的复核规则并设置每日请求上限（默认 20 次）。本地规则先筛选，只有进入视口的疑似贴文才会发送到自定义模型，每批最多 5 条，每条最多 600 个字符。会尝试替换链接、账号、邮箱和长号码，正文仍可能包含个人信息。相同正文的结果在当前页缓存，服务失败或超额时放行。请求可能产生费用，已发出的失败请求也占用额度。
- **一键下原图、视频、GIF。** 分享旁边那个下载按钮，没媒体的帖不出现。多个文件打成 ZIP，文件名能写 `{handle} {id} {name} {date} {n}`。
- **多图排成网格。**
- **揭开年龄遮罩。** 帖里的成人内容提示、个人资料敏感页，只在当前页拿掉，不改你的 X 账号设置。片子还在。
- **整页聚光。** 左侧栏「更多」上面进入，光带跟当前帖走，周围用纸色压对比，不遮、不虚化。点赞、进帖都还能用。七张纸、长帖开窗、跟随都能改，浅色深色分开记。j/k 换帖，Shift 点帖对准，F 跟随。Alt+S 也能开。

## 设置与备份

从油猴菜单、扩展图标或长按左栏「聚光」打开设置。窄屏可横向滑动分区栏。普通偏好自动保存，「AI 助手」和「翻译设置」共用保存按钮，扩展版在专属页面编辑。

- 「通用设置」可切换中英文、跟随 X 或选用浅色、深色、纯黑。打开设置和聚光的快捷键可设为 Alt 加字母，也可关闭。聚光默认为 Alt+S。
- 「内容净化」管理本地规则和过滤分区。「图卡与媒体」调整图卡、下载和文件名。「阅读增强」管理时间线与聚光。
- 「数据管理」可查看当天过滤、AI 复核请求和本机已读数量，分别清理当前页缓存与已读记录。清缓存后再次总结可能产生新的请求，每日用量继续累计。
- 导出的 JSON 包含通用设置、长期过滤规则、图卡与媒体、阅读偏好。导入时校验文件并确认覆盖。AI 与翻译配置、密钥、临时屏蔽、误判记录和已读记录留在本机。

## 本地开发

开发时修改根脚本的打包标记之前的代码，或修改 `extension/` 下各功能模块的源码。生成的 `extension/x-to-img.user.js` 会随打包更新。修改后运行 `./extension/prepare.sh`。它会将 AI 模块打包进油猴版，并单独加载扩展的隔离脚本。在扩展管理页重新加载，再刷新 X。

运行 `node --test tests/*.test.cjs`。浏览器回归需要 `playwright-core` 和 Chromium，运行 `node --test tests/*browser.cjs`。测试使用模拟 X 页面和模型响应，覆盖脚本与已解压的扩展。

# Xink · X Assistant

Turn an X post into a shareable image, summarize a long post, translate a reply, or download the original media. Click the card icon next to Share to copy an image. It follows X's theme unless you choose one in Settings. If the clipboard is blocked, it downloads a PNG.

[Install or update](https://raw.githubusercontent.com/icekale/x-to-img/main/x-to-img.user.js) · [Allow a custom API host](#allow-a-custom-api-host)

The card includes the author, text, photos, video covers, quotes, polls, link cards and an optional QR code linking to the post. Each source image is limited to 8 MiB. Retry failed images or turn off Media in the editor.

Right-click, hold or Shift-click the card button to preview six templates, edit colors and layout, choose what to show, and export PNG or JPEG at 1×, 2× or 3×. Set your default template under Cards & media. On a detail page, select consecutive loaded posts by the author. Long exports split into numbered images in a ZIP file.

Choose a translation, bilingual card or AI summary and click the generation button. Xink reuses available results before sending selected text to your configured services. Translation uses the reading target language and processes each post separately. Summaries combine the selection in one request. Cloud requests may incur charges.

Collapsed timeline text is expanded when possible. Otherwise it asks you to open the post. Locked posts work if you can already see them.

Click the sparkles icon to summarize a post with your own OpenAI-compatible model. Posts up to 280 weighted characters ask for confirmation before sending. Adjust the threshold and output language in AI assistant.

Choose one sentence, key points or a detailed summary in AI assistant or switch formats in the result panel. Right-click the sparkles icon to ask a question or choose a tone and language before drafting a reply. Questions send the post, your question and up to three recent exchanges to the summary model. Closing the panel clears the conversation.

Click **Draft AI reply** (the speech bubble with a sparkle) to send the post, tone and language directly to the summary model, even for short posts. Charges may apply. The draft uses a friendly tone and the post’s language, falling back to the summary language. You can change the tone or language and regenerate. Copy the draft or insert it into the post’s empty reply box, then review and publish it yourself.

Add named profiles in AI assistant and assign them independently to summaries, custom LLM translation and smart filtering. Fetch models accepts a base URL, a chat completions URL or a `/v1/models` URL. Xink treats `https://example.com/models` as a base URL. For a service that lists models at the root path `/models`, enter `https://example.com/chat/completions`. Enter the model ID manually if your provider restricts listing. Edit or reset individual system prompts and save. The page can reuse up to 50 summaries and 150 translations in memory. Disable caching in AI assistant or clear it in Data.

Translate drafts from the composer toolbar. Short translations replace the draft directly. Long translations, rich text and changes to line breaks trigger an inline preview with buttons to replace the draft or copy the translation. The arrow changes languages, and Undo restores your original until you edit again. The default Edge endpoint requires no API key and can change or rate-limit requests. Cloud translation sends the draft text directly to the selected service when you click Translate or switch target languages. Settings also offers on-device translation, Hunyuan via SiliconFlow and custom OpenAI-compatible Chat Completions endpoints.

Choose separate providers for posts, replies and reading in Translation. Replies and reading follow the post provider by default. Selections and cards use the reading provider. Ambiguous replies use the reply provider without context. Unrecognized reply forms use post settings. Manual language choices for replies or two-way translation apply to the current draft only.

- Set a reply language or match the parent post’s language. Matching takes priority over two-way translation, which switches to a second language when your draft is already in the target language. Two Latin-script languages require an installed browser language detector. Override the language with the toolbar arrow.
- Choose the preview option under the arrow to see an estimated weighted character count. Custom models support style, polish and shortening. Back-translation previews even short translations and uses the same provider when the languages differ. Rewriting and back-translation may cost extra.
- Language matching, two-way translation, back-translation and reply context are off by default. Enabling reply context includes up to 1,200 characters of the parent post in manual and automatic reply translations sent to your custom model. A post may mislead the model. Check the preview before applying it. Hunyuan supports translation and back-translation only.

**Automatic draft translation is off by default.** In Translation, select the provider and target language, enable **Auto-translate drafts** and save. Pause for one second while composing a post or reply to preview the translation. Apply it with one click or keep typing to dismiss it. With a cloud provider, each pause can send the current draft to that service and incur charges.

## Reading

- Set per-author translation from a post’s funnel menu. Always translates visible foreign-language posts even when global auto-translation is off. Never pauses automatic translation for that author. Override provider, language or display and save. Reset and save to remove an override.
- Use the dots above a translation to switch providers or display modes. Retry bypasses the cache. Paragraph mode starts with one paragraph. Translate the next on demand, reveal individual originals or copy the complete translation. Each paragraph may incur charges.
- Persistent reading translations are off by default. Keep results, matching hashes and timestamps for 1, 7 or 30 days, up to 30 MiB in the extension or 4 MiB in the userscript. Expired results are ignored and removed when their bucket is accessed. Clear them in Reading translation settings. Drafts, selections, posts with recognized protection markers and private or unidentified sessions skip persistence. Accounts sharing an installation share preferences and cache.
- Optional fallback sends posts, selections, cards and drafts to up to two designated providers in order after rate limits, timeouts or service failures. Extra charges may apply. On-device to cloud fallback requires separate consent. Contextual replies, rewrites and back-translation stay with their selected provider.

Use X bookmarks to save posts. The funnel’s Copy and export action supports plain text, Markdown, bilingual Markdown, summaries with the original text, JSON and custom templates. Translations and summaries must already be available on the page. Copying or downloading remembers the template locally.

**Upgrading to v0.35.0** removes the library interface. Old saves, notes and visit excerpts remain in the original installation. The previous 7/30/90-day automatic expiry has stopped. Export saved posts, clear visits and copy your template before upgrading. The new exporter uses a separate template. To recover saves after upgrading, temporarily revert to v0.34.0 in the same installation with its storage intact. To permanently erase old data after exporting, remove only `xink-library-v1` and `xink-visits-v1` in the script manager’s storage editor. For the extension, run `await chrome.storage.local.remove(["xink-library-v1", "xink-visits-v1"])` in Xink’s service worker console.

Click the translate icon next to the sparkles to translate a single post, or select a passage and click the floating translate button. Both use the reading language and work with auto-translation off. In Translation, add one case-sensitive glossary entry per line, such as `AI agent = 智能体`. Longer terms match first. Xink substitutes terms locally for posts, selections, cards and drafts. Target-language entries override global terms. Import or export the glossary as JSON, or select text and choose 加术语 to save or replace a term for your reading language.

In Translation, enable automatic post translation and choose bilingual or translation-only display. Reading has its own provider and target language settings. Automatic translation is off by default. Cloud services receive visible foreign-language post text and may charge for requests.

On a post detail page, the list icon beside the sparkles shows the number of consecutive loaded posts by the same author. Click to summarize them in one request. A different author or a filtered post ends the selection.

In Settings, independently enable in-place expansion, position recovery on return to the timeline, and read markers after two seconds in view. Clear up to 1,000 locally saved post IDs there. You can also hide trends, suggested accounts, Grok and Premium individually.

## Allow a custom API host

Set a custom same-host listing path such as `/models` if needed. Diagnose checks the list and, when a model ID is present, sends one short model request that may incur charges. The copyable report omits addresses, credentials, model names and response bodies.

1. On x.com, open the userscript menu and choose **AI 设置** (AI Settings). Enter the full endpoint and your API key if required. For example, an endpoint of `https://api.example.com/v1` has the hostname `api.example.com`.
2. Click **拉取模型列表** (Fetch models) or enter the model ID manually and click **测试连接** (Test connection). If prompted, verify the script and hostname. Allow that host once for a test or permanently for repeated use.
3. If Tampermonkey blocks the request or you previously denied it, open **Dashboard → Installed userscripts → Xink · X Assistant → Settings → XHR Security**. Remove the host from the user domain blacklist if present. Add only the hostname to **User domain whitelist**, save and reload X. [Tampermonkey permissions](https://www.tampermonkey.net/documentation.php?q=connect)
4. In Violentmonkey, check the [network access blacklist](https://github.com/violentmonkey/violentmonkey/releases/tag/v2.21.0) if the request is blocked. The standalone browser extension asks for host access directly in the browser.
5. Reopen AI Settings, re-enter any unsaved details, choose a model and test the connection. When **连接成功** appears, click **保存** (Save). A 401 or 403 response means the service rejected the request. Check the endpoint, key and account permissions.

The extension checks host access before each custom model or Hunyuan request. If you revoke access, open AI or Translation settings, verify the host and grant access again when saving. Use the provider's final endpoint URL. Model lists, translations and AI responses are limited to 8 MiB each, including the full stream. If the list exceeds the limit, enter the model ID manually.

Existing API keys migrate to local AES-256-GCM encryption on first use. The extension keeps a non-exportable key in its own IndexedDB. Full userscript backups include both the ciphertext and the separate decryption key. Keep backups private and re-enter API keys if the decryption key is lost.

## Timeline rules, analysis and batch downloads

- **Filters → Timeline rules** lets you match all or any of an author, two keywords and a language within a location. An excluded word takes priority. Highlights require a matching keyword. Preview matches against loaded posts before saving. Keywords ignore spaces and case. Highlight, label or collapse posts. Manage up to 80 rules, with up to three labels per post. General preferences use site storage accessible to page scripts. Settings backups include authors and keywords. Private label rules require separate opt-in. Import replaces regular rules and keeps local labels unless the backup explicitly contains label rules.
- **Local filters** can hide or keep selected languages using X’s language tags. Unknown languages remain visible. Collapse repetitive emoji, stock replies and bait on detail pages, or match cross-account duplicates by normalized exact text, balanced (95%) or broad (85%) similarity. These filters default to off. Mute accounts or words for 1 hour, 24 hours or 7 days from the funnel. Extend or remove mutes in settings.
- **Daily counts** appear under each rule. Data shows collapses and false-positive restores by reason. Expanding a post temporarily does not count as a false positive.
- **Funnel → AI analysis** lets you extract text or interpret one X image with a vision-capable summary model. Check the provider and sharing permissions before sending. Xink converts photos up to 8 MiB into JPEGs with a maximum edge of 1600 px. On the main post of a detail page you can analyze a continuous thread by the same author. Short threads require confirmation. The limit is 50 loaded posts and 60,000 characters per request. You can cancel or copy the result.
- **AI assistant → Model usage** shows local custom and Hunyuan requests by task, including failures and cancellations. Counts exclude explicit host permission denials, Edge, local translation, cache hits and diagnostics. Missing token totals include failures and cancellations. Charges may apply even when cancelled. Check provider invoices. Clearing counters preserves the daily filter limit.
- **Funnel → Media** or **Cards & media → Media and download queue** lists rendered, expanded posts. Refresh after scrolling. Select files or whole posts and download one ZIP or queue individual files. Your browser may block multiple downloads or ask where to save each file. Verify in browser downloads. Cancel, retry or remove jobs. Each file and ZIP batch is limited to 80 MiB. Split large batches or use X for oversized files. Up to 50 items per tab including handed-off jobs. Closing the panel keeps the queue active. Reloading the tab clears it.

## Timeline and media

- **Review filtered posts.** Spam, ads and posts matching your rules collapse in place with a reason. Expand or collapse a post, unblock its author, or remove the matching keyword directly from the notice.
- **Choose where to filter.** In Settings, toggle For You, Following, search, profiles, main posts, replies and other pages independently. All sections start enabled and share local rules. Followed accounts skip spam detection by default. Allowlisted accounts bypass account, keyword and spam rules and have adult-content warnings lifted.
- **Quick filters.** Use the funnel beside More or Share to collapse one post until reload, allow an account, or mute accounts and keywords for 1 hour, 24 hours, 7 days or indefinitely. Cancel temporary rules in Settings.
- **Duplicates and feedback.** Optionally collapse similar posts from different authors among the last 150 eligible posts on the page. View daily counts by reason and mark false positives to exempt individual posts. The latest 500 exceptions are kept locally.
- **AI review is off by default.** Select categories and an optional custom rule in AI Settings. Local rules flag visible candidates for your custom model, up to 5 excerpts per request and 600 characters per excerpt. Links, handles, email addresses and long numbers are masked where detected. Text may still contain personal information. Results are cached on the page. Failed requests count toward the daily cap (20 by default) and may incur charges. Posts stay visible on failure or when the cap is reached.
- **Download photos, videos, and GIFs.** The download icon only shows when the post has media. ZIP when there's more than one file. Names can use `{handle} {id} {name} {date} {n}`.
- **Photo grid** for multi-image posts.
- **Lift age covers** and the sensitive-profile prompt on this page only. The video stays put.
- **Whole-page spotlight.** Enter it above More in the left rail. The band hugs the current post; everything else drops to a paper veil — no cover, no blur. Likes and opening a post still work. Seven papers, a long-post window, and follow are in Settings; light and dark are remembered separately. Use j/k to move posts, Shift-click to pin one, or F to follow. Alt+S toggles it.

Open Settings from the userscript menu or extension icon, or long-press Spotlight. Swipe through tabs on narrow screens. General lets you choose English or Chinese, match X or pick Light, Dim or Black, and customize the two Alt shortcuts. Preferences save automatically. AI assistant and Translation share a Save button and open in a dedicated page in the extension.

Data shows daily filtering counts, AI review requests and local read markers totals. Clear page caches and read markers separately. JSON backups cover general preferences, permanent filters, cards, media and reading settings. Import asks before replacing these. AI and translation profiles, credentials, temporary mutes, exceptions and read markers stay on your device.

[Install from Greasy Fork](https://greasyfork.org/en/scripts/595869). You'll need [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/). Or open [`x-to-img.user.js`](https://github.com/icekale/x-to-img/raw/main/x-to-img.user.js) directly.

You can also load it as an unpacked Chrome / Edge / Arc extension. `extension/` already contains the current script and icons. Don't run it next to the userscript.

Open `chrome://extensions` (or `edge://extensions`), turn on Developer mode, Load unpacked, and pick `extension/`. On x.com the toolbar menu offers Settings, Spotlight and Copy current post as card.

After changing `x-to-img.user.js` in this repository, run `./extension/prepare.sh`, then click Reload on the extension-management page.

本地看一眼：

```bash
python3 -m http.server 8765
```

http://127.0.0.1:8765/preview.html

MIT
