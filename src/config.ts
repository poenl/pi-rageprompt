/**
 * 配置读取：<agent 目录>/extensions/pi-rageprompt/config.json。
 *
 * 目录顺序与 pi 一致：PI_CODING_AGENT_DIR → $XDG_CONFIG_HOME/pi/agent → ~/.pi/agent。
 * 扩展加载时读一次，改后需 /reload；文件缺失或解析失败时回退默认值。
 */

import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

/** 扩展配置。 */
export interface Config {
  /** 启动时是否自动开启改写；默认 false，即默认禁用。 */
  autoEnable: boolean
  /** 改写成功后是否在 UI 通知里预览转换前的原文；默认 true。 */
  preview: boolean
}

/** 默认配置：默认禁用，保留预览。 */
export const DEFAULT_CONFIG: Config = { autoEnable: false, preview: true }

/** agent 目录：顺序与 pi 一致。 */
export function agentDir(): string {
  const dir = process.env.PI_CODING_AGENT_DIR
  if (dir) return dir
  const xdg = process.env.XDG_CONFIG_HOME
  if (xdg) return join(xdg, 'pi', 'agent')
  return join(homedir(), '.pi', 'agent')
}

/** 本扩展的配置目录：<agent 目录>/extensions/pi-rageprompt。 */
export function configDir(): string {
  return join(agentDir(), 'extensions', 'pi-rageprompt')
}

/** 配置文件路径：配置目录下的 config.json。 */
export function configPath(): string {
  return join(configDir(), 'config.json')
}

/** 解析配置文本；字段缺失或类型不符时各自回退默认值。 */
export function parseConfig(raw: string): Config {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...DEFAULT_CONFIG }
    const record = parsed as Record<string, unknown>
    return {
      // 只有显式 true 才自动启用
      autoEnable: record.autoEnable === true,
      // 只有显式 false 才关闭预览
      preview: record.preview !== false
    }
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

/** 同步读配置：读不到或解析失败时回退默认值。 */
export function loadConfig(): Config {
  try {
    return parseConfig(readFileSync(configPath(), 'utf8'))
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}
