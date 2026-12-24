#!/usr/bin/env node
// Requests every external link in the Markdown files. Needs network access.
// Exit 1 only when a page is gone. A site that blocks or limits scripts is a note, because the page may be fine.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (name === '.git' || name === 'node_modules') return []
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : name.endsWith('.md') ? [path] : []
  })

const found = new Map()
for (const file of walk(root)) {
  for (const [url] of readFileSync(file, 'utf8').matchAll(/https?:\/\/[^\s)"'`<>*]+/g)) found.set(url, [...(found.get(url) ?? []), relative(root, file)])
}
if (found.size === 0) {
  console.error('No links found. Nothing was checked.')
  process.exit(1)
}

const request = async (url) => {
  let last = ''
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((done) => setTimeout(done, 3000 * attempt))
    try {
      const { status } = await fetch(url, { headers: { 'user-agent': 'link-check' }, signal: AbortSignal.timeout(15000) })
      if (status < 400) return null
      last = `HTTP ${status}`
      if (status === 404 || status === 410) return { gone: true, last }
    } catch (error) {
      last = error.cause?.code ?? error.name
      if (last === 'ENOTFOUND') return { gone: true, last: 'the domain does not exist' }
    }
  }
  return { gone: false, last }
}

const results = await Promise.all([...found].map(async ([url, files]) => ({ url, files: [...new Set(files)], problem: await request(url) })))
for (const { url, problem } of results) if (problem && !problem.gone) console.log(`note: ${url} could not be confirmed (${problem.last})`)
const gone = results.filter(({ problem }) => problem?.gone)
if (gone.length > 0) {
  console.error(gone.map(({ url, files, problem }) => `- ${url}: ${problem.last}, in ${files.join(', ')}`).join('\n'))
  process.exit(1)
}
console.log(`${results.length} links requested, none is gone.`)
