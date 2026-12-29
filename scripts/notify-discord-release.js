/**
 * Publie sur Discord le changelog d’une release GitHub.
 *
 * Le webhook natif de GitHub vers Discord n’affiche qu’un lien vers la release et son format
 * n’est pas configurable : c’est pourquoi le message est construit ici.
 *
 * Usage :
 *   gh release view v9.4.1 --json name,tagName,url,body | node scripts/notify-discord-release.js [--dry-run]
 *
 * L’URL du webhook est lue dans la variable d’environnement DISCORD_RELEASE_WEBHOOK_URL.
 */
import process from 'node:process'
import { text } from 'node:stream/consumers'
import { pathToFileURL } from 'node:url'

/** Taille maximale de la description d’un embed Discord */
export const MAX_DESCRIPTION_LENGTH = 4096

const BLUE_FRANCE = 0x000091

/**
 * Adapte les notes de semantic-release à l’affichage dans Discord.
 *
 * @param {string} notes
 * @returns {string} les notes sans le titre de version ni les liens vers les commits
 */
export function formatNotes (notes) {
  return notes
    .replace(/\r\n/g, '\n')
    // Le titre de version est déjà celui de l’embed
    .replace(/^\s*##? .*\n?/, '')
    .replace(/ \(\[[0-9a-f]{7,40}\]\([^)\s]*\/commit\/[0-9a-f]+\)\)/g, '')
    // Discord ajoute déjà une marge après les titres
    .replace(/^(#{1,6} .*)\n{2,}/gm, '$1\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Coupe un changelog trop long entre deux lignes, pour ne pas casser un lien Markdown.
 *
 * @param {string} changelog
 * @param {string} url adresse de la release complète
 * @returns {string} le changelog, suivi d’un lien vers la release s’il a été coupé
 */
export function truncateChangelog (changelog, url) {
  if (changelog.length <= MAX_DESCRIPTION_LENGTH) {
    return changelog
  }

  const suffix = `\n\n[… Lire la suite du changelog](${url})`
  const available = changelog.slice(0, MAX_DESCRIPTION_LENGTH - suffix.length + 1)
  return available.slice(0, Math.max(available.lastIndexOf('\n'), 0)).trimEnd() + suffix
}

/**
 * @param {{ name?: string, tagName: string, url: string, body?: string }} release
 * @returns {object} le corps de la requête attendue par le webhook Discord
 */
export function createDiscordPayload ({ name, tagName, url, body }) {
  return {
    allowed_mentions: { parse: [] },
    embeds: [{
      title: `🔖 VueDsfr ${name || tagName}`,
      url,
      description: truncateChangelog(formatNotes(body ?? ''), url),
      color: BLUE_FRANCE,
    }],
  }
}

async function main () {
  const payload = createDiscordPayload(JSON.parse(await text(process.stdin)))

  if (process.argv.includes('--dry-run')) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`)
    return
  }

  const webhookUrl = process.env.DISCORD_RELEASE_WEBHOOK_URL
  if (!webhookUrl) {
    throw new Error('La variable DISCORD_RELEASE_WEBHOOK_URL est absente')
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    throw new Error(`Discord a répondu ${response.status} : ${await response.text()}`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main()
}
