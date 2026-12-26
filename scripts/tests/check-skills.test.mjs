// Breaks a copy of the repository one way at a time and expects check-skills.mjs to say so.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const copy = mkdtempSync(join(tmpdir(), 'skills-check-'))
cpSync(root, copy, { recursive: true, filter: (path) => !['.git', 'node_modules'].includes(relative(root, path).split(sep)[0]) })
writeFileSync(join(copy, 'scripts', 'private-names.txt'), 'secret-client\n')

const check = () => spawnSync(process.execPath, [join(root, 'scripts', 'check-skills.mjs'), copy], { encoding: 'utf8' })

// Expects `message` in the errors, or a clean run when it is null.
const repo = (label, edits, message) =>
  test(label, () => {
    const originals = edits.map(([file]) => [file, readFileSync(join(copy, file), 'utf8').replace(/\r\n/g, '\n')])
    try {
      for (const [index, [file, edit]] of edits.entries()) {
        const text = edit(originals[index][1])
        assert.notEqual(text, originals[index][1], 'the edit changed nothing, so this case tests nothing')
        writeFileSync(join(copy, file), text)
      }
      const { status, stdout, stderr } = check()
      if (message === null) return assert.equal(status, 0, stdout + stderr)
      assert.equal(status, 1, 'the mistake was not noticed')
      assert.ok(stderr.split('\n').some((line) => line.startsWith('- ') && line.includes(message)), stderr)
    } finally {
      for (const [file, text] of originals) writeFileSync(join(copy, file), text)
    }
  })

const add = (line) => (text) => `${text}\n${line}\n`
const gc = 'skills/build/git-commit/SKILL.md'

// A changelog of its own, so that these cases still hold after a release.
const sample = '# Log\n\n## [未發布]\n\n### 新增\n\n- 倉庫：新的\n\n## [0.1.0] - 2026-12-24\n\n### 新增\n\n- 倉庫：第一版\n'
const log = (label, edit, message) => {
  const text = edit(sample)
  if (message !== null) assert.notEqual(text, sample, `${label}: the edit changed nothing`)
  repo(`log: ${label}`, [['CHANGELOG.md', () => text]], message)
}

repo('the repository as it is', [], null)
repo('private name', [[gc, add('used at Secret-Client')]], 'private-names')
repo('English README with another command', [['README.en.md', (s) => s.replace('skills@latest add', 'skills add')]], 'has other commands')
repo('no license', [[gc, (s) => s.replace('license: MIT\n', '')]], 'license: MIT')
repo('missing in the guide', [['docs/guide/06-docs-and-explain.md', (s) => s.replace('## `unravel`', '## Explaining')]], 'has no section for unravel')
repo('link leaves folder', [[gc, add('[x](../../plan/blueprint/SKILL.md)')]], 'link leaves')
repo('dead link', [[gc, add('[x](references/none.md)')]], 'does not exist')
repo('bundled file named only in NOTICE.md', [
  ['skills/explain/unravel/SKILL.md', (s) => s.replaceAll('references/diagrams.md', 'the diagram rules')],
  ['skills/explain/unravel/NOTICE.md', add('Adapted: `references/diagrams.md`')],
], 'references/diagrams.md: is not mentioned')
repo('unknown skill call', [[gc, add('Call the Skill tool with "tdd"')]], 'not in this repository')
repo('manual skill call', [[gc, add('Call the Skill tool with "setup-project"')]], 'manual skill')
repo('call without fallback', [[gc, add('Call the Skill tool with "unravel"')]], 'without saying')
repo('unknown command', [[gc, add('Then type `/diagnosing-bugs` now')]], 'names a command')
repo('personal path', [[gc, add('see C:\\Users\\someone\\x')]], 'personal path')
repo('version pin', [[gc, add('Conventional Commits 1.0.0')]], 'pins a version')
repo('model id', [[gc, add('use claude-opus-5-5')]], 'pins a version')
repo('wrong name', [[gc, (s) => s.replace('name: git-commit', 'name: git-commits')]], 'must equal the folder')
repo('no trigger', [[gc, (s) => s.replace('Use when', 'For when')]], 'Use when')
repo('too long', [[gc, add('line\n'.repeat(60))]], 'limit 120')
repo('group mismatch', [['.claude-plugin/marketplace.json', (s) => s.replace('"name": "build"', '"name": "ship"')]], 'its folder is')
repo('missing in manifest', [['.claude-plugin/marketplace.json', (s) => s.replace('"./skills/explain/unravel"', '')]], 'does not list unravel')
repo('draft listed', [[gc, (s) => s.replace('\n---\n\n#', '\nmetadata:\n  internal: true\n---\n\n#')]], 'lists the draft')
repo('shared copy differs', [['skills/setup/maintain-project-rules/references/rule-format.md', add('x')]], 'differs from')
repo('bad project heading', [['skills/setup/setup-project/assets/project.md', (s) => s.replace('## Docs', '## Documents')]], 'template lacks: Docs')
repo('bad project heading, first of a list', [['skills/setup/setup-project/assets/project.md', (s) => s.replace('## Risk', '## Hazards')]], 'template lacks: Risk')
repo('no trigger example', [['evals/triggers.md', (s) => s.replace('## unravel', '## unravl')]], 'under "## unravel"')
repo('missing in readme', [['README.md', (s) => s.replaceAll('`unravel`', 'unravel')]], 'does not list unravel')
log('ok with more versions', (s) => s.replace('## [0.1.0]', '## [0.10.0] - 2027-01-02\n\n### 變更\n\n- **不相容** `blueprint`：改了。升級：重寫。\n\n### 修正\n\n- 倉庫：修了。\n\n## [0.9.1] - 2027-01-01\n\n### 修正\n\n- 倉庫：修了。\n\n## [0.1.0]'), null)
log('no unreleased', (s) => s.replace('## [未發布]\n', ''), 'first section')
log('bad version', (s) => s.replace('## [0.1.0]', '## [v0.1]'), 'must look like')
log('wrong order', (s) => s.replace('## [0.1.0]', '## [0.0.9] - 2027-01-01\n\n### 修正\n\n- 倉庫：x\n\n## [0.1.0]'), 'must be older')
log('same version twice', (s) => s.replace('## [0.1.0]', '## [0.1.0] - 2027-01-01\n\n### 修正\n\n- 倉庫：x\n\n## [0.1.0]'), 'must be older')
log('unknown category', (s) => s.replace('### 新增', '### 優化'), 'may only use')
log('entry without subject', (s) => s.replace('- 倉庫：', '- '), 'entry must start')
log('incompatible without upgrade', (s) => s.replace('- 倉庫：', '- **不相容** 倉庫：'), '升級')
