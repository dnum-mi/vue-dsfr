import type { ExecFileException } from 'node:child_process'

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'

import { createCustomCollectionFile } from '../../../meta/custom-icon-collections-creator.js'

type ExecFileCallback = (error: ExecFileException | null, result: { stdout: string, stderr: string }) => void

const execFileMock = vi.hoisted(() => vi.fn())

vi.mock('node:child_process', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:child_process')>()
  return {
    ...original,
    default: { ...original, execFile: execFileMock },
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

  beforeEach(async () => {
    await mkdir(tmpRoot, { recursive: true })
    workDir = await mkdtemp(path.join(tmpRoot, 'vue dsfr icons-'))
    sourcePath = path.join(workDir, 'icones.source.mjs')
    targetPath = path.join(workDir, 'icones.ts')
    await writeFile(sourcePath, sourceCode)
    execFileMock.mockReset()
    execFileMock.mockImplementation((_file: string, _args: string[], _options: object, callback: ExecFileCallback) => {
      callback(null, { stdout: '', stderr: '' })
    })
  })

  afterEach(async () => {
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

  it('passe le chemin cible à ESLint comme un argument unique, même avec des espaces', async () => {
    await createCustomCollectionFile(sourcePath, targetPath)

    expect(execFileMock).toHaveBeenCalledOnce()
    const [file, args, options] = execFileMock.mock.calls[0]
    if (process.platform === 'win32') {
      expect(file).toBe('npx.cmd')
      expect(args).toEqual(['eslint', `"${targetPath}"`, '--fix'])
      expect(options).toEqual({ shell: true })
    } else {
      expect(file).toBe('npx')
      expect(args).toEqual(['eslint', targetPath, '--fix'])
      expect(options).toEqual({ shell: false })
    }
  })

  it('renvoie COULD_NOT_LINT_FILE_ERROR si ESLint échoue, après avoir écrit le fichier', async () => {
    execFileMock.mockImplementation((_file: string, _args: string[], _options: object, callback: ExecFileCallback) => {
      callback(new Error('eslint introuvable'), { stdout: '', stderr: '' })
    })

    const result = await createCustomCollectionFile(sourcePath, targetPath)

    expect(result?.status).toBe('COULD_NOT_LINT_FILE_ERROR')
    await expectGeneratedFile()
  })

  it('entoure le chemin cible de guillemets sous Windows quand il contient des espaces', async () => {
    const sourceWithSpaces = path.join(workDir, 'source avec espaces.mjs')
    const targetWithSpaces = path.join(workDir, 'cible avec espaces.ts')
    await writeFile(sourceWithSpaces, sourceCode)

    await createCustomCollectionFile(sourceWithSpaces, targetWithSpaces)

    expect(execFileMock).toHaveBeenCalledOnce()
    const [file, args, options] = execFileMock.mock.calls[0]
    if (process.platform === 'win32') {
      expect(file).toBe('npx.cmd')
      expect(args).toEqual(['eslint', `"${targetWithSpaces}"`, '--fix'])
      expect(options).toEqual({ shell: true })
    } else {
      expect(file).toBe('npx')
      expect(args).toEqual(['eslint', targetWithSpaces, '--fix'])
      expect(options).toEqual({ shell: false })
    }
  })
})
