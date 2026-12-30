#!/usr/bin/env node
/* eslint-disable no-console */
import path from 'node:path'
import process from 'node:process'
import { parseArgs, styleText } from 'node:util'

import { createCustomCollectionFile } from './custom-icon-collections-creator.js'

// Ce fichier est publié tel quel : il ne doit importer que des modules de Node.js ou des `dependencies` du paquet.

const usage = `Usage : vue-dsfr-icons --source <chemin> [--target <chemin>]

Options :
  -s, --source <chemin>  Chemin vers le fichier de tuples [IconifyJSON, string[]] (obligatoire)
  -t, --target <chemin>  Chemin vers le fichier destination (par défaut : src/icons.ts)
  -h, --help             Affiche cette aide`

const resultMessages = {
  COULD_NOT_GET_COLLECTIONS_ERROR: 'Impossible de récupérer les collections d’icônes (cf. erreur ci-dessus)',
  COULD_NOT_WRITE_FILE_ERROR: 'Impossible d’écrire le fichier cible (cf. erreur ci-dessus)',
}

/**
 * Lit les options de la ligne de commande. Termine le processus si l’aide est demandée ou si une option est invalide.
 */
function getOptions () {
  try {
    const { values } = parseArgs({
      options: {
        source: { type: 'string', short: 's' },
        target: { type: 'string', short: 't', default: 'src/icons.ts' },
        help: { type: 'boolean', short: 'h' },
      },
    })

    if (values.help) {
      console.log(usage)
      process.exit(0)
    }

    if (!values.source) {
      throw new Error('l’option --source est obligatoire')
    }

    return { source: values.source, target: values.target }
  } catch (error) {
    console.error(`Erreur : ${error.message}\n\n${usage}`)
    process.exit(1)
  }
}

async function main () {
  const options = getOptions()
  const result = await createCustomCollectionFile(path.resolve(process.cwd(), options.source), path.resolve(process.cwd(), options.target))

  if (!result) {
    console.log(styleText('green', 'Les icônes ont été générées'))
  } else if (result.status === 'COULD_NOT_LINT_FILE_ERROR') {
    // Le fichier est utilisable tel quel : le détail de l’erreur ferait croire à un échec de la génération
    console.log(styleText('green', 'Les icônes ont été générées'))
    console.log(styleText('yellow', `Le fichier n’a pas été formaté : ESLint est absent, non configuré ou a signalé des erreurs. Pour le détail : npx eslint "${options.target}" --fix`))
  } else {
    console.error(result.error)
    console.log(styleText('red', resultMessages[result.status]))
  }
}

main()
