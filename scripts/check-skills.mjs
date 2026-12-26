#!/usr/bin/env node
// Checks every skill in this repository. Read-only. Exit 0 when clean, 1 on any error.
// Private names to reject go in scripts/private-names.txt (gitignored), one per line.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'))
const MAX_LINES = 120
const MAX_WORDS = 1000
const MAX_DESCRIPTION = 1024
const OPTIONAL_TOOLS = new Set(['graphify'])
const SHARED_FILES = [
  ['skills/setup/create-project-rules/references/rule-format.md', 'skills/setup/maintain-project-rules/references/rule-format.md'],
]
const VERSION_PIN = /(?<![\w./:-])v?\d+\.\d+(?:\.\d+)?(?![\w%])|\b(?:claude|gpt|gemini)-[a-z]+-\d[\w.-]*/i
const PERSONAL_PATH = /(?:[A-Za-z]:[\\/]Users[\\/]|\/(?:home|Users)\/)(?![<{$*])[A-Za-z0-9._-]+/

const errors = []
const notes = []
const show = (file) => relative(root, file).split(sep).join('/')
const fail = (file, message) => errors.push(`${show(file)}: ${message}`)
const read = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        return statSync(path).isDirectory() ? walk(path) : [path]
      })
    : []

function frontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match) return null
  const value = (key) => {
    const line = match[1].match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))
    return line ? line[1].trim().replace(/^(["'])(.*)\1$/, '$2') : ''
  }
  return {
    name: value('name'),
    description: value('description'),
    license: value('license'),
    manual: value('disable-model-invocation') === 'true',
    draft: /^metadata:[ \t]*(?:\n[ \t]+.*)*\n?[ \t]+internal:[ \t]*["']?true/m.test(match[1]),
    body: text.slice(match[0].length),
  }
}

// 1. Skills: location, frontmatter, size.
const skillFiles = walk(join(root, 'skills')).filter((file) => file.endsWith(`${sep}SKILL.md`))
if (skillFiles.length === 0) {
  console.error('No skills found under skills/. Nothing was checked.')
  process.exit(1)
}
const skills = new Map()
for (const file of skillFiles) {
  const parts = show(file).split('/')
  const meta = frontmatter(read(file))
  if (parts.length !== 4) fail(file, 'must be at skills/<category>/<name>/SKILL.md')
  if (!meta) {
    fail(file, 'has no frontmatter')
    continue
  }
  const folder = parts.at(-2)
  if (meta.name !== folder) fail(file, `name "${meta.name}" must equal the folder "${folder}"`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.name) || meta.name.length > 64) fail(file, 'name must be lowercase words joined by single hyphens, 64 characters at most')
  if (skills.has(meta.name)) fail(file, `name is already used by ${show(skills.get(meta.name).file)}`)
  if (meta.license !== 'MIT') fail(file, 'needs "license: MIT"')
  if (!meta.description) fail(file, 'has no description on the description: line')
  if (meta.description.length > MAX_DESCRIPTION) fail(file, `description has ${meta.description.length} characters, limit ${MAX_DESCRIPTION}`)
  if (!meta.manual && !/\bUse (?:when|for)\b/.test(meta.description)) fail(file, 'automatic skill needs "Use when" or "Use for" in its description')
  const lines = read(file).trimEnd().split('\n').length
  const words = meta.body.split(/\s+/).filter(Boolean).length
  if (lines > MAX_LINES) fail(file, `${lines} lines, limit ${MAX_LINES}`)
  if (words > MAX_WORDS) fail(file, `${words} words, limit ${MAX_WORDS}`)
  skills.set(meta.name, { ...meta, file, dir: dirname(file), category: parts[1], lines, words })
}

// 2. Text rules: links, calls, personal paths, private names.
const readmes = ['README.md', 'README.en.md'].map((name) => join(root, name))
const topLevel = ['AGENTS.md', 'CONTRIBUTING.md', 'README.md', 'README.en.md', 'CHANGELOG.md'].map((name) => join(root, name)).filter(existsSync)
const guide = walk(join(root, 'docs')).filter((file) => file.endsWith('.md'))
const templates = walk(join(root, '.github'))
const files = [...topLevel, ...guide, ...templates, ...walk(join(root, 'skills')), ...walk(join(root, 'evals')), ...walk(join(root, '.claude-plugin'))]
const privateFile = join(root, 'scripts', 'private-names.txt')
const privateNames = existsSync(privateFile)
  ? read(privateFile).split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
  : []
if (privateNames.length === 0) notes.push('private names were not checked: scripts/private-names.txt is missing or empty')

const manifest = join(root, '.claude-plugin', 'marketplace.json')
const { name: repository = '', owner: { name: account = '' } = {} } = existsSync(manifest) ? JSON.parse(read(manifest)) : {}

for (const file of files) {
  const text = read(file)
  const owner = [...skills.values()].find((skill) => file.startsWith(skill.dir + sep))
  const personal = text.match(PERSONAL_PATH)
  if (personal) fail(file, `contains a personal path: ${personal[0]}`)
  // The account may appear only as the marketplace owner and in the install source that the README and the guide give.
  const scanned = file === manifest ? text.replace(/"owner":\s*\{\s*"name":\s*"[^"]*"\s*\}/, '') : (readmes.includes(file) || guide.includes(file)) && account ? text.replaceAll(`${account}/${repository}`, '') : text
  for (const name of privateNames) if (scanned.toLowerCase().includes(name.toLowerCase())) fail(file, 'contains a name listed in scripts/private-names.txt')
  if (!file.endsWith('.md') || file.endsWith(`${sep}NOTICE.md`)) continue

  const pinned = owner && text.match(VERSION_PIN)
  if (pinned) fail(file, `pins a version: ${pinned[0]}. Name the standard and link its current text instead`)

  const prose = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
  for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z]+:|#|<)/i.test(target)) continue
    const path = resolve(dirname(file), decodeURIComponent(target.split('#')[0]))
    if (owner && !path.startsWith(owner.dir + sep)) fail(file, `link leaves the skill folder: ${target}`)
    else if (!existsSync(path) && !file.includes(`${sep}assets${sep}`)) fail(file, `link target does not exist: ${target}`)
  }
  for (const [, name] of text.matchAll(/Skill tool with "([^"]+)"/g)) {
    const target = skills.get(name)
    if (OPTIONAL_TOOLS.has(name)) continue
    if (!target) fail(file, `calls a skill that is not in this repository: ${name}`)
    else if (target.manual) fail(file, `calls the manual skill ${name}; ask the user to type /${name}`)
    else if (owner && !/not installed|not available|without it/i.test(text)) fail(file, `calls ${name} without saying what to do when it is not installed`)
  }
  for (const [, name] of prose.concat(' ', [...text.matchAll(/`(\/[a-z0-9-]+)`/g)].map((m) => m[1]).join(' ')).matchAll(/(?:^|\s)\/([a-z0-9]+(?:-[a-z0-9]+)+)(?=[\s.,;:)]|$)/gm)) {
    if (!skills.has(name) && !OPTIONAL_TOOLS.has(name)) fail(file, `names a command that is not in this repository: /${name}`)
  }
}

