# 🐍 Snake Game — 贪吃蛇

一个用纯 HTML / CSS / JavaScript 写的经典贪吃蛇游戏，无任何第三方依赖，开箱即用。

## ✨ 功能特性

- 🎮 流畅的 Canvas 渲染，带网格背景
- 🌈 蛇身渐变色 + 发光食物效果
- 👀 蛇头带眼睛动画
- 📈 自动升关——分数越高速度越快
- 💾 最高分自动保存（localStorage）
- ⌨️ 键盘（方向键 / WASD）操控
- 📱 触摸滑动支持（移动端可玩）
- ⏸ 空格键 / 暂停按钮

## 🚀 快速开始

直接用浏览器打开 `index.html` 即可，无需安装任何依赖或启动服务器。

```bash
# 克隆仓库
git clone https://github.com/fiystar/snake-game.git
cd snake-game

# 直接打开（macOS）
open index.html

# 直接打开（Windows）
start index.html
```

## 🎮 操作说明

| 按键 | 功能 |
|------|------|
| ↑ / W | 向上移动 |
| ↓ / S | 向下移动 |
| ← / A | 向左移动 |
| → / D | 向右移动 |
| 空格 | 暂停 / 继续 |

## 📁 项目结构

```
snake-game/
├── index.html   # 页面结构
├── style.css    # 样式
├── snake.js     # 游戏逻辑
├── LICENSE      # MIT 许可证
└── README.md    # 说明文档
```

## 🏆 规则

- 吃到食物 +10 分，每 50 分升一关
- 升关后速度加快
- 碰墙或撞到自身即游戏结束

## 📄 License

MIT
