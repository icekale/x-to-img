const ON_X = /^https:\/\/(mobile\.)?(x|twitter)\.com\//i;

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab || null;
}

async function boot() {
  const hint = document.querySelector("[data-hint]");
  const root = document.getElementById("menus");
  const html = document.documentElement;
  html.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dim" : "light";
  let english = !navigator.language.startsWith("zh");
  const ui = (zh, en) => english ? en : zh;
  function unavailable() {
    hint.textContent = ui("页面还没准备好，刷新 x.com 再试。", "Reload x.com and try again.");
  }
  const tab = await activeTab();
  if (!tab?.id || !ON_X.test(tab.url || "")) {
    html.lang = ui("zh-CN", "en");
    hint.textContent = ui("请先打开 x.com。", "Open x.com to use Xink.");
    return;
  }
  const menu = await chrome.tabs.sendMessage(tab.id, { type: "x2img-menus" }).catch(() => null);
  if (!menu?.ready) return unavailable();
  english = menu.lang === "en";
  html.lang = ui("zh-CN", "en");
  if (["light", "dim", "black"].includes(menu.theme)) html.dataset.theme = menu.theme;
  const titles = ui(["设置", "聚光阅读", "复制当前贴文图卡"], ["Settings", "Spotlight", "Copy current post as card"]);
  root.querySelectorAll("button").forEach((btn, index) => {
    btn.append(titles[index]);
    btn.addEventListener("click", async event => {
      if (!event.isTrusted || root.inert) return;
      root.inert = true;
      try {
        const result = await chrome.tabs.sendMessage(tab.id, { type: "x2img-menu", index });
        if (!result?.ok) throw new Error("page-not-ready");
        window.close();
      } catch {
        root.inert = false;
        unavailable();
      }
    });
  });
  root.hidden = false;
}

boot();
