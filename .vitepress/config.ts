import { fileURLToPath, URL } from 'node:url'

import { whyframe } from '@whyframe/core'
import { whyframeVue } from '@whyframe/vue'
import { defineConfig } from 'vitepress'
import llmstxt from 'vitepress-plugin-llms'

import { hmrFix } from './plugins/hmrFix.js'

const minimalToc = [
  {
    text: 'Guide',
    link: '/guide/',
    items: [],
  },
  {
    text: 'Toutes les couleurs',
    link: '/couleurs',
    items: [],
  },
  {
    text: 'Tous les composants',
    link: '/composants',
    items: [],
  },
  {
    text: 'Tous les composables',
    link: '/composables',
    items: [],
  },
  {
    text: 'Tous les types',
    link: '/types',
    items: [],
  },
  {
    text: 'Recettes',
    link: '/recettes/',
  },
  {
    text: 'Recettes nuxt',
    link: '/nuxt/',
  },
]

const guideItems = [
  {
    text: 'Introduction',
    link: '/guide/',
  },
  {
    text: 'Commencer',
    link: '/guide/pour-commencer',
  },
  {
    text: 'L’écosystème',
    link: '/guide/ecosysteme',
  },
  {
    text: 'Les icônes officielles',
    link: '/guide/icones-officielles.md',
  },
  {
    text: 'Les icônes',
    link: '/guide/icones.md',
  },
  {
    text: 'Les pictogrammes officiels',
    link: '/guide/pictogrammes.md',
  },
  {
    text: 'Mesure d’audience',
    link: '/guide/mesure-audience.md',
  },
  {
    text: 'Migrations',
    link: '/guide/migrations.md',
  },
  {
    text: 'Guide du contributeur',
    link: '/guide/guide-contributeur.md',
  },
]

const composables = [
  {
    text: 'useAutocompleteSearch',
    link: '/composables/useAutocompleteSearch.md',
  },
  {
    text: 'useScheme',
    link: '/composables/useScheme.md',
  },
  {
    text: 'useTabs',
    link: '/composables/useTabs.md',
  },
]

const recipes = [
  {
    text: 'Toaster',
    link: '/recettes/toaster.md',
  },
  {
    text: 'Bouton dans header',
    link: '/recettes/bouton-dans-header.md',
  },
  {
    text: 'Champ avec suggestions',
    link: '/recettes/autocompletion.md',
  },
]

