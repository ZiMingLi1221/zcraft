#!/usr/bin/env node
// Installs this repository into an empty folder with the public installer and compares every file.
// Needs network access. The folder is left in the system's temporary directory.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const target = mkdtempSync(join(tmpdir(), 'skills-install-'))
const result = spawnSync(`npx -y skills@latest add "${root}" -a claude-code --copy --skill "*" -y`, { cwd: target, shell: true, encoding: 'utf8', timeout: 120000 })
if (result.status !== 0) {
  console.error(`The installer failed.\n${result.stdout}\n${result.stderr}`)
  process.exit(1)
}

const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]))
const errors = []
let skills = 0
let files = 0
for (const category of readdirSync(join(root, 'skills'))) {
  for (const name of readdirSync(join(root, 'skills', category))) {
    skills++
    const source = join(root, 'skills', category, name)
    for (const file of walk(source)) {
      files++
      const installed = join(target, '.claude', 'skills', name, relative(source, file))
      if (!existsSync(installed)) errors.push(`${name}: ${relative(source, file)} was not installed`)
      else if (!readFileSync(file).equals(readFileSync(installed))) errors.push(`${name}: ${relative(source, file)} differs after installation`)
    }
  }
}
if (errors.length > 0 || skills === 0) {
  console.error(errors.length > 0 ? errors.map((error) => `- ${error}`).join('\n') : 'No skills found')
  process.exit(1)
}
console.log(`${skills} skills installed, ${files} files identical.`)
