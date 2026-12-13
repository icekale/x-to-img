Click the card icon next to Share on X to copy a post as an image. Cards follow X's theme and download as a PNG if copying is blocked. You can also summarize posts, translate drafts and download original media.

![Light card](https://raw.githubusercontent.com/icekale/x-to-img/main/docs/demo-light.jpg)

![Dark card](https://raw.githubusercontent.com/icekale/x-to-img/main/docs/demo-dark.jpg)

It picks up the usual stuff — who posted, the text, photos, quotes, polls, link cards. Videos are just the thumbnail on the card. No gradient frame. The corner QR is this post's link.

If the timeline collapsed the text, it tries to expand first and tells you to open the post when it can't. Locked posts work if you can already see them.

Each source image on a card is limited to 8 MiB. Retry failed images or turn off Media in the editor.

## Reading

- Set per-author translation from a post’s funnel menu. Always translates visible foreign-language posts even when global auto-translation is off. Never pauses automatic translation for that author. Override provider, language or display and save. Reset and save to remove an override.
- Use the dots above a translation to switch providers or display modes. Retry bypasses the cache. Paragraph mode starts with one paragraph. Translate the next on demand, reveal individual originals or copy the complete translation. Each paragraph may incur charges.
- Persistent reading translations are off by default. Keep results, matching hashes and timestamps for 1, 7 or 30 days, up to 30 MiB in the extension or 4 MiB in the userscript. Expired results are ignored and removed when their bucket is accessed. Clear them in Reading translation settings. Drafts, selections, posts with recognized protection markers and private or unidentified sessions skip persistence. Accounts sharing an installation share preferences and cache.
- Optional fallback sends posts, selections, cards and drafts to up to two designated providers in order after rate limits, timeouts or service failures. Extra charges may apply. On-device to cloud fallback requires separate consent. Contextual replies, rewrites and back-translation stay with their selected provider.

Enable in-place expansion, timeline position recovery or read markers in Settings. Clear up to 1,000 locally stored read post IDs there. Hide trends, suggested accounts, Grok and Premium independently.

Automatic reading translation is off by default. Select bilingual or translation-only display in Translation. Reading has its own provider and target language settings. Cloud providers receive visible foreign-language post text and may charge for requests.

On a post detail page, click the numbered list icon beside the sparkles to summarize consecutive loaded posts by the same author in one request.

## Copy and export

Use X bookmarks to save posts. The funnel’s Copy and export action supports plain text, Markdown, bilingual Markdown, summaries with the original text, JSON and custom templates. Translations and summaries must already be available on the page. Copying or downloading remembers the template locally.

**Upgrading to v0.35.0** removes the library interface. Old saves, notes and visit excerpts remain in the original installation. The previous 7/30/90-day automatic expiry has stopped. Export saved posts, clear visits and copy your template before upgrading. The new exporter uses a separate template. To recover saves after upgrading, temporarily revert to v0.34.0 in the same installation with its storage intact. To permanently erase old data after exporting, remove only `xink-library-v1` and `xink-visits-v1` in the script manager’s storage editor.

## AI summaries and translation

Translate a post or select a passage and click Translate. Add selected terms to your reading language glossary. Translation settings let you manage shared and language-specific terms and import or export them as JSON. Automatic translation is off by default.

Click **Draft AI reply** (the speech bubble with a sparkle) to send the post, tone and language directly to the summary model. Charges may apply. The draft defaults to the post’s language. Adjust the tone or language and regenerate, then copy the draft or insert it into the empty reply box. Review and publish it yourself.

Choose a one-sentence summary, key points or a detailed summary. Right-click the sparkles to ask a question or choose the tone and language before drafting a reply. Ctrl / ⌘ + Enter sends your question with the post and up to three recent exchanges.

Choose separate providers for posts, replies and reading in Translation. Replies and reading follow the post provider by default. Selections and cards use the reading provider. Ambiguous replies use the reply provider without context. Unrecognized reply forms use post settings. Manual language choices for replies or two-way translation apply to the current draft only.

- Set a reply language or match the parent post’s language. Matching takes priority over two-way translation, which switches to a second language when your draft is already in the target language. Two Latin-script languages require an installed browser language detector. Override the language with the toolbar arrow.
- Choose the preview option under the arrow to see an estimated weighted character count. Custom models support style, polish and shortening. Back-translation previews even short translations and uses the same provider when the languages differ. Rewriting and back-translation may cost extra.
- Language matching, two-way translation, back-translation and reply context are off by default. Enabling reply context includes up to 1,200 characters of the parent post in manual and automatic reply translations sent to your custom model. A post may mislead the model. Check the preview before applying it. Hunyuan supports translation and back-translation only.

Xink's automatic draft translation is off by default. In Translation, choose the target language, enable **Auto-translate drafts** and save. Pause for a second while writing a post or reply to preview a translation. With a cloud provider, each pause can send the current draft to the service and incur charges.

Click the sparkles icon next to the card button to summarize a post with your own OpenAI-compatible model. Long posts go directly to the model. Short posts ask for confirmation. The summary appears below the post.

Translate drafts from the composer toolbar, change languages or undo the translation. For long translations, rich text or changes to line breaks, use the inline preview to replace the draft in one click or copy the text. The default Microsoft Edge endpoint requires no key. You can also use on-device translation, Hunyuan via SiliconFlow or your summary model. Cloud translation sends the draft text to the selected service when you click Translate or switch target languages.

## Set up a model and allow its host

1. On x.com, open the userscript menu and choose **AI 设置** (AI Settings). Enter the endpoint and optional API key. Click **拉取模型列表** to fetch models or type the model ID.
2. If prompted, check the script name and allow the API host once or permanently. For `https://api.example.com/v1`, allow only `api.example.com`.
3. If Tampermonkey blocked access, open **Dashboard → Installed userscripts → Xink · X Assistant → Settings → XHR Security**. Remove the host from the user domain blacklist if present, add it to **User domain whitelist**, save and reload X. In Violentmonkey, check the network access blacklist.
4. Return to AI Settings, restore any unsaved details and click **测试连接**. When **连接成功** appears, click **保存** to save.

Add profiles in AI assistant and assign them separately to summaries, custom LLM translation and smart filtering. Enter the model ID manually if the service restricts model listing. Edit or reset system prompts per task. Summaries and translations can be reused in memory on the current page. Disable caching in AI assistant or clear it in Data.

Use the provider's final endpoint URL. Model lists, translations and AI responses are limited to 8 MiB each, including the full stream. If the list exceeds the limit, enter the model ID manually.

API keys are encrypted locally. Keep full userscript backups private because they include the decryption key. [Detailed permission guide](https://github.com/icekale/x-to-img#allow-a-custom-api-host)

## Timeline rules, analysis and batch downloads

- **Filters → Timeline rules** lets you match all or any of an author, two keywords and a language within a location. An excluded word takes priority. Highlights require a matching keyword. Preview matches against loaded posts before saving. Keywords ignore spaces and case. Highlight, label or collapse posts. Manage up to 80 rules, with up to three labels per post. General preferences use site storage accessible to page scripts. Settings backups include authors and keywords. Private label rules require separate opt-in. Import replaces regular rules and keeps local labels unless the backup explicitly contains label rules.
- **Local filters** can hide or keep selected languages using X’s language tags. Unknown languages remain visible. Collapse repetitive emoji, stock replies and bait on detail pages, or match cross-account duplicates by normalized exact text, balanced (95%) or broad (85%) similarity. These filters default to off. Mute accounts or words for 1 hour, 24 hours or 7 days from the funnel. Extend or remove mutes in settings.
- **Daily counts** appear under each rule. Data shows collapses and false-positive restores by reason. Expanding a post temporarily does not count as a false positive.
- **Funnel → AI analysis** lets you extract text or interpret one X image with a vision-capable summary model. Check the provider and sharing permissions before sending. Xink converts photos up to 8 MiB into JPEGs with a maximum edge of 1600 px. On the main post of a detail page you can analyze a continuous thread by the same author. Short threads require confirmation. The limit is 50 loaded posts and 60,000 characters per request. You can cancel or copy the result.
- **AI assistant → Model usage** shows local custom and Hunyuan requests by task, including failures and cancellations. Counts exclude explicit host permission denials, Edge, local translation, cache hits and diagnostics. Missing token totals include failures and cancellations. Charges may apply even when cancelled. Check provider invoices. Clearing counters preserves the daily filter limit.
- **Funnel → Media** or **Cards & media → Media and download queue** lists rendered, expanded posts. Refresh after scrolling. Select files or whole posts and download one ZIP or queue individual files. Your browser may block multiple downloads or ask where to save each file. Verify in browser downloads. Cancel, retry or remove jobs. Each file and ZIP batch is limited to 80 MiB. Split large batches or use X for oversized files. Up to 50 items per tab including handed-off jobs. Closing the panel keeps the queue active. Reloading the tab clears it.

## Timeline and media

- **Review filtered posts.** Spam, ads and posts matching your rules collapse in place with a reason. Expand or collapse a post, unblock its author, or remove the matching keyword directly from the notice.
- **Choose where to filter.** In Settings, toggle For You, Following, search, profiles, main posts, replies and other pages independently. Followed accounts skip spam detection by default. Allowlisted accounts bypass account, keyword and spam rules and have adult-content warnings lifted.
- **Quick filters.** Use the funnel to mute accounts or keywords for 1 hour, 24 hours, 7 days or indefinitely. Enable duplicate detection, check daily counts or remove temporary rules in Settings. Mark false positives to exempt individual posts.
- **AI review is off by default.** When enabled, local rules flag visible posts for your custom model. Each request sends up to 5 excerpts of 600 characters each. Excerpts may contain personal information and incur charges. The daily cap defaults to 20 requests. Posts stay visible on failure or when the cap is reached.
- **Download photos, videos, and GIFs.** Same toolbar as Share, only when the post has media. Several files go into a ZIP. Name them with `{handle} {id} {name} {date} {n}`.
- **Photo grid** when a post has more than one image.
- **Lift age covers** on the post and the sensitive-profile prompt. This page only; it doesn't change your X account settings. The video stays put.
- **Whole-page spotlight.** Enter it above More in the left rail. The band hugs the current post; everything else drops to a paper veil — no cover, no blur. Likes and opening a post still work. Seven papers, a long-post window, and follow are in Settings; light and dark are remembered separately. Use j/k to move posts, Shift-click to pin one, or F to follow. Alt+S toggles it.

Open Settings from the userscript menu or long-press Spotlight. General offers Chinese and English, custom shortcuts and four appearance options including Match X. Ordinary preferences save automatically. AI assistant and Translation share a Save button.

Data shows daily counts and lets you clear caches or read markers. JSON backups cover general settings, permanent filters, cards, media and reading preferences. AI and translation profiles, credentials and read markers stay on your device.

Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/), then hit **Install this script** on this page and refresh x.com.

https://github.com/icekale/x-to-img
