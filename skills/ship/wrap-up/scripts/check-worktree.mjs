#!/usr/bin/env node
// Says whether the worktree of a merged branch can be removed without losing anything. Read-only: it deletes nothing.
// Usage: node check-worktree.mjs <pull request number | branch> [--base origin/main] [--parent <folder that holds the worktrees>] [--remote origin]
// Exit 0: safe, and the exact path is printed. Exit 1: blocked, with every reason. Exit 2: wrong use.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readlinkSync, realpathSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

const args = process.argv.slice(2)
const option = (name) => {
  const index = args.indexOf(name)
  return index < 0 ? undefined : args.splice(index, 2)[1]
}
const parentOption = option('--parent')
const baseOption = option('--base')
const remote = option('--remote') ?? 'origin'
const target = args[0]
const run = (command, ...rest) => {
  const { status, stdout, stderr } = spawnSync(command, rest, { encoding: 'utf8', maxBuffer: 1 << 28 })
  return { ok: status === 0, out: (stdout ?? '').trimEnd(), error: (stderr ?? '').trim() }
}
const git = (...rest) => run('git', ...rest)
const stop = (message) => {
  console.error(message)
  process.exit(2)
}

if (args.length !== 1 || target.startsWith('-')) stop('Give one pull request number or one branch name.')
const inside = (path, folder) => {
  const way = relative(folder, path)
  return way === '' || (way !== '..' && !way.startsWith(`..${sep}`) && !isAbsolute(way))
}

// The path comes from Git, never from the caller.
const listed = git('worktree', 'list', '--porcelain')
if (!listed.ok) stop(listed.error || 'Not a Git repository.')
const worktrees = listed.out.split(/\r?\n\r?\n/).map((block) => ({
  path: block.match(/^worktree (.+)$/m)?.[1],
  branch: block.match(/^branch refs\/heads\/(.+)$/m)?.[1],
  locked: /^locked/m.test(block),
}))
const main = realpathSync(worktrees[0].path)
if (existsSync(target) && worktrees.some(({ path }) => existsSync(path) && realpathSync(path) === realpathSync(target))) stop('Give the pull request number or the branch, not a path.')

const reasons = []
let ignored = []
const fields = 'number,state,headRefName,headRefOid,baseRefName,isCrossRepository'
let pull = null
if (/^\d+$/.test(target)) {
  const view = run('gh', 'pr', 'view', target, '--json', fields)
  if (!view.ok) stop(`Pull request ${target} could not be read: ${view.error}`)
  pull = JSON.parse(view.out)
}
const branch = pull?.headRefName ?? target
const tip = git('rev-parse', '--verify', '--quiet', `refs/heads/${branch}`).out
if (!tip) stop(`There is no local branch ${branch}.`)
if (!pull) {
  const list = run('gh', 'pr', 'list', '--head', branch, '--state', 'all', '--json', fields)
  const pulls = list.ok ? JSON.parse(list.out || '[]') : []
  pull = pulls.find(({ state }) => state === 'OPEN') ?? pulls.find(({ state, headRefOid }) => state === 'MERGED' && headRefOid === tip) ?? pulls[0] ?? null
}

const defaultBranch = git('symbolic-ref', '--short', `refs/remotes/${remote}/HEAD`).out
if ([defaultBranch, baseOption, pull?.baseRefName].some((name) => name && [branch, `${remote}/${branch}`].includes(name))) reasons.push(`${branch} is the base branch`)

// The remote branch is judged on its own: the same name can stand for something else there.
const heads = git('ls-remote', '--heads', remote, `refs/heads/${branch}`)
const remoteTip = heads.out.split(/\s/)[0]
let remoteBranch
if (pull?.isCrossRepository) remoteBranch = `leave it. The pull request came from a fork, so a branch ${branch} on ${remote} is not the one that was merged`
else if (!heads.ok) remoteBranch = `leave it. ${remote} could not be read`
else if (!remoteTip) remoteBranch = 'already gone'
else if (remoteTip !== tip) remoteBranch = `leave it. ${remote}/${branch} is at ${remoteTip.slice(0, 9)}, not at ${tip.slice(0, 9)}: someone may have pushed to it`
else remoteBranch = `${remote}/${branch} is at the same commit and can be deleted`

