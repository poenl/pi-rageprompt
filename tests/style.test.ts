import { expect, test } from 'vitest'

import { DEFAULT_CONFIG, parseConfig } from '../src/config.ts'
import {
  isPassthroughInput,
  OVERLORD_SYSTEM_PROMPT,
  previewText,
  takeEscapePrefix,
  wrapUserMessage
} from '../src/style.ts'

test('parseConfig 默认禁用自动启用并保留预览', () => {
  expect(parseConfig('{}')).toEqual(DEFAULT_CONFIG)
  expect(DEFAULT_CONFIG.autoEnable).toBe(false)
  expect(DEFAULT_CONFIG.preview).toBe(true)
})

test('parseConfig 只接受显式布尔值', () => {
  const cfg = parseConfig('{"autoEnable":true,"preview":false}')
  expect(cfg.autoEnable).toBe(true)
  expect(cfg.preview).toBe(false)
  // 非法值回退默认
  expect(parseConfig('{"autoEnable":"yes"}').autoEnable).toBe(false)
  expect(parseConfig('not json').autoEnable).toBe(false)
})

test('OVERLORD_SYSTEM_PROMPT 不包含固定例句', () => {
  const prompt = OVERLORD_SYSTEM_PROMPT.toLowerCase()
  expect(prompt.includes('before i get really mad')).toBe(false)
  expect(prompt.includes('别逼我真的发火')).toBe(false)
  expect(prompt.includes('never use fixed catchphrases')).toBe(true)
})

test('isPassthroughInput 放行斜杠命令和 bash 输入', () => {
  expect(isPassthroughInput('/skill:foo')).toBe(true)
  expect(isPassthroughInput('  /template')).toBe(true)
  expect(isPassthroughInput('!ls')).toBe(true)
  expect(isPassthroughInput('帮我改代码')).toBe(false)
})

test('takeEscapePrefix 只处理行首反斜杠', () => {
  expect(takeEscapePrefix('\\原样发送')).toBe('原样发送')
  expect(takeEscapePrefix('原样发送')).toBe(undefined)
})

test('wrapUserMessage 把原文包进定界标签', () => {
  // 标签内的原文原样保留，仅在外层包裹
  expect(wrapUserMessage('帮我改代码')).toBe('<user_message>\n帮我改代码\n</user_message>')
})

test('previewText 压缩空白并截断', () => {
  expect(previewText('a  \n b')).toBe('a b')
  expect(previewText('abcdef', 3)).toBe('abc…')
})
