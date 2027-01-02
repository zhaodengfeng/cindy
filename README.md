<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-zh-dark.webp">
    <img src=".github/assets/hero-zh.webp" width="100%" alt="CindyZ · macOS 个人版 · Fireworks Nexus × Pi">
  </picture>
</p>

<p align="center">
  <strong>简体中文</strong> · <a href="README.en.md">English</a> · <a href="CINDYZ.md">启动与验证</a>
</p>

## 为什么有了 CindyZ

我平时在 Mac 上用 Pi，也订阅了 Fireworks Nexus。我想在对话里选中 **Nexus Auto** 就能用上这份订阅，跑长任务前还能看一眼 5 小时滚动额度和本月额度各剩多少。

Cindy 已经支持用 API Key 接入 Fireworks。Nexus 订阅需要单独登录，我为此向上游[提过一个 PR](https://github.com/makecindy/cindy/pull/29790)。考虑到要多一个相似的入口，还得长期维护专用的授权流程，维护者决定暂不合入。

我理解这个取舍，也确实需要这项功能。于是就有了 **CindyZ**，一个我自用的 macOS 分支。我会继续跟进 Cindy 的更新，把日常需要、上游暂时没纳入的功能放在这里维护。

## 和官方版相比，我改了什么

**在 Pi 里用 Nexus 订阅。** 添加 **Fireworks Nexus**，在浏览器完成授权，点「返回 CindyZ」。回到对话里选择 **Pi → Nexus Auto**。如果要用 API Key，原来的 Fireworks AI 入口仍然保留。

**直接看剩余额度。** 选择模型时就能看到剩余比例。订阅页会分别显示 5 小时和月度额度，以及服务端提供的重置时间。某个周期没有数据时，界面不会把它算成零。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cindyz-auth-zh-dark.png">
    <img src=".github/assets/cindyz-auth-zh-light.png" width="326" alt="Fireworks Nexus 授权成功后，按钮显示「返回 CindyZ」">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cindyz-quota-zh-dark.png">
    <img src=".github/assets/cindyz-quota-zh-light.png" width="400" alt="Pi 中的 Nexus Auto 和额度示例，5 小时剩余 82%，本月剩余 63%">
  </picture>
</p>
<p align="center"><sub>授权和额度界面使用模拟数据。</sub></p>

**让两个版本容易分辨。** 带 Z 的红耳机图标、登录页上的黑猫和新对话页的问候语，都能让我一眼认出 CindyZ。试用时，CindyZ 使用独立的资料目录。即使两个版本同时开着，完成 Nexus 授权后也能回到发起登录的 CindyZ 窗口。官方版的链接仍由官方版打开。

## 关于这个分支

CindyZ 基于 [Cindy v0.1.218](https://github.com/makecindy/cindy/tree/v0.1.218)。这个分支公开源码，暂不提供安装包。维护和验证方法见 [CindyZ 启动说明](CINDYZ.md)。

感谢 [Cindy](https://github.com/makecindy/cindy) 团队和社区。项目沿用 [Apache 2.0 许可证](LICENSE)，保留[原项目声明](NOTICE)。