const composants = [
  {
    text: 'DsfrAccordion',
    link: '/composants/DsfrAccordion.md',
    items: [
      {
        text: 'DsfrAccordionsGroup',
        link: '/composants/DsfrAccordionsGroup.md',
      },
    ],
  },
  {
    text: 'DsfrAlert',
    link: '/composants/DsfrAlert.md',
  },
  {
    text: 'DsfrBackToTop',
    link: '/composants/DsfrBackToTop.md',
  },
  {
    text: 'DsfrBadge',
    link: '/composants/DsfrBadge.md',
  },
  {
    text: 'DsfrBreadcrumb',
    link: '/composants/DsfrBreadcrumb.md',
  },
  {
    text: 'DsfrButton',
    link: '/composants/DsfrButton.md',
    items: [
      {
        text: 'DsfrButtonGroup',
        link: '/composants/DsfrButtonGroup.md',
      },
    ],
  },
  {
    text: 'DsfrCallout',
    link: '/composants/DsfrCallout.md',
  },
  {
    text: 'DsfrCard',
    link: '/composants/DsfrCard.md',
  },
  {
    text: 'DsfrCheckbox',
    link: '/composants/DsfrCheckbox.md',
    items: [
      {
        text: 'DsfrCheckboxSet',
        link: '/composants/DsfrCheckboxSet.md',
      },
    ],
  },
  {
    text: 'DsfrConsent',
    link: '/composants/DsfrConsent.md',
  },
  {
    text: 'DsfrContainer',
    link: '/composants/DsfrContainer.md',
  },
  {
    text: 'DsfrDataTable',
    link: '/composants/DsfrDataTable.md',
  },
  {
    text: 'DsfrErrorPage',
    link: '/composants/DsfrErrorPage.md',
  },
  {
    text: 'DsfrFieldset',
    link: '/composants/DsfrFieldset.md',
  },
  {
    text: 'DsfrFileDownload',
    link: '/composants/DsfrFileDownload.md',
    items: [
      {
        text: 'DsfrFileDownloadList',
        link: '/composants/DsfrFileDownloadList.md',
      },
    ],
  },
  {
    text: 'DsfrFileUpload',
    link: '/composants/DsfrFileUpload.md',
  },
  {
    text: 'DsfrFollow',
    link: '/composants/DsfrFollow.md',
    items: [
      {
        text: 'DsfrNewsLetter',
        link: '/composants/DsfrNewsLetter.md',
      },
      {
        text: 'DsfrSocialNetworks',
        link: '/composants/DsfrSocialNetworks.md',
      },
    ],
  },
  {
    text: 'DsfrFooter',
    link: '/composants/DsfrFooter.md',
    items: [
      {
        text: 'DsfrFooterLinkList',
        link: '/composants/DsfrFooterLinkList.md',
      },
      {
        text: 'DsfrFooterLink',
        link: '/composants/DsfrFooterLink.md',
      },
      {
        text: 'DsfrFooterPartners',
        link: '/composants/DsfrFooterPartners.md',
      },
      {
        text: 'DsfrFranceConnect',
        link: '/composants/DsfrFranceConnect.md',
      },
    ],
  },
  {
    text: 'DsfrGrid',
    link: '/composants/DsfrGrid.md',
  },
  {
    text: 'DsfrHeader',
    link: '/composants/DsfrHeader.md',
    items: [
      {
        text: 'DsfrHeaderMenuLink',
        link: '/composants/DsfrHeaderMenuLink.md',
      },
      {
        text: 'DsfrHeaderMenuLinks',
        link: '/composants/DsfrHeaderMenuLinks.md',
      },
    ],
  },
  {
    text: 'DsfrHighlight',
    link: '/composants/DsfrHighlight.md',
  },
  {
    text: 'DsfrInput',
    link: '/composants/DsfrInput.md',
    items: [
      {
        text: 'DsfrInputGroup',
        link: '/composants/DsfrInputGroup.md',
      },
    ],
  },
  {
    text: 'DsfrLanguageSelector',
    link: '/composants/DsfrLanguageSelector.md',
  },
  {
    text: 'DsfrLogo',
    link: '/composants/DsfrLogo.md',
  },
  {
    text: 'DsfrModal',
    link: '/composants/DsfrModal.md',
  },
  {
    text: 'DsfrMultiselect',
    link: '/composants/DsfrMultiselect.md',
  },
  {
    text: 'DsfrNavigation',
    link: '/composants/DsfrNavigation.md',
    items: [
      {
        text: 'DsfrNavigationItem',
        link: '/composants/DsfrNavigationItem.md',
      },
      {
        text: 'DsfrNavigationMenu',
        link: '/composants/DsfrNavigationMenu.md',
      },
      {
        text: 'DsfrNavigationMenuItem',
        link: '/composants/DsfrNavigationMenuItem.md',
      },
      {
        text: 'DsfrNavigationMenuLink',
        link: '/composants/DsfrNavigationMenuLink.md',
      },
      {
        text: 'DsfrNavigationMegaMenu',
        link: '/composants/DsfrNavigationMegaMenu.md',
      },
      {
        text: 'DsfrNavigationMegaMenuCategory',
        link: '/composants/DsfrNavigationMegaMenuCategory.md',
      },
    ],
  },
  {
    text: 'DsfrNotice',
    link: '/composants/DsfrNotice.md',
  },
  {
    text: 'DsfrPagination',
    link: '/composants/DsfrPagination.md',
  },
  {
    text: 'DsfrPictogram',
    link: '/composants/DsfrPictogram.md',
  },
  {
    text: 'DsfrPicture',
    link: '/composants/DsfrPicture.md',
  },
  {
    text: 'DsfrQuote',
    link: '/composants/DsfrQuote.md',
  },
  {
    text: 'DsfrRadioButton',
    link: '/composants/DsfrRadioButton.md',
    items: [
      {
        text: 'DsfrRadioButtonSet',
        link: '/composants/DsfrRadioButtonSet.md',
      },
    ],
  },
  {
    text: 'DsfrRange',
    link: '/composants/DsfrRange.md',
  },
  {
    text: 'DsfrSearchBar',
    link: '/composants/DsfrSearchBar.md',
  },
  {
    text: 'DsfrSegmented',
    link: '/composants/DsfrSegmented.md',
    items: [
      {
        text: 'DsfrSegmentedSet',
        link: '/composants/DsfrSegmentedSet.md',
      },
    ],
  },
  {
    text: 'DsfrSelect',
    link: '/composants/DsfrSelect.md',
  },
  {
    text: 'DsfrSideMenu',
    link: '/composants/DsfrSideMenu.md',
  },
  {
    text: 'DsfrSkipLinks',
    link: '/composants/DsfrSkipLinks.md',
  },
  {
    text: 'DsfrShare',
    link: '/composants/DsfrShare.md',
  },
  {
    text: 'DsfrSideMenu',
    link: '/composants/DsfrSideMenu.md',
    items: [
      {
        text: 'DsfrSideMenuButton',
        link: '/composants/DsfrSideMenuButton.md',
      },
      {
        text: 'DsfrSideMenuLink',
        link: '/composants/DsfrSideMenuLink.md',
      },
      {
        text: 'DsfrSideMenuList',
        link: '/composants/DsfrSideMenuList.md',
      },
      {
        text: 'DsfrSideMenuListItem',
        link: '/composants/DsfrSideMenuListItem.md',
      },
    ],
  },
  {
    text: 'DsfrStepper',
    link: '/composants/DsfrStepper.md',
  },
  {
    text: 'DsfrSummary',
    link: '/composants/DsfrSummary.md',
  },
  {
    text: 'DsfrTable',
    link: '/composants/DsfrTable.md',
    items: [
      {
        text: 'DsfrTableHeader',
        link: '/composants/DsfrTableHeader.md',
      },
      {
        text: 'DsfrTableHeaders',
        link: '/composants/DsfrTableHeaders.md',
      },
      {
        text: 'DsfrTableRow',
        link: '/composants/DsfrTableRow.md',
      },
      {
        text: 'DsfrTableCell',
        link: '/composants/DsfrTableCell.md',
      },
    ],
  },
  {
    text: 'DsfrTabs',
    link: '/composants/DsfrTabs.md',
    items: [
      {
        text: 'DsfrTabItem',
        link: '/composants/DsfrTabItem.md',
      },
      {
        text: 'DsfrTabContent',
        link: '/composants/DsfrTabContent.md',
      },
    ],
  },
  {
    text: 'DsfrTag',
    link: '/composants/DsfrTag.md',
    items: [
      {
        text: 'DsfrTags',
        link: '/composants/DsfrTags.md',
      },
    ],
  },
  {
    text: 'DsfrTile',
    link: '/composants/DsfrTile.md',
    items: [
      {
        text: 'DsfrTiles',
        link: '/composants/DsfrTiles.md',
      },
    ],
  },
  {
    text: 'DsfrToggleSwitch',
    link: '/composants/DsfrToggleSwitch.md',
    items: [
      {
        text: 'DsfrToggleSwitchGroup',
        link: '/composants/DsfrToggleSwitchGroup.md',
      },
    ],
  },
  {
    text: 'DsfrTooltip',
    link: '/composants/DsfrTooltip.md',
  },
  {
    text: 'DsfrTranscription',
    link: '/composants/DsfrTranscription.md',
  },
  {
    text: 'DsfrVideo',
    link: '/composants/DsfrVideo.md',
  },
  {
    text: 'VIcon',
    link: '/composants/VIcon.md',
  },
  {
    // Composants qui ne font pas partie du DSFR (préfixe `Edsfr`)
    text: 'Composants complémentaires (hors DSFR)',
    items: [
      {
        text: 'EdsfrAutocomplete',
        link: '/composants/EdsfrAutocomplete.md',
      },
    ],
  },
]

