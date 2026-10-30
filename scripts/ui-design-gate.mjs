// 织卷 · 界面设计门禁（2026-10-30，F-20261030-01）
// 用 Impeccable 的确定性检测规则扫渲染层（对比度/字号下限/标题层级等），有发现即退 1。
// 用法：node scripts/ui-design-gate.mjs [base]
//   默认扫 http://127.0.0.1:8899（先起 scripts/serve-renderer.mjs 8899）
//   规则 ignore 在 .impeccable/config.json（cream-palette 已按「暖纸」主题豁免）
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const BASE = process.argv[2] || process.env.ZJ_SMOKE_BASE || 'http://127.0.0.1:8899'
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const LOCAL = join(ROOT, '.hermes/skills/impeccable/scripts/impeccable')
const bin = existsSync(LOCAL) ? { cmd: LOCAL, pre: [] } : { cmd: 'npx', pre: ['--yes', 'impeccable@latest'] }

// 覆盖面：首页 / 正文 / 大纲 / 人物 / 世界观 / 设置。项目 id 用 devShim 演示项目。
const ROUTES = [
  ['首页', `${BASE}/`],
  ['正文', `${BASE}/#/project/demo-aseya/novel`],
  ['大纲', `${BASE}/#/project/demo-aseya/outline`],
  ['人物', `${BASE}/#/project/demo-aseya/characters`],
  ['世界观', `${BASE}/#/project/demo-aseya/worldview`],
  ['设置', `${BASE}/#/settings`]
]

let total = 0
for (const [name, url] of ROUTES) {
  const r = spawnSync(bin.cmd, [...bin.pre, 'detect', url, '--viewport', '1440x900', '--json'], {
    cwd: ROOT,
    encoding: 'utf-8',
    maxBuffer: 8 * 1024 * 1024
  })
  let findings = []
  try {
    findings = JSON.parse(r.stdout || '[]')
  } catch {
    // 检测器异常本身也算红（别静默放过），打印原始输出辅助排查
    console.log(`\x1b[31m✗\x1b[0m ${name}：检测器无输出/异常 ${String(r.stderr || r.stdout).slice(0, 160)}`)
    total += 1
    continue
  }
  if (!findings.length) {
    console.log(`\x1b[32m✓\x1b[0m ${name} 无设计反模式`)
    continue
  }
  total += findings.length
  console.log(`\x1b[31m✗\x1b[0m ${name} ${findings.length} 条：`)
  for (const f of findings) console.log(`   [${f.antipattern}] ${f.snippet}`)
}

console.log(total === 0 ? '\nDESIGN GATE PASS' : `\nDESIGN GATE FAIL（${total} 条）`)
process.exit(total === 0 ? 0 : 1)
