import commonMod from './common'
import nav from './nav'
import roles from './roles'
import login from './login'
import header from './header'
import dashboard from './dashboard'
import trashBins from './trashBins'
import locations from './locations'
import map from './map'
import reports from './reports'
import settings from './settings'
import fireAlert from './fireAlert'
import api from './api'

const {
  appName,
  appSubtitle,
  version,
  municipalitySystem,
  openMenu,
  closeMenu,
  ...commonRest
} = commonMod

const en = {
  appName,
  appSubtitle,
  version,
  municipalitySystem,
  common: { openMenu, closeMenu, ...commonRest },
  nav,
  roles,
  login,
  header,
  dashboard,
  trashBins,
  locations,
  map,
  reports,
  settings,
  fireAlert,
  api,
}

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]>
}

export type Messages = DeepStringify<typeof en>
export default en as Messages
