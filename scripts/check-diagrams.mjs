#!/usr/bin/env node
// Draws every Mermaid diagram in the Markdown files. Needs network access and Google Chrome.
// Set CHROME_PATH when Chrome is not in its usual place. Pictures are left in the system's temporary directory.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const chrome = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((path) => path && existsSync(path))
if (!chrome) {
  console.error('Google Chrome was not found. Set CHROME_PATH.')
  process.exit(1)
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (name === '.git' || name === 'node_modules') return []
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : name.endsWith('.md') ? [path] : []
  })
const diagrams = walk(root).flatMap((file) => [...readFileSync(file, 'utf8').replace(/\r\n/g, '\n').matchAll(/^```mermaid\n([\s\S]*?)^```/gm)].map(([, code], index) => ({ label: `${relative(root, file)}, diagram ${index + 1}`, code })))
if (diagrams.length === 0) {
  console.error('No diagrams found. Nothing was checked.')
  process.exit(1)
}

const out = mkdtempSync(join(tmpdir(), 'diagrams-'))
writeFileSync(join(out, 'browser.json'), JSON.stringify({ executablePath: chrome, args: ['--no-sandbox'] }))
const env = { ...process.env, PUPPETEER_SKIP_DOWNLOAD: 'true' }
const install = spawnSync('npm install --prefix . --no-audit --no-fund @mermaid-js/mermaid-cli puppeteer', { cwd: out, shell: true, encoding: 'utf8', env })
if (install.status !== 0) {
  console.error(`The renderer could not be installed.\n${install.stderr}`)
  process.exit(1)
}

const draw = (index) =>
  new Promise((done) => {
    const child = spawn(process.execPath, ['node_modules/@mermaid-js/mermaid-cli/src/cli.js', '-q', '-p', 'browser.json', '-i', `${index}.mmd`, '-o', `${index}.svg`], { cwd: out, env, timeout: 60000 })
    let output = ''
    child.stdout.on('data', (data) => { output += data })
    child.stderr.on('data', (data) => { output += data })
    child.on('close', (status) => done(status === 0 && existsSync(join(out, `${index}.svg`)) ? null : output))
  })

// Three browsers at a time: more of them time out on a small machine.
const errors = []
const queue = diagrams.entries()
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (const [index, { label, code }] of queue) {
      writeFileSync(join(out, `${index}.mmd`), code)
      const problem = await draw(index)
      if (problem !== null) errors.push(`- ${label}: ${problem.split('\n').find((line) => /error/i.test(line)) ?? 'could not be drawn'}`)
    }
  }),
)
if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`${diagrams.length} diagrams drawn.`)
