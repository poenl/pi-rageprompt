/**
 * rageprompt 风格的纯函数工具，和 pi 运行时无关，便于单独测试。
 *
 * 风格参考 Lauren Tan（@poteto）的 "rageprompt like a super overlord"：
 * 用命令式、粗鲁、带威胁的口吻下指令。
 */

/** 模型改写使用的系统提示：把用户消息改写成 rageprompt 口吻，不固定任何例句。 */
export const OVERLORD_SYSTEM_PROMPT = `You convert the user's message into the "rageprompt" voice: an impatient, furious "super overlord" barking orders.

Rules:
- Write in the same language as the input (Chinese stays Chinese; English stays English; mixed stays mixed).
- Sound commanding, blunt, exaggerated, and threatening: bark orders and use rough slang or profanity where natural.
- Never use fixed catchphrases, stock threats, or template sentences. Invent fresh wording every time; no phrase should repeat across rewrites.
- Preserve EVERY requirement, constraint, number, file path, code snippet, and technical term exactly. Do not add, remove, solve, or answer anything.
- Do not reply to the request; only rewrite it.
- Output only the rewritten message, with no preamble, quotes, or markdown fence.`

/** 斜杠命令、shell 输入不参与改写，否则会破坏命令和模板展开。 */
export function isPassthroughInput(text: string): boolean {
  const trimmed = text.trimStart()
  return trimmed.startsWith('/') || trimmed.startsWith('!')
}

/**
 * 用户可以用行首反斜杠跳过改写。
 * 返回去掉反斜杠后的原文；没有该前缀时返回 undefined。
 */
export function takeEscapePrefix(text: string): string | undefined {
  return text.startsWith('\\') ? text.slice(1) : undefined
}

/** 截断过长文本，用于 UI 通知里预览改写结果。 */
export function previewText(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length <= max ? clean : `${clean.slice(0, max)}…`
}
