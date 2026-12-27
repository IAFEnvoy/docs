---
title: "安装与依赖"
sidebar_position: 2
---

## 适用版本

| 组件 | 版本 | 安装方式 |
| --- | --- | --- |
| Minecraft | 26.1.2 | Java 25 |
| NeoForge | 26.1.2.130+ | 客户端和服务端 |
| NPCOverhaul | 1.2.0 | 两端使用相同版本 |
| Jupiter | 2.4.2+ | 单独安装 |
| Saturn | 1.6.1+ | 单独安装 |
| ApricityUI | 1.3.2+ | 单独安装 |
| Assistant-Core | 1.0+ | 随主模组打包 |

## 第一次启动

1. 关闭游戏，把主模组和三个独立前置的对应版本放进实例的 `mods` 目录。专用服务器也要安装。
2. 创建测试世界并允许命令，执行 `/npc info` 检查配置。
3. 按[向导教程](./tutorial/index.md)安装数据包，重开世界后再召唤。离线问答无需 API Key。

## 可选兼容

- KubeJS 26.1.2-8.0.8+ 提供[服务端脚本](./kubejs.md)。
- GeckoLib 5.5.2+ 用于动画模型，建议同时配置[备用外观](./datapack/json/appearance.md)。
- Jade 26.1.10+ 显示作者配置的角色提示。
