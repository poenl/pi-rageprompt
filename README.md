# pi-rageprompt

pi 扩展：在用户消息发送前，调用当前模型把消息改写成 Lauren Tan（@poteto）的「rageprompt like a super overlord」风格。

## 行为

- 拦截 `input` 事件，调用当前模型改写，失败或没有模型时原样发送。
- 放行：斜杠命令、`!` 开头的 shell 输入、扩展注入的消息。
- 行首 `\`：跳过改写，并去掉这个反斜杠后原样发送。
- 改写成功后通知里预览转换前的原始消息（由配置 `preview` 控制）。

## 配置

配置文件：`<agent 目录>/extensions/pi-rageprompt/config.json`（默认 `~/.pi/agent/extensions/pi-rageprompt/config.json`），扩展加载时读一次，改后需 `/reload`。

```json
{
  "autoEnable": false,
  "preview": true
}
```

- `autoEnable`：启动时自动开启改写，默认 `false`（默认禁用）。
- `preview`：改写成功后通知里显示转换前的原文，默认 `true`。

## 命令

- `/rageprompt` 或 `/rageprompt on`：启用改写；`/rageprompt off`：关闭改写。
- `/rageprompt status`：查看当前状态。

## 启用

项目已在 `~/.pi/agent/settings.json` 的 `packages` 中注册为 `~/Projects/pi-rageprompt`，`/reload` 或重启 pi 后生效。也可以临时用 `pi -e ~/Projects/pi-rageprompt/src/index.ts` 测试。

## 检查

```bash
npm test
npm run check
```