// Merged, and nothing that exists only here.
if (pull) {
  if (pull.state !== 'MERGED') reasons.push(`pull request ${pull.number} is ${pull.state}, not merged`)
  else if (pull.headRefOid !== tip) reasons.push(`the branch is at ${tip.slice(0, 9)}, but pull request ${pull.number} was merged at ${pull.headRefOid.slice(0, 9)}: there may be commits that exist only here`)
} else {
  const base = baseOption ?? defaultBranch
  if (!base) reasons.push('no pull request was found and the base branch is unknown: pass --base')
  else if (!git('merge-base', '--is-ancestor', tip, base).ok) reasons.push(`no merged pull request was found, and ${base} does not contain ${tip.slice(0, 9)}`)
}

const entry = worktrees.find((worktree) => worktree.branch === branch)
if (!entry) report(`Branch ${branch} has no worktree.`)
if (!existsSync(entry.path)) stop(`Git lists ${entry.path}, but the folder is gone. "git worktree prune" clears the entry.`)
const path = realpathSync(entry.path)
if (path === main) {
  const open = git('-C', main, 'status', '--porcelain=v1').out
  if (open) reasons.push(`uncommitted work in the main checkout:\n${open.replace(/^/gm, '    ')}`)
  report(`Branch ${branch} has no worktree of its own. It is checked out in the main checkout: switch to the base branch before deleting it.`)
}
if (inside(realpathSync(process.cwd()), path)) reasons.push('the current folder is inside the worktree: leave it first')
if (entry.locked) reasons.push('the worktree is locked')

const parents = (parentOption ? [parentOption] : ['.worktrees', '.claude/worktrees']).map((folder) => resolve(main, folder)).filter(existsSync).map((folder) => realpathSync(folder))
if (!parents.includes(dirname(path))) reasons.push(`the folder is not directly inside ${parentOption ?? '.worktrees or .claude/worktrees'}: if it is right, pass its parent with --parent`)

const status = git('-C', path, 'status', '--porcelain=v1', '--ignored', '--untracked-files=normal')
if (!status.ok) reasons.push(`its state could not be read: ${status.error}`)
const lines = status.out.split(/\r?\n/).filter(Boolean)
const changed = lines.filter((line) => !line.startsWith('!!'))
ignored = lines.filter((line) => line.startsWith('!!')).map((line) => line.slice(3))
if (changed.length > 0) reasons.push(`uncommitted work:\n${changed.map((line) => `    ${line}`).join('\n')}`)

// Deleting a folder can follow a link and delete the files behind it.
const outside = []
const walk = (folder) => {
  let entries
  try {
    entries = readdirSync(folder, { withFileTypes: true })
  } catch (error) {
    reasons.push(`${folder} could not be read (${error.code}), so its links are unknown`)
    return
  }
  for (const item of entries) {
    const full = join(folder, item.name)
    if (item.isSymbolicLink()) {
      let end
      try {
        end = realpathSync(full)
      } catch {
        end = resolve(folder, readlinkSync(full))
      }
      if (!inside(end, path)) outside.push(`${full} -> ${end}`)
    } else if (item.isDirectory()) walk(full)
  }
}
walk(path)
if (outside.length > 0) reasons.push(`links that lead out of the worktree:\n${outside.slice(0, 20).map((line) => `    ${line}`).join('\n')}${outside.length > 20 ? `\n    and ${outside.length - 20} more` : ''}`)

report(`Worktree: ${path}`)

function report(first) {
  console.log(first)
  console.log(`Branch: ${branch} at ${tip.slice(0, 9)}${pull ? `, pull request ${pull.number} ${pull.state}` : ''}`)
  console.log(`Remote branch: ${reasons.length > 0 ? 'leave it. See the reasons below' : remoteBranch}`)
  if (ignored.length > 0) console.log(`Ignored files that would be lost for good:\n${ignored.map((line) => `    ${line}`).join('\n')}`)
  if (reasons.length > 0) {
    console.error(`\nBlocked:\n${reasons.map((reason) => `- ${reason}`).join('\n')}`)
    process.exit(1)
  }
  console.log('\nNothing speaks against removing it.')
  process.exit(0)
}
