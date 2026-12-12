// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-non-literal-fs-filename -- static-analysis test over the repo's own lesson sources */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'

// Every /learn/<id> link written in a lesson's Exercises component must open a real lesson.
// A wrong slug (for example '/learn/skills-team-structure-pqc' for 'skills-team-structure')
// renders a working-looking button that lands on a missing page.
const MODULES_DIR = join(process.cwd(), 'src/components/PKILearning/modules')
const LINK = /['"`]\/learn\/([a-z0-9-]+)/g

function exercisesFiles(): string[] {
  const files: string[] = []
  for (const dir of readdirSync(MODULES_DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    for (const name of readdirSync(join(MODULES_DIR, dir.name))) {
      if (/Exercises.*\.tsx$/.test(name) && !name.includes('.test.')) {
        files.push(join(dir.name, name))
      }
    }
  }
  return files.sort()
}

describe('Exercises links to other lessons', () => {
  const files = exercisesFiles()

  it('finds the Exercises components', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  it('every /learn/<id> link names an existing lesson', () => {
    const broken: string[] = []
    let seen = 0
    for (const rel of files) {
      const text = readFileSync(join(MODULES_DIR, rel), 'utf8')
      for (const m of text.matchAll(LINK)) {
        seen++
        if (!LEARN_MODULE_BY_ID[m[1]]) broken.push(`${rel}: /learn/${m[1]}`)
      }
    }
    expect(seen).toBeGreaterThan(0)
    expect(broken).toEqual([])
  })
})
