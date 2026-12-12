---
icon: fas fa-fish
order: 5
title: 软件中心
description: 捞鱼软件中心官方入口、Windows 与 macOS 安装说明、产品清单和 GitHub 发行页。
---

**捞鱼软件中心（Laoyu Software Center）** 是[捞鱼工作室](/corporate-website/)开发的桌面客户端，可以查找、安装、更新和打开工具。想先看看有哪些软件，可以直接逛网页版[捞鱼妙妙工具](https://lyzbcy.top/)。

## 从哪里下载？

[下载捞鱼软件中心 ↗]({{ site.data.software.center.downloadUrl }}) · [GitHub 最新发行与校验信息]({{ site.data.software.center.releaseUrl }})

- **Windows x64** 可选择安装版或 ZIP。
- **macOS** 请按「关于本机」中显示的 Apple 芯片或 Intel 处理器选择安装包。
- **手机** 可以浏览工具库、打开在线作品，或把下载页发到电脑。各软件支持的平台以对应发布说明为准。

## 公开目录

{% assign groups = site.data.software.products | map: 'category' | uniq %}
{% for group in groups %}
### {{ group }}

{% assign items = site.data.software.products | where: 'category', group %}
{% for item in items -%}
- [{{ item.name }}]({{ item.siteUrl }})（{{ item.platform }}）　{{ item.summary }}
{% endfor %}
{% endfor %}

## 还有哪些作品？

可以看看[工作室作品档案](/corporate-website/projects/)、[Agent Skills 收录站](/laoyu-miaomiao-tools/)和[捞鱼星球](/world/)。网页版另有[方便面排名](https://lyzbcy.top/#project/noodle-ranking)和[江南大学食堂排名](https://lyzbcy.top/#project/jnu-canteen-ranking)。
