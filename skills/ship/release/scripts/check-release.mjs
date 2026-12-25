#!/usr/bin/env node
// Checks a version before its tag is created, or its draft before it is published. Read-only: it creates and publishes nothing.
// node check-release.mjs before-tag <tag> [--commit HEAD] [--changelog <path>] [--version-file <path>]... [--run <id>]... [--remote origin]
// node check-release.mjs before-publish <tag> [--asset <name or part of it>]... [--run <id>]... [--remote origin]
// Exit 0: every check passed. Exit 1: something is wrong or could not be read. Exit 2: wrong use.
import { spawnSync } from 'node:child_process'

const [mode, tag, ...rest] = process.argv.slice(2)
const options = { commit: [], changelog: [], 'version-file': [], run: [], asset: [], remote: [] }
const stop = (message) => {
  console.error(message)
  process.exit(2)
}
if (!['before-tag', 'before-publish'].includes(mode) || !tag || tag.startsWith('-')) stop('Use: check-release.mjs before-tag <tag> [options], or before-publish <tag> [options]')
for (let index = 0; index < rest.length; index += 2) {
  const name = rest[index].replace(/^--/, '')
  if (!rest[index].startsWith('--') || !Object.hasOwn(options, name) || rest[index + 1] === undefined) stop(`Unknown or incomplete option: ${rest[index]}`)
  options[name].push(rest[index + 1])
}
const remote = options.remote[0] ?? 'origin'
const run = (command, ...args) => {
  const { status, stdout, stderr } = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 1 << 28 })
  return { ok: status === 0, out: (stdout ?? '').trim(), error: (stderr ?? '').trim() || `${command} could not be run` }
}

const errors = []
const passed = []
const check = (ok, good, bad) => (ok ? passed.push(good) : errors.push(bad))
const version = tag.replace(/^\D*/, '')
check(/^\d+(\.\d+)+([-+.][0-9A-Za-z.-]+)?$/.test(version), `${tag} contains the version ${version}`, `${tag} does not end in a version number`)
// The version as a whole: 1.2.0 is not found in 11.2.0, 1.2.0.1 or 1.2.0-rc.1.
const exact = new RegExp(`(?<![0-9.])${version.replace(/[.+]/g, '\\$&')}(?![0-9]|[.+-][0-9A-Za-z])`)

const atRemote = run('git', 'ls-remote', '--tags', remote, `refs/tags/${tag}`, `refs/tags/${tag}^{}`)
if (!atRemote.ok) errors.push(`the tags of ${remote} could not be read: ${atRemote.error}`)
const remoteLines = atRemote.out.split('\n').filter(Boolean)

let commit = ''
if (mode === 'before-tag') {
  commit = run('git', 'rev-parse', '--verify', '--quiet', `${options.commit[0] ?? 'HEAD'}^{commit}`).out
  if (!commit) stop(`There is no commit ${options.commit[0] ?? 'HEAD'}.`)
  if (atRemote.ok) check(remoteLines.length === 0, `${tag} is unused on ${remote}`, `${tag} already exists on ${remote}: take the next number`)
  check(!run('git', 'rev-parse', '--verify', '--quiet', `refs/tags/${tag}`).ok, `${tag} is unused locally`, `${tag} already exists locally`)
  const holders = run('git', 'branch', '-r', '--contains', commit).out.split('\n').map((line) => line.trim())
  check(holders.some((line) => line.startsWith(`${remote}/`)), `${commit.slice(0, 9)} is pushed`, `${commit.slice(0, 9)} is on no branch of ${remote}: push it first`)

  // Files are read from the commit, because that is what the tag will hold.
  const at = (path) => run('git', 'show', `${commit}:${path.replace(/\\/g, '/').replace(/^\.\//, '')}`)
  for (const path of options.changelog) {
    const file = at(path)
    const section = file.out.split(/^##(?!#)[ \t]*/m).slice(1).find((text) => exact.test(text.split('\n')[0]))
    if (!file.ok) errors.push(`${path} is not in ${commit.slice(0, 9)}`)
    else if (!section) errors.push(`${path} has no section for ${version}`)
    else check(section.split('\n').slice(1).some((line) => line.trim() && !line.startsWith('#')), `${path} describes ${version}`, `${path}: the section for ${version} is empty`)
  }
  for (const path of options['version-file']) {
    const file = at(path)
    check(file.ok && exact.test(file.out), `${path} says ${version}`, file.ok ? `${path} does not mention ${version}` : `${path} is not in ${commit.slice(0, 9)}`)
  }
} else {
  const line = remoteLines.find((text) => text.endsWith('^{}')) ?? remoteLines[0]
  if (atRemote.ok) check(Boolean(line), `${tag} is on ${remote}`, `${tag} is not on ${remote}`)
  commit = line?.split(/\s/)[0] ?? ''
  const view = run('gh', 'release', 'view', tag, '--json', 'body,assets,isDraft')
  if (!view.ok) errors.push(`the release ${tag} could not be read: ${view.error}`)
  else {
    const release = JSON.parse(view.out)
    check(release.isDraft, 'it is still a draft', 'it is already published')
    const body = release.body.replace(/<!--[\s\S]*?-->/g, '')
    check(body.trim() !== '', 'the notes are written', 'the notes are empty')
    const prose = body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
    const open = prose.split('\n').filter((text) => /\bTODO\b|\bTBD\b|\bFIXME\b|待填|待補|<[a-z]+(?: [a-z]+)+>|\{\{[^}]*\}\}/.test(text))
    check(open.length === 0, 'no placeholder is left in the notes', `placeholders are left in the notes:\n${open.map((text) => `    ${text.trim()}`).join('\n')}`)
    for (const wanted of options.asset) {
      const found = release.assets.find(({ name }) => name.includes(wanted))
      check(found && found.size > 0, `file ${found?.name} is attached`, found ? `file ${found.name} is empty` : `no attached file matches ${wanted}`)
    }
  }
}

for (const id of options.run) {
  const view = run('gh', 'run', 'view', id, '--json', 'status,conclusion,headSha,name')
  if (!view.ok) {
    errors.push(`run ${id} could not be read: ${view.error}`)
    continue
  }
  const { status, conclusion, headSha, name } = JSON.parse(view.out)
  check(status === 'completed' && conclusion === 'success', `run ${id} (${name}) succeeded`, `run ${id} (${name}) is ${status}, ${conclusion || 'without a result yet'}`)
  check(headSha === commit, `run ${id} ran on ${commit.slice(0, 9)}`, `run ${id} ran on ${headSha.slice(0, 9)}, not on ${commit.slice(0, 9) || 'the tagged commit'}`)
}

for (const text of passed) console.log(`ok        ${text}`)
for (const name of mode === 'before-tag' ? ['changelog', 'version-file', 'run'] : ['asset', 'run']) if (options[name].length === 0) console.log(`left out  --${name}`)
if (errors.length > 0) {
  console.error(`\nNot ready:\n${errors.map((text) => `- ${text}`).join('\n')}`)
  process.exit(1)
}
console.log(`\n${mode === 'before-tag' ? `${tag} can be created on ${commit.slice(0, 9)}` : `${tag} can be published`}, once the user agrees.`)
