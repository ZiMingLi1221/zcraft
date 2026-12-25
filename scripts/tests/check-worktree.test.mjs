// Builds real repositories with worktrees and expects check-worktree.mjs to allow or block the removal.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../../skills/ship/wrap-up/scripts/check-worktree.mjs', import.meta.url))
const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', ...args], { cwd, encoding: 'utf8', stdio: 'pipe' })

// A repository whose branch feature/a is merged into main, with its worktree in .worktrees/a.
const setup = () => {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), 'wrap-up-')))
  const repo = join(folder, 'repo')
  mkdirSync(repo)
  git(repo, 'init', '-q', '-b', 'main')
  writeFileSync(join(repo, '.gitignore'), 'node_modules/\n.env.local\n.worktrees/\n')
  git(repo, 'add', '.')
  git(repo, 'commit', '-qm', 'start')
  const tree = join(repo, '.worktrees', 'a')
  git(repo, 'worktree', 'add', '-q', '-b', 'feature/a', tree)
  writeFileSync(join(tree, 'a.txt'), 'a')
  git(tree, 'add', '.')
  git(tree, 'commit', '-qm', 'a')
  git(repo, 'merge', '-q', '--no-ff', '-m', 'merge a', 'feature/a')
  return { folder, repo, tree }
}
const check = (cwd, ...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })
const blocked = (result, message) => {
  assert.equal(result.status, 1, result.stdout + result.stderr)
  assert.ok(result.stderr.includes(message), result.stderr)
}

test('a merged, clean worktree can go, and its path is printed', () => {
  const { repo, tree } = setup()
  const result = check(repo, 'feature/a', '--base', 'main')
  assert.equal(result.status, 0, result.stderr)
  assert.ok(result.stdout.includes(`Worktree: ${realpathSync(tree)}`), result.stdout)
  assert.ok(existsSync(join(tree, 'a.txt')), 'the script must not delete anything')
})

test('ignored files are named, links inside the worktree are fine', () => {
  const { repo, tree } = setup()
  mkdirSync(join(tree, 'node_modules', 'real'), { recursive: true })
  symlinkSync(join(tree, 'node_modules', 'real'), join(tree, 'node_modules', 'link'), 'junction')
  writeFileSync(join(tree, '.env.local'), 'x')
  const result = check(repo, 'feature/a', '--base', 'main')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /lost for good:[\s\S]*\.env\.local/)
})

test('a link that leads out blocks', () => {
  const { folder, repo, tree } = setup()
  mkdirSync(join(folder, 'precious'))
  mkdirSync(join(tree, 'node_modules'))
  symlinkSync(join(folder, 'precious'), join(tree, 'node_modules', 'shared'), 'junction')
  blocked(check(repo, 'feature/a', '--base', 'main'), 'links that lead out')
})

test('uncommitted work blocks', () => {
  const { repo, tree } = setup()
  writeFileSync(join(tree, 'new.txt'), 'x')
  blocked(check(repo, 'feature/a', '--base', 'main'), 'uncommitted work')
})

test('a commit after the merge blocks', () => {
  const { repo, tree } = setup()
  git(tree, 'commit', '-q', '--allow-empty', '-m', 'later')
  blocked(check(repo, 'feature/a', '--base', 'main'), 'does not contain')
})

test('an unknown base blocks', () => {
  const { repo } = setup()
  blocked(check(repo, 'feature/a'), 'pass --base')
})

test('a worktree in an unexpected folder blocks until its parent is named', () => {
  const { folder, repo } = setup()
  const tree = join(folder, 'elsewhere', 'b')
  git(repo, 'worktree', 'add', '-q', '-b', 'feature/b', tree)
  blocked(check(repo, 'feature/b', '--base', 'main'), 'not directly inside')
  assert.equal(check(repo, 'feature/b', '--base', 'main', '--parent', join(folder, 'elsewhere')).status, 0)
})

test('standing inside the worktree blocks', () => {
  const { tree } = setup()
  blocked(check(tree, 'feature/a', '--base', 'main'), 'leave it first')
})

test('a branch without a worktree is allowed', () => {
  const { repo } = setup()
  git(repo, 'branch', 'feature/c')
  const result = check(repo, 'feature/c', '--base', 'main')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /has no worktree/)
})

test('a branch in the main checkout needs a switch first', () => {
  const { repo } = setup()
  git(repo, 'switch', '-q', '-c', 'feature/d')
  const result = check(repo, 'feature/d', '--base', 'main')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /switch to the base branch/)
  writeFileSync(join(repo, 'new.txt'), 'x')
  blocked(check(repo, 'feature/d', '--base', 'main'), 'main checkout')
})

const publish = ({ folder, repo }) => {
  git(folder, 'init', '-q', '--bare', 'remote.git')
  git(repo, 'remote', 'add', 'origin', join(folder, 'remote.git'))
  git(repo, 'push', '-q', 'origin', 'main', 'feature/a')
}

test('the remote branch can go when it is at the merged commit', () => {
  const made = setup()
  publish(made)
  const result = check(made.repo, 'feature/a', '--base', 'main')
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /Remote branch: origin\/feature\/a is at the same commit and can be deleted/)
})

test('the remote branch stays when something else was pushed to it', () => {
  const made = setup()
  publish(made)
  git(made.repo, 'push', '-q', '--delete', 'origin', 'feature/a')
  git(made.repo, 'push', '-q', 'origin', 'main:refs/heads/feature/a')
  assert.match(check(made.repo, 'feature/a', '--base', 'main').stdout, /Remote branch: leave it\. origin\/feature\/a is at/)
})

test('a remote branch that is gone or cannot be read is not offered', () => {
  const made = setup()
  assert.match(check(made.repo, 'feature/a', '--base', 'main').stdout, /Remote branch: leave it\. origin could not be read/)
  publish(made)
  git(made.repo, 'push', '-q', '--delete', 'origin', 'feature/a')
  assert.match(check(made.repo, 'feature/a', '--base', 'main').stdout, /Remote branch: already gone/)
})

test('a blocked branch does not offer its remote branch', () => {
  const made = setup()
  publish(made)
  writeFileSync(join(made.tree, 'new.txt'), 'x')
  const result = check(made.repo, 'feature/a', '--base', 'main')
  assert.equal(result.status, 1)
  assert.doesNotMatch(result.stdout, /can be deleted/)
})

test('the base branch is never cleaned up', () => {
  const { repo } = setup()
  blocked(check(repo, 'main', '--base', 'main'), 'is the base branch')
})

test('a path, a missing branch and no argument are wrong use', () => {
  const { repo, tree } = setup()
  for (const args of [[tree], ['feature/none'], []]) assert.equal(check(repo, ...args, '--base', 'main').status, 2)
})
