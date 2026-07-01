# 发财桌面宠物

发财桌面宠物是一个 Windows 桌面小宠物程序。主角是白色蓬松猫“发财”，灰白猫“富贵”会偶尔来找发财玩耍。

## 功能

- 透明无边框桌宠窗口，常驻桌面。
- 鼠标靠近时，发财会根据鼠标方向切换看左、看右、看上、看下的待机图。
- 点击发财时，切换为露小肚皮反馈。
- 支持鼠标拖动移动位置。
- 无人互动时，会随机睡觉、吃饭，或触发富贵来玩耍。
- 托盘菜单支持显示、隐藏、喂食、叫回来、暂停、恢复、退出。

## 下载安装

到 GitHub Release 下载 Windows 安装包：

```text
Facai-Desktop-Pet-Setup-0.1.0.exe
```

双击安装后，从桌面快捷方式或开始菜单启动：

```text
发财桌面宠物
```

首次运行如果 Windows 弹出安全提醒，选择“更多信息”后继续运行。这是因为当前版本没有购买代码签名证书。

## 开发运行

本项目使用 Electron + React + TypeScript。

```powershell
pnpm install
pnpm run dev
```

如果系统没有全局 `pnpm`，可使用：

```powershell
corepack pnpm install
corepack pnpm run dev
```

## 构建

普通构建：

```powershell
pnpm run build
```

生成 Windows 安装包：

```powershell
pnpm run dist:win
```

安装包输出目录：

```text
release/
```

## 本地启动脚本

开发者也可以直接双击项目根目录下的：

```text
start-desktop-pet.cmd
```

它会自动检查依赖、构建并启动。如果两台电脑同步后 `node_modules/` 损坏，脚本会尝试自动修复或重建。

如需在当前电脑桌面创建快捷方式，双击：

```text
create-desktop-shortcut.cmd
```

## 素材说明

程序运行素材位于：

```text
public/assets/pets/
```

原始猫猫照片和视频不包含在公开仓库中。
