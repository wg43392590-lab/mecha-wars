# 机甲大战

[**开始游戏**](https://wg43392590-lab.github.io/mecha-wars/) · [下载单文件离线版](https://github.com/wg43392590-lab/mecha-wars/releases/latest/download/mecha-wars.html)

驾驶五台各有特长的机甲，迎战裂岩兽、幻毒蛛和赤炎魔龙。每次通关可获得 2 枚金币，用来解锁新机甲或场景。

<img src="play-qr.png" width="192" height="192" alt="扫码打开机甲大战">

## 在手机上玩

1. 扫码或点上方「开始游戏」，用系统浏览器横屏打开。
2. **iPhone** 用 Safari 点「共享 → 添加到主屏幕」。如果出现「作为网页 App 打开」，请打开它。[Apple 操作指南](https://support.apple.com/zh-cn/guide/iphone/iphea86e5236/27/ios/27)
3. **安卓** 用 Chrome 打开菜单，选择「安装应用」或「添加到主屏幕」。有些版本在「安装并创建快捷方式」中。[Chrome 操作指南](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=zh-Hans)
4. 首次从主屏幕图标启动时请联网。进入机库，点「存档」，看到「离线版已就绪」后就可以断网玩。清理浏览器数据或移除应用可能清除离线文件和进度。

下载单文件后，用能运行 JavaScript 的浏览器打开即可玩。下载整个项目时，解压后打开 `index.html`。部分手机的文件预览器无法运行网页游戏，建议使用上面的主屏幕方式。

## 把进度带到另一台设备

打开原设备的机库，点「存档 → 复制存档码」。在新设备上从准备长期使用的入口打开游戏，点「存档 → 导入存档」，输入数字并核对进度，最后点「确认替换」。

- 金币、关卡、已解锁及当前选择的机甲和背景会转移。音效设置跟随本机，未结束的战斗不转移。
- 存档码只代表复制时的进度。新进度保存在本机浏览器，换设备前请重新复制。导入会覆盖目标设备的旧进度。
- 进度不会写入 GitHub。同一台设备的本地文件、不同浏览器和主屏幕应用也可能使用不同的存储空间。

## 操作

| 动作 | 手机 | 电脑 |
| --- | --- | --- |
| 移动 | 按住 ◀ / ▶ | A / D 或方向键 |
| 跳跃 | 跳跃 | W / 空格 / ↑ |
| 连续挥拳 | 按住挥拳 | 按住 J |
| 释放大招 | 能量满时点大招 | K |
| 暂停 | 屏幕顶部暂停键 | Esc |

左手按方向，右手按住挥拳。抓准出拳时机可以打飞子弹。

## 本地构建

使用 Node.js 18 或更新版本运行 `node build.mjs`，无需安装依赖。它从 `main.html`、`style.css`、`progress.js`、`game.js` 和 `art/` 构建单文件 `index.html`，并用 `worker.js` 生成带资源版本号的 `sw.js`。改动后请一并提交这两个生成文件。

用 `python3 -m http.server 8080 --bind 127.0.0.1` 启动本地预览，再用浏览器打开 [本地页面](http://127.0.0.1:8080/) 测试离线缓存。发布使用 GitHub Pages 的 main 分支根目录。

字体使用得意黑 Smiley Sans，授权说明见 [SIL Open Font License](art/OFL.txt)。
