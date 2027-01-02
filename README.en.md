<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-en-dark.webp">
    <img src=".github/assets/hero-en.webp" width="100%" alt="CindyZ · Personal fork for macOS · Fireworks Nexus × Pi">
  </picture>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong> · <a href="CINDYZ.md">Launcher notes (中文)</a>
</p>

## Why I built CindyZ

I already had a Fireworks Nexus subscription. On my Mac, I wanted to pick **Nexus Auto** in Pi and use that subscription. Before starting a long task, I also wanted to see how much I had left in the rolling five-hour window and for the month.

The version of Cindy I used supported Fireworks API keys. Nexus subscriptions have their own sign-in flow, so I [proposed adding it upstream](https://github.com/makecindy/cindy/pull/29790). The maintainers held off because it would add a second, similar provider entry and a separate sign-in flow to maintain.

That decision made sense to me. I still wanted the feature, so I started **CindyZ**. I follow upstream updates and keep a small set of changes here for things I use on my Mac that haven't made it into Cindy.

## What I changed

**Sign in with a subscription.** Add **Fireworks Nexus**, authorize in the browser and click **Return to CindyZ**. In a conversation, choose **Pi → Nexus Auto**. The existing Fireworks AI option is still available for API keys.

**See how much quota is left.** The model picker shows the remaining percentage. The subscription view breaks it down by five-hour and monthly windows, with reset times when available. Missing data never appears as a zero balance.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cindyz-auth-en-dark.png">
    <img src=".github/assets/cindyz-auth-en-light.png" width="326" alt="Fireworks Nexus authorization with a Return to CindyZ button">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/cindyz-quota-en-dark.png">
    <img src=".github/assets/cindyz-quota-en-light.png" width="400" alt="Pi with Nexus Auto and sample balances of 82% for five hours and 63% for the month">
  </picture>
</p>
<p align="center"><sub>Both previews use simulated account data.</sub></p>

**Keep both apps on the same Mac.** The Z on the red headphones, the black cat on the login screen and the greeting in new chats help me tell the two apps apart. The browser brings me back to the CindyZ window that started sign-in. The trial build uses a separate data directory and leaves official Cindy links with the official app.

## About this fork

This is my personal macOS fork of [Cindy v0.1.218](https://github.com/makecindy/cindy/tree/v0.1.218). I publish the source here without a packaged installer. The [launcher notes](CINDYZ.md) describe how the macOS handoff works and how to test it.

Thanks to the [Cindy team and contributors](https://github.com/makecindy/cindy). This fork retains the [Apache 2.0 license](LICENSE) and the [original notices](NOTICE).
