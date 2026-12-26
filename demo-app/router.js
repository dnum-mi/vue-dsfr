import { createRouter, createWebHistory } from 'vue-router'

import AboutUs from './views/AboutUs.vue'
import AppAccordions from './views/AppAccordions.vue'
import AppAlerts from './views/AppAlerts.vue'
import AppForm from './views/AppForm.vue'
import AppHome from './views/AppHome.vue'
import AppTabs from './views/AppTabs.vue'
import AppTags from './views/AppTags.vue'
import CalloutTest from './views/CalloutTest.vue'
import CardTile from './views/CardTile.vue'
import LanguageSelector from './views/LanguageSelector.vue'
import SchemeSettings from './views/SchemeSettings.vue'
import SideMenu from './views/SideMenu.vue'
import SimpleModal from './views/SimpleModal.vue'

export const routes = [
  { path: '/', name: 'Home', component: AppHome, meta: { title: 'Accueil', analytics: { template: 'accueil', group: 'accueil' } } },
  { path: '/about', name: 'AboutUs', component: AboutUs, meta: { title: 'À propos', analytics: { template: 'contenu', group: 'informations' } } },
  { path: '/modal', name: 'Modal', component: SimpleModal, meta: { title: 'Modale', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/tabs', name: 'Tabs', component: AppTabs, meta: { title: 'Onglets', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/accordions', name: 'Accordions', component: AppAccordions, meta: { title: 'Accordéons', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/forms', name: 'Forms', component: AppForm, meta: { title: 'Formulaires', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/languages', name: 'Languages', component: LanguageSelector, meta: { title: 'Sélecteur de langue', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/settings', name: 'Settings', component: SchemeSettings, meta: { title: 'Paramètres d’affichage', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/side-menu/rubrique-1', name: 'Rubrique1', component: SideMenu, meta: { title: 'Menu latéral', analytics: { template: 'demonstration', group: 'menu-lateral' } } },
  { path: '/side-menu/rubrique-2/sous-rubrique-1', name: 'Rubrique21', component: SideMenu, meta: { title: 'Menu latéral', analytics: { template: 'demonstration', group: 'menu-lateral' } } },
  { path: '/side-menu/rubrique-2/sous-rubrique-2/sous-sous-rubrique-1', name: 'Rubrique221', component: SideMenu, meta: { title: 'Menu latéral', analytics: { template: 'demonstration', group: 'menu-lateral' } } },
  { path: '/side-menu/rubrique-2/sous-rubrique-2/sous-sous-rubrique-2', name: 'Rubrique222', component: SideMenu, meta: { title: 'Menu latéral', analytics: { template: 'demonstration', group: 'menu-lateral' } } },
  { path: '/side-menu', name: 'SideMenu', component: SideMenu, meta: { title: 'Menu latéral', analytics: { template: 'demonstration', group: 'menu-lateral' } } },
  { path: '/alerts', name: 'Alertes', component: AppAlerts, meta: { title: 'Alertes', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/cartes-tuiles', name: 'CardTile', component: CardTile, meta: { title: 'Cartes et tuiles', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/bandeaux', name: 'Bandeaux', component: AppAlerts, meta: { title: 'Bandeaux', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/callout', name: 'MiseEnAvant', component: CalloutTest, meta: { title: 'Mise en avant', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/tags', name: 'Tags', component: AppTags, meta: { title: 'Tags', analytics: { template: 'demonstration', group: 'composants' } } },
  { path: '/before', name: 'Before', component: AppHome, meta: { title: 'Avant', analytics: { template: 'demonstration', group: 'navigation' } } },
  { path: '/after', name: 'After', component: AppHome, meta: { title: 'Après', analytics: { template: 'demonstration', group: 'navigation' } } },
  { path: '/cookies', name: 'Cookies', component: AppHome, meta: { title: 'Gestion des cookies', analytics: { template: 'contenu', group: 'informations' } } },
  { path: '/a11y-conformite', name: 'Conformite', component: AppHome, meta: { title: 'Accessibilité : conformité', analytics: { template: 'contenu', group: 'informations' } } },
  { path: '/mentions-legales', name: 'MentionsLegales', component: AppHome, meta: { title: 'Mentions légales', analytics: { template: 'contenu', group: 'informations' } } },
  { path: '/donnees-personnelles', name: 'DonneesPersonnelles', component: AppHome, meta: { title: 'Données personnelles', analytics: { template: 'contenu', group: 'informations' } } },
]

export default createRouter({
  history: createWebHistory(''),
  routes,
})
