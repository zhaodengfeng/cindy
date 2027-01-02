# CindyZ 个人版

这个分支基于 [Cindy v0.1.218](https://github.com/makecindy/cindy/tree/v0.1.218)，保留了上游的 [Apache 2.0 许可](./LICENSE)。CindyZ 是个人定制的 macOS 桌面版，与官方版分开维护。这里提供源代码，未发布安装包。

## 功能改动

- 在 Pi 下添加 Fireworks Nexus 订阅授权和 Nexus Auto 模型。原有 Fireworks API Key 入口仍然可用。
- 通过 Nexus 账户接口读取 5 小时和月度剩余额度及重置时间。界面只显示服务端提供的有效周期。读取失败不会替换凭证。
- 更新 CindyZ 的图标、登录插画、新建对话界面和桌面品牌文案。
- 个人版的本机浏览器授权结果页使用一次性返回按钮唤起发起授权的窗口。官方版保留原有链接协议。
- 对 macOS Dock 直接打开内嵌 Electron 组件的情况补充启动处理，避免缺少应用目录时显示 Electron 欢迎页。

## macOS 启动

[启动组件源码](./scripts/personal-build/cindyz-macos/)包含 Swift 启动器、Electron 入口、打包辅助函数和隔离测试。安装时需要本机另行配置签名、运行目录和启动控制器。本仓库没有包含个人账号、签名证书、备份、运行记录或本机的资料切换脚本。

外层应用将 `Launcher.swift` 编译为 `Contents/MacOS/CindyZLauncher`。内层应用放在 `Contents/Helpers/CindyZ.app`，其可执行文件保持为 `Contents/MacOS/Electron`。打包时，在独立的 Electron 副本上调用 `installDockHandoff(root, inner)`，参数分别为仓库根目录和内层应用的绝对路径。完成资源准备后，按从内到外的顺序签名。

Dock 直接打开内层应用时，入口会交回外层启动器。启动器等到转交进程退出再运行用户目录下的 `Library/Application Support/CindyZ Runtime/control.py open`。控制器负责启动前校验、单实例检查和资料隔离。已带应用路径的启动继续使用 Electron 自带入口。不能将开发构建直接指向官方版资料目录。

## 验证启动交接

在 macOS 上准备好仓库的 Node.js 依赖、桌面 Electron、Xcode 命令行工具和 Python 3。在仓库根目录执行以下命令。

```sh
/usr/bin/python3 -IB scripts/personal-build/cindyz-macos/smoke.py
```

测试在临时目录中复制 Electron，使用测试应用标识、临时用户目录和模拟控制器，分别检查无参启动、macOS 启动参数和外层启动。测试不登录真实账号，也不验证真实订阅或手机连接。