/**
 * Calcule l’URL publique d’une page à partir de son chemin source.
 *
 * Une fonction plutôt qu’un objet de motifs : VitePress et
 * `vitepress-plugin-llms` l’appellent tous les deux directement, alors que
 * le plugin résout mal le motif `docs/:splat*` (il perd les `/`).
 *
 * @param page - chemin source relatif à la racine du dépôt (ex. `docs/guide/icones.md`)
 * @returns le chemin publié, ou `undefined` si la page n’est pas réécrite
 */
function rewritePage (page: string): string | undefined {
  // Toutes les pages d’un dossier de composant sont publiées sous `composants/`,
  // y compris les sous-composants (ex. `DsfrAccordion/DsfrAccordionsGroup.md`).
  const component = page.match(/^src\/components\/[^/]+\/([^/]+\.md)$/)
  if (component) {
    return `composants/${component[1]}`
  }
  const composable = page.match(/^src\/composables\/([^/]+)$/)
  if (composable) {
    return `composables/${composable[1]}`
  }
  if (page.startsWith('docs/')) {
    return page.slice('docs/'.length)
  }
  return undefined
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'VueDsfr',
  description: 'Une documentation pour les utilisateurs de VueDsfr',

  cleanUrls: true,
  appearance: { listenToStorageChanges: false }, // handling this in Story.vue itself to avoid flickering

  // Fichiers Markdown internes au dépôt, qui ne sont pas des pages de la documentation.
  // CHANGELOG.md reste publié (/CHANGELOG) : il sert aux utilisateurs de la bibliothèque.
  srcExclude: [
    'AGENTS.md',
    'CLAUDE.md',
    'LICENSE.md',
    'README.md',
    'openspec/**',
  ],

  rewrites: rewritePage,

  themeConfig: {
    docFooter: {
      next: 'Page suivante',
      prev: 'Page précédente',
    },
    darkModeSwitchLabel: 'Apparence',
    darkModeSwitchTitle: 'Passer en mode sombre',
    lightModeSwitchTitle: 'Passer en mode clair',
    logo: '/nouveau-logo-marianne-gouvernement.png',
    nav: [
      {
        text: 'Guides',
        items: [
          { text: 'Guide de l’utilisateur', link: '/guide/pour-commencer' },
          { text: 'Guide du contributeur', link: '/guide/guide-contributeur' },
        ],
      },
      {
        text: 'Références',
        items: [
          { text: 'Tous les couleurs', link: '/couleurs' },
          { text: 'Tous les composants', link: '/composants' },
          { text: 'Tous les composables', link: '/composables' },
          { text: 'Tous les types', link: '/types' },
        ],
      },
      {
        text: 'Liens',
        items: [
          {
            text: 'Système de Design Français',
            link: 'https://www.systeme-de-design.gouv.fr/',
            target: '_blank',
          },
          {
            text: 'Storybook de VueDsfr',
            link: 'https://storybook.vue-ds.fr/',
            target: '_blank',
          },
        ],
      },
    ],
    outline: {
      level: [2, 3],
      label: 'Sur cette page :',
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: 'Rechercher...',
            buttonAriaLabel: 'Rechercher',
          },
          modal: {
            backButtonTitle: 'effacer la recherche',
            displayDetails: 'afficher les détails',
            noResultsText: 'Aucun résultat pour ',
            resetButtonTitle: 'resetButtonTitle',
            footer: {
              selectText: 'aller à ce texte',
              navigateText: 'naviguer dans les résultats',
              closeText: 'fermer',
            },
          },
        },
      },
    },
    sidebar: {
      '/composants': minimalToc.map(item => item.text === 'Tous les composants' ? { ...item, items: composants } : item),
      '/composables': minimalToc.map(item => item.text === 'Tous les composables' ? { ...item, items: composables } : item),
      '/recettes': minimalToc.map(item => item.text === 'Recettes' ? { ...item, items: recipes } : item),
      '/couleurs': minimalToc,
      '/': minimalToc.map(item => item.text === 'Guide' ? { ...item, items: guideItems } : item),
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/dnum-mi/vue-dsfr' },
      { icon: 'discord', link: 'https://discord.gg/cCS5MGWZ' },
    ],
  },

  vite: {
    plugins: [
      whyframe({ defaultSrc: '/_frame', components: [{ name: 'Story' }] }),
      whyframeVue({ include: /\.(vue|md)$/ }),
      hmrFix(),
      // Génère llms.txt, llms-full.txt et une version Markdown de chaque page
      llmstxt({
        domain: 'https://vue-ds.fr',
        title: 'VueDsfr',
        description: 'Bibliothèque de composants Vue 3 du Système de Design de l’État (DSFR)',
        details: 'Chaque page de composant décrit ses props, ses événements et ses slots, et inclut le code de sa démonstration.',
        // Gabarit par défaut du plugin, avec l’intertitre en français
        customLLMsTxtTemplate: '# {title}\n\n{description}\n\n{details}\n\n## Sommaire\n\n{toc}',
        // Cadre technique des démonstrations (whyframe), sans contenu documentaire
        ignoreFiles: ['docs/_frame.md'],
      }),
    ],

    resolve: {
      alias: {
        '@': fileURLToPath(new URL('../src', import.meta.url)),
      },
    },

    build: {
      // SVG files used with <use href="...#symbol"> cannot use data URI inlining
      assetsInlineLimit: (filePath) => !filePath.endsWith('.svg'),
    },

    // not needed, just there to prevent reload on cold start
    optimizeDeps: {
      include: [
        '@vueuse/core',
      ],
    },
  },
})
