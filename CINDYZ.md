# CindyZ 的 macOS 启动与验证

[返回个人版介绍](README.md) · [English overview](README.en.md)

## 为什么需要启动器

我会在同一台 Mac 上保留官方版，先用独立资料目录验证 CindyZ。Dock 有时会记住包内的 Electron 组件。直接点它时，macOS 不会传入应用目录，结果就会看到 `path-to-app`。为此，CindyZ 给内层组件补了一步检查。缺少应用路径时，它会把启动请求交还给外层启动器。

## 本地构建

[启动组件源码](./scripts/personal-build/cindyz-macos/)包含 Swift 启动器、Electron 入口、打包辅助函数和隔离测试。安装时需要本机另行配置签名、运行目录和启动控制器。公开源码不包含本机签名证书、账号资料或资料切换脚本。

外层应用将 `Launcher.swift` 编译为 `Contents/MacOS/CindyZLauncher`。内层应用放在 `Contents/Helpers/CindyZ.app`，其可执行文件保持为 `Contents/MacOS/Electron`。打包时，在独立的 Electron 副本上调用 `installDockHandoff(root, inner)`，参数分别为仓库根目录和内层应用的绝对路径。完成资源准备后，按从内到外的顺序签名。

外层启动器等到转交进程退出再运行用户目录下的 `Library/Application Support/CindyZ Runtime/control.py open`。控制器负责启动前校验、单实例检查和资料隔离。已带应用路径的启动继续使用 Electron 自带入口。试用时使用独立目录，避免两个实例同时写入官方版资料。

## 验证启动交接

在 macOS 上准备好仓库的 Node.js 依赖、桌面 Electron、Xcode 命令行工具和 Python 3。在仓库根目录执行以下命令。

```sh
/usr/bin/python3 -IB scripts/personal-build/cindyz-macos/smoke.py
```

测试在临时目录中复制 Electron，使用测试应用标识、临时用户目录和模拟控制器，分别检查无参启动、macOS 启动参数和外层启动。测试不登录真实账号，也不验证真实订阅或手机连接。