// 3. Bundled files must be mentioned in the skill. NOTICE.md does not count: it names sources, and no agent reads it.
for (const skill of skills.values()) {
  const text = walk(skill.dir).filter((file) => file.endsWith('.md') && !file.endsWith(`${sep}NOTICE.md`)).map(read).join('\n')
  for (const file of walk(skill.dir)) {
    const name = relative(skill.dir, file).split(sep).join('/')
    if (name === 'SKILL.md' || name === 'NOTICE.md') continue
    const folder = `${dirname(name).split(sep).join('/')}/`
    if (!text.includes(name) && !text.includes(`(${folder})`)) fail(file, 'is not mentioned in any Markdown file of its skill, NOTICE.md aside')
  }
}

// 4. Installer groups match the folders.
if (!existsSync(manifest)) fail(manifest, 'is missing')
else {
  const listed = new Map()
  for (const plugin of JSON.parse(read(manifest)).plugins ?? []) {
    for (const path of plugin.skills ?? []) {
      const name = path.split('/').at(-1)
      const skill = skills.get(name)
      if (listed.has(name)) fail(manifest, `lists ${name} twice`)
      listed.set(name, plugin.name)
      if (!skill || `./${show(skill.dir)}` !== path) fail(manifest, `lists a path without a skill: ${path}`)
      else if (skill.category !== plugin.name) fail(manifest, `puts ${name} in "${plugin.name}", its folder is "${skill.category}"`)
      else if (skill.draft) fail(manifest, `lists the draft ${name}`)
    }
  }
  for (const [name, skill] of skills) if (!skill.draft && !listed.has(name)) fail(manifest, `does not list ${name}`)
}

