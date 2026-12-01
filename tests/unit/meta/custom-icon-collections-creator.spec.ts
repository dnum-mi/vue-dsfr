import type { ExecFileException } from 'node:child_process'

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'

import { createCustomCollectionFile } from '../../../meta/custom-icon-collections-creator.js'

type ExecFileCallback = (error: ExecFileException | null, result: { stdout: string, stderr: string }) => void

const execFileMock = vi.hoisted(() => vi.fn())
const execMock = vi.hoisted(() => vi.fn())

vi.mock('node:child_process', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:child_process')>()
  return {
    ...original,
    default: { ...original, exec: execMock, execFile: execFileMock },
    exec: execMock,
    execFile: execFileMock,
  }
})

const sourceCode = `export const collectionsToFilter = [
  [
    {
      prefix: 'test',
      width: 24,
      height: 24,
      lastModified: 1,
      icons: {
        'arrow-up': { body: '<path d="M0 0" />' },
        'arrow-down': { body: '<path d="M1 1" />' },
      },
    },
    ['arrow-up'],
  ],
]
`

// Les fichiers temporaires restent dans le projet : Vitest refuse d’importer un module situé hors de sa racine
const tmpRoot = path.resolve(import.meta.dirname, '../../../node_modules/.tmp')

describe('createCustomCollectionFile', () => {
  // Un espace dans le chemin reproduit le cas fréquent de `C:\Users\Prénom Nom\…` sous Windows
  let workDir: string
  let sourcePath: string
  let targetPath: string
  const originalPlatform = process.platform

  beforeEach(async () => {
    await mkdir(tmpRoot, { recursive: true })
    workDir = await mkdtemp(path.join(tmpRoot, 'vue dsfr icons-'))
    sourcePath = path.join(workDir, 'icones.source.mjs')
    targetPath = path.join(workDir, 'icones.ts')
    await writeFile(sourcePath, sourceCode)
    execFileMock.mockReset()
    execFileMock.mockImplementation((_file: string, _args: string[], callback: ExecFileCallback) => {
      callback(null, { stdout: '', stderr: '' })
    })
    execMock.mockReset()
    execMock.mockImplementation((_command: string, callback: ExecFileCallback) => {
      callback(null, { stdout: '', stderr: '' })
    })
  })

  afterEach(async () => {
    Object.defineProperty(process, 'platform', { value: originalPlatform })
    await rm(workDir, { recursive: true, force: true })
  })

  async function expectGeneratedFile () {
    const code = await readFile(targetPath, 'utf-8')
    expect(code).toContain('export const test = {"arrowUp":"test:arrow-up"} as const')
    expect(code).not.toContain('arrow-down')
    expect(code).not.toContain('lastModified')
  }

  it('génère le fichier à partir d’un chemin absolu', async () => {
    const result = await createCustomCollectionFile(sourcePath, targetPath)

    expect(result).toBeUndefined()
    await expectGeneratedFile()
  })

  it('génère le fichier à partir d’une URL file:// sous forme de chaîne', async () => {
    const result = await createCustomCollectionFile(pathToFileURL(sourcePath).href, targetPath)

    expect(result).toBeUndefined()
    await expectGeneratedFile()
  })

  it('génère le fichier à partir d’un objet URL', async () => {
    const result = await createCustomCollectionFile(pathToFileURL(sourcePath), targetPath)

    expect(result).toBeUndefined()
    await expectGeneratedFile()
  })

  it('résout un chemin relatif depuis le répertoire courant', async () => {
    const result = await createCustomCollectionFile(path.relative(process.cwd(), sourcePath), targetPath)

    expect(result).toBeUndefined()
    await expectGeneratedFile()
  })

  it('renvoie COULD_NOT_GET_COLLECTIONS_ERROR si le fichier source n’existe pas', async () => {
    const result = await createCustomCollectionFile(path.join(workDir, 'absent.mjs'), targetPath)

    expect(result?.status).toBe('COULD_NOT_GET_COLLECTIONS_ERROR')
    expect(execFileMock).not.toHaveBeenCalled()
  })

  it('passe le chemin cible à ESLint comme un argument unique, sans shell, sous macOS et Linux', async () => {
    Object.defineProperty(process, 'platform', { value: 'linux' })

    await createCustomCollectionFile(sourcePath, targetPath)

    expect(execMock).not.toHaveBeenCalled()
    expect(execFileMock).toHaveBeenCalledOnce()
    const [file, args] = execFileMock.mock.calls[0]
    expect(file).toBe('npx')
    expect(args).toEqual(['eslint', targetPath, '--fix'])
  })

  it('passe une commande unique avec le chemin cible entre guillemets sous Windows', async () => {
    Object.defineProperty(process, 'platform', { value: 'win32' })

    await createCustomCollectionFile(sourcePath, targetPath)

    expect(execFileMock).not.toHaveBeenCalled()
    expect(execMock).toHaveBeenCalledOnce()
    expect(execMock.mock.calls[0][0]).toBe(`npx eslint "${targetPath}" --fix`)
  })

  it('renvoie COULD_NOT_LINT_FILE_ERROR si ESLint échoue, après avoir écrit le fichier', async () => {
    Object.defineProperty(process, 'platform', { value: 'linux' })
    execFileMock.mockImplementation((_file: string, _args: string[], callback: ExecFileCallback) => {
      callback(new Error('eslint introuvable'), { stdout: '', stderr: '' })
    })

    const result = await createCustomCollectionFile(sourcePath, targetPath)

    expect(result?.status).toBe('COULD_NOT_LINT_FILE_ERROR')
    await expectGeneratedFile()
  })
})
