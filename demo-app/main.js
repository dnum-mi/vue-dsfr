import { createApp } from 'vue'

import App from './App.vue'
import router from './router.js'

import { createDsfrAnalytics } from '@/analytics'
import VueDsfr from '@/index'
import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/scheme/scheme.min.css'

import '@gouvfr/dsfr/dist/component/component.main.min.css'
import '@gouvfr/dsfr/dist/utility/utility.main.min.css'

import '@gouvfr/dsfr/dist/utility/icons/icons.main.min.css'

import './main.css'

// Configuration du DSFR, à définir avant l’installation du plugin de mesure d’audience.
// `production: false` garde les messages visibles : sinon, l’option `production` activée par le plugin
// pour un site en production l’emporterait sur `verbose`.
const verbose = import.meta.env.VITE_DSFR_ANALYTICS_VERBOSE === 'true'
window.dsfr = {
  ...window.dsfr,
  verbose,
  ...(verbose && { production: false }),
}

const app = createApp(App)
  .use(router)
  .use(VueDsfr)

// Mesure d’audience : seulement si le domaine de collecte Eulerian est fourni (production et branche `demo`)
const analyticsDomain = import.meta.env.VITE_DSFR_ANALYTICS_DOMAIN
if (analyticsDomain) {
  app.use(createDsfrAnalytics({
    router,
    domain: analyticsDomain,
    site: {
      environment: import.meta.env.PROD ? 'production' : 'development',
      entity: 'VueDsfr',
      language: 'fr',
    },
    isActionEnabled: true,
    // Cas dynamique : le titre des rubriques du menu latéral reprend le dernier segment du chemin
    getPage: (to, page) => to.path.startsWith('/side-menu/')
      ? { ...page, title: `${page.title} – ${to.path.split('/').at(-1)}` }
      : page,
  }))
}

app.mount('#app')
