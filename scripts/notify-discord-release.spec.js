import { describe, expect, it } from 'vitest'

import { createDiscordPayload, formatNotes, MAX_DESCRIPTION_LENGTH, truncateChangelog } from './notify-discord-release.js'

const url = 'https://github.com/dnum-mi/vue-dsfr/releases/tag/v9.4.1'
const body = `## [9.4.1](https://github.com/dnum-mi/vue-dsfr/compare/v9.4.0...v9.4.1) (2026-12-10)

### 📚 Documentation

* 📝 remplace les images ([f2f7f1b](https://github.com/dnum-mi/vue-dsfr/commit/f2f7f1bd30227da636a25e37ef887fb25964561b)), closes [#1478](https://github.com/dnum-mi/vue-dsfr/issues/1478)
`

describe('notify-discord-release', () => {
  it('retire le titre de version et les liens vers les commits, mais garde les issues', () => {
    expect(formatNotes(body)).toBe(
      '### 📚 Documentation\n* 📝 remplace les images, closes [#1478](https://github.com/dnum-mi/vue-dsfr/issues/1478)',
    )
  })

  it('construit un embed qui pointe vers la release', () => {
    const { embeds: [embed] } = createDiscordPayload({ name: 'v9.4.1', tagName: 'v9.4.1', url, body })

    expect(embed).toMatchObject({ title: '🔖 VueDsfr v9.4.1', url })
    expect(embed.description).toContain('remplace les images')
  })

  it('accepte une release sans notes', () => {
    expect(createDiscordPayload({ tagName: 'v9.4.1', url }).embeds[0].description).toBe('')
  })

  it('laisse intact un changelog à la taille limite', () => {
    const changelog = 'a'.repeat(MAX_DESCRIPTION_LENGTH)

    expect(truncateChangelog(changelog, url)).toBe(changelog)
  })

  it('coupe un changelog trop long entre deux lignes et renvoie vers la release', () => {
    const line = '* une ligne du changelog'
    const result = truncateChangelog(Array.from({ length: 500 }).fill(line).join('\n'), url)
    const [kept, suffix] = result.split('\n\n')

    expect(result.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH)
    expect(kept.split('\n').every(keptLine => keptLine === line)).toBe(true)
    expect(suffix).toContain(url)
  })
})
