<p align="center">
  <strong>中文</strong> | <a href="./README.en.md">English</a>
</p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="pi-rageprompt：在消息发送前把普通请求改写成暴君口吻，右侧展示同一条消息改写前后的对照">
</p>

## 它做什么

pi 扩展。在你发送消息前拦下这一条，用当前模型把它改写成不耐烦、粗鲁的「super overlord」口吻，再照常发给助手。

只改写口吻，不回答内容：要求、约束、数字、文件路径和代码片段全部原样保留。

## 看看效果

```text
你输入：你好
发送出：你好，别磨蹭，有事快说。

你输入：什么是闭包
发送出：什么是闭包？马上给老子说清楚，别废话，别拿那些不着边际的东西糊弄我。

你输入：先别动手，只告诉我你会怎么改 package.json
发送出：别他妈乱动！先给我说清楚你打算怎么改 package.json，其他的都给我放着。
```

以上均为真实改写结果。

## 工作方式

- 监听 pi 的 `input` 事件，在消息进入会话前调用当前模型改写，再以 `transform` 替换原文。
- 模型不可用、15 秒超时或输出为空时，原样发送，不阻塞输入。
- 放行不处理：`/` 开头的斜杠命令、`!` 开头的 shell 输入、扩展注入的消息。
- 行首加 `\` 跳过本条改写，并把反斜杠去掉后原样发送。
- 改写成功后，通知里显示改写前的原文（由 `preview` 控制）。

## 安装

```bash
# 从 GitHub 安装
pi install git:github.com/poenl/pi-rageprompt

# 或把仓库克隆到本地后安装
pi install ./pi-rageprompt
```

不安装时也可以临时用 `pi -e ./src/index.ts` 加载。安装或加载后 `/reload` 或重启 pi 生效。需要 Node ≥ 22。

## 配置

配置文件：`<agent 目录>/extensions/pi-rageprompt/config.json`（默认 `~/.pi/agent/extensions/pi-rageprompt/config.json`），扩展加载时读一次，改后需 `/reload`。

```json
{
  "autoEnable": false,
  "preview": true
}
```

- `autoEnable`：启动时自动开启改写，默认 `false`。
- `preview`：改写成功后通知里显示转换前的原文，默认 `true`。

## 命令

- `/rageprompt` 或 `/rageprompt on`：启用改写。
- `/rageprompt off`：关闭改写。
- `/rageprompt status`：查看当前状态与用法。

## 注意

- 每条消息都会额外发起一次模型请求，产生 token 消耗。
- 改写结果会带有粗鲁、威胁性语气和脏话，可能冒犯他人，请自行判断是否启用。
- 风格源自 Lauren Tan（@poteto）的「rageprompt like a super overlord」。

## 开发

```bash
pnpm test
pnpm check
```

## License

MIT，见 [LICENSE](./LICENSE)。
