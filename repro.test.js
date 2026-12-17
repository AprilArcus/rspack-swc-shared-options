import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { promisify } from 'node:util'
import { rspack } from '@rspack/core'

const build = promisify(rspack)

async function checkInlining(shared) {
  const loader = 'builtin:swc-loader'
  const options = { detectSyntax: 'auto', collectTypeScriptInfo: { exportedEnum: true } }
  const filename = shared ? 'shared.js' : 'independent.js'

  const stats = await build({
    mode: 'production',
    entry: './src/index.ts',
    output: { filename },
    optimization: { minimize: false, concatenateModules: false },
    module: {
      rules: [
        { test: /\.tsx$/, loader, options },
        { test: /\.ts$/, loader, options: shared ? options : { ...options } },
      ],
    },
  })

  assert.ok(!stats.hasErrors(), stats.toString({ all: false, errors: true }))
  const js = await readFile(`dist/${filename}`, 'utf8')
  const call = js.split('\n').find(line => line.includes('console.log('))
  assert.match(call, /['"]red['"]/, 'Expected Color.Red to inline as a string literal')
}

test('inlines Color.Red with independent SWC options', () => checkInlining(false))
test('inlines Color.Red with shared SWC options', () => checkInlining(true))
