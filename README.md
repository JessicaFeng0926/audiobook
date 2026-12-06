# 有声书 PWA — 部署与使用说明

这个目录是改造后的**离线版**播放器（PWA）。包含：

```
index.html              播放器（已加入 PWA + 双 audio 预载连播）
manifest.webmanifest    应用清单（名称/图标/standalone）
service-worker.js       离线缓存应用外壳（改版本号即可更新）
icons/                  应用图标
```

## 一、为什么要部署到 GitHub Pages
`file://` 直接打开时，浏览器禁止 Service Worker / Cache，锁屏会冻结 JS，
所以离线缓存和后台连播都用不了。PWA 必须在 **https（或 localhost）** 下才能工作。
部署一次后，手机即可长期离线使用。

## 二、部署到 GitHub Pages（免费，5 分钟）

1. 在 GitHub 新建一个仓库，例如 `audiobook`（可设为 Public）。
2. 把本目录的**全部文件**上传到仓库根目录（保持 `icons/` 子目录）：
   - 网页操作：仓库页 → Add file → Upload files，把 `index.html`、`manifest.webmanifest`、
     `service-worker.js` 和 `icons/` 文件夹一起拖进去，Commit。
   - 或用命令行：
     ```bash
     cd <这个目录>
     git init
     git add .
     git commit -m "audiobook pwa"
     git branch -M main
     git remote add origin https://github.com/<你的用户名>/audiobook.git
     git push -u origin main
     ```
3. 仓库 → Settings → Pages：
   - Source 选 `Deploy from a branch`
   - Branch 选 `main`、目录 `/ (root)`，Save。
4. 等 1 分钟，访问地址为：
   `https://<你的用户名>.github.io/audiobook/`

> 注意：路径要对得上。若部署在子路径 `.../audiobook/`，本项目的相对路径（`./`）
> 已按子目录设计，无需改动；请从 `.../audiobook/` 这个地址打开，而不是直接开 index.html。

## 三、手机上安装（Android Chrome）

1. 用 **Chrome** 打开 `https://<你的用户名>.github.io/audiobook/`（首次需联网）。
2. 右上角菜单 → **安装应用 / 添加到主屏幕**。
3. 从主屏幕图标打开，即为独立 App 模式（无地址栏）。
4. 添加书目后，点「下载整本」把音频存进手机 → 之后**断网也能听**。
5. 锁屏后应能后台播放；顺序连播模式下会自动切下一章（已做预载改进）。

## 四、以后更新播放器
改完 `index.html` 后，**同时把 `service-worker.js` 里的 `CACHE_VERSION` 改一下**
（例如 `v1` → `v2`），再 push。否则手机可能仍用旧缓存。
手机上把应用关掉重开（或图标长按 → 存储 → 清除）即可拿到新版。

## 五、常见问题
- **装完还是旧界面**：清一下该站点数据，或改 `CACHE_VERSION` 后重新打开。
- **仍不能后台连播**：确认是用「主屏幕图标 / Chrome」打开、且在 https 下；
  顺序连播模式已启用下一章预载。
- **离线打不开**：确认首次是在 https 下打开过并已成功注册 SW（Chrome 地址栏应显示安装按钮）。
