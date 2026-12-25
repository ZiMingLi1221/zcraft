// Expects check-release.mjs to accept a version that is ready and to name what is missing otherwise.
// The part that reads GitHub is not covered here, because it needs a signed-in gh and a real draft.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../../skills/ship/release/scripts/check-release.mjs', import.meta.url))
const folder = mkdtempSync(join(tmpdir(), 'release-'))
const repo = join(folder, 'repo')
const git = (...args) => execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', ...args], { cwd: repo, encoding: 'utf8', stdio: 'pipe' })
mkdirSync(repo)
git('init', '-q', '-b', 'main')
git('init', '-q', '--bare', join(folder, 'remote.git'))
git('remote', 'add', 'origin', join(folder, 'remote.git'))
writeFileSync(join(repo, 'CHANGELOG.md'), '# Changelog\n\n## [Unreleased]\n\n## [1.2.0] - 2030-01-02\n\n### Added\n\n- Something\n\n## [1.1.0] - 2030-01-01\n\n### Added\n')
writeFileSync(join(repo, 'package.json'), '{ "version": "1.2.0" }\n')
git('add', '.')
git('commit', '-qm', 'prepare')
git('push', '-q', 'origin', 'main')
git('tag', 'v1.0.0')
git('push', '-q', 'origin', 'v1.0.0')
git('tag', '-d', 'v1.0.0')

const check = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: repo, encoding: 'utf8' })
const files = ['--changelog', 'CHANGELOG.md', '--version-file', 'package.json']
const refused = (message, ...args) => {
  const result = check(...args)
  assert.equal(result.status, 1, result.stdout + result.stderr)
  assert.ok(result.stderr.includes(message), result.stderr)
}

test('a prepared version passes, and what was left out is named', () => {
  const result = check('before-tag', 'v1.2.0', ...files)
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /left out {2}--run/)
})
test('a tag that exists on the remote only', () => refused('already exists on origin', 'before-tag', 'v1.0.0'))
test('no changelog section', () => refused('no section for 1.3.0', 'before-tag', 'v1.3.0', ...files))
test('an empty changelog section', () => refused('is empty', 'before-tag', 'v1.1.0', '--changelog', 'CHANGELOG.md'))
test('part of another version does not count', () => refused('no section for 2.0', 'before-tag', 'v2.0', '--changelog', 'CHANGELOG.md'))
test('a pre-release of the same version does not count', () => refused('does not mention 1.2.0-rc.1', 'before-tag', 'v1.2.0-rc.1', '--version-file', 'package.json'))
test('a version file that was not raised', () => refused('package.json does not mention 1.1.0', 'before-tag', 'v1.1.0', '--version-file', 'package.json'))
test('a missing file', () => refused('VERSION is not in', 'before-tag', 'v1.2.0', '--version-file', 'VERSION'))
test('a tag without a version', () => refused('does not end in a version number', 'before-tag', 'latest'))
test('a run that cannot be read', () => refused('run 1 could not be read', 'before-tag', 'v1.2.0', '--run', '1'))
test('publishing without the tag', () => refused('is not on origin', 'before-publish', 'v9.9.9'))
test('a remote that cannot be read', () => refused('could not be read', 'before-tag', 'v1.2.0', '--remote', 'nowhere'))
test('wrong use', () => {
  for (const args of [[], ['before-tag'], ['tag', 'v1.2.0'], ['before-tag', 'v1.2.0', '--force'], ['before-tag', 'v1.2.0', '--constructor', 'x']]) assert.equal(check(...args).status, 2)
})
test('a commit that is not pushed', () => {
  git('commit', '-q', '--allow-empty', '-m', 'local')
  refused('push it first', 'before-tag', 'v1.2.0', ...files)
})
