#!/usr/bin/env node
// Checks a plan.md that is being written against references/plan-format.md. Read-only. Not for plans approved under an earlier format.
// Usage: node check-plan.mjs <plan.md>    Exit 0 when valid, 1 on errors, 2 on wrong usage.
import { existsSync, readFileSync } from 'node:fs'

const FULL = ['Context', 'Goal', 'Non-goals', 'Decisions', 'Open Questions', 'Current State', 'Impact', 'Scenarios', 'Design', 'Quality', 'Tests', 'Risks', 'Implementation Tasks', 'Verification', 'Execution Process']
const SHORT = ['Goal', 'Non-goals', 'Scenarios', 'Implementation Tasks', 'Verification', 'Execution Process']
const QUALITY = ['Layering and coupling', 'Errors', 'Security', 'Resources', 'Compatibility and deployment']
const RECORDS = {
  U: { section: 'Context', fields: ['Request', 'Where'] },
  D: { section: 'Decisions', fields: ['Choice', 'Rejected', 'By'] },
  Q: { section: 'Open Questions', fields: ['Owner', 'Blocks'] },
  F: { section: 'Current State', fields: ['Fact', 'Source'] },
  I: { section: 'Impact', fields: ['Where', 'Effect'] },
  S: { section: 'Scenarios', fields: ['Given', 'When', 'Now', 'After', 'Behavior'] },
  M: { section: 'Design', fields: ['Files', 'Based on', 'Change', 'Interface', 'Flow', 'Limits'] },
  R: { section: 'Risks', fields: ['Area', 'When', 'Breaks', 'Prevention'] },
  T: { section: 'Implementation Tasks', fields: ['Files', 'Do', 'Untouched', 'Covers', 'Depends', 'Wave', 'Agent', 'Done when'] },
  V: { section: 'Verification', fields: ['Covers', 'Method', 'Expect'] },
}
const VALUES = { D: { By: ['user', 'agent'] }, S: { Behavior: ['changed', 'unchanged'] }, V: { Method: ['command', 'browser', 'human'] } }

const path = process.argv[2]
if (!path || !existsSync(path)) {
  console.error(path ? `File not found: ${path}` : 'Usage: node check-plan.mjs <plan.md>')
  process.exit(2)
}
const text = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
const errors = []
const fail = (message) => errors.push(message)

