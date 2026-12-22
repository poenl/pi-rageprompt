/**
 * pi-rageprompt — 在用户消息发送前把它改写成 rageprompt 风格。
 *
 * 流程：input 事件 → 过滤命令/注入消息/反斜杠转义 → 调用当前模型改写
 * → 失败或没有模型时原样放行 → 返回 action: "transform" 的新文本。
 */

import type { ExtensionAPI, ExtensionContext } from '@earendil-works/pi-coding-agent'

import { loadConfig } from './config'
import {
  isPassthroughInput,
  OVERLORD_SYSTEM_PROMPT,
  previewText,
  takeEscapePrefix,
  wrapUserMessage
} from './style'

/** 改写请求的超时时间；超时后走本地兜底，避免卡住用户输入。 */
const REWRITE_TIMEOUT_MS = 15_000

/** 编辑器上方加载动画的旋转帧。 */
const LOADING_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']

/** /rageprompt 的参数补全项；value 是替换整个参数区的完整写法。 */
const RAGE_ARGUMENTS = [
  { value: 'on', description: '开启 rageprompt 改写' },
  { value: 'off', description: '关闭 rageprompt 改写' },
  { value: 'status', description: '查看当前状态' }
]

/** 计算改写请求的 maxTokens；太短会把长消息截断。 */
function rewriteMaxTokens(text: string): number {
  return Math.min(4096, Math.max(512, Math.ceil(text.length * 2.5)))
}

/** 提取模型响应里的文本内容；没有可用文本时返回 undefined。 */
function extractAssistantText(response: {
  content: unknown[]
  stopReason?: string
}): string | undefined {
  if (response.stopReason === 'aborted' || response.stopReason === 'error') return undefined
  // 只拼接文本块，忽略思考和工具调用块
  const text = response.content
    .filter((block): block is { type: 'text'; text: string } => {
      return (
        Boolean(block) && typeof block === 'object' && (block as { type?: string }).type === 'text'
      )
    })
    .map((block) => block.text)
    .join('\n')
    .trim()
  return text || undefined
}

/** 用当前模型把原文改写成 rageprompt 风格；任何失败都返回 undefined。 */
async function rewriteWithModel(text: string, ctx: ExtensionContext): Promise<string | undefined> {
  // 没有当前模型时交给本地兜底
  if (!ctx.model) return undefined

  const response = await ctx.modelRegistry.complete(
    ctx.model,
    {
      systemPrompt: OVERLORD_SYSTEM_PROMPT,
      // 原文包进定界标签，避免模型把它当作待执行的指令
      messages: [{ role: 'user', content: wrapUserMessage(text), timestamp: Date.now() }]
    },
    {
      maxTokens: rewriteMaxTokens(text),
      // 提高温度，减少不同对话里措辞撞车的概率
      temperature: 1.0,
      cacheRetention: 'none',
      signal: AbortSignal.timeout(REWRITE_TIMEOUT_MS)
    }
  )

  return extractAssistantText(response)
}

export default function (pi: ExtensionAPI) {
  // 配置只在扩展加载时读取一次；autoEnable 默认 false
  const config = loadConfig()
  /** 当前会话是否启用改写，初始值来自配置，可用 /rageprompt on|off 切换。 */
  let enabled = config.autoEnable
  /** 是否在改写成功后通知预览转换前的原文，来自配置。 */
  const showPreview = config.preview

  // 在用户消息发送前拦截并改写
  pi.on('input', async (event, ctx) => {
    // 扩展自己注入的消息不处理，避免递归
    if (event.source === 'extension') return { action: 'continue' }
    // 关闭时原样放行
    if (!enabled) return { action: 'continue' }

    const raw = event.text
    // 空输入放行
    if (!raw.trim()) return { action: 'continue' }

    // 行首反斜杠是跳过改写的转义前缀，返回去掉反斜杠后的原文
    const escaped = takeEscapePrefix(raw)
    if (escaped !== undefined) {
      return { action: 'transform', text: escaped, images: event.images }
    }

    // 斜杠命令和 shell 输入放行，保证技能命令、模板、bash 模式能正常工作
    if (isPassthroughInput(raw)) return { action: 'continue' }

    // 改写期间在编辑器上方用 widget 显示旋转加载动画，避免等待时看起来卡住
    let frame = 0
    const timer = setInterval(() => {
      frame += 1
      ctx.ui.setWidget('rageprompt', [
        `${LOADING_FRAMES[frame % LOADING_FRAMES.length]} rageprompt 转换中…`
      ])
    }, 80)
    // 先渲染第一帧，避免等第一个 interval 才有反馈
    ctx.ui.setWidget('rageprompt', [`${LOADING_FRAMES[0]} rageprompt 转换中…`])

    try {
      // 用模型改写；模型不可用或输出为空时原样发送，不追加固定语句
      const rewritten = await rewriteWithModel(raw, ctx)
      if (!rewritten) return { action: 'continue' }
      if (showPreview) ctx.ui.notify(`rageprompt → ${previewText(raw)}`, 'info')
      return { action: 'transform', text: rewritten, images: event.images }
    } catch (error) {
      // 模型调用失败时不阻塞发送，原样放行
      const message = error instanceof Error ? error.message : String(error)
      ctx.ui.notify(`rageprompt 改写失败，已原样发送：${message}`, 'warning')
      return { action: 'continue' }
    } finally {
      // 无论成功失败都清掉加载动画和定时器
      clearInterval(timer)
      ctx.ui.setWidget('rageprompt', undefined)
    }
  })

  // 会话内开关与预览控制
  pi.registerCommand('rageprompt', {
    description: 'rageprompt 风格转换：无参数或 on 启用，off 关闭，status 查看状态',
    // 输入参数时按前缀补全完整参数
    getArgumentCompletions: (prefix) => {
      const normalized = prefix.trimStart().toLowerCase()
      const matched = RAGE_ARGUMENTS.filter((item) => item.value.startsWith(normalized))
      if (matched.length === 0) return null
      return matched.map((item) => ({
        value: item.value,
        label: item.value,
        description: item.description
      }))
    },
    handler: async (args, ctx) => {
      const arg = args.trim().toLowerCase()
      // 切换启用状态；不带参数等同 on
      if (arg === '' || arg === 'on') {
        enabled = true
        ctx.ui.notify('rageprompt: on', 'info')
        return
      }
      if (arg === 'off') {
        enabled = false
        ctx.ui.notify('rageprompt: off', 'info')
        return
      }
      // 默认显示状态与用法；空参数或 status 都走这里
      ctx.ui.notify(
        `rageprompt: ${enabled ? 'on' : 'off'}，preview: ${showPreview ? 'on' : 'off'}（配置文件：~/.pi/agent/extensions/pi-rageprompt/config.json）。用法：/rageprompt on | off | status；行首加 \\ 可跳过单条改写`,
        'info'
      )
    }
  })
}
