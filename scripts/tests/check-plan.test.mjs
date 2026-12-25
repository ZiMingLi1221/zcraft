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
p('valid short', (s) => s.replace(/## Context[\s\S]*?(?=## Goal)/, '').replace(/## Decisions[\s\S]*?(?=## Scenarios)/, '').replace(/^Environments: .*\n/m, '').replace(/^- (Commits|Push): .*\n?/gm, '').replace(/## Design[\s\S]*?(?=## Implementation Tasks)/, '').replace('S1, D1', 'S1'), null)
p('section missing', (s) => s.replace(/## Impact[\s\S]*?(?=## Scenarios)/, ''), '"Impact" is missing')
p('order', (s) => s.replace('## Goal\n\n讓使用者知道連結過期。\n\n## Non-goals\n\nNone', '## Non-goals\n\nNone\n\n## Goal\n\nx'), 'out of order')
p('field missing', (s) => s.replace('- By: user\n', ''), 'By is missing')
p('bad value', (s) => s.replace('進入頁面 | unchanged', '進入頁面 | same'), 'Behavior must be')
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
p('scenario without task', (s) => s.replace('進入頁面 | unchanged', '進入頁面 | changed'), 'S2: no task')
p('same wave same file', (s) => s.replace('`src/a.ts`\n  - Do', '`src/a.spec.ts`\n  - Do').replace('Depends: T1', 'Depends: None').replace('Wave: 2', 'Wave: 1'), 'both change')
p('wave before dependency', (s) => s.replace('Wave: 2', 'Wave: 1'), 'later wave')
p('duplicate id', (s) => s.replace('| S2 |', '| S1 |'), 'used twice')
p('placeholder', (s) => s.replace('讓使用者知道連結過期。', '<goal>'), 'placeholder')
p('blocked stable', (s) => s.replace('## Open Questions\n\nNone', '## Open Questions\n\n### Q1: 幾天\n\n- Owner: user\n- Blocks: T2'), 'cannot be stable')
p('no door', (s) => s.replace('Door: two-way, 可還原', ''), 'Door')
p('no PRs', (s) => s.replace('- PRs:\n  - 過期訊息: T1, T2 (here)\n', ''), 'PRs is missing')
// What a full plan has to carry
p('request without an answer', (s) => s.replace('| U1 | 過期要說明 | S1 |', '| U1 | 過期要說明 | 有做 |'), 'U1: Where must name')
p('request answered by nothing that exists', (s) => s.replace('| U1 | 過期要說明 | S1 |', '| U1 | 過期要說明 | S9 |'), 'S9, which does not exist')
p('non-goal without a reason', (s) => s.replace('Non-goal: 另外做', 'Non-goal'), 'say why it is a non-goal')
p('context without requests', (s) => s.replace(/\| ID \| Request[\s\S]*?\n\n/, '\n'), 'no U records')
p('design without modules', (s) => s.replace(/### M1:[\s\S]*?(?=## Quality)/, '改 `src/a.ts`\n\n'), 'no M records')
p('module without an interface', (s) => s.replace(/- Interface:\n[\s\S]*?\n  ```\n/, ''), 'M1: Interface is missing')
p('bare None in a module', (s) => s.replace('Limits: None (沒有)', 'Limits: None'), 'M1: Limits: None needs a reason')
p('module based on nothing', (s) => s.replace('Based on: F1', 'Based on: 看過程式'), 'Based on must name')
p('changed file that nobody explains', (s) => s.replace('- Files: `src/a.ts`\n- Based', '- Files: `src/b.ts`\n- Based'), 'src/a.ts is described neither')
p('fact without a source', (s) => s.replace('- Source: `src/a.ts` `load`', '- Source: 看過程式'), 'Source must name')
p('quality line missing', (s) => s.replace('- Errors: 顯示訊息\n', ''), '"Errors" is missing')
p('quality None without a reason', (s) => s.replace('None (不碰權限)', 'None'), '"Security": None needs a reason')
p('section None without a reason', (s) => s.replace('None (只有一頁)', 'None'), '"Impact": None needs a reason')
p('no search for users', (s) => s.replace(/^Searched: .*\n/m, ''), 'needs "Searched')
p('tests without the existing ones', (s) => s.replace('### Existing\n\nNone (沒有測試)\n\n', ''), '"### Existing" is missing')
p('new test that proves nothing known', (s) => s.replace('| 顯示過期 | S1 |', '| 顯示過期 | S9 |'), 'proves S9')
p('no environments', (s) => s.replace(/^Environments: .*\n/m, ''), 'Environments')
p('no push line', (s) => s.replace(/^- Push: .*\n?/m, ''), 'Push is missing')
p('table row with a missing cell', (s) => s.replace('| 進入頁面 | unchanged |', '| unchanged |'), 'cells instead of')
p('table cell left empty', (s) => s.replace('| S2 | 未過期 |', '| S2 | |'), 'S2: Given is missing')
test('the example plan is valid', () => expect(join(blueprint, 'references', 'plan-example.md'), null))
for (const name of ['plan-full.md', 'plan-short.md']) test(`${name} is rejected until it is filled in`, () => expect(join(blueprint, 'assets', name), 'placeholder'))
