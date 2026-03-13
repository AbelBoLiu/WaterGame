---
name: stone-skip-touch-and-settings
description: Adds mobile/touch support and an in-game settings panel (bounce/wind) for the 打水漂小游戏.
---

# Stone Skip — Touch & Settings Skill

目标
- 为现有的静态前端项目（包含 `index.html`, `script.js`, `style.css`）提供：
  - 原生触摸支持（移动/平板），行为与鼠标拖拽一致。
  - 一个轻量设置面板，让玩家可以调整弹跳系数、风速与灵敏度。

何时使用
- 想快速让游戏在手机/平板上可玩时。
- 希望给玩家简单的调参面板以微调物理参数或体验。

能力与范围
- 本 skill 只包含文档、示例代码片段与修改建议；不自动修改项目之外的依赖。
- 优先保持原有实现风格，避免引入大型库。

实现说明（步骤）
1. 触摸支持（已在 `script.js` 中实现示例）：
   - 监听 `touchstart`、`touchmove`、`touchend`、`touchcancel`，将第一个触点映射到已有的鼠标逻辑。
   - 在 `touchmove`/`touchstart` 中 `preventDefault()` 来阻止页面滚动，从而改善交互体验。
   - 示例要点：使用 `e.touches[0]`/`e.changedTouches[0]` 取坐标，用 `canvas.getBoundingClientRect()` 做坐标转换。

   推荐 snippet（简短）：
   ```js
   // touchstart -> 开始拖拽
   canvas.addEventListener('touchstart', e=>{ e.preventDefault(); const t=e.touches[0]; /* map to mouse coords & set dragging */ }, {passive:false});
   // touchmove -> 更新指针
   canvas.addEventListener('touchmove', e=>{ e.preventDefault(); const t=e.touches[0]; /* update mouse.x/mouse.y */ }, {passive:false});
   // touchend -> 投掷
   canvas.addEventListener('touchend', e=>{ e.preventDefault(); const t=e.changedTouches[0]; /* compute dx/dy & set stone.vx/vy */ }, {passive:false});
   ```

2. 设置面板（`index.html` + `script.js`）：
   - 在 `index.html` 中添加一个浮动设置面板，包含：
     - `input[type=range]` 控制 `bounce`（弹跳系数，0.1–1.0），默认 0.45；
     - `input[type=range]` 控制 `wind`（风速，-200 到 200 px/s），默认 0；
     - `input[type=range]` 控制 `sensitivity`（拉伸到速度的缩放），默认 6。
   - 在 `script.js` 中读取这些设置并将它们应用于物理计算（例如将 `stone.vy = dy * sensitivity * power` 中的 `sensitivity` 替换为可配置值，水面反弹时使用 `bounce` 来调整能量损失，风力在每帧施加到 `stone.vx`）。

   简单 HTML 示例（放在 `index.html` 的合适位置）：
   ```html
   <div id="settings" class="panel">
     <label>Bounce: <input id="bounce" type="range" min="0.1" max="1" step="0.05" value="0.45"></label>
     <label>Wind: <input id="wind" type="range" min="-200" max="200" step="5" value="0"></label>
     <label>Sensitivity: <input id="sensitivity" type="range" min="2" max="12" step="0.5" value="6"></label>
   </div>
   ```

   在 `script.js` 中读取并应用（关键点）：
   ```js
   const bounceEl = document.getElementById('bounce');
   const windEl = document.getElementById('wind');
   const sensitivityEl = document.getElementById('sensitivity');
   // 使用: const bounce = parseFloat(bounceEl.value);
   // 在物理更新中施加风: stone.vx += (wind * dt);
   // 在投掷时用 sensitivity: stone.vx = dx * sensitivity * power;
   ```

3. 无障碍与移动优化提示：
   - 在移动端显示一个短提示（例如首次运行时）告诉玩家如何触摸投掷。
   - 确保 `touch` 事件使用 `{ passive:false }` 以便 `preventDefault()` 生效。

测试与验证
- 手动测试清单：
  - 桌面：鼠标拖拽/投掷行为保持一致。
  - 移动：在手机浏览器（Chrome/Safari）上长按拖拽并投掷，检查页面不滚动且石头投掷生效。
  - 参数滑动：调整 `bounce` 与 `wind`，确认跳跃次数与水平速度变化符合预期。

交付与变更建议
- 以小步提交：每次只改一个文件（例如先提交 `script.js` 的触摸支持，然后提交 `index.html`/`style.css` 的设置面板）。
- 在提交信息中写明："Add touch support" 或 "Add settings panel (bounce/wind)"。

快速故障排查
- 如果触摸无响应：检查浏览器控制台是否有错误；确认事件监听器使用 `passive:false` 并且没有意外的 `stopPropagation()`。
- 如果参数看起来不起作用：确保读取滑块值的地方在游戏循环或物理计算中被引用（避免只在加载时读取一次而不更新）。

示例提示（Prompt 模板）
- "为 `script.js` 添加触摸支持并防止页面滚动，保持现有鼠标交互。"
- "在 `index.html` 添加设置面板，绑定 `bounce/wind/sensitivity` 到游戏物理，并在 `style.css` 中简单布局。"

结束语
- 如果你希望我现在把设置面板加到项目里（我将编辑 `index.html`、`style.css`、并在 `script.js` 接入配置），回复优先级：`触摸支持` 或 `设置面板` 或 `两项都做`。我会把任务加入清单并开始补丁实现。
