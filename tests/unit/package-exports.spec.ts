import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

type ExportTarget = string | { [condition: string]: ExportTarget }

interface PackageJson {
  exports: Record<string, ExportTarget>
  files: string[]
}

const rootDir = path.resolve(import.meta.dirname, '../..')
const packageJson: PackageJson = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf-8'))

/**
 * Cherche récursivement la cible de la condition `types` d’un export.
 */
function findTypesTarget (target: ExportTarget): string | undefined {
  if (typeof target === 'string') {
    return undefined
  }
  if (typeof target.types === 'string') {
    return target.types
  }
  for (const nested of Object.values(target)) {
    const found = findTypesTarget(nested)
    if (found) {
      return found
    }
  }
  return undefined
}

describe('exports de package.json', () => {
  // Un sous-chemin en `.css` est couvert par la déclaration `*.css` de `vite/client` ;
  // les autres doivent fournir leurs propres types, sinon TypeScript refuse leur import.
  const typedExports = Object.entries(packageJson.exports)
    .filter(([subpath]) => !subpath.endsWith('.css'))

  it.each(typedExports)('déclare des types pour %s', (_subpath, target) => {
    expect(findTypesTarget(target)).toBeDefined()
  })

  it('publie une déclaration existante pour ./styles', () => {
    const typesTarget = findTypesTarget(packageJson.exports['./styles'])

    expect(typesTarget).toBe('./styles.d.ts')
    expect(existsSync(path.join(rootDir, 'styles.d.ts'))).toBe(true)
    expect(packageJson.files).toContain('styles.d.ts')
  })
})