// Frontmatter
const front = text.match(/^---\n([\s\S]*?)\n---\n/)
if (!front) fail('Frontmatter is missing')
const status = front?.[1].match(/^status:[ \t]*["']?(\w+)/m)?.[1]
if (front && !['draft', 'stable', 'deprecated'].includes(status)) fail('Frontmatter: status must be draft, stable or deprecated')
for (const key of ['type', 'title', 'generated']) if (front && !new RegExp(`^${key}:[ \\t]*\\S|^${key}:[ \\t]*\\n[ \\t]+\\S`, 'm').test(front[1])) fail(`Frontmatter: ${key} is missing`)

// Sections. Fenced blocks are blanked so that examples inside them are not parsed.
const body = text.slice(front?.[0].length ?? 0)
const visible = body.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, (block) => block.replace(/[^\n]/g, ' '))
const sections = new Map()
const headings = [...visible.matchAll(/^## (.+)$/gm)]
headings.forEach((heading, index) => {
  const name = heading[1].trim()
  if (sections.has(name)) fail(`Section "${name}" appears twice`)
  const range = [heading.index + heading[0].length, headings[index + 1]?.index ?? body.length]
  sections.set(name, { visible: visible.slice(...range), raw: body.slice(...range) })
})
const names = [...sections.keys()]
const isFull = names.some((name) => FULL.includes(name) && !SHORT.includes(name))
const expected = isFull ? FULL : SHORT
for (const name of expected) if (!sections.has(name)) fail(`Section "${name}" is missing (${isFull ? 'full' : 'short'} plan)`)
for (const name of names) if (!expected.includes(name)) fail(`Section "${name}" is not part of the format`)
const known = names.filter((name) => expected.includes(name))
if (known.join() !== expected.filter((name) => sections.has(name)).join()) fail(`Sections are out of order. Expected: ${expected.join(', ')}`)
for (const [name, { raw }] of sections) if (!raw.trim()) fail(`Section "${name}" is empty. Write None when there is nothing to say`)

const placeholder = visible.replace(/^([ \t]+)(`{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm, '').replace(/`[^`\n]*`/g, '').match(/<(?!https?:|\/|!--|br\b)[a-z(][^<>\n]*>/i)
if (placeholder) fail(`A placeholder is left: ${placeholder[0]}`)

// A bare None hides that nobody looked, so a full plan has to say why.
const reasonless = (value) => /^None\b/.test(value.trim()) && !/^None\b[ \t]*(?:[(（][ \t]*[^)）\s]|[:：,，—-][ \t]*\S)/.test(value.trim())
if (isFull) for (const name of expected) if (!['Non-goals', 'Open Questions'].includes(name) && reasonless(sections.get(name)?.visible ?? '')) fail(`Section "${name}": None needs a reason, "None (<reason>)"`)

// Cells of a table row. A pipe inside backticks or after a backslash does not end a cell.
const cells = (line) => [...line.trim().replace(/^\|/, '').matchAll(/((?:`[^`]*`|\\.|[^|`\\]|[`\\])*)(?:\||$)/g)].map((match) => match[1].trim()).slice(0, -1)
const tables = (content) => {
  const found = []
  const lines = content.split('\n')
  for (let index = 0; index < lines.length - 1; index++) {
    if (!/^\s*\|/.test(lines[index]) || !/^\s*\|[\s:|-]+$/.test(lines[index + 1])) continue
    const header = cells(lines[index])
    const rows = []
    for (index += 2; index < lines.length && /^\s*\|/.test(lines[index]); index++) {
      const row = cells(lines[index])
      if (row.length !== header.length) fail(`Table row has ${row.length} cells instead of ${header.length}: ${lines[index].trim().slice(0, 60)}`)
      rows.push(Object.fromEntries(header.map((name, column) => [name, row[column] ?? ''])))
    }
    found.push({ header, rows })
  }
  return found
}

// Records, written as headings with fields or as the rows of a table
const records = new Map()
for (const [kind, { section, fields }] of Object.entries(RECORDS)) {
  const content = sections.get(section)?.visible
  if (content === undefined) continue
  const pattern = kind === 'T' ? /^- \[([ xX])\] \*\*([A-Z]\d+): (.+?)\*\*[ \t]*$/gm : /^### (?:()([A-Z]\d+): (.+))$/gm
  const found = [...content.matchAll(pattern)]
  const rows = ['T', 'M'].includes(kind) ? [] : tables(content).filter(({ header }) => header[0] === 'ID').flatMap((table) => table.rows)
  if (found.length === 0 && rows.length === 0) {
    if (['U', 'M'].includes(kind) || !/^None\b/.test(content.trim())) fail(`${section}: no ${kind} records found. Expected ${kind === 'T' ? '"- [ ] **T1: title**"' : `"### ${kind}1: title"${kind === 'M' ? '' : ' or a table with the column ID'}`}${['U', 'M'].includes(kind) ? '' : ', or None'}`)
    continue
  }
  const add = (id, values, done) => {
    if (id[0] !== kind) return fail(`${section}: ${id} does not belong in this section`)
    if (records.has(id)) return fail(`${id} is used twice`)
    for (const field of fields) if (!values[field]?.trim()) fail(`${id}: ${field} is missing or empty`)
    for (const [field, allowed] of Object.entries(VALUES[kind] ?? {})) if (values[field]?.trim() && !allowed.includes(values[field].trim())) fail(`${id}: ${field} must be ${allowed.join(' or ')}`)
    records.set(id, { kind, values, done })
  }
  for (const row of rows) if (/^[A-Z]\d+$/.test(row.ID)) add(row.ID, row, false)
  else fail(`${section}: "${row.ID}" is not an ID such as ${kind}1`)
  found.forEach((match, index) => {
    const block = content.slice(match.index + match[0].length, found[index + 1]?.index ?? content.length)
    const values = {}
    let current = null
    for (const line of block.split('\n')) {
      const field = line.match(kind === 'T' ? /^  - ([A-Z][A-Za-z ]*):[ \t]*(.*)$/ : /^- ([A-Z][A-Za-z ]*):[ \t]*(.*)$/)
      if (field) {
        current = field[1]
        values[current] = field[2]
      } else if (current && /^\s+\S/.test(line)) values[current] += `\n${line.trim()}`
      else if (line.trim()) current = null
    }
    add(match[2], values, /x/i.test(match[1] ?? ''))
  })
}

const of = (kind) => [...records].filter(([, record]) => record.kind === kind)
const ids = (value) => [...(value ?? '').matchAll(/\b([UDQFISMRTV]\d+)\b/g)].map((match) => match[1])
const replaced = new Set([...records.values()].flatMap((record) => ids(record.values.Replaces)))

// References
const refs = (id, field, kinds, allowNone = false) => {
  const value = records.get(id).values[field]
  if (!value?.trim()) return []
  const list = ids(value)
  if (list.length === 0 && !(allowNone && /^None\b/.test(value.trim()))) fail(`${id}: ${field} must name ${kinds.split('').join(', ')} records${allowNone ? ' or None' : ''}`)
  for (const ref of list) {
    if (!records.has(ref)) fail(`${id}: ${field} names ${ref}, which does not exist`)
    else if (!kinds.includes(ref[0])) fail(`${id}: ${field} cannot name ${ref}; allowed: ${kinds.split('').join(', ')}`)
  }
  return list
}
for (const [id, record] of records) if (record.values.Replaces !== undefined) refs(id, 'Replaces', 'UDQFISMRTV')
const coveredByTask = new Set(of('T').filter(([id]) => !replaced.has(id)).flatMap(([id]) => refs(id, 'Covers', 'SRD')))
const coveredByCheck = new Set()
const coveredByBreak = new Set()
for (const [id, { values }] of of('V')) {
  if (!replaced.has(id)) for (const ref of refs(id, 'Covers', 'SRT')) {
    const covered = ref[0] === 'T' ? [ref, ...ids(records.get(ref)?.values.Covers)] : [ref]
    for (const one of covered) {
      coveredByCheck.add(one)
      if (values.Break?.trim()) coveredByBreak.add(one)
    }
  }
  const needed = values.Method?.trim() === 'command' ? 'Command' : 'Steps'
  if (values.Method && !values[needed]?.trim()) fail(`${id}: Method ${values.Method.trim()} needs ${needed}`)
  // An exit code of 0 also comes from a run that matched no test, so a command needs text to look for.
  if (needed === 'Command' && values.Expect?.trim() && !/`[^`\n]*\p{L}[^`\n]*`|"[^"\n]*\p{L}[^"\n]*"|「[^」\n]*\p{L}[^」\n]*」/u.test(values.Expect)) fail(`${id}: Expect must quote text that appears in the output, not only an exit code`)
}
for (const [id, { values }] of of('S')) {
  if (replaced.has(id)) continue
  if (!coveredByCheck.has(id)) fail(`${id}: no check under Verification covers it`)
  if (values.Behavior?.trim() === 'changed' && !coveredByTask.has(id)) fail(`${id}: no task covers it`)
  if (values.Behavior?.trim() === 'unchanged' && coveredByCheck.has(id) && !coveredByBreak.has(id)) fail(`${id}: unchanged behavior needs a check with Break`)
}

// A full plan has to carry what its two readers cannot look up.
if (isFull) {
  for (const [id, { values }] of of('U')) if (!/^Non-goal\b/.test(values.Where?.trim() ?? '')) refs(id, 'Where', 'SDTMV')
  else if (!/^Non-goal[ \t]*[:：(（—-][ \t]*[^)）\s]/.test(values.Where.trim())) fail(`${id}: say why it is a non-goal, "Non-goal: <reason>"`)
  for (const [id, { values }] of of('M')) {
    if (values['Based on']?.trim()) refs(id, 'Based on', 'F', true)
    for (const field of ['Based on', 'Interface', 'Flow', 'Limits']) if (reasonless(values[field] ?? '')) fail(`${id}: ${field}: None needs a reason, "None (<reason>)"`)
  }
  for (const [id, { values }] of of('F')) if (values.Source?.trim() && !/`|https?:|\]\(/.test(values.Source)) fail(`${id}: Source must name a path, a command or a link`)

  const quality = sections.get('Quality')?.visible ?? ''
  for (const name of QUALITY) {
    const line = quality.match(new RegExp(`^- ${name}:[ \\t]*(.*)$`, 'm'))?.[1]
    if (sections.has('Quality') && !line?.trim()) fail(`Quality: "${name}" is missing`)
    else if (reasonless(line ?? '')) fail(`Quality: "${name}": None needs a reason, "None (<reason>)"`)
  }

  const impact = sections.get('Impact')?.visible
  if (impact !== undefined && !/^Searched:.*`[^`]+`.*\d/m.test(impact)) fail('Impact: needs "Searched: `<command>`, <number> hits" to show who uses the changed code')

  const tests = sections.get('Tests')?.visible
  if (tests !== undefined && !/^None\b/.test(tests.trim())) for (const [name, columns] of [['Existing', ['File', 'Change', 'Why']], ['New', ['File', 'Test', 'Proves']]]) {
    const part = tests.split(/^### /m).find((text) => text.startsWith(name))?.slice(name.length)
    if (part === undefined) fail(`Tests: "### ${name}" is missing`)
    else if (/^None\b/.test(part.trim())) reasonless(part) && fail(`Tests: ${name}: None needs a reason, "None (<reason>)"`)
    else {
      const rows = tables(part).filter(({ header }) => columns.every((column) => header.includes(column))).flatMap((table) => table.rows)
      if (rows.length === 0) fail(`Tests: ${name} needs a table with ${columns.join(', ')}, or None (<reason>)`)
      for (const row of rows) {
        for (const column of columns) if (!row[column]) fail(`Tests: ${name}: ${column} is empty for ${row.File || 'a row'}`)
        if (name === 'New') for (const ref of ids(row.Proves)) if (!records.has(ref)) fail(`Tests: ${row.File} proves ${ref}, which does not exist`)
      }
    }
  }

  const checks = sections.get('Verification')?.visible ?? ''
  if (sections.has('Verification') && !/^Environments:(?:[ \t]*\S|\s*\n\|)/m.test(checks)) fail('Verification: "Environments:" is missing')

  // Every changed file is explained somewhere, not only listed.
  const explained = (sections.get('Design')?.raw ?? '') + (sections.get('Tests')?.raw ?? '')
  for (const [id, { values }] of of('T')) if (!replaced.has(id)) for (const [, file] of (values.Files ?? '').matchAll(/`([^`]+)`/g)) if (!explained.includes(file)) fail(`${id}: ${file} is described neither in Design nor in Tests`)
}

// Waves
const waves = new Map()
for (const [id, { values }] of of('T')) {
  const depends = refs(id, 'Depends', 'T', true)
  if (replaced.has(id)) continue
  const wave = Number(values.Wave)
  if (!Number.isInteger(wave) || wave < 1) {
    if (values.Wave?.trim()) fail(`${id}: Wave must be a whole number from 1`)
    continue
  }
  for (const ref of depends) if (records.has(ref) && !replaced.has(ref) && Number(records.get(ref).values.Wave) >= wave) fail(`${id}: must run in a later wave than ${ref}`)
  const paths = [...(values.Files ?? '').matchAll(/`([^`]+)`/g)].map((match) => match[1])
  if (values.Files?.trim() && paths.length === 0) fail(`${id}: write each path under Files in backticks`)
  for (const file of new Set(paths)) {
    const key = `${wave}:${file}`
    if (waves.has(key)) fail(`${id} and ${waves.get(key)} both change ${file} in wave ${wave}`)
    else waves.set(key, id)
  }
}

// Status and closing fields
for (const [id] of of('Q')) if (!replaced.has(id) && refs(id, 'Blocks', 'T', true).length > 0 && status === 'stable') fail(`${id}: blocks a task, so the plan cannot be stable`)
const risks = sections.get('Risks')?.visible
if (risks !== undefined) {
  if (!/^Door:[ \t]*(one-way|two-way)\b/m.test(risks)) fail('Risks: "Door: one-way" or "Door: two-way" is missing')
}
const process_ = sections.get('Execution Process')?.visible ?? ''
for (const field of ['Branch', 'PRs', 'Attack', 'Walkthrough', ...(isFull ? ['Commits', 'Push'] : [])]) if (sections.has('Execution Process') && !new RegExp(`^- ${field}:(?:[ \\t]*\\S|[ \\t]*\\n[ \\t]+- \\S)`, 'm').test(process_)) fail(`Execution Process: ${field} is missing`)

if (/\bat:[ \t]*["']?\d{4}-\d{2}-\d{2}(?:T00:00:00|["' }]|$)/m.test(front?.[1] ?? '')) fail('Frontmatter: generated.at needs the real time from the system clock')

const attack = process_.match(/^- Attack:[ \t]*(\S.*)$/m)?.[1]
if (/^none\b/i.test(attack ?? '')) {
  if (!/^none[ \t]*[(（][ \t]*[^)）\s][^\n]*[)）]/i.test(attack)) fail('Execution Process: "Attack: none" needs a reason in parentheses')
  if (/^Door:[ \t]*one-way\b/m.test(risks ?? '')) fail('Execution Process: a one-way door needs Attack targets')
}

if (errors.length > 0) {
  console.error(`${path}: ${errors.length} error(s)\n${errors.map((error) => `- ${error}`).join('\n')}`)
  process.exit(1)
}
const tasks = of('T')
console.log(`${path}: valid ${isFull ? 'full' : 'short'} plan, status ${status}, ${tasks.filter(([, task]) => task.done).length}/${tasks.length} tasks done`)