// 5. README, guide and trigger examples cover every published skill.
const optional = (name) => (existsSync(join(root, name)) ? read(join(root, name)) : '')
const commands = readmes.map((file) => (existsSync(file) ? [...read(file).matchAll(/```bash\n([\s\S]*?)```/g)].map((m) => m[1]).join('') : ''))
if (commands[0] !== commands[1]) fail(readmes[1], 'has other commands than README.md')
const triggers = optional('evals/triggers.md')
for (const [name, skill] of skills) {
  if (skill.draft) continue
  for (const file of readmes) if (!existsSync(file) || !read(file).includes(`\`${name}\``)) fail(file, `does not list ${name}`)
  if (!guide.some((file) => new RegExp(`^#{1,3} .*\`${name}\``, 'm').test(read(file)))) fail(join(root, 'docs', 'guide'), `has no section for ${name}`)
  if (skill.manual) continue
  const section = triggers.split(/^## /m).find((part) => part.startsWith(`${name}\n`)) ?? ''
  if (!/^- Yes: /m.test(section) || !/^- No: /m.test(section)) fail(join(root, 'evals', 'triggers.md'), `needs "- Yes:" and "- No:" examples under "## ${name}"`)
}

// 6. project.md headings: cited headings exist in the template.
const template = join(root, 'skills/setup/setup-project/assets/project.md')
if (!existsSync(template)) fail(template, 'is missing')
else {
  const headings = new Set([...read(template).matchAll(/^## (.+)$/gm)].map((match) => match[1].trim()))
  for (const file of files.filter((path) => path.endsWith('.md'))) {
    for (const line of read(file).split('\n').filter((text) => text.includes('.claude/project.md'))) {
      for (const [, heading] of line.matchAll(/`## ([^`]+)`/g)) if (!headings.has(heading)) fail(file, `cites a project.md heading that the template lacks: ${heading}`)
    }
  }
}

// 7. Shared files stay identical.
for (const [a, b] of SHARED_FILES) {
  const [left, right] = [join(root, a), join(root, b)]
  if (!existsSync(left) || !existsSync(right)) fail(existsSync(left) ? right : left, 'shared file is missing')
  else if (read(left) !== read(right)) fail(right, `differs from ${a}`)
}

// 8. CHANGELOG format: its own introduction defines it.
const changelog = join(root, 'CHANGELOG.md')
if (!existsSync(changelog)) fail(changelog, 'is missing')
else {
  const text = read(changelog).replace(/```[\s\S]*?```/g, '')
  const releases = text.split(/^## /m).slice(1)
  const order = ['新增', '變更', '棄用', '移除', '修正', '安全']
  if (!releases[0]?.startsWith('[未發布]\n')) fail(changelog, 'the first section must be "## [未發布]"')
  let previous = null
  for (const [index, release] of releases.entries()) {
    const title = release.split('\n')[0]
    if (index > 0) {
      const version = title.match(/^\[(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)\] - \d{4}-\d{2}-\d{2}$/)?.slice(1).map(Number)
      if (!version) fail(changelog, `"## ${title}" must look like "## [x.y.z] - YYYY-MM-DD"`)
      else if (previous && (previous[0] < version[0] || (previous[0] === version[0] && (previous[1] < version[1] || (previous[1] === version[1] && previous[2] <= version[2]))))) fail(changelog, `[${version.join('.')}] must be older than the version above it`)
      previous = version ?? previous
    }
    const groups = release.split(/^### /m).slice(1)
    const names = groups.map((group) => group.split('\n')[0].trim())
    if (index > 0 && groups.length === 0) fail(changelog, `"${title}" has no entries`)
    if (names.join() !== order.filter((name) => names.includes(name)).join()) fail(changelog, `"${title}" may only use ${order.join('、')}, once each and in this order`)
    for (const group of groups) {
      const entries = group.split('\n').slice(1).filter((line) => line.trim())
      if (entries.length === 0) fail(changelog, `"${title}" has an empty category`)
      for (const entry of entries) {
        if (!/^- (?:\*\*不相容\*\* )?(?:`[a-z0-9-]+`|倉庫)：\S/.test(entry)) fail(changelog, `entry must start with a skill name or 倉庫, then "：": ${entry.slice(0, 60)}`)
        else if (entry.includes('**不相容**') && !entry.includes('升級：')) fail(changelog, `an incompatible change needs "升級：": ${entry.slice(0, 60)}`)
      }
    }
  }
}

for (const skill of skills.values()) console.log(`${skill.manual ? 'manual   ' : 'automatic'} ${String(skill.lines).padStart(3)} lines ${String(skill.words).padStart(4)} words  ${skill.category}/${skill.name}${skill.draft ? ' (draft)' : ''}`)
for (const note of notes) console.log(`note: ${note}`)
if (errors.length > 0) {
  console.error(`\n${errors.length} error(s):\n${errors.map((error) => `- ${error}`).join('\n')}`)
  process.exit(1)
}
console.log(`\n${skills.size} skills checked, no errors.`)
