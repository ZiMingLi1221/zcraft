// Changes a valid plan one way at a time and expects check-plan.mjs to accept or reject it.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const blueprint = fileURLToPath(new URL('../../skills/plan/blueprint/', import.meta.url))
const plan = readFileSync(new URL('plan-sample.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const file = join(mkdtempSync(join(tmpdir(), 'plan-check-')), 'plan.md')

const expect = (path, message) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(blueprint, 'scripts', 'check-plan.mjs'), path], { encoding: 'utf8' })
  if (message === null) return assert.equal(status, 0, stdout + stderr)
  assert.equal(status, 1, 'the mistake was not noticed')
  assert.ok((stdout + stderr).split('\n').some((line) => line.startsWith('- ') && line.includes(message)), stdout + stderr)
}

// Expects `message` in the errors, or a clean run when it is null.
const p = (label, edit, message) =>
  test(label, () => {
    const text = edit(plan)
    if (label !== 'valid full') assert.notEqual(text, plan, 'the edit changed nothing, so this case tests nothing')
    writeFileSync(file, text)
    expect(file, message)
  })

p('valid full', (s) => s, null)
p('valid with CRLF', (s) => s.replace(/\n/g, '\r\n'), null)
p('valid short', (s) => s.replace(/## Decisions[\s\S]*?(?=## Scenarios)/, '').replace(/## Design[\s\S]*?(?=## Implementation Tasks)/, '').replace('S1, D1', 'S1'), null)
p('section missing', (s) => s.replace(/## Impact\n\nNone\n\n/, ''), '"Impact" is missing')
p('order', (s) => s.replace('## Goal\n\n讓使用者知道連結過期。\n\n## Non-goals\n\nNone', '## Non-goals\n\nNone\n\n## Goal\n\nx'), 'out of order')
p('field missing', (s) => s.replace('- By: user\n', ''), 'By is missing')
p('bad value', (s) => s.replace('Behavior: unchanged', 'Behavior: same'), 'Behavior must be')
p('midnight timestamp', (s) => s.replace(/T\d{2}:\d{2}:\d{2}/, 'T00:00:00'), 'real time')
p('date without a time', (s) => s.replace(/T\d{2}:\d{2}:\d{2}\+08:00/, ''), 'real time')
p('attack line missing', (s) => s.replace(/- Attack: .*\n/, ''), 'Attack is missing')
p('attack none without reason', (s) => s.replace(/- Attack: .*/, '- Attack: none'), 'needs a reason')
p('attack None, empty reason', (s) => s.replace(/- Attack: .*/, '- Attack: None ( )'), 'needs a reason')
p('attack none on one-way door', (s) => s.replace('Door: two-way, 可還原', 'Door: one-way, 刪資料'), 'one-way door needs Attack')
p('attack targets on one-way door', (s) => s.replace('Door: two-way, 可還原', 'Door: one-way, 刪資料').replace(/- Attack: .*/, '- Attack: 過期判斷'), null)
p('attack half-width reason', (s) => s.replace(/- Attack: .*/, '- Attack: none (text only)'), null)
p('old Type field', (s) => s.replace('Behavior: changed', 'Type: new'), 'S1: Behavior is missing')
p('unchanged without break', (s) => s.replace(/- Break: .*\n/, ''), 'S2: unchanged behavior needs')
p('expect only exit code', (s) => s.replace('結束碼 0，輸出包含「2 passed」', '結束碼 `0`'), 'Expect must quote')
p('expect prose only', (s) => s.replace('結束碼 0，輸出包含「2 passed」', '測試通過'), 'Expect must quote')
p('browser check needs no quoted text', (s) => s.replace('- Method: command\n- Command: `run a.spec`\n- Expect: 結束碼 0，輸出包含「2 passed」', '- Method: browser\n- Steps: 打開連結\n- Expect: 看到訊息'), null)
p('break reached through a task', (s) => s.replace('Covers: S1, S2', 'Covers: T2').replace('Covers: S1, D1', 'Covers: S1, S2, D1'), null)
p('unknown ref', (s) => s.replace('Covers: S1, D1', 'Covers: S9'), 'does not exist')
p('scenario without check', (s) => s.replace('Covers: S1, S2', 'Covers: S1'), 'S2: no check')
p('scenario without task', (s) => s.replace('Behavior: unchanged', 'Behavior: changed'), 'S2: no task')
p('same wave same file', (s) => s.replace('`src/a.ts`\n  - Do', '`src/a.spec.ts`\n  - Do').replace('Depends: T1', 'Depends: None').replace('Wave: 2', 'Wave: 1'), 'both change')
p('wave before dependency', (s) => s.replace('Wave: 2', 'Wave: 1'), 'later wave')
p('duplicate id', (s) => s.replace('### S2:', '### S1:'), 'used twice')
p('placeholder', (s) => s.replace('讓使用者知道連結過期。', '<goal>'), 'placeholder')
p('blocked stable', (s) => s.replace('## Open Questions\n\nNone', '## Open Questions\n\n### Q1: 幾天\n\n- Owner: user\n- Blocks: T2'), 'cannot be stable')
p('no door', (s) => s.replace('Door: two-way, 可還原', ''), 'Door')
p('no PRs', (s) => s.replace('- PRs:\n  - 過期訊息: T1, T2 (here)\n', ''), 'PRs is missing')
for (const name of ['plan-full.md', 'plan-short.md']) test(`${name} is rejected until it is filled in`, () => expect(join(blueprint, 'assets', name), 'placeholder'))
