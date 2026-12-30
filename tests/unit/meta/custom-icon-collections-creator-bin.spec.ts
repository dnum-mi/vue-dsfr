import { execFile } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'

const metaDir = path.resolve(import.meta.dirname, '../../../meta')
const binName = 'custom-icon-collections-creator-bin.js'

const sourceCode = `export const collectionsToFilter = [
  [{ prefix: 'test', icons: { 'arrow-up': { body: '<path />' }, 'arrow-down': { body: '<path />' } } }, ['arrow-up']],
]
`

interface BinResult {
  code: number | string | null | undefined
  stdout: string
  stderr: string
}

describe.skipIf(process.platform === 'win32')('vue-dsfr-icons', () => {
  // Hors du projet, aucun `node_modules` n’est accessible : importer une `devDependency` fait échouer le binaire
  let workDir: string

  beforeEach(async () => {
    workDir = await mkdtemp(path.join(tmpdir(), 'vue-dsfr-icons-'))
    await mkdir(path.join(workDir, 'bin'))
    await copyFile(path.join(metaDir, binName), path.join(workDir, binName))
    await copyFile(path.join(metaDir, 'custom-icon-collections-creator.js'), path.join(workDir, 'custom-icon-collections-creator.js'))
    await writeFile(path.join(workDir, 'package.json'), '{ "type": "module" }')
    await writeFile(path.join(workDir, 'icones.js'), sourceCode)
    await stubNpx('exit 0')
  })

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true })
  })

  /** Remplace `npx`, pour ne dépendre ni du réseau ni d’ESLint. */
  async function stubNpx (script: string) {
    await writeFile(path.join(workDir, 'bin/npx'), `#!/bin/sh\n${script}\n`, { mode: 0o755 })
  }

  function runBin (...args: string[]): Promise<BinResult> {
    return new Promise((resolve) => {
      execFile(process.execPath, [binName, ...args], {
        cwd: workDir,
        env: { PATH: path.join(workDir, 'bin'), NO_COLOR: '1' },
      }, (error, stdout, stderr) => resolve({ code: error ? error.code : 0, stdout, stderr }))
    })
  }

  it('génère le fichier sans aucune dépendance installée', async () => {
    const { code, stdout, stderr } = await runBin('-s', 'icones.js', '-t', 'icones.ts')

    expect(stderr).toBe('')
    expect(code).toBe(0)
    expect(stdout.trim()).toBe('Les icônes ont été générées')
    expect(await readFile(path.join(workDir, 'icones.ts'), 'utf-8')).toContain('"arrowUp":"test:arrow-up"')
  }, 10_000)

  it('affiche un avertissement court si ESLint échoue, sans échouer', async () => {
    await stubNpx('echo "longue erreur ESLint" >&2; exit 2')

    const { code, stdout, stderr } = await runBin('--source', 'icones.js', '--target=icones.ts')

    expect(stderr).toBe('')
    expect(code).toBe(0)
    expect(stdout.trim().split('\n')).toEqual([
      'Les icônes ont été générées',
      expect.stringContaining('npx eslint "icones.ts" --fix'),
    ])
    expect(await readFile(path.join(workDir, 'icones.ts'), 'utf-8')).toContain('"arrowUp":"test:arrow-up"')
  }, 10_000)

  it.each([
    { cas: 'sans --source', args: [], message: 'l’option --source est obligatoire' },
    { cas: 'avec une option inconnue', args: ['-s', 'icones.js', '--inconnue'], message: '--inconnue' },
  ])('échoue et affiche l’aide $cas', async ({ args, message }) => {
    const { code, stderr } = await runBin(...args)

    expect(code).toBe(1)
    expect(stderr).toContain(message)
    expect(stderr).toContain('--target <chemin>')
  }, 10_000)

  it('affiche l’aide avec --help', async () => {
    const { code, stdout } = await runBin('--help')

    expect(code).toBe(0)
    expect(stdout).toContain('--source <chemin>')
  }, 10_000)
})
